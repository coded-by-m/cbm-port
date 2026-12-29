/**
 * Identidade do site — fonte única.
 *
 * SITE_URL é usada por metadataBase, robots.ts e sitemap.ts. Sem barra final:
 * o Next concatena os caminhos e duas barras quebram a URL canônica.
 * Sobrescrevível por ambiente (preview da Vercel, staging) sem editar código.
 */

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.codedbym.com"
).replace(/\/$/, "");

export const SITE_NAME = "Coded by M";

/**
 * Só a PRODUÇÃO é indexável. `VERCEL_ENV` vale "production" apenas no deploy
 * de produção da Vercel; em preview, em desenvolvimento e num build local ela
 * é outra coisa ou não existe, e a página fica fora do índice. A mesma regra
 * está em next.config.js (cabeçalho `X-Robots-Tag` em todo o site fora de
 * produção) — mexeu aqui, mexa lá.
 */
export const INDEXAVEL = process.env.VERCEL_ENV === "production";

/**
 * Identificação empresarial exibida no rodapé da landing `/criacao-de-sites`.
 *
 * Razão social e CNPJ ainda não foram informados (pendência em
 * docs/lp/criacao-de-sites.md). Enquanto forem `undefined`, a linha não
 * aparece: melhor uma informação a menos que um dado inventado.
 */
export const LEGAL: { owner: string; city: string; razaoSocial?: string; cnpj?: string } = {
  owner: "Matheus Mendes",
  city: "Florianópolis, SC",
  razaoSocial: undefined,
  cnpj: undefined,
};

/** A landing comercial. Mora aqui para o rodapé (client) não puxar a copy dela. */
export const LANDING_PATH = "/criacao-de-sites";
/** A mesma landing com a abertura de landing page: URL final dos anúncios desse grupo. */
export const LANDING_PAGE_PATH = `${LANDING_PATH}/landing-page`;
