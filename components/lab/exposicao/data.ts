/**
 * Exposição de projetos — a matéria-prima das duas alternativas.
 *
 * Os textos comerciais são os aprovados no briefing de 2026-12-04 e não mudam
 * entre as alternativas: o que está em teste é a direção de arte, não a copy.
 *
 * Toda mídia aqui é captura real dos sites, recortada ou redimensionada em
 * `scripts/` a partir de `public/cases/*` e da biblioteca `landing-media`.
 * Recortar é enquadrar; nada foi redesenhado, recolorido ou recomposto.
 *
 * Ressalvas que seguem valendo:
 * - Machado: as capturas são da versão `feat/integracao-nov`, ainda não
 *   publicada no domínio. Por isso `site` fica vazio.
 * - Nord Arch: as fotografias de arquitetura são de terceiros (Divisare).
 *   Confirmar direito de uso antes de ir ao ar.
 * - Zion: existe UMA captura de tela do site (a home). Tudo que aparece dela
 *   é recorte desse mesmo quadro. Ver `FALTA_CAPTURAR`.
 */

const P = "/lab/exposicao";

export interface Media {
  src: string;
  width: number;
  height: number;
  alt: string;
}

export interface Projeto {
  id: string;
  slug: string;
  index: string;
  nome: string;
  categoria: string;
  descricao: string;
  /** Endereço sem protocolo. Vazio = sem link (ver ressalvas). */
  site?: string;
  /** Superfície cromática da peça: vem do próprio site do cliente. */
  superficie: { fundo: string; tinta: string; fio: string; nome: string };
  midias: Record<string, Media>;
  /** Dados reais lidos nas próprias capturas, para as réguas técnicas. */
  ficha: [string, string][];
}

export const COPY = {
  eyebrow: "Projetos selecionados",
  headline: "Diferentes empresas. Projetos à altura de cada uma.",
  ctaPrimary: "Solicitar orçamento",
  ctaSecondary: "Ver todos os projetos",
} as const;

export const MACHADO: Projeto = {
  id: "machado",
  slug: "machado-plataformas",
  index: "01",
  nome: "Machado Plataformas",
  categoria: "Site institucional · Indústria",
  descricao:
    "Uma presença digital construída para transmitir a robustez de uma empresa industrial e facilitar novas conexões comerciais.",
  site: undefined,
  superficie: { fundo: "#050505", tinta: "#f4f4f4", fio: "#2a2a2a", nome: "Preto de fábrica" },
  ficha: [
    ["Praça", "Palhoça · SC"],
    ["Entrega", "Site institucional"],
    ["Linhas", "Leve · Média · Pesada"],
  ],
  midias: {
    home: { src: `${P}/machado-home.webp`, width: 1760, height: 1100, alt: "Primeira tela da home da Machado Plataformas" },
    leve: { src: `${P}/machado-linha-leve-faixa.webp`, width: 1760, height: 1100, alt: "Página da linha leve da Machado Plataformas" },
    media: { src: `${P}/machado-linha-media-faixa.webp`, width: 1760, height: 1100, alt: "Página da linha média da Machado Plataformas" },
    feito: { src: `${P}/machado-feito-aqui.webp`, width: 1760, height: 1100, alt: "Seção “Feito aqui” do site da Machado Plataformas" },
    confianca: { src: `${P}/machado-confianca.webp`, width: 1760, height: 1100, alt: "Seção de avaliações de clientes do site da Machado Plataformas" },
    painelLeve: { src: `${P}/machado-painel-leve.webp`, width: 780, height: 1046, alt: "Painel da linha leve no site da Machado Plataformas" },
    painelMedia: { src: `${P}/machado-painel-media.webp`, width: 780, height: 998, alt: "Painel da linha média no site da Machado Plataformas" },
    painelPesada: { src: `${P}/machado-painel-pesada.webp`, width: 780, height: 1046, alt: "Painel da linha pesada no site da Machado Plataformas" },
    celular: { src: `${P}/machado-mobile.webp`, width: 780, height: 1420, alt: "Home da Machado Plataformas no celular" },
  },
};

