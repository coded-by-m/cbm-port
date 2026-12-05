/**
 * Hero "Digital Exhibition": as peças e a coreografia dos 3 atos.
 *
 * Tudo que a sequência faz está aqui, como dado: cada peça tem uma pose por
 * ato (posição do centro em fração do palco, escala, rotação, profundidade).
 * O componente só interpola entre as poses. Trocar uma peça ou ajustar um
 * enquadramento é editar este arquivo, não o código de animação.
 */

export type PieceId = "main" | "second" | "phone";
export type Variant = "editorial" | "cinematica";
export type Breakpoint = "desktop" | "mobile";

export interface Piece {
  id: PieceId;
  src: string;
  /** Largura e altura do arquivo (o aspecto da placa vem daqui). */
  width: number;
  height: number;
  alt: string;
  /** Rótulo de catálogo, visível só no ato 2 (a coleção). */
  tag: string;
  /** Largura base em fração da largura do palco. */
  base: Record<Breakpoint, number>;
}

export interface Pose {
  /** Centro em fração do palco (0..1). */
  x: number;
  y: number;
  /** Escala sobre a largura base. */
  s: number;
  rx?: number;
  ry?: number;
  /** Profundidade em px (só na variante cinematográfica). */
  z?: number;
  o?: number;
  /** Ordem de empilhamento na variante editorial (plana). */
  zi?: number;
}

export type Poses = Record<PieceId, Pose>;

export interface Choreography {
  /** Pose de partida de cada peça, antes de ela entrar. */
  from: Poses;
  /** Fim dos atos 1, 2 e 3. */
  acts: [Poses, Poses, Poses];
}

const DIR = "/lab/hero-exhibition";

export const PIECES: Piece[] = [
  {
    id: "main",
    src: `${DIR}/machado-desktop.webp`,
    width: 1920,
    height: 1200,
    alt: "Site da Machado Plataformas, nova versão: primeira tela no computador",
    tag: "01  Machado Plataformas",
    base: { desktop: 0.8, mobile: 0.84 },
  },
  {
    id: "second",
    src: `${DIR}/zion-desktop.webp`,
    width: 1920,
    height: 1200,
    alt: "Site da Zion Guinchos: primeira tela no computador",
    tag: "02  Zion Guinchos",
    base: { desktop: 0.8, mobile: 0.84 },
  },
  {
    id: "phone",
    src: `${DIR}/machado-mobile.webp`,
    width: 780,
    height: 1420,
    alt: "Site da Machado Plataformas no celular",
    tag: "03  Machado, celular",
    base: { desktop: 0.19, mobile: 0.27 },
  },
];

/** Legenda da régua de rodapé em cada ato. */
export const CAPTIONS: [string, string][] = [
  ["Em exibição", "Machado Plataformas · site institucional, nova versão"],
  ["Seleção", "Machado Plataformas · Zion Guinchos"],
  ["Em exibição", "Machado Plataformas · site institucional"],
];

/* ------------------------------------------------------------------ */
/* Editorial: plano, ortogonal, composição de página de revista.       */
/* As três peças formam um triângulo no ato 2; no 3 a Machado assume.  */
/* ------------------------------------------------------------------ */

const EDITORIAL_DESKTOP: Choreography = {
  from: {
    main: { x: 0.52, y: 0.54, s: 1.22, zi: 3 },
    second: { x: 0.78, y: 0.68, s: 0.6, o: 0, zi: 1 },
    phone: { x: 0.14, y: 0.8, s: 1.04, o: 0, zi: 4 },
  },
  acts: [
    {
      main: { x: 0.52, y: 0.5, s: 1.18, zi: 3 },
      second: { x: 0.78, y: 0.68, s: 0.6, o: 0, zi: 1 },
      phone: { x: 0.14, y: 0.8, s: 1.04, o: 0, zi: 4 },
    },
    {
      main: { x: 0.36, y: 0.33, s: 0.7, zi: 3 },
      second: { x: 0.74, y: 0.66, s: 0.62, zi: 2 },
      phone: { x: 0.14, y: 0.7, s: 1.04, zi: 4 },
    },
    {
      main: { x: 0.53, y: 0.5, s: 1.02, zi: 3 },
      second: { x: 0.8, y: 0.18, s: 0.42, zi: 1 },
      phone: { x: 0.15, y: 0.66, s: 1.04, zi: 4 },
    },
  ],
};

