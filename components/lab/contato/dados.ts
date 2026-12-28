import { PRIVACY_PATH } from "@/data/privacidade";
import { GITHUB_URL, INSTAGRAM_URL, WA_LANDING, WHATSAPP_DISPLAY, WHATSAPP_NUMBER, waLink } from "@/lib/contact";

/**
 * Seção 08 — "The Final Statement". Conversão + rodapé.
 *
 * ────────────────────────────────────────────────────────────────────────
 * LEIA ISTO ANTES DE MEXER
 *
 * 1. O FORMULÁRIO TEM RECEBIMENTO PRÓPRIO (2026-12-09). `/api/lead` grava o
 *    pedido no Postgres e avisa o responsável (`lib/leads`, docs/lp/leads.md).
 *    A mensagem de sucesso só aparece depois dessa confirmação, e o
 *    formulário só é exibido quando banco e aviso estão configurados. As
 *    composições V1 e V2 do playground continuam sem envio: são históricas.
 *
 * 2. TODO CONTATO VEM DE `lib/contact.ts`. Número, Instagram e GitHub são
 *    importados, nunca escritos aqui. Não há LinkedIn, não há e-mail
 *    público e não há endereço de rua publicável — o comentário de
 *    `lib/contact.ts` e `lib/seo.ts` confirmam os três. Não invente.
 *
 * 3. A COPY COMERCIAL É A APROVADA, AO PÉ DA LETRA. Os `placeholder` dos
 *    campos são redação de interface, não condição comercial.
 * ────────────────────────────────────────────────────────────────────────
 */

export const BLOCO = {
  eyebrow: "VAMOS CONSTRUIR JUNTOS",
  /**
   * A manchete em três grupos que nunca se partem por dentro, como na
   * seção 07. Solta, ela quebra diferente a cada largura; guiada, fecha
   * sempre em três linhas quase da mesma medida, com o vermelho
   * encerrando o bloco. O grupo mais largo ("construiu merece") pede
   * 12,2× o font-size, e a medida útil é de 1144px — é essa conta que
   * manda no teto de 88px. Mexeu no texto, refaça a conta.
   */
  headlineGrupos: ["O que você", "construiu merece"] as const,
  /** O último grupo leva o acento: "ser" e "visto." nunca se separam. */
  headlineUltimo: { antes: "ser ", destaque: "visto", depois: "." },
  headlineTexto: "O que você construiu merece ser visto.",
  sub: "Conte um pouco sobre sua empresa. Vamos entender o que você precisa e preparar uma proposta personalizada para seu novo site.",
  cta: "Solicitar meu orçamento",
  microcopy: "Sem compromisso. Atendimento direto com quem desenvolve seu projeto.",
  whatsapp: "Prefere conversar pelo WhatsApp?",
} as const;

/**
 * Seção 08, "Conversational Edition" (V3, 2026-12-09). O WhatsApp é o canal
 * principal; o formulário fica recolhido como alternativa. Copy aprovada no
 * briefing de refinamento final, ao pé da letra. A manchete é a mesma da V2
 * (`BLOCO.headlineGrupos`), com o mesmo destaque em "visto".
 */
export const CONVERSA = {
  eyebrow: BLOCO.eyebrow,
  apoio: "Seu próximo projeto começa com uma conversa.",
  complementar: "Conte um pouco sobre sua empresa. Vamos entender o que podemos construir juntos.",
  cta: "Vamos conversar.",
  canal: "Pelo WhatsApp",
  /* Quem atende tem nome (2026-12-28). */
  microcopy: "Sem compromisso. Quem responde é Matheus Mendes, que desenvolve o seu projeto.",
} as const;

/**
 * O formulário curto: só nome e e-mail, numa linha, sempre à vista abaixo do
 * bloco da conversa. Era nome e WhatsApp até 2026-12-28: o WhatsApp já é o
 * botão grande, então o formulário é a alternativa para quem prefere e-mail.
 */
