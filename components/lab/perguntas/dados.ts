import { PUBLIC_DEADLINE, PUBLIC_PRICE } from "@/data/servicePages";

/**
 * Seção 07 — Essential Clarity. Perguntas frequentes.
 *
 * ────────────────────────────────────────────────────────────────────────
 * AS ONZE RESPOSTAS SÃO A COPY APROVADA EM 2026-12-09 ("Final Refinement
 * V3", decisão 07), AO PÉ DA LETRA. Foram aprovadas uma a uma pelo
 * proprietário e substituem as respostas "canônicas" e "montadas" que
 * estavam aqui (ver o histórico do arquivo). Não reescrever para caber
 * melhor, não encurtar e não "melhorar": mudança de condição comercial é
 * decisão do Matheus.
 *
 * O QUE ESTA SEÇÃO NÃO PROMETE, de propósito: revisões ilimitadas,
 * funcionalidades adicionais gratuitas e área de edição (CMS) em todo
 * projeto.
 *
 * ESTE ARQUIVO NÃO IMPORTA MAIS as respostas de `data/servicePages.ts`
 * (`PLANO_MENSAL`, `HOSPEDAGEM_INCLUSA`, `LAYOUT_AJUSTES`, `GARANTIA_GOOGLE`).
 * Elas continuam servindo a home e os guias e DIVERGEM desta copy em vários
 * pontos (prazo 5/15, "ajustado até ficar do seu agrado", "código e acessos
 * na entrega", voz em "eu"). As divergências estão listadas em
 * `docs/lp/pendencias-comerciais.md`; as outras rotas não foram alteradas.
 *
 * Só os dois valores continuam vindo de `PUBLIC_PRICE`: preço é o único dado
 * que não pode existir em dois lugares.
 * ────────────────────────────────────────────────────────────────────────
 */

export const BLOCO = {
  eyebrow: "PERGUNTAS FREQUENTES",
  headline: "Tudo o que você precisa saber antes de começar.",
  /**
   * A manchete quebrada à mão, em três grupos que nunca se partem por
   * dentro. Deixada à sorte do navegador, numa coluna de 429px ela saía em
   * quatro linhas com "de" sozinho no fim de uma delas — quebra de agência,
   * não de editorial. Cada grupo é uma unidade de sentido, e a linha só
   * pode quebrar entre eles. Em tela larga os três podem caber em menos
   * linhas; o que não acontece nunca é um grupo rachar no meio.
   *
   * Se mexer no texto, mexa aqui também: a guarda abaixo confere que a
   * soma dos grupos é exatamente a manchete.
   */
  headlineGrupos: ["Tudo o que você", "precisa saber", "antes de começar."],
} as const;

if (BLOCO.headlineGrupos.join(" ") !== BLOCO.headline) {
  throw new Error("Os grupos de quebra não reconstroem a manchete da seção 07.");
}

export type Fonte = "aprovada";

export type Pergunta = {
  id: string;
  index: string;
  assunto: string;
  q: string;
  /** Parágrafos da resposta, na ordem e com o texto aprovados. */
  a: readonly string[];
  fonte: Fonte;
  /** De onde veio o texto (aparece só no dossiê do /lab). */
  origem: string;
  /**
   * Só a 01. A primeira frase aprovada ("Landing pages a partir de R$ 1.000 e
   * sites institucionais a partir de R$ 1.500.") é dita na página pelos dois
   * blocos de investimento, que o briefing manda preservar; escrevê-la de
   * novo logo acima deles repetiria a mesma informação duas vezes. Ela fica
   * aqui em `resumo` e vai inteira para os dados estruturados (FAQPage).
   */
  valores?: true;
  resumo?: string;
};

const APROVADA = "Copy aprovada em 2026-12-09 (Final Refinement V3, decisão 07), ao pé da letra.";

/** Os prazos médios desta seção e da 06. São os aprovados para a landing. */
export const PRAZO = PUBLIC_DEADLINE;

