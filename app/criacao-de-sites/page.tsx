import type { Metadata } from "next";
import { preload } from "react-dom";
import { HeroCena } from "@/components/lab/hero/HeroCena";
import { EditorialVoices } from "@/components/lab/editorial-voices/EditorialVoices";
import { AFaixas } from "@/components/lab/vitrine/faixas/AFaixas";
import { ArchitecturalContrast } from "@/components/lab/percepcao/a2/ArchitecturalContrast";
import { EditorialTechnology } from "@/components/lab/anatomia/c2/EditorialTechnology";
import { EditorialMasonry } from "@/components/lab/processo/EditorialMasonry";
import { EssentialClarity } from "@/components/lab/perguntas/EssentialClarity";
import { InvestimentoExemplos } from "@/components/lp/investimento/InvestimentoExemplos";
import { FaixaProva } from "@/components/lp/prova/FaixaProva";
import { FinalStatementV3 } from "@/components/lab/contato/v3/FinalStatementV3";
import { BarraMobile } from "@/components/lp/barra/BarraMobile";
import { JsonLd } from "@/components/seo/JsonLd";
import s from "./page.module.css";
import { INVESTIMENTO, LANDING_PATH, META } from "@/data/criacaoDeSites";
import { PUBLIC_PRICE } from "@/data/servicePages";
import { ofertas } from "@/components/lp/investimento/ofertas";
import { PERGUNTAS, respostaTexto } from "@/components/lab/perguntas/dados";
import { leadsProntos } from "@/lib/leads/config";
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

/**
 * Landing comercial de sites institucionais e landing pages — a landing
 * nova, montada em 2026-12-08 com as oito seções aprovadas uma a uma no
 * /lab (cada uma tem a sua rota lá, para comparação e ajuste):
 *
 *   01 Hero em cena (2026-12-10) .... /lab/hero  (a Monumental: /lab/hero?v=monumental)
 *      Faixa de prova (2026-12-11) .. components/lp/prova
 *   02 Projetos (Faixas, 2026-12-11) /lab/vitrine?v=faixas  (a Monumental: ?v=monumental)
 *   03 Depoimentos (em cena) ..... /lab/depoimentos?v=cena  (a lâmina V5: /lab/depoimentos)
 *      Investimento (2026-12-11) .... components/lp/investimento
 *   04 Percepção (A2) ............. /lab/percepcao
 *   05 Anatomia (C2 enxuta, 12-11) /lab/anatomia?v=a  (a C2 inteira: /lab/anatomia)
 *   06 Processo (Masonry) ......... /lab/processo
 *   07 Perguntas .................. /lab/perguntas
 *   08 Encerramento e rodapé (V3) . /lab/contato
 *
 * Ordem do tráfego pago (2026-12-11): quem vem do anúncio vê o trabalho,
 * depois quem já contratou, depois o preço; o argumento (antes/depois,
 * anatomia, processo) e as perguntas vêm em seguida.
 *
 * Só as direções definidas entram; as alternativas ficam no /lab. As
 * âncoras dos links internos: #top (rodapé), #projetos e #investimento
 * (hero; desde 2026-12-11 é a seção Investimento, e as perguntas viraram
 * #perguntas) e #orcamento
 * (o encerramento; é também o que a barra do celular observa para sumir).
 *
 * WHATSAPP PRIMEIRO (2026-12-09). Todo CTA comercial abre a conversa direto:
 * cabeçalho, hero, percepção, barra do celular, encerramento e rodapé, com
 * as mensagens de `WA_LANDING` (lib/contact.ts) e a origem da campanha
 * anexada. O formulário é a alternativa, recolhido dentro do encerramento,
 * e desde 2026-12-09 é um canal próprio: grava o pedido e avisa o
 * responsável, sem passar pelo WhatsApp (app/api/lead, lib/leads).
 * Ações: `components/lp/acoes` (primária, secundária, terciária).
 *
 * Os componentes ainda moram em components/lab/: promovê-los para fora do
 * laboratório é uma mudança de pasta, não de visual.
 */
/**
 * O formulário só aparece quando o recebimento está configurado: banco para
 * guardar e canal para avisar (`leadsProntos`, lib/leads/config.ts). Sem
 * isso a alternativa fica fora da página e o encerramento é só a conversa —
 * um formulário que não entrega seria um retorno falso. Lido no build: ligar
 * as variáveis na Vercel pede um novo deploy.
 */
const FORMULARIO = leadsProntos();

/**
 * As duas fontes da primeira dobra que o layout raiz não pré-carrega: o
 * subtítulo e a nota (Satoshi 500) e os botões (Satoshi 700). Sem isso elas
 * só eram descobertas pelo CSS e trocavam depois da primeira pintura — no
 * tablet, a troca do subtítulo empurrava botões e cena (CLS 0,027, medido em
 * 2026-12-10). Já eram baixadas antes do LCP; aqui só chegam mais cedo. Vale
 * só para esta rota (o layout raiz é do site inteiro).
 */
const FONTES_DA_DOBRA = ["/fonts/Satoshi-500.woff2", "/fonts/Satoshi-700.woff2"];

export default function LandingPage() {
  for (const href of FONTES_DA_DOBRA) preload(href, { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  return (
    /* `site-home` mantém o fundo do <body> na base da paleta (globals.css). */
    <div className={`site-home ${s.pagina}`}>
      <JsonLd data={DADOS_ESTRUTURADOS} />
      <a href="#conteudo" className={s.pular}>
        Pular para o conteúdo
      </a>
      {/* `tabIndex={-1}`: o link "Pular para o conteúdo" leva o foco, não só a rolagem.
          A hero fica dentro do <main>: é ela que tem o h1. */}
      <main id="conteudo" tabIndex={-1} className={s.main}>
        <div id="top">
          <HeroCena />
        </div>
        <FaixaProva />
        <div id="projetos" className={s.ancora}>
          <AFaixas secao="projetos" />
        </div>
        <EditorialVoices cena />
        <div id="investimento" className={s.ancora}>
          <InvestimentoExemplos />
        </div>
        <ArchitecturalContrast secao="percepcao" />
        <EditorialTechnology secao="anatomia" enxuta />
        <div id="processo" className={s.ancora}>
          <EditorialMasonry secao="processo" />
        </div>
        <div id="perguntas" className={s.ancora}>
          <EssentialClarity secao="perguntas" />
        </div>
        <div id="orcamento" className={s.ancora}>
          <FinalStatementV3 secao="contato" formulario={FORMULARIO} />
        </div>
      </main>
      <BarraMobile />
    </div>
  );
}
