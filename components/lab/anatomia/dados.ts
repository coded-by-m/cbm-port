/*
 * Seção 05 — Anatomy of Excellence. Fonte de verdade única.
 *
 * TRÊS CONTRATOS que este arquivo existe para garantir:
 *
 * 1. A COPY É A APROVADA, LITERAL. O briefing diz "não alterar a copy
 *    aprovada". Ela está aqui transcrita e nada no JSX escreve texto solto.
 * 2. NENHUM NÚMERO É INVENTADO. O briefing proíbe inventar nota de
 *    Lighthouse, métrica ou funcionalidade. Todo número abaixo é um número
 *    que já está publicado no site, com fonte e período, e vem com a
 *    atribuição colada nele — não existe número órfão aqui.
 * 3. O QUE FALTA É DECLARADO, NÃO PREENCHIDO. `DEPENDENCIAS` lista a mídia
 *    que a seção precisa e ainda não existe. A composição reserva o espaço
 *    exato e diz o que vai nele. É o que o briefing manda fazer quando as
 *    capturas reais não estão disponíveis.
 */

/* ------------------------------------------------------------------ *
 * Bloco 1 — O que construímos
 * ------------------------------------------------------------------ */

export const BLOCO_1 = {
  eyebrow: "O QUE CONSTRUÍMOS",
  headline: "Diferentes objetivos. A solução certa para cada um.",
} as const;

export const SERVICOS = [
  {
    id: "institucional",
    index: "01",
    nome: "Sites institucionais",
    texto: "Apresente sua empresa, fortaleça sua credibilidade e valorize seus serviços.",
    /* A superfície off-white. O briefing pede destaque para os
       institucionais: é o foco comercial inicial da campanha. */
    destaque: true,
  },
  {
    id: "landing",
    index: "02",
    nome: "Landing pages",
    texto: "Transforme a atenção do seu público em oportunidades comerciais.",
    destaque: false,
  },
  {
    id: "redesign",
    index: "03",
    nome: "Redesign",
    texto: "Modernize sua presença digital para refletir a empresa que você é hoje.",
    destaque: false,
  },
] as const;

/* ------------------------------------------------------------------ *
 * Bloco 2 — Nossa abordagem
 * ------------------------------------------------------------------ */

export const BLOCO_2 = {
  eyebrow: "NOSSA ABORDAGEM",
  headline: "A diferença está na forma como construímos.",
  subheadline:
    "Da pesquisa à publicação, cada decisão de design, conteúdo e tecnologia é orientada pelas necessidades do seu negócio.",
} as const;

/** Quebra manual da headline. A assertiva embaixo impede que ela e a
 *  `headline` sigam caminhos diferentes numa revisão de copy. */
export const HEADLINE_2_LINHAS = ["A diferença está na forma", "como construímos."] as const;
if (HEADLINE_2_LINHAS.join(" ") !== BLOCO_2.headline) {
  throw new Error("HEADLINE_2_LINHAS divergiu de BLOCO_2.headline");
}

/** Textos factuais desde 2026-12-28. O que se diz do código-fonte segue a
 *  resposta do FAQ da landing (`perguntas/dados.ts`): mudar um pede mudar o outro. */
export const COMPETENCIAS = [
  {
    id: "estrategia",
    index: "01",
    rotulo: "ESTRATÉGIA",
    titulo: "Antes do design, vem o entendimento.",
    texto:
      "Você conta o objetivo no WhatsApp. Escopo, valor e prazo ficam fechados na proposta, antes de começar.",
  },
  {
    id: "design",
    index: "02",
    rotulo: "DESIGN",
    titulo: "Criado do zero. Para você.",
    texto:
      "Desenhado do zero, sem modelo pronto, com 2 rodadas de ajustes no design.",
  },
  {
    id: "tecnologia",
    index: "03",
    rotulo: "TECNOLOGIA",
    titulo: "Bonito por fora. Preciso por dentro.",
    texto:
      "Código próprio e domínio no seu nome. Depois da quitação, você pode pedir o código-fonte.",
  },
] as const;

export const INSIGHTS = {
  index: "04",
  rotulo: "INTELIGÊNCIA DE RESULTADOS",
  titulo: "Seu site no ar. Seus resultados à vista.",
  texto:
    "Com nossa plataforma de acompanhamento, você pode entender como os visitantes chegam, navegam e entram em contato com sua empresa.",
  /** Matheus, 2026-12-28: entra em todo projeto. */
  microcopy: "Incluso em todo projeto.",
  nome: "Coded Insights",
} as const;

