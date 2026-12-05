/**
 * Hero "Aparelho": a cena e os três estados, como dado.
 *
 * Um único ambiente: aparelhos sobre uma superfície grafite, uma luz-chave
 * de cima à esquerda e uma câmera. Os estados mudam só a câmera, o
 * enquadramento e quais aparelhos estão em cena (nunca a luz nem o chão):
 *
 *   1. Digital Exhibition — monitor e celular, a Machado nova como peça única;
 *   2. Digital Collection — entram os tablets com outros projetos reais;
 *   3. Final Composition — um protagonista (o monitor) e dois apoios.
 *
 * O mundo tem origem no centro da tela do monitor. O componente escala o
 * mundo para o palco e só interpola entre os estados.
 */

export type Breakpoint = "desktop" | "mobile";

/** Pose de um objeto no mundo. Rotação em graus, posição em unidades. */
export interface Pose {
  x: number;
  y: number;
  z: number;
  rx?: number;
  ry?: number;
  rz?: number;
  s?: number;
}

export interface Cam {
  rx: number;
  ry: number;
}

/** Enquadramento: desloca (fração do palco) e escala o mundo inteiro. */
export interface Rig {
  x: number;
  y: number;
  s: number;
}

const DIR = "/lab/hero-exhibition";
const P = `${DIR}/planes`;

/* ---------------- Copy aprovada (Master V1.2, COPYWRITING · 01 Hero) ---------------- */

export const COPY = {
  eyebrow: "Criação de sites profissionais",
  h1: "Um site à altura do que você construiu.",
  sub: "Desenvolvemos sites personalizados que valorizam sua empresa, fortalecem sua credibilidade e facilitam a conquista de novos clientes.",
  cta: "Solicitar orçamento",
  micro: "Design sob medida. Sem templates. Atendimento direto.",
} as const;

/* ---------------- Medidas (unidades do mundo) ---------------- */

/*
 * Regra: a tela de todo aparelho tem o aspecto do arquivo que entra nela. O
 * `.shot` usa `object-fit: cover`, então qualquer diferença entre os dois é
 * recorte — o site aparece com as laterais comidas. A tela útil é
 * (w - 2*bezel) x (h - 2*bezel); as capturas no computador e no tablet são
 * 16:10 (1,6) e a do celular 520x1125 (0,4622).
 */
export const SCREEN_W = 820;
export const SCREEN_H = 512.5; // 16:10
export const BEZEL = 12;
export const BODY_W = SCREEN_W + BEZEL * 2;
export const BODY_H = SCREEN_H + BEZEL * 2;
export const BODY_D = 22;

/** Tampo da superfície (y), a partir do centro da tela do monitor. */
export const FLOOR_Y = BODY_H / 2 + 122;

/** A Machado nova: primeira tela (LCP) e a página inteira. */
export const MACHADO = {
  screen: `${DIR}/machado-screen.webp`,
  phone: `${DIR}/machado-phone.webp`,
};

/* ---------------- Aparelhos além do monitor ---------------- */

export type DeviceId = "phone" | "tabletUp" | "tabletFlat";

export interface Device {
  id: DeviceId;
  w: number;
  h: number;
  d: number;
  r: number;
  bezel: number;
  src: string;
  alt: string;
  /** Pé atrás do aparelho (os que ficam em pé). */
  stand?: boolean;
  /** Onde o aparelho fica no tampo. Os estados não o movem: só a câmera anda. */
  pose: Pose;
  /** De onde ele entra (e para onde sai) quando não está em cena. */
  off: Pose;
}

