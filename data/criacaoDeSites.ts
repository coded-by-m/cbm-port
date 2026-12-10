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
 * - Voz: a copy aprovada em 2026-12-09 fala em primeira pessoa do plural
 *   ("desenvolvemos"). Textos anteriores em "eu" só mudam com aprovação.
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

/**
 * Título e descrição aprovados em 2026-12-09 (Final Refinement V3, decisão
 * 09), ao pé da letra. O título é ABSOLUTO: a página o declara com
 * `title: { absolute }` para o `template` do layout raiz não acrescentar
 * "· Coded by M" por cima do "| Coded by M" aprovado.
 */
export const META = {
  title: "Criação de Sites Profissionais | Coded by M",
  description:
    "Sites institucionais e landing pages sob medida. Design exclusivo, desenvolvimento personalizado e atendimento direto em todo o Brasil. Solicite seu orçamento.",
  /** Texto alternativo da imagem social (public/og/criacao-de-sites.jpg). */
  ogAlt: "Um site à altura do que você construiu. Coded by M: criação de sites profissionais.",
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
  /* Eyebrow da hero em cena (Final Production Pass, 2026-12-10): nomeia o
     serviço acima do título. Em caixa alta só pelo CSS — o leitor de tela lê
     a frase normal. */
  eyebrow: "Criação de sites profissionais",
  place: "Florianópolis, com atendimento em todo o Brasil",
  headline: "Um site à altura do que você construiu.",
  /* Subheadline aprovada em 2026-12-09 (Final Refinement V3, decisão 01).
     É a única linha do hero que mudou; a voz passa a ser "nós". */
  sub: "Desenvolvemos sites personalizados que valorizam sua empresa, fortalecem sua credibilidade e facilitam a conquista de novos clientes.",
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
