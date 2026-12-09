import { PRIVACY_PATH } from "@/data/privacidade";
import { GITHUB_URL, INSTAGRAM_URL, WA_LANDING, WHATSAPP_DISPLAY, WHATSAPP_NUMBER, waLink } from "@/lib/contact";

/**
 * Seção 08 — "The Final Statement". Conversão + rodapé.
 *
 * ────────────────────────────────────────────────────────────────────────
 * LEIA ISTO ANTES DE MEXER
 *
 * 1. NÃO EXISTE BACKEND DE LEADS NESTE REPOSITÓRIO. Não há rota de API
 *    para formulário — as duas rotas que existem em `app/` servem o vCard
 *    e um SVG. E a seção de contato da landing atual diz, no próprio
 *    comentário, que não tem formulário de propósito: "um formulário
 *    sem backend seria um
 *    retorno falso". Por isso esta seção implementa os sete estados e
 *    NUNCA mostra sucesso sem confirmação real — ver `onEnviar` no
 *    componente. A dependência está em `docs/lp/pendencias-comerciais.md`.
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
  microcopy: BLOCO.microcopy,
  secundarioPergunta: "Prefere enviar uma solicitação?",
  secundarioAcao: "Preencher formulário",
  secundarioFechar: "Fechar formulário",
  /** O botão de envio diz a verdade sobre o que acontece em cada modo. */
  enviarApi: "Enviar solicitação",
  enviarWhatsapp: "Enviar pelo WhatsApp",
  /** Sem backend ligado: explica o caminho antes do clique, não depois. */
  notaWhatsapp: "O envio abre o WhatsApp com tudo o que você escreveu, já pronto para mandar.",
  encaminhado: "Abrimos o WhatsApp com a sua mensagem pronta. Falta só enviar por lá.",
} as const;

export const PRIVACIDADE = {
  antes: "Utilizamos seus dados para responder à sua solicitação, conforme nossa ",
  link: "Política de Privacidade",
  href: PRIVACY_PATH,
  depois: ".",
} as const;

export const SUCESSO = {
  titulo: "Seu próximo projeto começa aqui.",
  corpo: "Recebemos suas informações. Entraremos em contato para entender melhor sua empresa e conversar sobre o projeto.",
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
    "Se quiser, deixe o endereço do site atual: faço uma avaliação gratuita antes de montar a proposta.",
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
    o_que: "Backend de leads",
    medida: "rota de API + destino do lead",
    por_que:
      "Não existe rota de formulário neste repositório. Sem ela a seção NÃO pode mostrar a mensagem de sucesso: ela só aparece depois de confirmação real. Enquanto não houver, o envio cai no caminho honesto — o WhatsApp com os dados já escritos.",
  },
  {
    id: "antispam",
    o_que: "Proteção contra spam e rate limiting",
    medida: "no servidor",
    por_que:
      "O que dá para fazer no cliente já está feito: campo-armadilha invisível, tempo mínimo de preenchimento e trava contra envio duplicado. Limite por IP e verificação de origem só existem com servidor.",
  },
  {
    id: "generate-lead",
    o_que: "O evento generate_lead",
    medida: "aprovar a entrada em lib/analytics.ts",
    por_que:
      "O briefing pede `generate_lead` após confirmação do backend. Ele NÃO está na estratégia aprovada: `TrackName` tem `form_submit`, e o comentário de `lib/analytics.ts` diz que lead, proposta e contrato são registrados fora do site. Hoje a seção dispara `form_submit`, sem dado pessoal, e só com confirmação real.",
  },
  {
    id: "legal",
    o_que: "Razão social e CNPJ",
    medida: "preencher LEGAL em lib/site.ts",
    por_que:
      "A linha legal do rodapé só é renderizada quando os dois existirem. Até lá ela não aparece — nada é inventado.",
  },
] as const;