/**
 * O que o Coded Insights realmente mostra.
 *
 * Transcrito de `data/servicePages.ts` (PAINEL_VISITAS), que é a descrição
 * pública já aprovada: "quantas pessoas entram no site, de onde vêm e
 * quantas clicam no WhatsApp". Três itens, porque são três — nenhuma
 * funcionalidade a mais foi imaginada para encher a composição.
 */
export const INSIGHTS_CAPACIDADES = [
  { id: "visitas", rotulo: "Quantas pessoas entram no site" },
  { id: "origem", rotulo: "De onde elas vêm" },
  { id: "contato", rotulo: "Quantas clicam no WhatsApp" },
] as const;

export const ATENDIMENTO = {
  index: "05",
  rotulo: "ATENDIMENTO",
  titulo: "Você fala diretamente com quem constrói.",
  texto:
    "Participe das decisões, acompanhe a evolução do projeto e tenha contato direto com o responsável pelo seu desenvolvimento.",
} as const;

/* ------------------------------------------------------------------ *
 * Evidências reais
 * ------------------------------------------------------------------ */

/**
 * Documentos de planejamento reais do estúdio, pelos títulos que eles têm
 * em `docs/`. Entram como matéria editorial do bloco de Estratégia: os
 * nomes são reais, o corpo é abstraído em fios, e nada confidencial de
 * cliente aparece — são documentos do próprio processo da Coded by M.
 *
 * O briefing pede "materiais reais de maneira editorial, sem expor
 * informações confidenciais". É literalmente isto.
 */
export const DOCUMENTOS = [
  { id: "fundacao", ordem: "01", titulo: "Brand foundation", linhas: 7 },
  { id: "mapa", ordem: "03", titulo: "Site map", linhas: 5 },
  { id: "direcao", ordem: "08.5", titulo: "Visual direction", linhas: 6 },
  { id: "sistema", ordem: "10", titulo: "Design system", linhas: 4 },
] as const;

/**
 * A prova técnica. Os dois números estão publicados desde 04/11/2026 em
 * `data/comoEscolherEmpresa.ts` e `data/siteProprioWix.ts`, com a fonte
 * "Coded Insights". O `projeto` não é decoração: sem ele o leitor atribui o
 * número à imagem que estiver vendo.
 *
 * COMUNICAÇÃO (2026-12-09, decisão 05). Quem lê é dono de empresa, não
 * desenvolvedor. A sigla fica como rótulo; a `nota` diz em português o que o
 * número mede e qual é a régua. O que cada linha afirma, e o que sustenta:
 *
 *   - "LCP 1,59 s": tempo até o conteúdo principal da página aparecer. A
 *     régua de "bom" do Google é 2,5 s (web.dev/articles/vitals). Origem
 *     registrada: painel do Coded Insights do site.
 *   - "94/100": nota de desempenho do PageSpeed Insights no computador
 *     (teste de laboratório do Google, de 0 a 100).
 *   - Data: os números entraram no repositório em 04/11/2026 junto com o
 *     recorte do painel que termina em 03/11/2026. Dia e hora exatos de cada
 *     medição não estão registrados, então a página diz só o mês.
 *
 * Nenhum número novo: uma medição de hoje pode dar outro resultado (o site
 * mudou e a rede varia), e trocar o publicado por uma medição pontual seria
 * escolher o número mais bonito. A conferência de 09/12/2026 está em
 * `docs/lp/criacao-de-sites.md`.
 */
export const PROVA_TECNICA = {
  projeto: "Machado Plataformas",
  fonte:
    "Medições de novembro de 2026: tempo de carregamento no painel do Coded Insights; nota no PageSpeed Insights, em computador.",
  indicadores: [
    {
      id: "lcp",
      valor: "1,59 s",
      rotulo: "LCP",
      nota: "tempo até o conteúdo principal aparecer na tela. O Google considera bom até 2,5 s.",
    },
    {
      id: "pagespeed",
      valor: "94/100",
      rotulo: "PageSpeed",
      nota: "nota de velocidade do Google para o site, no computador.",
    },
  ],
} as const;

/**
 * A interface final da Nord Arch e a estrutura derivada dela.
 *
 * As caixas abaixo estão em fração do recorte (1440×899) e foram medidas
 * NA PRÓPRIA CAPTURA — são o esqueleto daquela página, não um wireframe
 * desenhado de cabeça. Por isso o rótulo na tela é "estrutura", e não
 * "wireframe original": o wireframe que existiu no projeto não está no
 * repositório (ver DEPENDENCIAS).
 */
export const NORD = {
  projeto: "Nord Arch",
  captura: "11/11/2026",
  src: "/lab/anatomia/nord-interface.webp",
  width: 1440,
  height: 899,
  alt: "Topo do site da Nord Arch: a palavra NORD ARCH em letras grandes sobre a fotografia noturna de uma casa de madeira.",
} as const;

