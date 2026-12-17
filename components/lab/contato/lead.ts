import { getConsent } from "@/lib/analytics";
import { currentAttribution } from "@/lib/attribution";
import { readCampaign } from "@/lib/campaign";
import type { Contato } from "./logica";

/**
 * Envio do formulário para `/api/lead`. Resolve só quando o SERVIDOR confirma
 * que o lead foi gravado; qualquer outra resposta vira erro com um código que
 * a seção sabe tratar. É a única porta para o estado de sucesso.
 */
export class LeadError extends Error {
  constructor(
    public code: "not_configured" | "validation" | "rate_limited" | "failed",
    public fields: string[] = [],
  ) {
    super(code);
  }
}

/** Chave de idempotência de UMA tentativa: reenviar a mesma não cria outro lead. */
export function novaChave(): string {
  try {
    return crypto.randomUUID();
  } catch {
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}-${Math.random().toString(36).slice(2, 12)}`;
  }
}

export async function enviarLead(
  dados: Contato,
  meta: { armadilha: string; tempo: number; chave: string },
): Promise<{ repetido: boolean; teste: boolean }> {
  const busca = typeof window === "undefined" ? "" : window.location.search;
  // UTMs sempre; identificador de clique (gclid/gbraid/wbraid) só com consentimento.
  const consentimento = getConsent() === "granted";
  const atribuicao = currentAttribution(consentimento);
  let res: Response;
  try {
    res = await fetch("/api/lead", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...dados,
        ...meta,
        origem: readCampaign(busca) ?? atribuicao.utm_content ?? atribuicao.utm_campaign ?? atribuicao.utm_source ?? "",
        ...atribuicao,
        consentimento,
      }),
    });
  } catch {
    throw new LeadError("failed");
  }
  let corpo: { ok?: boolean; duplicate?: boolean; test?: boolean; error?: string; fields?: string[] } = {};
  try {
    corpo = await res.json();
  } catch {
    /* resposta sem JSON: tratada abaixo como falha */
  }
  // `duplicate`: o servidor já tinha gravado exatamente este pedido. O
  // recebimento é real; só não é um lead novo (não conta de novo).
  if (res.ok && corpo.ok === true) return { repetido: corpo.duplicate === true, teste: corpo.test === true };
  if (res.status === 503 && corpo.error === "not_configured") throw new LeadError("not_configured");
  if (res.status === 422) throw new LeadError("validation", corpo.fields ?? []);
  if (res.status === 429) throw new LeadError("rate_limited");
  throw new LeadError("failed");
}
