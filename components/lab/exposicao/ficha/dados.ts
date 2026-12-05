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
 * DUAS REGRAS, cada uma vinda de um defeito real:
 *
 * 1. Todas as imagens de um bloco saem da MESMA captura do MESMO dia. A
 *    alternativa C misturou, na mesma fileira, o desktop da Machado de 11/11
 *    (hero claro, caminhão de estúdio) com o celular de 04/12 (hero escuro,
 *    fotografia real) — dois sites visualmente distintos lado a lado.
 *
 * 2. Cada chapa é uma SEÇÃO INTEIRA do site, de fronteira a fronteira. A
 *    primeira versão desta direção empilhava fatias tiradas do meio das
 *    páginas: uma delas era 89% preta, outra terminava em cima de um botão,
 *    a da Nord cortava a tira de fotos no meio. Agora todo corte cai numa
 *    fronteira de seção medida no pixel, e `scripts/recorta-ficha.py`
 *    recusa chapa sem conteúdo e avisa junta com salto violento.
 *
 * Procedência, uma captura por projeto, sem exceção:
 *
 *   Machado  public/lab/hero-exhibition/machado-tall.webp   04/12  (versão nova)
 *   Nord     public/cases/nord-arch/desktop-tall.webp       11/11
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
        height: 875,
        alt: "Primeira tela do site da Machado Plataformas, com a fotografia do guincho carregando um veículo",
      },
      {
        src: `${P}/machado-2.webp`,
        width: 1400,
        height: 869,
        alt: "Seção “Feito aqui” do site da Machado Plataformas, com os números da fábrica e o vídeo da produção",
      },
      {
        src: `${P}/machado-3.webp`,
        width: 1400,
        height: 1616,
        alt: "Seção de avaliações do site da Machado Plataformas, com a nota 5,0 no Google Maps e seis depoimentos",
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
        height: 942,
        alt: "Seção “Primeiro o lugar. Depois o projeto.” do site Nord Arch, com a fotografia da Steppe House",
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