export const PERGUNTAS: readonly Pergunta[] = [
  {
    id: "investimento",
    index: "01",
    assunto: "Investimento",
    q: "Quanto custa criar um site?",
    valores: true,
    resumo: `Landing pages a partir de ${PUBLIC_PRICE.landing.display} e sites institucionais a partir de ${PUBLIC_PRICE.institucional.display}.`,
    a: [
      "Esses valores cobrem uma landing page de até 6 seções ou um site institucional de até 5 páginas, com 2 rodadas de ajustes no design. Mais páginas, integrações ou produção de conteúdo mudam o valor, que é fechado na proposta antes de começar.",
    ],
    fonte: "aprovada",
    origem: APROVADA,
  },
  {
    id: "pagamento",
    index: "02",
    assunto: "Formas de pagamento",
    q: "Quais são as formas de pagamento?",
    a: [
      "Aceitamos Pix, débito e cartão de crédito em até 6 vezes sem juros. As condições de contratação são definidas na proposta, antes do início do projeto.",
    ],
    fonte: "aprovada",
    origem: APROVADA,
  },
  {
    id: "prazo",
    index: "03",
    assunto: "Prazo de desenvolvimento",
    q: "Quanto tempo leva para meu site ficar pronto?",
    a: [
      `Em média, ${PRAZO.landing} para landing pages e ${PRAZO.institucional} para sites institucionais. O prazo depende da complexidade, da disponibilidade dos materiais e das aprovações necessárias.`,
      "A contagem começa após a contratação, o pagamento inicial e a disponibilização dos materiais necessários.",
    ],
    fonte: "aprovada",
    origem: APROVADA,
  },
  {
    id: "mensalidade",
    index: "04",
    assunto: "Mensalidades",
    q: "Preciso pagar alguma mensalidade?",
    a: [
      "Não existe mensalidade obrigatória de desenvolvimento. O domínio e a hospedagem estão inclusos no primeiro ano.",
      "Oferecemos planos opcionais de suporte e atualizações. As condições de renovação e eventuais serviços adicionais são apresentadas na proposta.",
    ],
    fonte: "aprovada",
    origem: APROVADA,
  },
  {
    id: "propriedade",
    index: "05",
    assunto: "Propriedade do website",
    q: "O site será realmente meu?",
    a: [
      "Sim. O domínio é registrado em seu nome e o código-fonte pode ser disponibilizado mediante solicitação, após a quitação do projeto, conforme as condições contratuais.",
      "Você não precisa permanecer vinculado à Coded by M para manter seu website.",
    ],
    fonte: "aprovada",
    origem: APROVADA,
  },
  {
    id: "participacao",
    index: "06",
    assunto: "Participação do cliente",
    q: "Posso participar da criação do site?",
    a: [
      "Sim. Você acompanha a evolução do projeto, participa das decisões e aprova a direção visual. Estão inclusas 2 rodadas de ajustes no design.",
    ],
    fonte: "aprovada",
    origem: APROVADA,
  },
  {
    id: "redesign",
    index: "07",
    assunto: "Redesign de websites existentes",
    q: "Já tenho um site. Vocês podem modernizá-lo?",
    a: [
      "Sim. Podemos realizar uma avaliação gratuita do seu website atual, identificar oportunidades de melhoria e apresentar uma proposta de redesign. O valor é definido nessa avaliação.",
    ],
    fonte: "aprovada",
    origem: APROVADA,
  },
  {
    id: "conteudo",
    index: "08",
    assunto: "Produção de textos e imagens",
    q: "Preciso fornecer todos os textos e imagens?",
    a: [
      "Auxiliamos na organização e estruturação do conteúdo do seu website. Caso seja necessária a produção de novas fotografias, vídeos ou outros materiais, essas necessidades serão avaliadas na proposta.",
    ],
    fonte: "aprovada",
    origem: APROVADA,
  },
  {
    id: "dominio",
    index: "09",
    assunto: "Domínio, hospedagem e publicação",
    q: "Vocês cuidam da hospedagem e publicação?",
    a: [
      "Sim. Cuidamos da configuração do domínio, da hospedagem e da publicação do seu website.",
      "O domínio e a hospedagem estão inclusos no primeiro ano. As condições de renovação são informadas na proposta.",
    ],
    fonte: "aprovada",
    origem: APROVADA,
  },
  {
    id: "ajustes",
    index: "10",
    assunto: "Ajustes após a entrega",
    q: "E se eu precisar de alterações depois da entrega?",
    a: [
      "Oferecemos 60 dias para ajustes pontuais dentro do escopo contratado.",
      "Novas páginas, funcionalidades e alterações mais amplas podem ser contratadas separadamente. Também disponibilizamos planos opcionais de manutenção.",
    ],
    fonte: "aprovada",
    origem: APROVADA,
  },
  {
    id: "google",
    index: "11",
    assunto: "Visibilidade no Google e SEO",
    q: "Meu site vai aparecer no Google?",
    a: [
      "Desenvolvemos seu website considerando fundamentos de SEO técnico, desempenho e estrutura de conteúdo.",
      "Entretanto, o posicionamento nos resultados depende de diversos fatores e não pode ser garantido.",
    ],
    fonte: "aprovada",
    origem: APROVADA,
  },
] as const;

/** Guarda-corpo: são onze assuntos, nem dez nem doze. */
if (PERGUNTAS.length !== 11) {
  throw new Error(`A seção 07 pressupõe onze perguntas; há ${PERGUNTAS.length}.`);
}

/**
 * O texto corrido de uma resposta: o que vai para os dados estruturados
 * (FAQPage). Na 01 inclui a frase dos valores, que na página é dita pelos
 * dois blocos.
 */
export function respostaTexto(p: Pergunta): string {
  return [p.resumo, ...p.a].filter(Boolean).join(" ");
}

/**
 * Os dois valores da resposta 01. Vêm de PUBLIC_PRICE para não poderem
 * divergir do resto do site — é o mesmo piso que a home, as guias e o
 * schema publicam.
 */
export const VALORES = [
  { id: "landing", rotulo: "Landing pages", de: "a partir de", valor: PUBLIC_PRICE.landing.display },
  {
    id: "institucional",
    rotulo: "Sites institucionais",
    de: "a partir de",
    valor: PUBLIC_PRICE.institucional.display,
  },
] as const;

/**
 * O que ainda depende de decisão. As três pendências antigas (documentação
 * V1.2, prazo 10/20 x 5/15 e termos do parcelamento) foram RESOLVIDAS para
 * a landing pela copy aprovada em 2026-12-09. O que resta é fora dela.
 */
export const DEPENDENCIAS = [
  {
    id: "outras-rotas",
    o_que: "Alinhar as outras rotas à copy aprovada",
    medida: "home, calculadora, três guias e /sobre",
    por_que:
      "Essas páginas ainda publicam prazo de 5 e 15 dias úteis, \"layout ajustado até ficar do seu agrado\", \"código e acessos na entrega\" e \"CMS leve\" em todo institucional. A lista completa está em docs/lp/pendencias-comerciais.md. Nenhuma foi alterada: a decisão de mudar é do Matheus.",
  },
] as const;
