/**
 * Projetos da seção 03 "Engineered Exhibition". Só projetos e textos reais:
 * descrições aprovadas no briefing de 2026-12-04, mídias da biblioteca
 * `landing-media` (capturas dos próprios sites), recodificadas em
 * public/lab/projetos. Poster de cada vídeo = primeiro quadro dele, para a
 * troca imagem → vídeo não ter salto.
 *
 * **Toda peça abre na home do cliente.** A primeira versão mostrava páginas
 * internas — a vitrine de linhas da Machado e o "Destaques" da Nord, este
 * capturado meio-rolagem, com a legenda fatiada ao meio. Quem chega aqui está
 * julgando se o site é bom: tem que ver a porta de entrada, bem enquadrada.
 * As capturas das homes já existiam (foram feitas para o protótipo da hero).
 *
 * O que saiu de cena está em `landing-media/projetos/fora-de-uso/` (fora do
 * git, no disco): a vitrine de linhas da Machado em vídeo e o acordeão de
 * destaques da Nord. São material bom no lugar errado — podem voltar como um
 * segundo tempo da peça, depois da home. O script que recortava os botões do
 * cliente dessas capturas está em `scripts/crop-lp-media.py` no commit
 * `2e1aaf8`; nas capturas das homes os botões aparecem em escala pequena,
 * dentro de uma tela desenhada, e leem como parte do que está sendo mostrado.
 *
 * Ressalvas registradas na biblioteca:
 * - Machado: as capturas são da versão `feat/integracao-nov`, ainda não
 *   publicada no domínio (03/12). Por isso `site` fica vazio: mostrar uma
 *   tela e entregar outra no clique desmontaria a prova que o link dá.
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

/** O que toda peça da exposição tem, com ou sem site no ar. */
export interface Project {
  /** Âncora no documento (o índice do cabeçalho aponta para cá). */
  id: string;
  /** Slug canônico do projeto, o mesmo de `data/cases.ts`. Vai no evento. */
  slug: string;
  index: string;
  name: string;
  category: string;
  description: string;
  /**
   * Endereço do site no ar, sem protocolo. Vazio enquanto não houver um
   * endereço que mostre o mesmo site das capturas — um link que entrega
   * outra coisa é pior que link nenhum.
   */
  site?: string;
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
  slug: "machado-plataformas",
  index: "01",
  name: "Machado Plataformas",
  category: "Site institucional · Indústria",
  description:
    "Uma presença digital construída para transmitir a robustez de uma empresa industrial e facilitar novas conexões comerciais.",
  /** Sem link: o domínio no ar ainda serve a versão anterior (ver topo). */
  site: undefined,
  /** A primeira tela da home, no computador. */
  desktop: {
    src: `${P}/machado-home-desktop.webp`,
    width: 1920,
    height: 1200,
    alt: "Primeira tela da home da Machado Plataformas no computador",
  } satisfies Media,
  /** A mesma home no celular, sobreposta à tela do computador. */
  phone: {
    src: `${P}/machado-home-phone.webp`,
    width: 520,
    height: 1125,
    alt: "Home da Machado Plataformas no celular",
  } satisfies Media,
  /** No celular a composição é só o aparelho, em pé e inteiro. */
  mobile: {
    src: `${P}/machado-home-mobile.webp`,
    width: 780,
    height: 1420,
    alt: "Home da Machado Plataformas no celular",
  } satisfies Media,
};

export const NORD = {
  id: "projeto-nord-arch",
  slug: "nord-arch",
  index: "02",
  name: "Nord Arch",
  category: "Projeto autoral · Arquitetura",
  site: "nord-arch.vercel.app",
  description:
    "Uma exploração autoral que traduz a sofisticação da arquitetura em uma experiência digital de alto padrão.",
  /**
   * A primeira tela da home. Substituiu o vídeo do acordeão de "Destaques":
   * aquela captura pegava a seção meio-rolagem, com a legenda das casas
   * cortada ao meio pela borda do quadro.
   */
  desktop: {
    src: `${P}/nord-home-desktop.webp`,
    width: 1120,
    height: 700,
    alt: "Primeira tela da home do site Nord Arch no computador",
  } satisfies Media,
  mobile: {
    src: `${P}/nord-pleat-mobile.webp`,
    width: 520,
    height: 1126,
    alt: "Página do projeto Pleat House no site Nord Arch, no celular",
  } satisfies Media,
};

export const ZION = {
  id: "projeto-zion",
  slug: "zion-guinchos",
  index: "03",
  name: "Zion Guinchos",
  category: "Landing page · Guincho 24h",
  site: "zionguinchos.com.br",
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