export const PEDIDO = {
  pergunta: "Prefere por e-mail?",
  apoio: "Deixe o seu e eu escrevo para você.",
  enviar: "Enviar",
  enviando: "Enviando…",
  nome: {
    rotulo: "Nome",
    placeholder: "Seu nome",
    vazio: "Escreva seu nome.",
  },
  email: {
    rotulo: "E-mail",
    placeholder: "voce@empresa.com.br",
    vazio: "Escreva seu e-mail.",
    invalido: "Confira o e-mail: parece incompleto.",
  },
  sucesso: {
    titulo: "Recebi seu contato.",
    /** O e-mail volta na tela: é a chance de perceber uma letra trocada. */
    antes: "Vou escrever para você em",
  },
} as const;

export const PRIVACIDADE = {
  antes: "Uso seus dados para responder ao seu pedido, conforme a ",
  link: "Política de Privacidade",
  href: PRIVACY_PATH,
  depois: ".",
} as const;

export const SUCESSO = {
  titulo: "Seu próximo projeto começa aqui.",
  corpo: "Recebemos suas informações. Entraremos em contato para entender melhor sua empresa e conversar sobre o projeto.",
} as const;

/**
 * As três falhas de envio. Em todas os dados continuam nos campos, e a saída
 * é um link comum para a conversa (mensagem padrão, sem nada do que foi
 * digitado). Redação de interface, não condição comercial.
 */
export const FALHA = {
  erro: {
    antes: "O envio não funcionou. Seus dados continuam aqui: tente de novo ou",
    link: "me chame no WhatsApp",
  },
  limite: {
    antes: "Foram muitas tentativas seguidas. Aguarde alguns minutos ou",
    link: "me chame no WhatsApp",
  },
  indisponivel: {
    antes: "O formulário está fora do ar no momento. Enquanto isso,",
    link: "me chame no WhatsApp",
  },
} as const;

export const MANIFESTO = ["Nada surge pronto.", "Tudo é construído."] as const;

/* ─────────────────────────── Os serviços ─────────────────────────── */

export type ServicoId = "institucional" | "landing" | "redesign" | "nao-sei";

export type Servico = {
  id: ServicoId;
  rotulo: string;
  /** O placeholder da descrição muda com o serviço escolhido. */
  placeholder: string;
};

export const SERVICOS: readonly Servico[] = [
  {
    id: "institucional",
    rotulo: "Site institucional",
    placeholder: "O que sua empresa faz, para quem, e o que o site precisa mostrar.",
  },
  {
    id: "landing",
    rotulo: "Landing page",
    placeholder: "O que você quer anunciar e qual ação a página precisa gerar.",
  },
  {
    id: "redesign",
    rotulo: "Redesign",
    placeholder: "O que incomoda no site atual e o que precisa mudar.",
  },
  {
    id: "nao-sei",
    rotulo: "Ainda não sei",
    placeholder: "Conte o que sua empresa faz e qual é o objetivo. Eu indico o caminho.",
  },
] as const;

/** Sem serviço escolhido, o campo opcional abre com uma pergunta neutra. */
export const PLACEHOLDER_NEUTRO = "O que sua empresa faz e o que você espera do site.";

/**
 * As duas mensagens condicionais. As duas vieram do briefing da seção 08,
 * que autoriza nominalmente a avaliação gratuita no caso de redesign e a
 * mensagem tranquilizadora no "ainda não sei". Não são invenção minha, e
 * nenhuma das duas cria condição comercial nova.
 */
export const CONDICIONAIS: Partial<Record<ServicoId, string>> = {
  redesign:
    "Se quiser, deixe o endereço do site atual: fazemos uma avaliação gratuita antes de montar a proposta.",
  "nao-sei":
    "Sem problema. Analiso o que sua empresa precisa e recomendo a solução adequada junto com a proposta.",
};

/* ─────────────────────────── Os campos ─────────────────────────── */

export type CampoId = "nome" | "empresa" | "whatsapp" | "servico" | "site" | "descricao";

