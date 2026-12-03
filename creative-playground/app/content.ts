/** Copy V1.2 da hero, literal. Não editar sem aprovação (COPYWRITING.md, seção 01). */
export const heroCopy = {
  eyebrow: 'CRIAÇÃO DE SITES PROFISSIONAIS',
  title: ['Um site à altura', 'do que você construiu.'],
  description: 'Desenvolvemos sites personalizados que valorizam sua empresa, fortalecem sua credibilidade e facilitam a conquista de novos clientes.',
  action: 'Solicitar orçamento',
  note: 'Design sob medida. Sem templates. Atendimento direto.',
  /** A mesma microcopy, quebrada só entre frases no layout. */
  noteParts: ['Design sob medida.', 'Sem templates.', 'Atendimento direto.'],
};

export const variants = {
  a: {
    name: 'Editorial',
    description: 'A manchete atravessa a grade. A oferta e a ação ficam ao lado da primeira dobra inteira do site da Zion, sem recorte.',
  },
  c: {
    name: 'Capa em perspectiva',
    description: 'Machado Plataformas como capa: a home publicada inteira vira um plano inclinado que nasce da dobra, com a etiqueta do projeto ao lado.',
  },
  c2: {
    name: 'Capa em perspectiva · refinada',
    description: 'A composição da C com mais direção: linhas de construção da própria perspectiva ligam a peça ao texto, queda atmosférica no plano, fundo com matéria, etiqueta editorial e CTA com acabamento.',
  },
  'c2-reveal': {
    name: 'C2 · motion · Engineered Reveal',
    description: 'A C2 em movimento. Estrutura, wireframe e interface reais do mesmo projeto se constroem dentro da folha inclinada, em registro.',
  },
  'c2-living': {
    name: 'C2 · motion · Living Website',
    description: 'A C2 em movimento. Percurso lento pela home publicada do Machado dentro da folha, com paradas por seção e câmera discreta.',
  },
  'c2-layers': {
    name: 'C2 · motion · Layered Experience',
    description: 'A C2 em movimento. O cabeçalho fixo do site se descola como camada real; respiração lenta, parallax de baixa amplitude e separação ao rolar.',
  },
  'seq-editorial': {
    name: 'Exhibition Sequence · editorial',
    description: 'Hero em três atos com planos chapados na grade: a primeira dobra do Machado, uma coleção curada de três peças com legendas, e a composição final com a protagonista e uma peça de apoio.',
  },
  'seq-cinema': {
    name: 'Exhibition Sequence · cinematográfica',
    description: 'Hero em três atos sobre a mesa inclinada da C2: a câmera recua para revelar a coleção em profundidade e volta para a composição final.',
  },
  d: {
    name: 'Capa exposta',
    description: 'Machado Plataformas como peça central, de frente: primeira dobra ampla, uma segunda seção do mesmo site ao fundo e a etiqueta do projeto sobreposta.',
  },
  b: {
    name: 'Registro',
    description: 'O site da Zion ocupa a grade inteira, registrado às mesmas colunas da página. A coluna de texto do site aparece como grid medido no desktop e como wireframe no celular, camadas reais da mesma captura.',
  },
};

/**
 * Geometria em pixels CSS da captura 1440×900, extraída de 05-assets/<projeto>/desktop/geometry.json.
 * `container` permite alinhar a grade do site à grade da página (Hero B).
 * `panel` (coluna de texto) e `rail` (faixa inferior) são retângulos [x, y, w, h] que seguem limites reais do DOM.
 */
export const projects = {
  'zion-guinchos': {
    name: 'Zion Guinchos',
    kind: 'Serviços · Landing page',
    internal: false,
    container: { left: 64, width: 1312 },
    panel: [0, 88, 560, 720],
    rail: [0, 808, 1440, 92],
  },
  'machado-plataformas': {
    name: 'Machado Plataformas',
    kind: 'Indústria · Site institucional · prévia interna',
    internal: true,
    container: null,
    panel: [0, 100, 740, 800],
    rail: null,
  },
} as const;

/** Etiqueta da capa. Nome e tipo V1.2 (Indústria · Site institucional); ano de data/cases.ts (case publicado). */
export const cover = {
  name: 'Machado Plataformas',
  year: '2025',
  type: 'Site institucional',
  sector: 'Indústria',
  base: '/fixtures/machado-capa',
};

export type Variant = keyof typeof variants;
export type Project = keyof typeof projects;
