/**
 * Atribuição de campanha nas landings de tráfego pago.
 *
 * A conversão é WhatsApp direto, sem formulário — decisão do projeto. O buraco
 * disso é que o lead chega anônimo: você não sabe qual anúncio pagou por ele.
 *
 * A saída é carregar a origem DENTRO da mensagem pré-preenchida. Assim a
 * campanha aparece na própria conversa, que é onde a atribuição realmente
 * importa: quando o lead fecha, você sabe de onde ele veio sem cruzar relatório
 * nenhum.
 */

/**
 * Parâmetros lidos da URL, na ordem de preferência para o rótulo.
 *
 * `gclid` e `fbclid` ficam de fora: são códigos de atribuição das plataformas,
 * sem sentido para quem lê a conversa. A plataforma os lê direto da URL.
 */
const KEYS = ["utm_content", "utm_campaign", "utm_source"];

/** Rótulo curto da origem, ou `null` se a pessoa não veio de campanha. */
export function readCampaign(search: string): string | null {
  if (!search) return null;
  const p = new URLSearchParams(search);
  for (const k of KEYS) {
    const v = p.get(k);
    if (v) return v.slice(0, 48);
  }
  return null;
}

/**
 * A pessoa veio do Google Ads: tem o clique pago (`gclid`, ou `gbraid`/`wbraid`,
 * que o Google usa em parte dos cliques de iPhone) ou `utm_source=google` na URL.
 */
export function cameFromGoogle(search: string): boolean {
  if (!search) return false;
  const p = new URLSearchParams(search);
  return ["gclid", "gbraid", "wbraid"].some((k) => p.has(k)) || p.get("utm_source")?.toLowerCase() === "google";
}

/**
 * Monta a mensagem do WhatsApp com a origem anexada.
 *
 * Sem campanha na URL, devolve a mensagem limpa — quem chegou por indicação
 * não precisa ver um código sem sentido no primeiro contato.
 *
 * Vindo do Google Ads (2026-12-11, preparação do tráfego pago), a mensagem
 * diz isso em português, " (vim pelo Google)", no lugar do código da
 * campanha: a conversa já começa sabendo de onde a pessoa veio, e a campanha
 * exata o próprio Google Ads atribui pelo `gclid`.
 */
export function messageWithCampaign(base: string, campaign: string | null, google = false) {
  if (google) return `${base} (vim pelo Google)`;
  return campaign ? `${base} (origem: ${campaign})` : base;
}