export type Campo = {
  id: CampoId;
  num: string;
  rotulo: string;
  obrigatorio: boolean;
  /**
   * O rótulo é permanente e pequeno; o placeholder é que carrega a escala
   * tipográfica da linha enquanto o campo está vazio. Sem ele a célula
   * vira um retângulo vazio de 130px — a composição some. Redação de
   * interface, não condição comercial.
   */
  placeholder?: string;
  /** Mensagem exibida quando o campo está vazio e é obrigatório. */
  vazio?: string;
  /** Mensagem exibida quando o conteúdo não passa na validação. */
  invalido?: string;
};

export const CAMPOS: Record<CampoId, Campo> = {
  nome: {
    id: "nome",
    num: "01",
    rotulo: "Nome",
    obrigatorio: true,
    placeholder: "Como podemos te chamar",
    vazio: "Diga como podemos te chamar.",
    invalido: "Escreva seu nome completo.",
  },
  empresa: {
    id: "empresa",
    num: "02",
    rotulo: "Empresa",
    obrigatorio: true,
    placeholder: "O nome da sua empresa",
    vazio: "Diga o nome da sua empresa.",
  },
  whatsapp: {
    id: "whatsapp",
    num: "03",
    rotulo: "WhatsApp",
    obrigatorio: true,
    vazio: "Precisamos de um número para responder.",
    invalido: "Confira o número: faltam dígitos.",
  },
  servico: {
    id: "servico",
    num: "04",
    rotulo: "Tipo de projeto",
    obrigatorio: true,
    vazio: "Escolha uma das quatro opções.",
  },
  site: { id: "site", num: "05", rotulo: "Endereço do site atual", obrigatorio: false },
  descricao: { id: "descricao", num: "06", rotulo: "Conte um pouco sobre seu projeto", obrigatorio: false },
};

/** Rótulo do campo opcional quando ele muda de número por causa do condicional. */
export const DESCRICAO_NUM_COM_SITE = "06";
export const DESCRICAO_NUM_SEM_SITE = "05";

/* ─────────────────────────── Rodapé ─────────────────────────── */

/** A mesma mensagem de todos os CTAs de orçamento da landing (lib/contact.ts). */
export const WA_MENSAGEM = WA_LANDING.orcamento;

export const WA_HREF = waLink(WA_MENSAGEM);

/**
 * Só o que existe. `lib/contact.ts` diz, em comentário datado de
 * 2026-09-30, que não há LinkedIn; `lib/seo.ts` diz que não há e-mail
 * público. Nenhum perfil é inventado aqui.
 */
export const REDES = [
  { id: "instagram", rotulo: "Instagram", href: INSTAGRAM_URL },
  { id: "github", rotulo: "GitHub", href: GITHUB_URL },
  { id: "whatsapp", rotulo: WHATSAPP_DISPLAY, href: WA_HREF },
] as const;

export const WHATSAPP = { numero: WHATSAPP_NUMBER, display: WHATSAPP_DISPLAY, href: WA_HREF } as const;

/* ─────────────────────── O que falta para publicar ─────────────────────── */

export const DEPENDENCIAS = [
  {
    id: "backend",
    o_que: "Banco de dados dos leads",
    medida: "LEAD_DATABASE_URL (ou DATABASE_URL) na Vercel",
    por_que:
      "A rota /api/lead grava cada pedido num Postgres. O código está pronto e testado contra um Postgres real; falta criar o banco (o Neon já está instalado no time da Vercel) e ligar a variável. Sem ela o formulário não aparece na página.",
  },
  {
    id: "aviso",
    o_que: "Aviso ao responsável",
    medida: "RESEND_API_KEY + LEAD_NOTIFY_TO, ou LEAD_NOTIFY_WEBHOOK_URL",
    por_que:
      "Depois de gravar, o servidor avisa por e-mail (Resend) e/ou webhook. Se o aviso falhar, o lead continua gravado e o cron diário (CRON_SECRET) tenta de novo. Sem nenhum canal de aviso o formulário também não aparece: guardar sem avisar deixaria a pessoa sem resposta.",
  },
  {
    id: "legal",
    o_que: "Razão social e CNPJ",
    medida: "preencher LEGAL em lib/site.ts",
    por_que:
      "A linha legal do rodapé só é renderizada quando os dois existirem. Até lá ela não aparece — nada é inventado.",
  },
] as const;
