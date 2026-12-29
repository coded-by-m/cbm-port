import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { Landing } from "./Landing";
import { INVESTIMENTO, LANDING_PATH, META } from "@/data/criacaoDeSites";
import { PUBLIC_PRICE } from "@/data/servicePages";
import { ofertas } from "@/components/lp/investimento/ofertas";
import { PERGUNTAS, respostaTexto } from "@/components/lab/perguntas/dados";
import { OG, OG_SIZE, graph, serviceSchema, webPageSchema } from "@/lib/seo";
import { INDEXAVEL, SITE_NAME, SITE_URL } from "@/lib/site";

const URL_CANONICA = `${SITE_URL}${LANDING_PATH}`;

export const metadata: Metadata = {
  // Absoluto: o título aprovado já traz "| Coded by M".
  title: { absolute: META.title },
  description: META.description,
  alternates: { canonical: URL_CANONICA },
  /**
   * INDEXÁVEL EM PRODUÇÃO (2026-12-09, decisão 09). A página passou a
   * receber tráfego orgânico além do pago; o `noindex, nofollow` que havia
   * aqui era uma decisão antiga (não competir com a `/`) e foi retirado.
   * Fora de produção — desenvolvimento, build local e preview da Vercel —
   * continua bloqueada: ver `INDEXAVEL` em lib/site.ts e o cabeçalho
   * `X-Robots-Tag` em next.config.js.
   */
  robots: INDEXAVEL
    ? {
        index: true,
        follow: true,
        googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
      }
    : { index: false, follow: false },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "pt_BR",
    url: URL_CANONICA,
    title: META.title,
    description: META.description,
    images: [{ url: OG.landing, ...OG_SIZE, alt: META.ogAlt }],
  },
  twitter: {
    card: "summary_large_image",
    title: META.title,
    description: META.description,
    images: [{ url: OG.landing, alt: META.ogAlt }],
  },
};

/**
 * Dados estruturados: só o que a página mostra. A página, os três serviços
 * (com o piso publicado na pergunta de investimento, onde ele existe) e as
 * onze perguntas, com as respostas aprovadas ao pé da letra. Organização,
 * site e fundador vêm do layout raiz e são referenciados por `@id`.
 */
const PISOS: Record<string, string | undefined> = {
  landing: PUBLIC_PRICE.landing.amount,
  institucional: PUBLIC_PRICE.institucional.amount,
};

/** Os três, com as palavras da seção Investimento. */
const SERVICOS = [
  ...ofertas.map((o) => ({ id: o.id as string, nome: o.nome as string, texto: o.escolha as string })),
  { id: "redesign", nome: "Redesign", texto: INVESTIMENTO.redesign.texto },
];

const DADOS_ESTRUTURADOS = graph(
  webPageSchema({ path: LANDING_PATH, name: META.title, description: META.description, image: OG.landing }),
  ...SERVICOS.map((x) =>
    serviceSchema({ path: LANDING_PATH, id: x.id, name: x.nome, description: x.texto, minPrice: PISOS[x.id] }),
  ),
  {
    "@type": "FAQPage",
    "@id": `${URL_CANONICA}#faq`,
    mainEntity: PERGUNTAS.map((p) => ({
      "@type": "Question",
      name: p.q,
      acceptedAnswer: { "@type": "Answer", text: respostaTexto(p) },
    })),
  },
);

export default function LandingPage() {
  return (
    <>
      <JsonLd data={DADOS_ESTRUTURADOS} />
      <Landing />
    </>
  );
}
