import { getConsent } from "@/lib/analytics";
import { readCampaign } from "@/lib/campaign";
import type { Dados } from "./logica";

/**
 * Envio do formulário para `/api/lead`. Resolve só quando o SERVIDOR confirma
 * o recebimento; qualquer outra resposta vira erro com um código que a seção
 * sabe tratar. É a única porta para o estado de sucesso.
 */
export class LeadError extends Error {
  constructor(
    public code: "not_configured" | "validation" | "rate_limited" | "failed",
    public fields: string[] = [],
  ) {
    super(code);
  }
}

export async function enviarLead(
  dados: Dados,
  meta: { armadilha: string; tempo: number },
): Promise<{ repetido: boolean }> {
  const busca = typeof window === "undefined" ? "" : window.location.search;
  // O gclid identifica o clique no anúncio: só segue com consentimento dado.
  const gclid = getConsent() === "granted" ? (new URLSearchParams(busca).get("gclid") ?? "") : "";
  let res: Response;
  try {
    res = await fetch("/api/lead", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...dados, ...meta, origem: readCampaign(busca) ?? "", gclid }),
    });
  } catch {
    throw new LeadError("failed");
  }
  let corpo: { ok?: boolean; duplicate?: boolean; error?: string; fields?: string[] } = {};
  try {
    corpo = await res.json();
  } catch {
    /* resposta sem JSON: tratada abaixo como falha */
  }
  // `duplicate`: o servidor já tinha entregado exatamente este pedido. O
  // recebimento é real; só não é um lead novo (não conta de novo).
  if (res.ok && corpo.ok === true) return { repetido: corpo.duplicate === true };
  if (res.status === 503 && corpo.error === "not_configured") throw new LeadError("not_configured");
  if (res.status === 422) throw new LeadError("validation", corpo.fields ?? []);
  if (res.status === 429) throw new LeadError("rate_limited");
  throw new LeadError("failed");
}