export const DEVICES: Device[] = [
  {
    id: "phone",
    /* 205x425 -> tela 189x409 = 0,4621, o aspecto da captura. Era 196 de
       largura, e aí o cover comia ~5% do site pelas laterais. */
    w: 205,
    h: 425,
    d: 10,
    r: 30,
    bezel: 8,
    src: MACHADO.phone,
    alt: "Site da Machado Plataformas no celular",
    stand: true,
    pose: { x: 570, y: FLOOR_Y - 210, z: 230, rx: 9, ry: 4 },
    off: { x: 570, y: FLOOR_Y - 210, z: 230, rx: 9, ry: 4 },
  },
  {
    id: "tabletUp",
    /* 560x362 -> tela 528x330 = 1,6 exato. Era 400 de altura (tela 1,435):
       o site da Nord entrava cortado dos dois lados. */
    w: 560,
    h: 362,
    d: 10,
    r: 26,
    bezel: 16,
    src: `${P}/nord-arch.webp`,
    alt: "Site da Nord Arch num tablet",
    stand: true,
    /* rx positivo: o topo recua, o aparelho se apoia para trás. */
    /* y = FLOOR_Y - (h/2 - 8): o aparelho encosta no tampo, 8 de afundamento. */
    pose: { x: -600, y: FLOOR_Y - 173, z: 110, rx: 15, ry: -4 },
    off: { x: -780, y: FLOOR_Y - 173, z: 40, rx: 15, ry: -4 },
  },
  {
    id: "tabletFlat",
    /* 620x399,5 -> tela 588x367,5 = 1,6 exato. Era 440 de altura (tela 1,441). */
    w: 620,
    h: 399.5,
    d: 10,
    r: 28,
    bezel: 16,
    src: `${P}/zion-guinchos.webp`,
    alt: "Site da Zion Guinchos num tablet",
    pose: { x: 90, y: FLOOR_Y - 6, z: 470, rx: 90, ry: -6 },
    off: { x: 90, y: FLOOR_Y - 6, z: 720, rx: 90, ry: -6 },
  },
];

/* ---------------- Os três estados ---------------- */

export type StateId = 1 | 2 | 3;

export interface SceneState {
  name: string;
  /** Legenda da régua de rodapé. */
  caption: [string, string];
  cam: Cam;
  /** Distância da câmera (perspective do palco). Menor = mais profundidade. */
  persp: number;
  rig: Record<Breakpoint, Rig>;
  /** Aparelhos em cena (o monitor está sempre). */
  show: DeviceId[];
}

export const STATES: Record<StateId, SceneState> = {
  1: {
    name: "Digital Exhibition",
    caption: ["Em exibição", "Machado Plataformas · site institucional, nova versão"],
    /* Mais baixa que a isométrica: o monitor ganha presença de produto. */
    cam: { rx: -21, ry: -34 },
    persp: 2600,
    rig: {
      desktop: { x: 0.2, y: -0.1, s: 0.645 },
      mobile: { x: 0.02, y: -0.275, s: 0.94 },
    },
    show: ["phone"],
  },
  2: {
    name: "Digital Collection",
    caption: ["Seleção", "Machado Plataformas · Nord Arch · Zion Guinchos"],
    /* A câmera sobe e recua: o tampo vira a vitrine da coleção. */
    cam: { rx: -31, ry: -40 },
    persp: 3400,
    rig: {
      desktop: { x: 0.24, y: -0.105, s: 0.545 },
      mobile: { x: 0.04, y: -0.27, s: 0.8 },
    },
    show: ["phone", "tabletUp", "tabletFlat"],
  },
  3: {
    name: "Final Composition",
    caption: ["Em exibição", "Machado Plataformas · do computador ao celular"],
    /* Um protagonista e dois apoios, de um ângulo mais perto e mais baixo. */
    cam: { rx: -17, ry: -45 },
    persp: 2400,
    rig: {
      desktop: { x: 0.22, y: -0.125, s: 0.585 },
      mobile: { x: 0.035, y: -0.28, s: 0.88 },
    },
    show: ["phone", "tabletFlat"],
  },
};

/** Escala-base do mundo para um palco W×H (1440×900 → 1). */
export function worldScale(bp: Breakpoint, W: number, H: number): number {
  return bp === "mobile" ? W / 1440 : Math.min(W / 1440, H / 900);
}

/* ---------------- Tempo (motion provisório, até os keyframes fecharem) ---------------- */

/** Chegada em cada estado (s). Total ~6,6 s. */
export const MARK = { s1: 1.6, s2: 4.2, s3: 6.6 } as const;

export const SESSION_KEY = "cbm:hero-device-seen";

/* ---------------- CSS do estado final (SSR) ---------------- */

/** Mesma ordem de transform que o GSAP escreve, para não haver salto. */
export function tf(p: Pose): string {
  return `translate(-50%, -50%) translate3d(${p.x}px, ${p.y}px, ${p.z}px) rotate(${p.rz ?? 0}deg) rotateY(${p.ry ?? 0}deg) rotateX(${p.rx ?? 0}deg) scale(${p.s ?? 1})`;
}
