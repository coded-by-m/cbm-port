import {
  CONTRATO_NF,
  GARANTIA_GOOGLE,
  HOSPEDAGEM_INCLUSA,
  LAYOUT_AJUSTES,
  PLANO_MENSAL,
  PUBLIC_PRICE,
} from "@/data/servicePages";

/**
 * Seção 07 — Essential Clarity. Perguntas frequentes.
 *
 * ────────────────────────────────────────────────────────────────────────
 * LEIA ISTO ANTES DE MEXER NAS RESPOSTAS
 *
 * O briefing manda usar "as onze perguntas e respostas aprovadas na
 * documentação estratégica V1.2". **Essa documentação não existe neste
 * repositório** — procurei em `docs/`, em `data/` e no histórico. O que
 * existe, e é o mais próximo de aprovado que há, são as respostas
 * canônicas de `data/servicePages.ts`, cada uma com data e autoria do
 * Matheus no comentário, compartilhadas hoje pela home, pelas guias e pela
 * landing.
 *
 * Então cada resposta aqui declara de onde veio, em `fonte`:
 *
 *   "canonica"  — IMPORTADA de `data/servicePages.ts`, sem cópia. Se a
 *                 constante mudar lá, muda aqui. É o grau mais alto.
 *   "briefing"  — veio do briefing desta seção ou da seção 06, ao pé da
 *                 letra, incluindo a microcopy obrigatória.
 *   "montada"   — frase minha, construída SÓ com fatos que já estão
 *                 aprovados em outro lugar do repositório. O comentário
 *                 de cada uma cita a origem. Nenhuma condição comercial
 *                 nova foi inventada: onde o fato não existe, a resposta
 *                 cala em vez de preencher.
 *
 * Quando a V1.2 aparecer, trocar os textos de `fonte: "montada"` é uma
 * edição só, e as "canonica" provavelmente nem precisam mudar.
 *
 * ENQUANTO ISSO NÃO ACONTECE, AS RESPOSTAS COMERCIAIS DESTA SEÇÃO NÃO
 * ESTÃO DEFINITIVAMENTE APROVADAS. A dependência está registrada em
 * `docs/lp/pendencias-comerciais.md`, com a tabela de procedência das
 * onze e o que falta conferir com o Master estratégico. Esse documento e
 * o dossiê do playground são os ÚNICOS lugares onde a procedência
 * aparece: a seção publicada não exibe nada disso.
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

export type Fonte = "canonica" | "briefing" | "montada";

export type Pergunta = {
  id: string;
  index: string;
  assunto: string;
  q: string;
  /** Parágrafos da resposta. Mais de um só quando o assunto pede. */
  a: readonly string[];
  fonte: Fonte;
  /** Aparece no dossiê do playground quando a resposta não é canônica. */
  origem: string;
  /** Só a 01: o bloco de valores entra no lugar deste marcador. */
  valores?: true;
};

/**
 * Os prazos são os do briefing da seção 06 (10 e 20 dias úteis), que o
 * Matheus aprovou em 06/12/2026 junto com a seção. A landing antiga (5 e 15)
 * saiu em 08/12/2026, mas a home, a calculadora e dois guias ainda dizem
 * "a partir de 5" e "a partir de 15": falta decidir qual vale e alinhar.
 */
export const PRAZO = { landing: "10 dias úteis", institucional: "20 dias úteis" } as const;

