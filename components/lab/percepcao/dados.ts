/**
 * Seção 04 — Perception Shift. Matéria-prima das duas alternativas.
 *
 * A seção mostra a MESMA empresa apresentada de duas maneiras. Por isso a
 * empresa precisa ser fictícia: com um cliente real, a versão "convencional"
 * seria crítica pública ao trabalho de alguém; com duas empresas diferentes,
 * não seria comparação. A Nexa não existe, não é cliente, e a seção diz isso
 * em letra miúda (`NOTA_CONCEITUAL`).
 *
 * O CONTRATO DA COMPARAÇÃO, que é o argumento inteiro: as duas interfaces
 * compartilham logotipo, paleta, fotografia, serviços, textos e contato — os
 * campos abaixo são lidos pelos dois componentes, não duplicados. O que muda
 * entre elas vive só no CSS: composição, hierarquia, tipografia, espaçamento,
 * enquadramento. Se algum dia alguém precisar mudar um telefone, muda aqui e
 * muda nas duas — e é assim que a demonstração continua honesta.
 *
 * A fotografia foi gerada (gpt-image-2.5-flare, 05/12/2026) por `scripts/
 * prepara-nexa.py`. Foto de cliente real num site que não existe seria pior
 * que foto gerada.
 */

export const COPY = {
  eyebrow: "Percepção de valor",
  headline: "O primeiro julgamento acontece antes do primeiro contato.",
  subheadline:
    "Sua empresa pode oferecer um trabalho excelente. Mas será que sua presença digital transmite essa mesma qualidade?",
  conclusao: "A mesma empresa. Duas percepções completamente diferentes.",
  /* Era "Solicitar orçamento" → formulário. Desde 2026-12-09 a seção fala com
     quem já tem site: o CTA abre o WhatsApp com a mensagem de redesign. */
  cta: "Quero melhorar meu site",
  /* 2026-12-17: a avaliação gratuita vivia escondida na pergunta 07 do FAQ. */
  ctaNota: "Avaliamos seu site atual de graça e mostramos o que pode melhorar.",
} as const;

/**
 * As quebras de linha do título, decididas à mão.
 *
 * Deixar o navegador quebrar produzia "acontece" sozinho numa linha. E as
 * linhas precisam ser elementos separados de qualquer jeito, porque cada uma
 * sobe atrás da própria máscara na entrada. `HEADLINE_LINHAS.join(" ")` tem
 * de continuar igual a `COPY.headline` — se alguém editar um e esquecer o
 * outro, o teste abaixo quebra na hora do build.
 */
export const HEADLINE_LINHAS = [
  "O primeiro julgamento",
  "acontece antes do",
  "primeiro contato.",
] as const;

if (HEADLINE_LINHAS.join(" ") !== COPY.headline) {
  throw new Error("HEADLINE_LINHAS divergiu de COPY.headline");
}

export const CONCLUSAO_LINHAS = ["A mesma empresa.", "Duas percepções", "completamente diferentes."] as const;

if (CONCLUSAO_LINHAS.join(" ") !== COPY.conclusao) {
  throw new Error("CONCLUSAO_LINHAS divergiu de COPY.conclusao");
}

export const NOTA_CONCEITUAL =
  "Demonstração conceitual. Nexa Engenharia é uma empresa fictícia. As duas telas foram construídas pela Coded by M para esta demonstração e compartilham logotipo, fotografia e textos.";

/** As duas apresentações, com o rótulo que aparece sobre cada moldura. */
export const VERSOES = [
  {
    id: "convencional",
    index: "01",
    rotulo: "Apresentação convencional",
    resumo:
      "Funciona. Informa. Poderia ser de qualquer empresa do setor — e é exatamente esse o problema.",
  },
  {
    id: "estrategico",
    index: "02",
    rotulo: "Apresentação estratégica",
    resumo:
      "A mesma empresa, com direção de arte, hierarquia e enquadramento. A qualidade do trabalho passa a aparecer antes da primeira conversa.",
  },
] as const;

export type VersaoId = (typeof VERSOES)[number]["id"];

/**
 * As diferenças que a versão A2 marca sobre as telas. Três, no máximo: a
 * seção vende percepção, não dá aula. `alvo` é o `data-marca` do elemento
 * correspondente DENTRO das duas interfaces — a marcação existe nos dois
 * lados para a anotação poder apontar para o par.
 */