export const NORD_ESTRUTURA = [
  { id: "nav", x: 0, y: 0, w: 1, h: 0.0823, tipo: "barra" },
  { id: "nav-a", x: 0.1778, y: 0, w: 0.0007, h: 0.0823, tipo: "fio" },
  { id: "nav-b", x: 0.7507, y: 0, w: 0.0007, h: 0.0823, tipo: "fio" },
  { id: "nav-c", x: 0.8715, y: 0, w: 0.0007, h: 0.0823, tipo: "fio" },
  { id: "titulo-1", x: 0.0542, y: 0.1168, w: 0.8937, h: 0.1279, tipo: "display" },
  { id: "legenda-a", x: 0.2118, y: 0.1691, w: 0.1236, h: 0.02, tipo: "rotulo" },
  { id: "legenda-b", x: 0.6938, y: 0.1691, w: 0.0972, h: 0.02, tipo: "rotulo" },
  { id: "cue", x: 0.8417, y: 0.7475, w: 0.1069, h: 0.0178, tipo: "rotulo" },
  { id: "titulo-2", x: 0.0542, y: 0.8287, w: 0.8931, h: 0.1279, tipo: "display" },
] as const;

export const MACHADO = {
  projeto: "Machado Plataformas",
  captura: "04/12/2026",
  src: "/lab/anatomia/machado-medido.webp",
  width: 1440,
  height: 1020,
  alt: "Uma seção do site da Machado Plataformas, o site cujos indicadores de performance aparecem ao lado.",
} as const;

/* ------------------------------------------------------------------ *
 * O que falta
 * ------------------------------------------------------------------ */

/**
 * Mídia que a seção precisa e que ainda não existe no repositório.
 *
 * Isto não é uma lista de desejos: é o que o briefing manda declarar em vez
 * de preencher com invenção. A composição reserva o espaço de cada item com
 * a medida certa, para a direção poder ser avaliada agora e a mídia entrar
 * depois sem redesenhar nada.
 */
export const DEPENDENCIAS = [
  {
    id: "insights-autorizacao",
    bloco: "04 / Inteligência de resultados",
    o_que: "Autorização do cliente para mostrar o painel com o nome dele",
    medida: "um sim por escrito",
    por_que:
      "As três capturas são reais e já estão na seção, mas com o nome e o domínio do cliente mascarados. Com autorização, elas podem ser recapturadas sem tarja — e aí a demonstração ganha um nome próprio.",
    bloqueia: false,
  },
  {
    id: "wireframe",
    bloco: "02 / Design",
    o_que: "O wireframe original de um projeto entregue",
    medida: "qualquer formato legível; o par com a interface final do mesmo projeto",
    por_que:
      "Hoje a estrutura mostrada é derivada da própria captura final da Nord Arch, e por isso é rotulada como 'estrutura', não como o wireframe do projeto.",
    bloqueia: false,
  },
  {
    id: "machado-mobile",
    bloco: "03 / Tecnologia",
    o_que: "Captura mobile do Machado na versão de 04/12/2026",
    medida: "560 px de largura, página inteira",
    por_que:
      "Existe uma mobile do Machado, mas é da captura de 11/11 — a regra da casa é que toda mídia de um projeto venha da mesma captura. Sem ela, o bloco não mostra responsividade.",
    bloqueia: false,
  },
  {
    id: "retrato",
    bloco: "05 / Atendimento",
    o_que: "Fotografia profissional real do responsável",
    medida: "retrato vertical, 1200×1600 ou maior",
    por_que:
      "O briefing a trata como opcional e proíbe foto fictícia ou de equipe genérica. Não existe nenhuma no repositório, então o bloco é inteiramente tipográfico.",
    bloqueia: false,
  },
] as const;

