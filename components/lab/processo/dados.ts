/**
 * Seção 06 — Nosso Processo. Fonte única da seção.
 *
 * TRÊS CONTRATOS, os mesmos da seção 05:
 *
 * 1. A COPY É A COPY APROVADA, ao pé da letra. Headline, texto introdutório,
 *    os quatro títulos, as quatro descrições e as duas linhas de prazo vieram
 *    do briefing e não foram reescritos — nem para caber melhor na coluna.
 * 2. NENHUM NÚMERO INVENTADO. Os prazos são os do briefing (10 e 20 dias
 *    úteis) e vêm acompanhados das duas ressalvas que o briefing manda junto.
 *    Ver a nota em PRAZOS sobre a divergência com `data/criacaoDeSites.ts`.
 * 3. O QUE É PROVISÓRIO ESTÁ ESCRITO, não escondido. As quatro fotografias
 *    são conceituais e a seção diz isso na própria página.
 */

export const BLOCO = {
  eyebrow: "NOSSO PROCESSO",
  headline: "Do primeiro contato ao último detalhe.",
  intro:
    "Um processo transparente, com acompanhamento próximo e sua participação nas decisões que realmente importam.",
} as const;

/**
 * As quatro etapas, na ordem em que acontecem — e é nesta ordem que elas
 * vivem no DOM, em qualquer largura.
 *
 * `forma` não é enfeite: é o que governa a composição. A referência alterna
 * imagem alta e imagem larga dentro de cada coluna, e é dessa alternância
 * que o masonry nasce. Com duas colunas e quatro etapas, a sequência
 * vertical → horizontal → horizontal → vertical é a única que dá, em cada
 * coluna, uma alta e uma larga — por isso as duas colunas começam e
 * terminam na mesma linha sem que ninguém force altura nenhuma.
 *
 *   coluna esquerda   01 (alta)    03 (larga)
 *   coluna direita    02 (larga)   04 (alta)
 *
 * Mexer numa `forma` sozinha quebra o alinhamento das duas pontas. Se for
 * preciso mexer, mexa em par.
 */
export const ETAPAS = [
  {
    id: "entendemos",
    index: "01",
    titulo: "Entendemos.",
    texto:
      "Conhecemos seu negócio e transformamos suas necessidades em uma proposta clara, com escopo, investimento e prazo definidos.",
    forma: "alta",
    src: "/lab/processo/01-entendemos.webp",
    width: 1024,
    height: 1280,
    alt: "Fotografia em preto e branco: um caderno aberto com anotações à mão e uma pilha de folhas impressas sobre uma mesa escura, cortados por uma faixa de luz dura.",
  },
  {
    id: "projetamos",
    index: "02",
    titulo: "Projetamos.",
    texto:
      "Criamos uma direção visual exclusiva, alinhada à sua marca e aprovada por você.",
    forma: "larga",
    src: "/lab/processo/02-projetamos.webp",
    width: 1536,
    height: 864,
    alt: "Fotografia em preto e branco: folhas com estudos de tipografia e rascunhos de layout espalhadas numa mesa escura, com um lápis atravessado.",
  },
  {
    id: "construimos",
    index: "03",
    titulo: "Construímos.",
    texto:
      "Transformamos o design em um site rápido, funcional e preparado para o seu negócio.",
    forma: "larga",
    src: "/lab/processo/03-construimos.webp",
    width: 1536,
    height: 864,
    alt: "Fotografia em preto e branco: um teclado mecânico em primeiro plano e a borda de um monitor atrás, varridos por uma luz dura que deixa metade do quadro no escuro.",
  },
  {
    id: "publicamos",
    index: "04",
    titulo: "Publicamos.",
    texto:
      "Validamos cada detalhe, realizamos os testes finais e colocamos seu novo site no ar.",
    forma: "alta",
    src: "/lab/processo/04-publicamos.webp",
    width: 1024,
    height: 1280,
    alt: "Fotografia em preto e branco: um notebook aberto e um celular sobre uma mesa escura, as duas telas acesas em branco, sem nenhuma interface visível.",
  },
] as const;

/* Guarda-corpo do parágrafo acima: uma alta e uma larga por coluna. */
const ALTAS = ETAPAS.filter((e) => e.forma === "alta").length;
if (ALTAS !== 2 || ETAPAS.length !== 4) {
  throw new Error("A seção 06 pressupõe quatro etapas, duas altas e duas largas.");
}

/**
 * A faixa de prazos. O briefing é explícito: faixa pequena depois do grid,
 * não cartão e não subseção. As duas ressalvas vêm junto porque vieram
 * juntas no briefing — prazo sem ressalva vira promessa.
 *
 * ATENÇÃO: a landing em produção (`data/criacaoDeSites.ts`, PROCESS.deadline)
 * diz hoje "a partir de 5 dias úteis" para landing page e "a partir de 15"
 * para institucional. Os números abaixo são os do briefing desta seção e
 * DIVERGEM. Antes de a seção ir ao ar, os dois lugares precisam combinar —
 * é promessa comercial, não detalhe de layout.
 */
export const PRAZOS = {
  linhas: [
    { id: "landing", prazo: "10 dias úteis", tipo: "Landing pages" },
    { id: "institucional", prazo: "20 dias úteis", tipo: "Sites institucionais" },
  ],
  ressalvas: [
    "Prazos médios sujeitos à complexidade, disponibilidade dos materiais e aprovações.",
    "A contagem começa após a contratação, pagamento inicial e disponibilização dos materiais necessários.",
  ],
} as const;

/**
 * A letra miúda das fotografias. Fica na página enquanto as imagens forem
 * as conceituais, e sai no mesmo commit em que a fotografia real entrar.
 *
 * O briefing permite imagem conceitual no playground com uma condição:
 * que ela não se apresente como registro real da empresa. Esta linha é
 * essa condição cumprida.
 */
export const NOTA_FOTOGRAFIA =
  "Fotografia conceitual, provisória: define a direção de arte da seção e não retrata o escritório nem nenhum projeto. Será substituída por fotografia própria.";

/** O que falta para a seção poder ir ao ar como está desenhada. */
export const DEPENDENCIAS = [
  {
    id: "fotografia",
    o_que: "Fotografia própria das quatro etapas",
    medida: "duas em 4:5 e duas em 16:9, mínimo de 1536px no lado maior",
    por_que:
      "As quatro atuais são conceituais. A direção já está definida: preto e branco, contraste alto, uma luz dura e direcional, sombra esmagada, assunto cortado pela borda.",
  },
  {
    id: "prazos",
    o_que: "Qual prazo vale: 10/20 ou 5/15 dias úteis",
    medida: "uma decisão, escrita nos dois lugares",
    por_que:
      "O briefing desta seção diz 10 e 20; a landing em produção diz 5 e 15. Duas promessas diferentes na mesma página não podem subir.",
  },
] as const;
