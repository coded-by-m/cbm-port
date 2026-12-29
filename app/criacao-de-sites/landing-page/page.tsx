import type { Metadata } from "next";
import { META, META_LANDING } from "@/data/criacaoDeSites";
import { OG, OG_SIZE } from "@/lib/seo";
import { LANDING_PAGE_PATH, LANDING_PATH, SITE_NAME, SITE_URL } from "@/lib/site";
import { Landing } from "../Landing";

/**
 * A landing para quem pesquisa "landing page" (opção A do wireframe,
 * 2026-12-29): URL final do grupo de anúncios desse termo. É quase a mesma
 * página, então a canônica é `/criacao-de-sites` e ela fica fora do sitemap:
 * a busca gratuita continua com uma página só.
 */
export const metadata: Metadata = {
  title: { absolute: META_LANDING.title },
  description: META_LANDING.description,
  alternates: { canonical: `${SITE_URL}${LANDING_PATH}` },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "pt_BR",
    url: `${SITE_URL}${LANDING_PAGE_PATH}`,
    title: META_LANDING.title,
    description: META_LANDING.description,
    images: [{ url: OG.landing, ...OG_SIZE, alt: META.ogAlt }],
  },
  twitter: {
    card: "summary_large_image",
    title: META_LANDING.title,
    description: META_LANDING.description,
    images: [{ url: OG.landing, alt: META.ogAlt }],
  },
};

export default function LandingPagePage() {
  return <Landing abertura="landing" />;
}