export const NORD: Projeto = {
  id: "nord",
  slug: "nord-arch",
  index: "02",
  nome: "Nord Arch",
  categoria: "Projeto autoral · Arquitetura",
  descricao:
    "Uma exploração autoral que traduz a sofisticação da arquitetura em uma experiência digital de alto padrão.",
  site: "nord-arch.vercel.app",
  superficie: { fundo: "#e8e5dd", tinta: "#16160f", fio: "#c9c4b6", nome: "Mineral off-white" },
  ficha: [
    ["Praça", "Santa Catarina"],
    ["Entrega", "Projeto autoral"],
    ["Acervo", "Doze lugares"],
  ],
  midias: {
    home: { src: `${P}/nord-home.webp`, width: 1760, height: 1100, alt: "Primeira tela da home do site Nord Arch" },
    fotografia: { src: `${P}/nord-fotografia.webp`, width: 1760, height: 1100, alt: "Tira de fotografias de arquitetura no site Nord Arch" },
    marcenaria: { src: `${P}/nord-marcenaria.webp`, width: 1760, height: 1100, alt: "Seção de serviços do site Nord Arch" },
    lugar: { src: `${P}/nord-o-lugar.webp`, width: 1760, height: 1100, alt: "Seção “Primeiro o lugar. Depois o projeto.” do site Nord Arch" },
    doze: { src: `${P}/nord-doze-lugares.webp`, width: 1760, height: 1100, alt: "Índice de lugares do site Nord Arch" },
    celular: { src: `${P}/nord-mobile.webp`, width: 520, height: 1126, alt: "Página de projeto do site Nord Arch no celular" },
  },
};

export const ZION: Projeto = {
  id: "zion",
  slug: "zion-guinchos",
  index: "03",
  nome: "Zion Guinchos",
  categoria: "Landing page · Guincho 24h",
  descricao:
    "Uma landing page estratégica para conectar uma nova empresa de guinchos a pessoas que precisam de atendimento imediato.",
  site: "zionguinchos.com.br",
  superficie: { fundo: "#101010", tinta: "#f6f4f0", fio: "#2e2a26", nome: "Grafite e contraluz" },
  ficha: [
    ["Praça", "Palhoça · São José · Florianópolis"],
    ["Entrega", "Landing page"],
    ["Plantão", "24 horas, todos os dias"],
  ],
  midias: {
    home: { src: `${P}/zion-home.webp`, width: 1760, height: 1100, alt: "Landing page da Zion Guinchos no computador" },
    foto: { src: `${P}/zion-foto.webp`, width: 1240, height: 1008, alt: "Fotografia do guincho da Zion ao pôr do sol, na própria landing page" },
    tipo: { src: `${P}/zion-tipo.webp`, width: 720, height: 963, alt: "Chamada “Precisou de guincho? A Zion vai até você.” na landing page" },
    regua: { src: `${P}/zion-regua.webp`, width: 1760, height: 56, alt: "Régua de atendimento da landing page da Zion Guinchos" },
  },
  // o celular é vídeo; fica fora de `midias` porque tem poster
};

export const ZION_CLIPE = {
  video: `${P}/zion-mobile.mp4`,
  poster: { src: `${P}/zion-mobile-poster.webp`, width: 420, height: 908, alt: "Landing page da Zion Guinchos no celular" } satisfies Media,
};

export const PROJETOS = [MACHADO, NORD, ZION];

/**
 * O que falta capturar para a seção parar de depender de recorte.
 *
 * A Machado e a Nord têm página inteira capturada (1440×6260 e 1440×6572) e
 * seções em 2880×1800 — dá para enquadrar o que for preciso. A Zion tem UMA
 * tela. Tudo que aparece dela nestas alternativas é recorte do mesmo quadro,
 * e isso impõe um teto na direção de arte: não existe segundo tempo, não
 * existe detalhe de interface que não seja um pedaço da home.
 */
export const FALTA_CAPTURAR = [
  {
    projeto: "Zion Guinchos",
    item: "Seções internas da landing (área de atendimento, serviços, dúvidas)",
    proporcao: "2880×1800, a mesma régua dos cases já capturados",
    como: "scripts/capture-cases.py apontado para zionguinchos.com.br, uma captura por âncora da página",
    porque: "hoje a peça 03 inteira sai de um único quadro; sem isso ela nunca terá segundo tempo",
  },
  {
    projeto: "Zion Guinchos",
    item: "Página inteira no computador e no celular",
    proporcao: "1440×altura total e 560×altura total",
    como: "mesma rotina de desktop-tall / mobile-tall dos outros cases",
    porque: "permite recorte vertical livre, como já é possível na Machado e na Nord",
  },
  {
    projeto: "Zion Guinchos",
    item: "Entrada em data/cases.ts e na galeria /projetos",
    proporcao: "card 760×874, como os outros",
    como: "cadastro do projeto, hoje ele só existe no laboratório",
    porque: "o botão “Ver todos os projetos” leva a uma galeria onde a Zion não está",
  },
  {
    projeto: "Machado Plataformas",
    item: "Vídeo de navegação da vitrine de linhas em proporção larga",
    proporcao: "2560×1080, sem a barra do navegador",
    como: "já existe em landing-media/projetos/machado-vitrine.mp4, mas em 16:10 — recapturar na proporção larga",
    porque: "a faixa cinematográfica da alternativa A pede movimento real, não só quadro parado",
  },
] as const;
