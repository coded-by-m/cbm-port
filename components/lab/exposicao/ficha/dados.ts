import { MACHADO, NORD, ZION, type Projeto } from "../data";

/**
 * Alternativa D — "Ficha". Catálogo de blocos.
 *
 * O sistema vem da página de case da Aino: coluna estreita, ficha técnica em
 * mono numa grade de rótulo/valor, e as imagens **empilhadas e coladas**
 * embaixo dela. Um bloco por cliente, e o bloco carrega a superfície do
 * próprio cliente — o da Eton se funde com o preto da página, o da All Blues
 * vive sobre um off-white.
 *
 * A REGRA QUE ORIGINOU ESTA DIREÇÃO: todas as imagens de um bloco saem da
 * MESMA captura do MESMO dia. A alternativa C misturou, na mesma fileira, o
 * desktop da Machado de 11/11 (hero claro, caminhão de estúdio) com o celular
 * de 04/12 (hero escuro, fotografia real) — dois sites visualmente distintos
 * lado a lado. É o que o Matheus leu como desconexo, e com razão.
 *
 * Procedência, uma linha por projeto, sem exceção:
 *
 *   Machado  public/lab/hero-exhibition/machado-tall.webp   04/12  (versão nova)
 *   Nord     public/cases/nord-arch/hero-*.webp             11/11
 *   Zion     public/lab/hero-exhibition/zion-desktop.webp   03/12
 *
 * A Zion tem UM bloco com UMA imagem porque existe uma única captura do site.
 * A opção de recortar o mesmo quadro duas vezes foi descartada: repetir a
 * mesma fotografia dentro do bloco é exatamente o defeito que esta direção
 * existe para corrigir. Ver `FALTA_CAPTURAR` em `../data.ts`.
 */

const P = "/lab/exposicao/ficha";

export interface Chapa {
  src: string;
  width: number;
  height: number;
  alt: string;
}

export interface Bloco {
  projeto: Projeto;
  /** Captura de onde saiu tudo neste bloco. Aparece no rodapé da ficha. */
  origem: string;
  /** Linhas da ficha: rótulo + até dois valores, como na referência. */
  linhas: [string, string, string?][];
  chapas: Chapa[];
  /** Em qual das duas colunas o bloco cai, e quanto desce. */
  coluna: 1 | 2;
}

export const BLOCOS: Bloco[] = [
  {
    projeto: MACHADO,
    origem: "Captura de 04/12/2026",
    linhas: [
      ["Cliente", "Machado Plataformas"],
      ["Praça", "Palhoça — SC"],
      ["Entrega", "Site institucional", "Indústria"],
      ["Linhas", "Leve · Média", "Pesada"],
    ],
    chapas: [
      {
        src: `${P}/machado-1.webp`,
        width: 1400,
        height: 864,
        alt: "Primeira tela do site da Machado Plataformas, com a fotografia do guincho carregando um veículo",
      },
      {
        src: `${P}/machado-3.webp`,
        width: 1400,
        height: 812,
        alt: "Página da linha leve da Machado Plataformas, com o guincho vermelho",
      },
      {
        src: `${P}/machado-2.webp`,
        width: 1400,
        height: 984,
        alt: "Seção de avaliações do site da Machado Plataformas, com a nota 5,0 no Google Maps",
      },
    ],
    coluna: 1,
  },
  {
    projeto: NORD,
    origem: "Captura de 11/11/2026",
    linhas: [
      ["Cliente", "Nord Arch"],
      ["Praça", "Santa Catarina"],
      ["Entrega", "Projeto autoral", "Arquitetura"],
      ["Acervo", "Doze lugares"],
    ],
    chapas: [
      {
        src: `${P}/nord-1.webp`,
        width: 1400,
        height: 875,
        alt: "Primeira tela do site Nord Arch, com fotografia de uma casa ao anoitecer",
      },
      {
        src: `${P}/nord-2.webp`,
        width: 1400,
        height: 656,
        alt: "Tira de fotografias de arquitetura em preto e branco no site Nord Arch",
      },
    ],
    coluna: 2,
  },
  {
    projeto: ZION,
    origem: "Captura de 03/12/2026 — única do site",
    linhas: [
      ["Cliente", "Zion Guinchos"],
      ["Praça", "Palhoça · São José", "Florianópolis"],
      ["Entrega", "Landing page", "Guincho 24h"],
      ["Plantão", "Todos os dias"],
    ],
    chapas: [
      {
        src: `${P}/zion-1.webp`,
        width: 1400,
        height: 875,
        alt: "Landing page da Zion Guinchos, com a chamada “Precisou de guincho?” e a fotografia do guincho ao pôr do sol",
      },
    ],
    coluna: 2,
  },
];
