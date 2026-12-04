/**
 * Depoimentos da seção "Editorial Voices".
 *
 * Texto ORIGINAL das avaliações no Google, palavra por palavra, inclusive a
 * pontuação e os erros de digitação. A versão revisada só substitui o texto
 * depois de o cliente autorizar. Recebidos do Matheus em 2026-12-04.
 */
export interface Voice {
  /** Empresa avaliada pelo cliente. */
  client: string;
  /** Texto original da avaliação. */
  quote: string;
  /** Quem assina, quando a avaliação traz o nome. */
  person?: string;
  /** Onde a avaliação foi publicada. */
  source: string;
  /** Nota publicada junto da avaliação. */
  rating: 1 | 2 | 3 | 4 | 5;
  /**
   * Logotipo oficial, tirado do projeto do próprio cliente e pintado em uma
   * cor só pela seção (máscara). O `viewBox` das cópias em public/lab foi
   * recortado até o desenho, para a marca encostar na régua sem sobra.
   * `ratio` = largura / altura do desenho; `height` é a altura do desenho,
   * calibrada pelo peso: a Valdete (traço fino, cursiva) pede mais altura
   * que a MJ (bloco pesado), e a ForgeScan (palavra larga) menos.
   */
  logo?: { src: string; ratio: number; height: number };
  /**
   * Trecho do próprio `quote` que a composição destaca em tom pleno. Só
   * muda o tom de um pedaço; o texto continua idêntico ao original.
   */
  emphasis?: string;
}

export const FEATURED: Voice = {
  client: "Valdete Costuras",
  quote:
    "Antes de criar o site quase não tinha trabalho, depois de ter criado. não consegui para um minuto sequer.",
  source: "Avaliação no Google",
  rating: 5,
  emphasis: "não consegui para um minuto sequer.",
  logo: { src: "/lab/depoimentos/valdete-costuras.svg", ratio: 1110 / 286, height: 32 },
};

export const SECONDARY: [Voice, Voice] = [
  {
    client: "MJ Engenharia",
    person: "Milton Chagas",
    quote:
      "O meu site mj.eng.br criado pelo Cos by M ficou muito leve, sem travamento, e do jeito que eu imaginava com algumas melhorias fora do meu pensando inicial que fomos aprimorando ao longo do processo de criação. Recomendo!",
    source: "Avaliação no Google",
    rating: 5,
    logo: { src: "/lab/depoimentos/mj-engenharia.svg", ratio: 808 / 244, height: 26 },
  },
  {
    client: "ForgeScan",
    quote: "Site muito diferente de todos do ramo. trabalho muito bem feito.",
    source: "Avaliação no Google",
    rating: 5,
    logo: { src: "/lab/depoimentos/forgescan.svg", ratio: 171.63 / 29.376, height: 17 },
  },
];