export const PERGUNTAS: readonly Pergunta[] = [
  {
    id: "investimento",
    index: "01",
    assunto: "Investimento",
    q: "Quanto custa um site?",
    valores: true,
    a: [
      "Esses valores correspondem a projetos de escopo essencial. Cada proposta é personalizada de acordo com a complexidade, os objetivos e os recursos necessários para sua empresa.",
    ],
    fonte: "briefing",
    origem: "Valores e microcopy vieram do briefing da seção 07, ao pé da letra. Os pisos conferem com PUBLIC_PRICE em data/servicePages.ts.",
  },
  {
    id: "pagamento",
    index: "02",
    assunto: "Formas de pagamento",
    q: "Como funciona o pagamento?",
    a: [
      "Dá para parcelar. O valor e o prazo são fechados na proposta, antes de começar, e todo projeto tem contrato e nota fiscal.",
      "O desenvolvimento começa depois da contratação e do pagamento inicial.",
    ],
    fonte: "montada",
    origem:
      'Frase 1: INVESTMENT.changes ("Dá para parcelar, e todo projeto tem contrato e nota fiscal") + CONTRATO_NF. Frase 2: a ressalva de prazo do briefing da seção 06. O número de parcelas e o percentual da entrada NÃO estão aprovados em lugar nenhum e por isso não aparecem.',
  },
  {
    id: "prazo",
    index: "03",
    assunto: "Prazo de desenvolvimento",
    q: "Em quanto tempo o site fica pronto?",
    a: [
      `Uma landing page sai a partir de ${PRAZO.landing}; um site institucional, a partir de ${PRAZO.institucional}.`,
      "São prazos médios, sujeitos à complexidade, à disponibilidade dos materiais e às aprovações. A contagem começa após a contratação, o pagamento inicial e a entrega dos materiais necessários. O prazo do seu projeto vai escrito na proposta.",
    ],
    fonte: "briefing",
    origem:
      "Números e ressalvas do briefing da seção 06, aprovada em 06/12/2026. A última frase vem da landing anterior (PROCESS.deadline.note, removida em 08/12/2026). ATENÇÃO: a home (data/home.ts), a calculadora (data/calculadoraPreco.ts) e dois guias ainda publicam 5 e 15 dias úteis.",
  },
  {
    id: "mensalidade",
    index: "04",
    assunto: "Mensalidades",
    q: "Tem mensalidade?",
    a: [
      PLANO_MENSAL,
      "Ele é opcional. Com ou sem plano, o site continua seu, com código e acessos.",
    ],
    fonte: "canonica",
    origem: "PLANO_MENSAL, de data/servicePages.ts. A segunda frase é de INVESTMENT.after.",
  },
  {
    id: "propriedade",
    index: "05",
    assunto: "Propriedade do website",
    q: "O site é meu mesmo?",
    a: [
      "É. O domínio é registrado no nome da sua empresa e, na publicação, o código e os acessos passam para você.",
      "Você fala direto com quem desenha e programa, sem repasse para terceiros, e não fica preso a mim para continuar.",
    ],
    fonte: "montada",
    origem:
      "As duas frases são recorte de ESTUDIO_SOLO (data/servicePages.ts) e de DELIVERABLES (\"Na publicação, o código e os acessos passam para você. Nada fica preso comigo.\").",
  },
  {
    id: "participacao",
    index: "06",
    assunto: "Participação do cliente",
    q: "Quanto do meu tempo o projeto toma?",
    a: [
      "Quatro momentos: aprovar a proposta, ver o desenho e pedir ajustes, enviar os textos e as fotos que faltarem, e decidir no fim se quer o plano mensal.",
      LAYOUT_AJUSTES.a,
    ],
    fonte: "montada",
    origem:
      'Frase 1: os quatro campos "Sua parte" de PROCESS, da landing anterior (removida em 08/12/2026), condensados numa linha. Frase 2: LAYOUT_AJUSTES, importada inteira.',
  },
  {
    id: "redesign",
    index: "07",
    assunto: "Redesign de websites existentes",
    q: "Dá para refazer o site que eu já tenho?",
    a: [
      "Dá. Redesign é um dos três tipos de projeto do estúdio, ao lado de sites institucionais e landing pages.",
      "O caminho é o mesmo de um site novo. O que muda é que boa parte do conteúdo já existe, e isso entra na conta do valor e do prazo da proposta.",
    ],
    fonte: "montada",
    origem:
      'SERVICOS da seção 05 ("Redesign — Modernize sua presença digital para refletir a empresa que você é hoje") e INVESTMENT.changes ("quanto do conteúdo já existe" muda o valor). Não há resposta aprovada sobre redesign no repositório: esta é a que mais precisa da V1.2.',
  },
  {
    id: "conteudo",
    index: "08",
    assunto: "Produção de textos e imagens",
    q: "Preciso ter os textos e as fotos prontos?",
    a: [
      "Não prontos. As páginas e os textos são estruturados junto com você: você conta o que a empresa faz e eu organizo.",
      "Fotos e documentos que já existirem entram no projeto; o que faltar, a gente combina na etapa de desenho. Logotipo não entra no escopo.",
    ],
    fonte: "montada",
    origem:
      'DELIVERABLES.items "Conteúdo organizado" (frase 1, quase inteira), PROCESS ("Enviar os textos e as fotos que ainda faltarem") e DELIVERABLES.excluded, que lista logotipo entre o que fica de fora.',
  },
  {
    id: "dominio",
    index: "09",
    assunto: "Domínio, hospedagem e publicação",
    q: "Hospedagem e domínio estão inclusos?",
    a: [HOSPEDAGEM_INCLUSA.a],
    fonte: "canonica",
    origem: "HOSPEDAGEM_INCLUSA, importada inteira de data/servicePages.ts.",
  },
  {
    id: "ajustes",
    index: "10",
    assunto: "Ajustes após a entrega",
    q: "E se eu precisar mudar alguma coisa depois?",
    a: [
      "Durante o projeto, o layout é ajustado até ficar do seu agrado — nada é programado antes disso.",
      "Depois da entrega, o plano mensal opcional cobre suporte e atualizações. Se o conteúdo muda com frequência, o site sai com uma área simples para você mesmo editar.",
    ],
    fonte: "montada",
    origem:
      "LAYOUT_AJUSTES (frase 1), PLANO_MENSAL e DELIVERABLES.extras (frase 2). O que acontece com um pedido de mudança sem plano mensal NÃO está aprovado em lugar nenhum e por isso a resposta não diz.",
  },
  {
    id: "google",
    index: "11",
    assunto: "Visibilidade no Google e SEO",
    q: "Vocês garantem o primeiro lugar no Google?",
    a: [GARANTIA_GOOGLE.a],
    fonte: "canonica",
    origem: "GARANTIA_GOOGLE, importada inteira de data/servicePages.ts.",
  },
] as const;

