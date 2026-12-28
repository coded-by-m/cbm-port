import { waLink } from "@/lib/contact";

/**
 * Os 3 serviços da Coded by M.
 *
 * Posicionamento (2026-06-05): CbM faz webdesign + websoftware. O leque
 * cobre desde Landing Pages até Aplicações Web (dashboards, sistemas).
 *
 * Dados normalizados pra UI homogênea: descrições com mesma estrutura
 * (3 frases curtas), includes com 5 items, indicado pra ~1.5 linhas.
 */

export type ServiceVariant = "landing" | "institutional" | "app";

export interface ServiceConfig {
  /** Identificador. Ex: "landing-pages". */
  slug: string;
  /** Numeração visível no card. */
  index: string;
  /** Variante visual da mini-scene 3D. */
  variant: ServiceVariant;
  /** Título do card (Panchang 700, 24-28px). */
  title: string;
  /** Descrição teaser (3 frases curtas no estado colapsado). */
  description: string;
  /** Bullets de deliverables no estado expandido (sempre 5 items). */
  includes: string[];
  /** Perfil de cliente indicado (1-2 linhas, expandido). */
  indicatedFor: string;
  /** Subject do mailto do CTA expandido. */
  mailSubject: string;
  /**
   * CTA do card: WhatsApp com a mensagem do serviço. `id` é o `data-cm-id`
   * do clique. Não inventar rota (`/aplicacoes-web` responde 404).
   */
  cta?: { href: string; label: string; id: string };
}

export const SERVICES: ServiceConfig[] = [
  {
    slug: "landing-pages",
    index: "01",
    variant: "landing",
    title: "Landing Pages",
    description:
      "Sites de conversão. Foco em uma única ação. Performance e clareza.",
    includes: [
      "Estratégia de conversão",
      "Copywriting persuasivo",
      "Design responsivo",
      "Painel de visitas próprio",
      "Deploy e handover",
    ],
    indicatedFor:
      "Empresas com produto único ou campanha específica que precisam de uma página focada em conversão.",
    mailSubject: "Interesse em Landing Page",
    cta: {
      href: waLink(
        "Olá! Vim pelo site da Coded by M e quero falar sobre uma landing page.",
      ),
      label: "Falar no WhatsApp",
      id: "services-landing-whatsapp",
    },
  },
  {
    slug: "sites-institucionais",
    index: "02",
    variant: "institutional",
    title: "Sites Institucionais",
    description:
      "Presença completa. Estrutura, autoridade, profundidade.",
    includes: [
      "Arquitetura de informação",
      "Até 5 páginas no valor inicial",
      "SEO técnico e performance",
      "Painel de visitas próprio",
      "CMS leve e handover",
    ],
    indicatedFor:
      "Empresas que querem presença sólida, comunicando autoridade, produtos e cultura.",
    mailSubject: "Interesse em Site Institucional",
    cta: {
      href: waLink(
        "Olá! Vim pelo site da Coded by M e quero falar sobre um site institucional.",
      ),
      label: "Falar no WhatsApp",
      id: "services-institucional-whatsapp",
    },
  },
  {
    slug: "aplicacoes-web",
    index: "03",
    variant: "app",
    title: "Aplicações Web",
    description:
      "Dashboards e sistemas. Software com interface refinada.",
    includes: [
      "Arquitetura de informação",
      "Design system próprio",
      "Componentes interativos",
      "Integração de APIs",
      "Performance e handover",
    ],
    indicatedFor:
      "Empresas com processos digitais, equipes que precisam de ferramentas internas, ou SaaS em formação.",
    mailSubject: "Interesse em Aplicação Web",
    cta: {
      href: waLink(
        "Olá! Vim pelo site da Coded by M e quero falar sobre uma aplicação web.",
      ),
      label: "Falar no WhatsApp",
      id: "services-aplicacoes-whatsapp",
    },
  },
];