/**
 * As três telas reais do Coded Insights.
 *
 * Capturadas no painel em produção (insights.codedbym.com) em 06/12/2026,
 * no site de um cliente real, recorte de 90 dias. Nenhum número foi
 * alterado: 3.280 sessões, 304 conversões, 9,3% de taxa, 341 eventos de
 * `whatsapp_click` são o que o painel mostrava na hora da captura.
 *
 * A janela foi fixada em 1600×1000 e o arquivo saiu em 2× (3200×2000). As
 * duas coisas importam. A LARGURA DA JANELA é o que decide o tamanho do
 * texto dentro do painel: numa janela de 3136px o painel cabe inteiro mas
 * a letra fica minúscula, e reduzida para a coluna da seção some. A 1600
 * o painel se reorganiza, a letra cresce e sobrevive à redução. O 2× é o
 * que mantém a interface nítida em tela retina e nas larguras grandes,
 * onde a moldura passa de 1600px.
 *
 * O NOME E O DOMÍNIO DO CLIENTE FORAM MASCARADOS antes da captura, trocados
 * por "Cliente" e "site-do-cliente.com.br". Isso é tarja, não invenção: o
 * que some é a identificação de um terceiro que não autorizou a publicação
 * dos próprios números; a interface e os dados continuam os reais. A
 * legenda na página diz isso em voz alta — captura sem procedência não é
 * demonstração, é enfeite.
 *
 * Em 10/12/2026 a tela de origem do tráfego ganhou uma segunda tarja: os
 * rótulos das duas páginas de entrada no pé do diagrama (caminhos que só
 * existem no site desse cliente e o identificavam) foram apagados no
 * arquivo. Nenhum número mudou. Numa captura nova, mascarar também os
 * caminhos das páginas, não só o nome e o domínio.
 *
 * As três são a mesma moldura, porque são a mesma janela do mesmo painel.
 * A proporção da composição saiu daqui, e não o contrário.
 *
 * `foco` é só para o celular, onde a tela inteira não cabe e o quadro
 * mostra um RECORTE dela. Sem ele o quadro abre sempre no canto superior
 * esquerdo, que nas três é a barra lateral — a única parte do painel sem
 * número nenhum. Cada tela aponta o cartão que vale ser visto primeiro; o
 * resto continua lá, a um arrasto de distância.
 *
 * O par é o CANTO SUPERIOR ESQUERDO do recorte, em px lógicos medidos na
 * captura, e a janela que ele abre é de ~342 × ~405 px (a largura útil de
 * um aparelho de 390 e a altura da moldura). Os três foram escolhidos
 * assim: um bloco inteiro dentro da janela, sem meia palavra na borda
 * esquerda e sem faixa vazia embaixo. Mexeu na altura da moldura em
 * `pecas.module.css`, confira os três de novo.
 */
export const INSIGHTS_TELAS = [
  {
    id: "visao-geral",
    /** Abre no cartão da meta principal inteiro: o título, o medidor em
     *  19 de 20 e o "95% do alvo" logo abaixo. */
    foco: { x: 1110, y: 495 },
    rotulo: "Visão geral",
    src: "/lab/anatomia/insights-visao-geral.webp",
    alt: "Visão geral de um site no Coded Insights: 3.280 sessões, 304 conversões da meta principal e 9,3% de taxa de conversão em 90 dias.",
  },
  {
    id: "origem",
    /** Abre na pergunta "De onde vêm as visitas?" com o treemap de canais
     *  embaixo dela: 59,8% da busca paga e 24,6% do direto. */
    foco: { x: 280, y: 20 },
    rotulo: "Origem do tráfego",
    src: "/lab/anatomia/insights-origem-trafego.webp",
    alt: "Tela de aquisição do Coded Insights: de onde vêm as visitas, por canal, e qual canal converte melhor.",
  },
  {
    id: "whatsapp",
    /** Abre na pergunta "Quanto cada meta entregou?" com o primeiro
     *  indicador inteiro — 304 sessões com conversão — e o começo do segundo. */
    foco: { x: 280, y: 40 },
    rotulo: "Cliques no WhatsApp",
    src: "/lab/anatomia/insights-whatsapp.webp",
    alt: "Tela de conversões do Coded Insights: a meta Pedido de orçamento pelo WhatsApp e o funil de onde as pessoas desistem.",
  },
] as const;

/** A moldura das três capturas, em medida lógica — o arquivo tem o dobro
 *  disso. É esta que vale para reservar espaço e para o tamanho natural no
 *  celular; a outra é só nitidez.
 *
 *  1582 e não 1600: a barra de rolagem do navegador entrou na captura e,
 *  emoldurada, lia como um fio solto na borda direita. */
export const INSIGHTS_TELA = { width: 1582, height: 1000 } as const;

/** Procedência, não legenda decorativa. Fica visível na seção. */
/**
 * A segunda frase (2026-12-09, decisão 05) diz o que "conversão" quer dizer
 * no painel: a meta do site capturado é o clique no botão do WhatsApp. Clique
 * é intenção — não é conversa confirmada, lead nem contrato, e a página não
 * pode deixar o número de cliques ser lido como número de clientes.
 */
export const NOTA_PROCEDENCIA_INSIGHTS =
  "Painel real do Coded Insights, capturado em 06/12/2026 num site de cliente, recorte de 90 dias. Os números são os do painel; o nome e o domínio do cliente foram mascarados. No painel, cada conversão é um clique no botão do WhatsApp: não equivale a uma conversa, a um lead ou a um contrato.";