/** Guarda-corpo: o briefing pede onze assuntos, nem dez nem doze. */
if (PERGUNTAS.length !== 11) {
  throw new Error(`A seção 07 pressupõe onze perguntas; há ${PERGUNTAS.length}.`);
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

/** O que falta para a seção poder ir ao ar. */
export const DEPENDENCIAS = [
  {
    id: "v12",
    o_que: "A documentação estratégica V1.2",
    medida: "as onze respostas aprovadas, em texto",
    por_que:
      "Não está no repositório. Seis das onze respostas são montagens minhas a partir de fatos já aprovados em outro lugar; nenhuma inventa condição comercial, mas nenhuma passou por você nesta redação.",
  },
  {
    id: "prazos",
    o_que: "Alinhar o prazo publicado",
    medida: "10/20 ou 5/15 dias úteis, escrito em todos os lugares",
    por_que:
      "Esta seção usa 10 e 20, do briefing da seção 06. A landing antiga saiu, mas a home (data/home.ts), a calculadora (data/calculadoraPreco.ts) e dois guias ainda publicam 5 e 15.",
  },
  {
    id: "parcelamento",
    o_que: "Os termos do parcelamento",
    medida: "número de parcelas e o que é o pagamento inicial",
    por_que:
      'A resposta 02 diz que "dá para parcelar" e que há um pagamento inicial, porque os dois estão aprovados. Quantas parcelas e quanto é a entrada, não — e eu não invento.',
  },
] as const;

/* `CONTRATO_NF` é importada para o comentário de procedência da resposta 02
   não ficar órfão: se a constante sumir de servicePages, isto quebra o
   build em vez de deixar a citação mentir. */
void CONTRATO_NF;
