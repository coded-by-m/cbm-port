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
import { PUBLIC_DEADLINE, PUBLIC_PRICE, PUBLIC_SCOPE } from "@/data/servicePages";

/** Endereço da landing. Os antigos `/lp/*` redirecionam para cá (next.config.js). */
export { LANDING_PAGE_PATH, LANDING_PATH } from "@/lib/site";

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
  ogAlt: "Seu site, um nível acima da concorrência. Coded by M: criação de sites profissionais, com o site da Machado Plataformas no monitor e no celular.",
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
  /* 2026-12-11 (preparação do tráfego pago): o título diz o que o anúncio
     prometeu ("um nível acima da concorrência") e o subtítulo responde, na
     primeira dobra, as três perguntas de quem vem da busca: o quê, em quanto
     tempo e a partir de quanto. Antes: "Um site à altura do que você
     construiu." / "Desenvolvemos sites personalizados que valorizam…". */
  headline: "Site profissional que coloca sua empresa um nível acima da concorrência.",
  headlineMobile: ["Seu site,", "um nível acima", "da concorrência."],
  sub: "Sites institucionais sob medida, prontos em cerca de 20 dias úteis, a partir de R$ 1.500. Você fala direto com quem desenvolve.",
  cta: "Solicitar orçamento",
  ctaNote: "Abre o WhatsApp com a mensagem pronta. Valor e prazo fechados antes de começar.",
  /** Quem já tem site (2027-01-01): o anúncio promete a avaliação gratuita. */
  avaliacao: "Já tem site? Avaliamos de graça.",
  /**
   * Hierarquia de ações (2026-12-09): o secundário explora o portfólio; o
   * terciário é o atalho para o investimento. `id` = `data-cm-cta` (medição;
   * os ids não mudaram, para a série histórica continuar).
   */
  /* 2026-12-11 (preparação do tráfego pago): o investimento vira o botão
     secundário e rola até a seção Investimento; os projetos descem para o
     link complementar. Os ids acompanham cada ação, não a posição. */
  secundario: { href: "#investimento", label: "Ver investimento", id: "lp-hero-investimento" },
  terciario: { href: "#projetos", label: "Conhecer projetos", id: "lp-hero-projetos" },
  /** Cliente do palco: o único com resultado medido. */
  figureSlug: "machado-plataformas",
} as const;

/**
 * Abertura para quem pesquisa "landing page" (opção A do wireframe,
 * 2026-12-29), em `/criacao-de-sites/landing-page`. Só o texto muda; as ações,
 * a cena e o resto da página são os mesmos. Preço e prazo vêm das constantes.
 */
export const HERO_LANDING = {
  eyebrow: "Criação de landing pages",
  /** Uma linha por parte no computador; a mais larga cabe em 19,04 corpos. */
  partes: ["Landing page feita para", "transformar visita", "em contato."],
  headlineMobile: ["Landing page", "para transformar", "visita em contato."],
  sub: `Uma página sob medida, pronta em cerca de ${PUBLIC_DEADLINE.landing}, a partir de ${PUBLIC_PRICE.landing.display.replace(" ", "\u00a0")}. Você fala direto com quem desenvolve.`,
} as const;

export const META_LANDING = {
  title: "Criação de Landing Pages | Coded by M",
  description: `Landing page sob medida a partir de ${PUBLIC_PRICE.landing.display}, pronta em cerca de ${PUBLIC_DEADLINE.landing}. Design exclusivo e atendimento direto em todo o Brasil. Solicite seu orçamento.`,
} as const;

/**
 * Faixa de prova logo abaixo da hero (2026-12-11, preparação do tráfego
 * pago). A nota é a média publicada no perfil do Google; o número de
 * avaliações ficou de fora por decisão do Matheus. O selo de PageSpeed foi
 * retirado pelo mesmo motivo: só entra o que ele confirmou.
 */
export const PROVA = {
  nota: "5,0",
  google: "5,0 no Google",
  presenca: "Sites no ar em SC e no Brasil",
  /** Quem faz, dito logo abaixo da hero (2026-12-28). Fonte: ABOUT.founder. */
  autor: "Design e código por Matheus Mendes",
} as const;

/**
 * Seção Investimento (2026-12-11, preparação do tráfego pago), logo depois
 * dos depoimentos: quem vem do anúncio quer saber quanto custa antes de
 * qualquer outra coisa.
 *
 * NADA AQUI É NOVO. Preço: `PUBLIC_PRICE` (o mesmo do site inteiro). Prazos:
 * `PRAZO` das perguntas. Pagamento: a resposta 02 do FAQ, literal. Os
 * inclusos são o que o FAQ já afirma para todo projeto (respostas 09 e 10)
 * e a seção 05 ("Sem modelos prontos"; velocidade, acessibilidade, buscas).
 * O painel de resultados entra em todo projeto (Matheus, 2026-12-28).
 *
 * "Para quem é" mora aqui, numa linha por segmento, em vez de ser uma seção
 * à parte: qualifica quem está prestes a ver o preço sem somar outra tela.
 */
export const INVESTIMENTO = {
  eyebrow: "Investimento",
  headline: "Quanto custa, quanto tempo leva e o que vem junto.",
  paraQuem: {
    rotulo: "Para quem é",
    segmentos: [
      { nome: "Clínicas e estética", linha: "Para passar confiança antes da primeira consulta." },
      { nome: "Prestadores de serviço", linha: "Para mostrar o serviço com clareza e receber o contato no WhatsApp." },
      { nome: "Indústria", linha: "Para apresentar a fábrica, os produtos e a capacidade técnica." },
    ],
  },
  /** Quem já tem site (faixa sempre visível, opção B do wireframe, 2026-12-28). */
  redesign: {
    titulo: "Já tem um site?",
    texto: "Avaliamos o atual de graça e mostramos o que pode melhorar.",
    cta: "Avaliar meu site",
  },
  inclusoRotulo: "Incluso nos dois",
  inclusos: [
    "Design criado do zero, sem modelo pronto",
    "Velocidade, acessibilidade e SEO técnico",
    "Domínio e hospedagem no primeiro ano",
    "Configuração e publicação do site",
    PUBLIC_SCOPE.rodadas,
    "60 dias para ajustes pontuais depois da entrega",
    "Coded Insights, o painel de resultados do seu site",
  ],
  /**
   * O que pesa na hora de ver o preço, em uma linha cada (2026-12-17). As
   * respostas completas ficam só no FAQ (02 e 04); antes a seção repetia as
   * perguntas inteiras.
   */
  condicoes: [
    /* CONTRATO_NF (data/servicePages.ts), confirmado em 2026-11-16. */
    { nome: "Contrato", texto: "Em todo projeto, com nota fiscal." },
    { nome: "Pagamento", texto: "Pix, débito ou cartão em até 6 vezes sem juros." },
    { nome: "Mensalidade", texto: "Nenhuma obrigatória. Suporte e atualizações são opcionais." },
    { nome: "Redesign", texto: "Sob avaliação. A análise do site atual é gratuita." },
  ],
  /** O texto vem da resposta 02 do FAQ (`PERGUNTAS`), lido pelo componente. */
  pagamentoRotulo: "Formas de pagamento",
  nota: "Mais páginas, integrações ou produção de conteúdo mudam o valor. Tudo é fechado na proposta, antes de começar.",
} as const;
