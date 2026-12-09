import { NextResponse } from "next/server";
import { SERVICOS } from "@/components/lab/contato/dados";
import { digitos, validar, type Dados } from "@/components/lab/contato/logica";

/**
 * Recebimento do formulário secundário da landing (`/criacao-de-sites`).
 *
 * O QUE ESTA ROTA GARANTE
 *   - validação no servidor, com a MESMA regra do cliente (`validar`);
 *   - recusa de origem estranha, corpo grande demais e JSON inválido;
 *   - campo-armadilha e tempo mínimo de preenchimento (robôs);
 *   - limite por IP e trava contra o mesmo pedido enviado duas vezes;
 *   - sucesso SÓ quando o destino confirma (2xx). Qualquer outra coisa é erro,
 *     e o formulário mantém os dados e oferece o WhatsApp.
 *
 * O QUE AINDA DEPENDE DE DECISÃO
 *   O destino do lead. Esta rota entrega num webhook (`LEAD_WEBHOOK_URL`, com
 *   `LEAD_WEBHOOK_SECRET` opcional como Bearer) — planilha, automação, CRM ou
 *   o Coded Insights, quando ele tiver uma entrada de leads. Sem a variável a
 *   rota responde 503 `not_configured` e a landing nem chama aqui: o envio do
 *   formulário vai pelo WhatsApp, dito no próprio botão. Nada é simulado.
 *
 * LIMITE CONHECIDO
 *   O limite por IP e a trava de duplicidade vivem na memória da instância.
 *   Em serverless cada instância tem a sua, então é uma barreira de melhor
 *   esforço, não uma garantia. Para volume real, trocar por um armazenamento
 *   compartilhado (KV/Redis). Ver docs/lp/medicao.md.
 *
 * Nenhum dado pessoal é escrito em log.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const JANELA_MS = 10 * 60_000;
const LIMITE_POR_IP = 5;
const TEMPO_MINIMO_MS = 2500;
const CORPO_MAXIMO = 8_000;

const porIp = new Map<string, number[]>();
const recentes = new Map<string, number>();

function resposta(status: number, corpo: Record<string, unknown>) {
  return NextResponse.json(corpo, { status, headers: { "Cache-Control": "no-store" } });
}

/**
 * Texto limpo: sem caracteres de controle, aparado e com teto. Um valor que
 * começa com `=`, `+`, `-` ou `@` ganha um apóstrofo na frente: se o destino
 * for uma planilha, ele chega como texto e não como fórmula.
 */
function texto(v: unknown, max: number) {
  if (typeof v !== "string") return "";
  const limpo = v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "").trim().slice(0, max);
  return /^[=+\-@]/.test(limpo) ? `'${limpo}` : limpo;
}

/** Impressão curta do conteúdo, só para reconhecer o mesmo pedido de novo. */
function impressao(partes: string[]) {
  let h = 5381;
  const s = partes.join("\u0001");
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}

function limpar(agora: number) {
  porIp.forEach((tempos, ip) => {
    const vivos = tempos.filter((t) => agora - t < JANELA_MS);
    if (vivos.length) porIp.set(ip, vivos);
    else porIp.delete(ip);
  });
  recentes.forEach((t, chave) => {
    if (agora - t >= JANELA_MS) recentes.delete(chave);
  });
}

