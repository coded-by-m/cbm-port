import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { SERVICOS } from "@/components/lab/contato/dados";
import { digitos, validar, type Dados } from "@/components/lab/contato/logica";
import { avisar } from "@/lib/leads/avisar";
import { registrarAviso, registrarLead, tentativaPermitida } from "@/lib/leads/banco";
import { leadsProntos, salDoIp } from "@/lib/leads/config";
import { atribuicaoDe, chaveValida, ehTeste, impressaoDe, limpar, resumoDoIp, umaLinha } from "@/lib/leads/regras";

/**
 * Recebimento do formulário da landing (`/criacao-de-sites`): um canal
 * próprio, independente do WhatsApp.
 *
 * O QUE ESTA ROTA GARANTE
 *   - validação no servidor, com a MESMA regra do cliente (`validar`);
 *   - recusa de origem estranha, corpo grande demais e JSON inválido;
 *   - campo-armadilha e tempo mínimo de preenchimento (robôs);
 *   - limite por IP guardado no banco (vale para todas as instâncias);
 *   - idempotência: a mesma tentativa reenviada, ou o mesmo conteúdo em 24 h,
 *     não vira um segundo lead;
 *   - SUCESSO SÓ DEPOIS DE GRAVADO. `ok: true` significa que a linha existe
 *     no Postgres. Banco fora do ar é erro, e o formulário mantém os dados;
 *   - aviso ao responsável (e-mail e/ou webhook) logo depois de gravar. Se o
 *     aviso falhar, o lead continua gravado, a falha fica registrada nele e
 *     `/api/lead/pendentes` tenta de novo.
 *
 * Sem banco e sem canal de aviso configurados a rota responde 503
 * `not_configured` — e a landing nem mostra o formulário (`leadsProntos`).
 * Nada é simulado. Variáveis e operação: docs/lp/leads.md.
 *
 * Nenhum dado pessoal é escrito em log: só códigos de erro.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

const TEMPO_MINIMO_MS = 2500;
const CORPO_MAXIMO = 8_000;

function resposta(status: number, corpo: Record<string, unknown>) {
  return NextResponse.json(corpo, { status, headers: { "Cache-Control": "no-store" } });
}

const codigo = (erro: unknown) =>
  erro && typeof erro === "object" && "code" in erro ? String((erro as { code: unknown }).code) : "desconhecido";

export async function POST(req: Request) {
  if (!leadsProntos()) return resposta(503, { ok: false, error: "not_configured" });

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
  if (limpar(corpo.armadilha, 200)) return resposta(400, { ok: false, error: "invalid" });
  const tempo = typeof corpo.tempo === "number" ? corpo.tempo : 0;
  if (tempo < TEMPO_MINIMO_MS) return resposta(400, { ok: false, error: "invalid" });

  const servicoId = umaLinha(corpo.servico, 20);
  const dados: Dados = {
    nome: umaLinha(corpo.nome, 120),
    empresa: umaLinha(corpo.empresa, 160),
    whatsapp: umaLinha(corpo.whatsapp, 24),
    servico: (SERVICOS.find((x) => x.id === servicoId)?.id ?? "") as Dados["servico"],
    // O endereço do site só existe no redesign; fora dele é descartado.
    site: servicoId === "redesign" ? umaLinha(corpo.site, 200) : "",
    descricao: limpar(corpo.descricao, 2000),
  };
  const erros = validar(dados);
  if (Object.keys(erros).length > 0) {
    return resposta(422, { ok: false, error: "validation", fields: Object.keys(erros) });
  }

  const whatsapp = digitos(dados.whatsapp);
  const teste = ehTeste(dados.nome, dados.empresa);
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || req.headers.get("x-real-ip") || "desconhecido";

  let gravado: Awaited<ReturnType<typeof registrarLead>>;
  try {
    if (!(await tentativaPermitida(resumoDoIp(ip, salDoIp())))) {
      return resposta(429, { ok: false, error: "rate_limited" });
    }
    gravado = await registrarLead({
      canal: "formulario",
      // Sem chave válida do navegador, a duplicidade fica só por conta do conteúdo.
      chave: chaveValida(corpo.chave) ? corpo.chave : randomUUID(),
      impressao: impressaoDe({ ...dados, whatsapp }),
      nome: dados.nome,
      empresa: dados.empresa,
      whatsapp,
      servico: dados.servico,
      descricao: dados.descricao,
      site: dados.site,
      pagina: "/criacao-de-sites",
      origem: umaLinha(corpo.origem, 64),
      ...atribuicaoDe(corpo),
      teste,
    });
  } catch (erro) {
    console.error("[lead] armazenamento indisponível:", codigo(erro));
    return resposta(503, { ok: false, error: "storage_unavailable" });
  }

  // Daqui para baixo o lead JÁ ESTÁ GRAVADO: nada que falhe muda a resposta.
  if (!gravado.repetido) {
    try {
      const aviso = await avisar(gravado.lead);
      if (!aviso.ok) console.error("[lead] aviso pendente:", aviso.erro);
      await registrarAviso(gravado.lead.id, aviso.ok, aviso.erro);
    } catch (erro) {
      console.error("[lead] aviso não registrado:", codigo(erro));
    }
  }

  return resposta(200, { ok: true, duplicate: gravado.repetido, test: gravado.lead.teste });
}
