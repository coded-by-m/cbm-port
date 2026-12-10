/**
 * Atribuição de campanha que acompanha o LEAD (formulário).
 *
 * `lib/campaign.ts` resolve a origem dentro da mensagem do WhatsApp. Aqui é o
 * outro lado: quando a pessoa envia o formulário, o lead é gravado com as UTMs
 * e, só com consentimento, com o identificador do clique no anúncio. É esse
 * identificador que permite, depois, importar a conversão offline no Google
 * Ads (lead qualificado, contrato fechado) — ver docs/lp/medicao.md.
 *
 * REGRAS
 *   - UTMs (`utm_*`) são rótulos de campanha, não identificam ninguém: entram
 *     sempre e ficam em `sessionStorage` (só nesta aba, só nesta visita) para
 *     não se perderem se a pessoa navegar antes de enviar.
 *   - `gclid`, `gbraid` e `wbraid` identificam um clique: só são guardados e
 *     enviados com o consentimento de cookies CONCEDIDO.
 *   - A campanha mais recente vence: uma URL nova com parâmetros substitui a
 *     guardada; uma URL sem parâmetros não apaga nada.
 *
 * Arquivo sem import de projeto: os testes carregam direto pelo Node.
 */
export const ATTRIBUTION_KEY = "cbm-atribuicao";

const UTMS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;
const CLICKS = ["gclid", "gbraid", "wbraid"] as const;
type Key = (typeof UTMS)[number] | (typeof CLICKS)[number];

export type Attribution = Partial<Record<Key, string>>;

const SAFE = /^[A-Za-z0-9_.~%+:\-| ]+$/;

/** Lê os parâmetros de campanha de uma query string. Valor estranho é descartado. */
export function parseAttribution(search: string): Attribution {
  const out: Attribution = {};
  if (!search) return out;
  const p = new URLSearchParams(search);
  for (const k of UTMS) {
    const v = (p.get(k) ?? "").trim().slice(0, 120);
    if (v && SAFE.test(v)) out[k] = v;
  }
  for (const k of CLICKS) {
    const v = (p.get(k) ?? "").trim().slice(0, 200);
    if (v && SAFE.test(v)) out[k] = v;
  }
  return out;
}

/** Sem consentimento, os identificadores de clique saem. */
export function withConsent(a: Attribution, granted: boolean): Attribution {
  if (granted) return { ...a };
  const out: Attribution = {};
  for (const k of UTMS) if (a[k]) out[k] = a[k];
  return out;
}

/** A URL atual vence a guardada quando traz campanha; vazia, não apaga nada. */
export function mergeAttribution(saved: Attribution, current: Attribution): Attribution {
  return Object.keys(current).length > 0 ? current : saved;
}

function readSaved(): Attribution {
  try {
    const raw = window.sessionStorage.getItem(ATTRIBUTION_KEY);
    if (!raw) return {};
    const lido: unknown = JSON.parse(raw);
    if (!lido || typeof lido !== "object") return {};
    // O que volta do armazenamento passa pelo mesmo filtro da URL.
    return parseAttribution(new URLSearchParams(lido as Record<string, string>).toString());
  } catch {
    return {};
  }
}

/**
 * A atribuição desta visita, já filtrada pelo consentimento, e guardada para
 * as próximas páginas. Chamada na chegada (Analytics) e no envio do formulário.
 */
export function currentAttribution(granted: boolean): Attribution {
  if (typeof window === "undefined") return {};
  const atual = withConsent(mergeAttribution(readSaved(), parseAttribution(window.location.search)), granted);
  try {
    if (Object.keys(atual).length > 0) window.sessionStorage.setItem(ATTRIBUTION_KEY, JSON.stringify(atual));
  } catch {
    /* sem armazenamento, vale a URL da página atual */
  }
  return atual;
}
