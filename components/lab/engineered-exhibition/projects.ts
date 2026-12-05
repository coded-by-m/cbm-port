/**
 * Projetos da seção 03 "Engineered Exhibition". Só projetos e textos reais:
 * descrições aprovadas no briefing de 2026-12-04, mídias da biblioteca
 * `landing-media` (capturas dos próprios sites), recodificadas em
 * public/lab/projetos. Poster de cada vídeo = primeiro quadro dele, para a
 * troca imagem → vídeo não ter salto.
 *
 * Ressalvas registradas na biblioteca:
 * - Machado: as capturas são da versão `feat/integracao-nov`, ainda não
 *   publicada no domínio (03/12).
 * - Nord Arch: projeto autoral; as fotografias de arquitetura são de
 *   terceiros (Divisare). Confirmar o direito de uso antes de ir ao ar.
 */

export interface Media {
  src: string;
  width: number;
  height: number;
  alt: string;
}

export interface Clip {
  video: string;
  poster: Media;
}

const P = "/lab/projetos";

export const COPY = {
  eyebrow: "Projetos selecionados",
  headline: "Diferentes empresas. Projetos à altura de cada uma.",
  ctaPrimary: "Solicitar orçamento",
  ctaSecondary: "Ver todos os projetos",
} as const;

export const MACHADO = {
  id: "projeto-machado",
  index: "01",
  name: "Machado Plataformas",
  category: "Site institucional · Indústria",
  description:
    "Uma presença digital construída para transmitir a robustez de uma empresa industrial e facilitar novas conexões comerciais.",
  /** Desktop: a vitrine fixada trocando Linha Leve → Média → Pesada. */
  clip: {
    video: `${P}/machado-vitrine.mp4`,
    poster: {
      src: `${P}/machado-vitrine-poster.webp`,
      width: 1920,
      height: 1200,
      alt: "Vitrine do site da Machado Plataformas mostrando a Linha Leve de plataformas para guincho",
    },
  } satisfies Clip,
  /** Celular: o painel de cada linha, na versão mobile do site. */
  lines: [
    { src: `${P}/machado-linha-leve.webp`, width: 780, height: 1046, alt: "Linha Leve no site mobile da Machado Plataformas" },
    { src: `${P}/machado-linha-media.webp`, width: 780, height: 998, alt: "Linha Média no site mobile da Machado Plataformas" },
    { src: `${P}/machado-linha-pesada.webp`, width: 780, height: 1046, alt: "Linha Pesada no site mobile da Machado Plataformas" },
  ] satisfies Media[],
};

export const NORD = {
  id: "projeto-nord-arch",
  index: "02",
  name: "Nord Arch",
  category: "Projeto autoral · Arquitetura",
  description:
    "Uma exploração autoral que traduz a sofisticação da arquitetura em uma experiência digital de alto padrão.",
  /** Desktop: o acordeão de projetos em destaque abrindo uma foto por vez. */
  clip: {
    video: `${P}/nord-destaques.mp4`,
    poster: {
      src: `${P}/nord-destaques-poster.webp`,
      width: 1280,
      height: 800,
      alt: "Seção de projetos em destaque do site Nord Arch, com fotografias de casas em acordeão",
    },
  } satisfies Clip,
  mobile: {
    src: `${P}/nord-pleat-mobile.webp`,
    width: 520,
    height: 1126,
    alt: "Página do projeto Pleat House no site Nord Arch, no celular",
  } satisfies Media,
};

export const ZION = {
  id: "projeto-zion",
  index: "03",
  name: "Zion Guinchos",
  category: "Landing page · Guincho 24h",
  description:
    "Uma landing page estratégica para conectar uma nova empresa de guinchos a pessoas que precisam de atendimento imediato.",
  desktop: {
    src: `${P}/zion-hero-desktop.webp`,
    width: 1280,
    height: 800,
    alt: "Primeira tela da landing page da Zion Guinchos no computador",
  } satisfies Media,
  /** Celular: a página inteira rolando, da primeira tela ao contato. */
  clip: {
    video: `${P}/zion-nav-mobile.mp4`,
    poster: {
      src: `${P}/zion-nav-mobile-poster.webp`,
      width: 420,
      height: 908,
      alt: "Landing page da Zion Guinchos no celular",
    },
  } satisfies Clip,
};

export const INDEX = [MACHADO, NORD, ZION].map(({ id, index, name }) => ({ id, index, name }));
