import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

/**
 * Nada é bloqueado aqui de propósito.
 *
 * A rota fora da busca (`/lab`) fica fora do índice pela tag `noindex` que
 * ela declara, não por `Disallow`. A landing `/criacao-de-sites` é indexável
 * em produção desde 2026-12-09. Preview e desenvolvimento respondem
 * `X-Robots-Tag: noindex` em tudo (next.config.js), pelo mesmo motivo sem
 * `Disallow`. Os dois juntos se
 * anulam: um crawler proibido de rastrear nunca lê a tag, e o Google pode
 * indexar a URL às cegas, só pelo link, sem conteúdo. Deixar o robô entrar é
 * o que garante que ele leia o `noindex` e obedeça.
 *
 * O `/lab` continua linkado no rodapé — fora da busca e alcançável por quem
 * explora são coisas compatíveis.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