/* As três diferenças que o carimbo da A2 nomeia. Só os termos: as notas
 * explicativas que existiam aqui eram copy não aprovada, e o briefing veda
 * texto comercial que o cliente não assinou. O termo sozinho basta — quem
 * olha as duas telas já viu a diferença; a palavra só a nomeia. */
export const DIFERENCAS = [
  { id: "hierarquia", rotulo: "Hierarquia" },
  { id: "enquadramento", rotulo: "Enquadramento" },
  { id: "respiro", rotulo: "Respiro" },
] as const;

/* ------------------------------------------------------------------ *
 * A Nexa. Tudo abaixo é idêntico nas duas interfaces.
 * ------------------------------------------------------------------ */

const F = "/lab/percepcao/nexa";

export const NEXA = {
  nome: "Nexa",
  sobrenome: "Engenharia",
  descritor: "Estruturas metálicas",
  praca: "Palhoça · Santa Catarina",
  desde: "2004",

  navegacao: ["Início", "A empresa", "Serviços", "Obras", "Contato"],

  /** A chamada da home. A mesma frase nas duas — muda só como ela é tratada. */
  heroEyebrow: "Projeto, fabricação e montagem",
  heroTitulo: "Estrutura metálica para quem não pode parar a obra.",
  heroTexto:
    "Projetamos, fabricamos e montamos estruturas metálicas em Santa Catarina desde 2004. Fábrica própria, equipe própria, prazo combinado em contrato.",
  heroBotao: "Solicitar orçamento",
  heroBotaoSecundario: "Ver obras entregues",

  sobreTitulo: "Mais de vinte anos levantando estrutura em Santa Catarina.",
  sobreTexto:
    "A Nexa nasceu como uma serralheria em Palhoça e hoje ocupa 3.000 m² de fábrica própria. Do cálculo estrutural à montagem em obra, tudo passa pela mesma equipe — e é a mesma equipe que atende o cliente depois da entrega.",

  numeros: [
    { valor: "2004", rotulo: "Desde" },
    { valor: "3.000 m²", rotulo: "Fábrica própria" },
    { valor: "180+", rotulo: "Obras entregues" },
    { valor: "SC · PR", rotulo: "Atuação" },
  ],

  servicosTitulo: "O que a Nexa faz",
  servicos: [
    {
      index: "01",
      nome: "Galpões industriais",
      texto: "Vãos livres, pé-direito alto e cobertura metálica, do cálculo à montagem.",
    },
    {
      index: "02",
      nome: "Mezaninos e passarelas",
      texto: "Ampliação de área útil sem obra civil pesada e sem parar a operação.",
    },
    {
      index: "03",
      nome: "Estruturas sob medida",
      texto: "Escadas, guarda-corpos, suportes de equipamento e peças fora de catálogo.",
    },
    {
      index: "04",
      nome: "Reforço e manutenção",
      texto: "Laudo, reforço estrutural e recuperação de estruturas já montadas.",
    },
  ],

  obraTitulo: "Centro de distribuição · Biguaçu",
  obraTexto: "1.800 m² de galpão com vão livre de 25 m, entregue em quatro meses.",

  contatoTitulo: "Mande a planta. A gente responde com o orçamento.",
  telefone: "(48) 3242-0000",
  whatsapp: "(48) 99812-0000",
  email: "comercial@nexaengenharia.com.br",
  endereco: "Rod. BR-101, km 227 — Palhoça, SC",
  horario: "Segunda a sexta, 8h às 18h",

  fotos: {
    obra: {
      src: `${F}/obra.webp`,
      width: 1024,
      height: 1024,
      alt: "Interior de uma fábrica de estruturas metálicas, com um pórtico de aço parafusado e luz entrando pelas janelas altas",
    },
    equipe: {
      src: `${F}/equipe.webp`,
      width: 1024,
      height: 1024,
      alt: "Dois engenheiros de capacete debruçados sobre uma prancha técnica numa obra",
    },
    detalhe: {
      src: `${F}/detalhe.webp`,
      width: 1024,
      height: 1024,
      alt: "Close de uma ligação parafusada entre duas chapas de aço, com o cordão de solda atravessando o quadro",
    },
  },
} as const;
