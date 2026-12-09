/**
 * Copy da landing comercial `/criacao-de-sites` que não pertence a uma
 * seção só: endereço, metadados, a mensagem do WhatsApp e a abertura.
 *
 * A landing é montada com as oito seções aprovadas no /lab (ver
 * `app/criacao-de-sites/page.tsx`); cada seção guarda a própria copy ao
 * lado do componente (`components/lab/<seção>/dados.ts`). A versão de
 * 2026-11-17 deste arquivo, com a copy da landing anterior inteira, saiu
 * junto com ela em 2026-12-08.
 *
 * Regras:
 * - Só entra o que está confirmado.
 * - Primeira pessoa do singular: quem fala é o Matheus.
 * - Sem jargão: o comprador é dono de empresa, não desenvolvedor.
 */

import { WA_LANDING } from "@/lib/contact";

/** Endereço da landing. Os antigos `/lp/*` redirecionam para cá (next.config.js). */
export const LANDING_PATH = "/criacao-de-sites";

/**
 * Mensagem dos CTAs de orçamento. A fonte é `WA_LANDING` (lib/contact.ts):
 * todas as mensagens da landing moram lá. A origem da campanha, quando
 * existe, é anexada no clique (lib/campaign.ts).
 */
export const WA_MESSAGE = WA_LANDING.orcamento;

/* ── Metadados ───────────────────────────────────────────────────────────── */

export const META = {
  // Sem sufixo: o `template` do layout raiz acrescenta "· Coded by M".
  title: "Criação de sites para empresas",
  description:
    "Sites institucionais e landing pages sob medida, desenhados e programados por Matheus Mendes em Florianópolis. Sites de clientes no ar para conferir. Orçamento pelo WhatsApp.",
};

/* ── Abertura (seção 01) ─────────────────────────────────────────────────── */

/**
 * Direção de copy aprovada pelo Matheus em 2026-12-08. A hipótese de
 * posicionamento é a mesma de sempre, "um site à altura da empresa", agora
 * dita de uma vez no título.
 */
export const HERO = {
  /** O que é vendido e onde, antes do título. */
  kicker: "Criação de sites e landing pages sob medida",
  place: "Florianópolis, com atendimento em todo o Brasil",
  headline: "Um site à altura do que você construiu.",
  sub: "Desenvolvo sites institucionais e landing pages sob medida para empresas que já fazem um bom trabalho no mundo real, mas ainda não mostram isso com a mesma força no digital.",
  /** Rótulo da ilha do CTA. */
  ctaEyebrow: "Fale direto comigo",
  cta: "Solicitar orçamento",
  ctaNote: "Abre o WhatsApp com a mensagem pronta. Valor e prazo fechados antes de começar.",
  /**
   * Hierarquia de ações (2026-12-09): o secundário explora o portfólio; o
   * terciário é o atalho para o investimento. `id` = `data-cm-cta` (medição;
   * os ids não mudaram, para a série histórica continuar).
   */
  secundario: { href: "#projetos", label: "Conhecer projetos", id: "lp-hero-projetos" },
  terciario: { href: "#investimento", label: "Ver investimento", id: "lp-hero-investimento" },
  /** Cliente do palco: o único com resultado medido. */
  figureSlug: "machado-plataformas",
} as const;