const EDITORIAL_MOBILE: Choreography = {
  from: {
    main: { x: 0.5, y: 0.52, s: 1.04, zi: 3 },
    second: { x: 0.78, y: 0.7, s: 0.56, o: 0, zi: 1 },
    phone: { x: 0.84, y: 0.62, s: 0.82, o: 0, zi: 4 },
  },
  acts: [
    {
      main: { x: 0.5, y: 0.5, s: 1, zi: 3 },
      second: { x: 0.78, y: 0.7, s: 0.56, o: 0, zi: 1 },
      phone: { x: 0.84, y: 0.62, s: 0.82, o: 0, zi: 4 },
    },
    {
      main: { x: 0.34, y: 0.3, s: 0.62, zi: 3 },
      second: { x: 0.6, y: 0.72, s: 0.6, zi: 2 },
      phone: { x: 0.86, y: 0.5, s: 0.78, zi: 4 },
    },
    {
      main: { x: 0.43, y: 0.5, s: 0.94, zi: 3 },
      second: { x: 0.8, y: 0.16, s: 0.42, zi: 1 },
      phone: { x: 0.84, y: 0.6, s: 0.8, zi: 4 },
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Cinematográfica: o mesmo roteiro em profundidade. A Machado chega    */
/* do fundo, as peças se escalonam como camadas e voltam a se assentar. */
/* ------------------------------------------------------------------ */

const CINE_DESKTOP: Choreography = {
  from: {
    main: { x: 0.54, y: 0.5, s: 1.16, ry: -34, rx: 10, z: -700, o: 0 },
    second: { x: 0.82, y: 0.3, s: 0.8, ry: -30, rx: 4, z: -900, o: 0 },
    phone: { x: 0.12, y: 0.78, s: 1, ry: -30, rx: 4, z: 420, o: 0 },
  },
  acts: [
    {
      main: { x: 0.52, y: 0.5, s: 1.16, ry: -16, rx: 6, z: 0 },
      second: { x: 0.82, y: 0.3, s: 0.8, ry: -30, rx: 4, z: -900, o: 0 },
      phone: { x: 0.12, y: 0.78, s: 1, ry: -30, rx: 4, z: 420, o: 0 },
    },
    {
      main: { x: 0.47, y: 0.5, s: 0.9, ry: -30, rx: 5, z: -160 },
      second: { x: 0.8, y: 0.34, s: 0.84, ry: -30, rx: 5, z: -520 },
      phone: { x: 0.15, y: 0.66, s: 1.08, ry: -30, rx: 5, z: 160 },
    },
    {
      main: { x: 0.54, y: 0.5, s: 1.04, ry: -12, rx: 4, z: 0 },
      second: { x: 0.84, y: 0.2, s: 0.6, ry: -12, rx: 4, z: -380 },
      phone: { x: 0.15, y: 0.66, s: 1.06, ry: -12, rx: 4, z: 120 },
    },
  ],
};

const CINE_MOBILE: Choreography = {
  from: {
    main: { x: 0.5, y: 0.5, s: 1, ry: -30, rx: 10, z: -600, o: 0 },
    second: { x: 0.74, y: 0.3, s: 0.66, ry: -26, rx: 4, z: -800, o: 0 },
    phone: { x: 0.86, y: 0.66, s: 0.82, ry: -26, rx: 4, z: 300, o: 0 },
  },
  acts: [
    {
      main: { x: 0.5, y: 0.5, s: 1, ry: -14, rx: 6, z: 0 },
      second: { x: 0.74, y: 0.3, s: 0.66, ry: -26, rx: 4, z: -800, o: 0 },
      phone: { x: 0.86, y: 0.66, s: 0.82, ry: -26, rx: 4, z: 300, o: 0 },
    },
    {
      main: { x: 0.4, y: 0.46, s: 0.78, ry: -26, rx: 5, z: -120 },
      second: { x: 0.68, y: 0.3, s: 0.66, ry: -26, rx: 5, z: -460 },
      phone: { x: 0.85, y: 0.56, s: 0.8, ry: -26, rx: 5, z: 120 },
    },
    {
      main: { x: 0.44, y: 0.5, s: 0.94, ry: -10, rx: 4, z: 0 },
      second: { x: 0.82, y: 0.18, s: 0.44, ry: -10, rx: 4, z: -340 },
      phone: { x: 0.85, y: 0.6, s: 0.8, ry: -10, rx: 4, z: 100 },
    },
  ],
};

export const CHOREOGRAPHY: Record<Variant, Record<Breakpoint, Choreography>> = {
  editorial: { desktop: EDITORIAL_DESKTOP, mobile: EDITORIAL_MOBILE },
  cinematica: { desktop: CINE_DESKTOP, mobile: CINE_MOBILE },
};

/** Fim de cada ato na linha do tempo (s). A sequência inteira dura ~5,2 s. */
export const ACT_END = [1.6, 3.45, 5.2] as const;

/** Chave de sessão: quem já viu a sequência recebe o estado final direto. */
export const SESSION_KEY = "cbm:hero-exhibition-seen";
