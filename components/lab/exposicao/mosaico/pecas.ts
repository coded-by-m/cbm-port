import { MACHADO, NORD, ZION, ZION_CLIPE, type Projeto } from "../data";

/**
 * Catálogo de fragmentos da alternativa C — "Mosaico".
 *
 * O sistema vem da página de trabalhos da Aino: grade de CINCO colunas, cada
 * peça ocupando uma ou duas, altura livre vinda do aspecto da própria imagem,
 * peças de uma fileira alinhadas pelo topo e a mais alta ditando a altura da
 * fileira. Medido na referência: unidade de 19,2% com vão de 1% — cinco
 * unidades e quatro vãos fecham exatamente 100%.
 *
 * A lição que a referência ensina e que resolve o nosso limite de só termos
 * três clientes: lá um projeto aparece mais de uma vez (Nudie Jeans, All Blues
 * e Junkyard cada um em duas peças). A peça não é o projeto — é um fragmento
 * dele. Então a hierarquia pedida no briefing (Machado principal, Nord e Zion
 * secundários) não some: ela passa a ser contada em colunas.
 *
 *     Machado  10 de 20 colunas (50%)   6 peças
 *     Nord      6 de 20 colunas (30%)   4 peças
 *     Zion      4 de 20 colunas (20%)   3 peças
 *
 * Toda mídia aqui é recorte de captura real, gerado em `public/lab/exposicao/
 * mosaico/`. Recortar é enquadrar: nenhum quadro foi redesenhado, recolorido
 * ou recomposto, e nenhum recorte corta texto da interface pelo meio — os
 * primeiros seis cortavam, e foram refeitos olhando a captura com grade.
 */

const P = "/lab/exposicao/mosaico";

export interface Peca {
  id: string;
  projeto: Projeto;
  /** O que este fragmento é. Vai na ponta direita da legenda. */
  fragmento: string;
  src: string;
  width: number;
  height: number;
  alt: string;
  /** Quantas das cinco colunas a peça ocupa. */
  span: 1 | 2;
  /** Vídeo no lugar da imagem; `src` vira o poster. */
  video?: string;
  /** Deslocamento lento no scroll, em porcento da própria altura. */
  profundidade?: number;
}

/**
 * Fileiras. Cada uma soma exatamente 5 colunas — é o que mantém a grade
 * fechada sem precisar de posicionamento explícito no CSS.
 *
 * O ritmo muda a cada fileira (2·1·1·1, 1·2·1·1, 2·2·1, 2·1·2) justamente
 * para a página não cair na cadência que o briefing recusou. Dentro da
 * fileira, a peça mais alta nunca fica na borda: a altura desce da esquerda
 * para a direita, senão sobra um pico solto na ponta e um rombo no meio.
 */
export const FILEIRAS: Peca[][] = [
  [
    {
      id: "m-home",
      projeto: MACHADO,
      fragmento: "Primeira tela",
      src: `${P}/m-home.webp`,
      width: 1100,
      height: 688,
      alt: "Primeira tela da home da Machado Plataformas",
      span: 2,
      profundidade: 2,
    },
    {
      id: "m-celular",
      projeto: MACHADO,
      fragmento: "No celular",
      src: `${P}/m-mobile.webp`,
      width: 720,
      height: 1161,
      alt: "Home da Machado Plataformas no celular",
      span: 1,
    },
    {
      id: "m-feito",
      projeto: MACHADO,
      fragmento: "Feito aqui",
      src: `${P}/m-feito.webp`,
      width: 720,
      height: 803,
      alt: "Seção “Feito aqui” do site da Machado Plataformas, com os números da fábrica",
      span: 1,
    },
    {
      id: "m-diferenciais",
      projeto: MACHADO,
      fragmento: "Diferenciais",
      src: `${P}/m-diferenciais.webp`,
      width: 800,
      height: 768,
      alt: "Seção de diferenciais do site da Machado Plataformas",
      span: 1,
    },
  ],
  [
    {
      id: "m-media",
      projeto: MACHADO,
      fragmento: "Linha média",
      src: `${P}/m-media.webp`,
      width: 900,
      height: 741,
      alt: "Plataforma da linha média da Machado fotografada no escuro",
      span: 1,
      profundidade: 3,
    },
    {
      id: "m-leve",
      projeto: MACHADO,
      fragmento: "Linha leve",
      src: `${P}/m-leve.webp`,
      width: 1100,
      height: 532,
      alt: "Página da linha leve da Machado Plataformas",
      span: 2,
      profundidade: 2,
    },
    {
      id: "n-doze",
      projeto: NORD,
      fragmento: "Marram House",
      src: `${P}/n-doze.webp`,
      width: 760,
      height: 1026,
      alt: "Fotografia da Marram House no índice de lugares do site Nord Arch",
      span: 1,
      profundidade: 3,
    },
    {
      id: "n-lugar",
      projeto: NORD,
      fragmento: "Steppe House",
      src: `${P}/n-lugar.webp`,
      width: 820,
      height: 701,
      alt: "Fotografia da Steppe House, em Lages, no site Nord Arch",
      span: 1,
    },
  ],
  [
    {
      id: "n-home",
      projeto: NORD,
      fragmento: "Primeira tela",
      src: `${P}/n-home.webp`,
      width: 1100,
      height: 688,
      alt: "Primeira tela da home do site Nord Arch",
      span: 2,
      profundidade: 2,
    },
    {
      id: "n-fotografia",
      projeto: NORD,
      fragmento: "Destaques",
      src: `${P}/n-fotografia.webp`,
      width: 1100,
      height: 458,
      alt: "Tira de fotografias de arquitetura em preto e branco no site Nord Arch",
      span: 2,
    },
    {
      id: "z-tipo",
      projeto: ZION,
      fragmento: "Chamada",
      src: `${P}/z-tipo.webp`,
      width: 720,
      height: 962,
      alt: "Chamada “Precisou de guincho? A Zion vai até você.” na landing page da Zion",
      span: 1,
    },
  ],
  [
    {
      id: "z-foto",
      projeto: ZION,
      fragmento: "Base, Palhoça",
      src: `${P}/z-foto.webp`,
      width: 1000,
      height: 812,
      alt: "Guincho da Zion ao pôr do sol, fotografia da própria landing page",
      span: 2,
      profundidade: 2,
    },
    {
      id: "z-celular",
      projeto: ZION,
      fragmento: "No celular",
      src: `${P}/z-mobile.webp`,
      width: 720,
      height: 1161,
      alt: "Landing page da Zion Guinchos no celular",
      span: 1,
      video: ZION_CLIPE.video,
    },
    {
      id: "m-nota",
      projeto: MACHADO,
      fragmento: "Nota no Google",
      src: `${P}/m-nota.webp`,
      width: 1000,
      height: 429,
      alt: "Bloco de avaliação 5,0 no Google Maps, no site da Machado Plataformas",
      span: 2,
    },
  ],
];

export const PECAS = FILEIRAS.flat();
