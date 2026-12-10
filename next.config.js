/** @type {import('next').NextConfig} */
const nextConfig = {
  /**
   * Uma landing só, em `/criacao-de-sites`: os antigos `/lp/*` caem nela.
   *
   * As três páginas de serviço saíram em 2026-11-22 e vão para a `/`.
   */
  /**
   * Fora da produção nada entra em índice de busca: preview da Vercel,
   * desenvolvimento e build local respondem `X-Robots-Tag: noindex, nofollow`
   * em todas as rotas. Em produção o cabeçalho não existe. Mesma regra de
   * `INDEXAVEL` (lib/site.ts).
   */
  async headers() {
    if (process.env.VERCEL_ENV === "production") return [];
    return [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }];
  },
  async redirects() {
    return [
      { source: "/lp/:path*", destination: "/criacao-de-sites", permanent: true },
      { source: "/landing-page", destination: "/", permanent: true },
      { source: "/site-institucional", destination: "/", permanent: true },
      { source: "/sites-para-arquitetura", destination: "/", permanent: true },
    ];
  },
};

module.exports = nextConfig;