export async function POST(req: Request) {
  const destino = process.env.LEAD_WEBHOOK_URL;
  if (!destino) return resposta(503, { ok: false, error: "not_configured" });

  // Só a própria página envia para cá. Todo navegador manda `Origin` em um
  // POST feito por `fetch`; pedido sem ele não veio do formulário.
  const origem = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  try {
    if (!origem || new URL(origem).host !== host) return resposta(403, { ok: false, error: "forbidden" });
  } catch {
    return resposta(403, { ok: false, error: "forbidden" });
  }

  // O tamanho declarado é conferido antes de ler o corpo; o lido, depois.
  const declarado = Number(req.headers.get("content-length") ?? "0");
  if (declarado > CORPO_MAXIMO * 4) return resposta(413, { ok: false, error: "too_large" });

  let corpo: Record<string, unknown>;
  try {
    const bruto = await req.text();
    if (bruto.length > CORPO_MAXIMO) return resposta(413, { ok: false, error: "too_large" });
    const lido: unknown = JSON.parse(bruto);
    if (!lido || typeof lido !== "object" || Array.isArray(lido)) throw new Error("formato");
    corpo = lido as Record<string, unknown>;
  } catch {
    return resposta(400, { ok: false, error: "invalid" });
  }

  // Robôs: o campo invisível veio preenchido, ou o formulário "foi
  // preenchido" em menos tempo do que uma pessoa leva para ler o primeiro rótulo.
  if (texto(corpo.armadilha, 200)) return resposta(400, { ok: false, error: "invalid" });
  const tempo = typeof corpo.tempo === "number" ? corpo.tempo : 0;
  if (tempo < TEMPO_MINIMO_MS) return resposta(400, { ok: false, error: "invalid" });

  const agora = Date.now();
  limpar(agora);
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "desconhecido";
  const doIp = porIp.get(ip) ?? [];
  if (doIp.length >= LIMITE_POR_IP) {
    return resposta(429, { ok: false, error: "rate_limited" });
  }
  porIp.set(ip, [...doIp, agora]);

  const servicoId = texto(corpo.servico, 20);
  const dados: Dados = {
    nome: texto(corpo.nome, 120),
    empresa: texto(corpo.empresa, 160),
    whatsapp: texto(corpo.whatsapp, 24),
    servico: (SERVICOS.find((x) => x.id === servicoId)?.id ?? "") as Dados["servico"],
    site: texto(corpo.site, 200),
    descricao: texto(corpo.descricao, 2000),
  };
  const erros = validar(dados);
  if (Object.keys(erros).length > 0) {
    return resposta(422, { ok: false, error: "validation", fields: Object.keys(erros) });
  }

  // EXATAMENTE o mesmo pedido de novo (duplo envio, recarregar e reenviar):
  // já foi entregue, então a confirmação continua verdadeira — sem entregar
  // em dobro. Qualquer campo corrigido muda a chave e é entregue de novo.
  const chave = `${digitos(dados.whatsapp)}|${dados.servico}|${impressao([
    dados.nome,
    dados.empresa,
    dados.site,
    dados.descricao,
  ])}`;
  if (recentes.has(chave)) return resposta(200, { ok: true, duplicate: true });

  const cabecalhos: Record<string, string> = { "Content-Type": "application/json" };
  if (process.env.LEAD_WEBHOOK_SECRET) {
    cabecalhos.Authorization = `Bearer ${process.env.LEAD_WEBHOOK_SECRET}`;
  }
  try {
    const entrega = await fetch(destino, {
      method: "POST",
      headers: cabecalhos,
      body: JSON.stringify({
        tipo: "lead",
        recebidoEm: new Date(agora).toISOString(),
        pagina: "/criacao-de-sites",
        ...dados,
        whatsapp: digitos(dados.whatsapp),
        servicoRotulo: SERVICOS.find((x) => x.id === dados.servico)?.rotulo ?? "",
        // Atribuição: o rótulo da campanha (utm) e, só com consentimento
        // dado no navegador, o gclid. O cliente decide o que manda.
        origem: texto(corpo.origem, 64),
        gclid: texto(corpo.gclid, 200),
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!entrega.ok) return resposta(502, { ok: false, error: "delivery_failed" });
    // Um destino que responde 200 com uma PÁGINA (tela de login, erro de
    // um script publicado sem acesso) não recebeu o lead. Só conta resposta
    // que não seja HTML.
    const tipo = entrega.headers.get("content-type") ?? "";
    if (tipo.includes("text/html")) return resposta(502, { ok: false, error: "delivery_failed" });
  } catch {
    return resposta(502, { ok: false, error: "delivery_failed" });
  }

  recentes.set(chave, agora);
  return resposta(200, { ok: true });
}
