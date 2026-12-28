import { SERVICOS } from "@/components/lab/contato/dados";
import type { LeadGravado } from "./banco";
import { seguroParaPlanilha } from "./regras";

/**
 * O aviso ao responsável quando um lead é gravado. Dois canais, um ou os dois:
 *
 *   e-mail   pela API HTTP do Resend (sem SDK: é um POST)
 *   webhook  um POST com o lead em JSON (automação, planilha, mensageria)
 *
 * O aviso NÃO decide o sucesso do formulário: o lead já está guardado. Se o
 * aviso falhar, a falha fica registrada no próprio lead e a rota
 * `/api/lead/pendentes` (cron diário) tenta de novo.
 *
 * O retorno traz só códigos (`email:401`, `webhook:timeout`) — nunca o
 * conteúdo do lead, porque ele vai para o banco e para o log.
 */
const PRAZO_MS = 6000;

/** `RESEND_API_URL` existe só para os testes apontarem para um servidor local. */
const RESEND_URL = process.env.RESEND_API_URL || "https://api.resend.com/emails";

const rotuloServico = (id: string) => SERVICOS.find((x) => x.id === id)?.rotulo ?? id;

function texto(l: LeadGravado): string {
  const origem = [l.utm_source, l.utm_medium, l.utm_campaign, l.utm_content, l.utm_term].filter(Boolean).join(" / ");
  const linhas: (string | null)[] = [
    l.teste ? "ENVIO DE TESTE: não é um contato real.\n" : null,
    l.canal === "whatsapp"
      ? "Conversa de WhatsApp registrada como lead."
      : "Pedido de retorno por e-mail, pelo formulário de /criacao-de-sites. Responda a este aviso para escrever direto à pessoa.",
    "",
    `Nome: ${l.nome}`,
    l.empresa ? `Empresa: ${l.empresa}` : null,
    l.email ? `E-mail: ${l.email}` : null,
    l.whatsapp ? `WhatsApp: ${l.whatsapp}  ·  https://wa.me/55${l.whatsapp}` : null,
    l.servico ? `Tipo de projeto: ${rotuloServico(l.servico)}` : null,
    l.site ? `Site atual: ${l.site}` : null,
    l.descricao ? `Sobre o projeto: ${l.descricao}` : null,
    "",
    `Campanha: ${origem || l.origem || "sem campanha na URL"}`,
    l.gclid || l.gbraid || l.wbraid ? "Clique de anúncio identificado (com consentimento)." : null,
    `Recebido em: ${new Date(l.criado_em).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" })}`,
    `Identificador: ${l.id}`,
  ];
  return linhas.filter((x) => x !== null).join("\n");
}

async function porEmail(l: LeadGravado): Promise<string | null> {
  const chave = process.env.RESEND_API_KEY;
  const para = (process.env.LEAD_NOTIFY_TO ?? "")
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);
  if (!chave || para.length === 0) return null;
  try {
    const res = await fetch(RESEND_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${chave}`,
        "Content-Type": "application/json",
        // A mesma chave para o mesmo lead: reenviar não gera e-mail em dobro.
        "Idempotency-Key": `lead-${l.id}`,
      },
      body: JSON.stringify({
        from: process.env.LEAD_NOTIFY_FROM || "Coded by M <onboarding@resend.dev>",
        to: para,
        subject: `${l.teste ? "[TESTE] " : ""}${l.email ? "Responder por e-mail" : "Chamar no WhatsApp"}: ${l.nome}`.slice(0, 180),
        // "Responder" no aviso já escreve para a pessoa.
        ...(l.email ? { reply_to: l.email } : {}),
        text: texto(l),
      }),
      signal: AbortSignal.timeout(PRAZO_MS),
    });
    return res.ok ? "" : `email:${res.status}`;
  } catch (erro) {
    return `email:${erro instanceof Error && erro.name === "TimeoutError" ? "timeout" : "rede"}`;
  }
}

async function porWebhook(l: LeadGravado): Promise<string | null> {
  const destino = process.env.LEAD_NOTIFY_WEBHOOK_URL;
  if (!destino) return null;
  const cabecalhos: Record<string, string> = { "Content-Type": "application/json" };
  if (process.env.LEAD_NOTIFY_WEBHOOK_SECRET) {
    cabecalhos.Authorization = `Bearer ${process.env.LEAD_NOTIFY_WEBHOOK_SECRET}`;
  }
  const p = seguroParaPlanilha;
  try {
    const res = await fetch(destino, {
      method: "POST",
      headers: cabecalhos,
      body: JSON.stringify({
        tipo: "lead",
        id: l.id,
        teste: l.teste,
        canal: l.canal,
        recebidoEm: new Date(l.criado_em).toISOString(),
        pagina: l.pagina,
        nome: p(l.nome),
        empresa: p(l.empresa),
        email: p(l.email),
        whatsapp: l.whatsapp,
        servico: l.servico,
        servicoRotulo: rotuloServico(l.servico),
        site: p(l.site),
        descricao: p(l.descricao),
        origem: p(l.origem),
        utm_source: p(l.utm_source),
        utm_medium: p(l.utm_medium),
        utm_campaign: p(l.utm_campaign),
        utm_content: p(l.utm_content),
        utm_term: p(l.utm_term),
        texto: texto(l),
      }),
      signal: AbortSignal.timeout(PRAZO_MS),
    });
    if (!res.ok) return `webhook:${res.status}`;
    // 200 com uma PÁGINA (tela de login, script publicado sem acesso) não é
    // um aviso entregue.
    if ((res.headers.get("content-type") ?? "").includes("text/html")) return "webhook:html";
    return "";
  } catch (erro) {
    return `webhook:${erro instanceof Error && erro.name === "TimeoutError" ? "timeout" : "rede"}`;
  }
}

/**
 * Avisa pelos canais configurados. `ok` quando pelo menos um deles entregou
 * (o responsável ficou sabendo); `erro` lista o que falhou, em códigos.
 */
export async function avisar(l: LeadGravado): Promise<{ ok: boolean; erro: string }> {
  const resultados = (await Promise.all([porEmail(l), porWebhook(l)])).filter((r): r is string => r !== null);
  if (resultados.length === 0) return { ok: false, erro: "sem_canal" };
  return { ok: resultados.some((r) => r === ""), erro: resultados.filter(Boolean).join(",") };
}
