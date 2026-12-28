/**
 * Copy de /privacidade. RASCUNHO: descreve o que o código faz hoje, precisa da
 * revisão do Matheus e não substitui revisão jurídica.
 *
 * Fica sem imports de propósito: o banner de cookies, que é client, importa
 * PRIVACY_PATH daqui.
 */

export const PRIVACY_PATH = "/privacidade";

export const PRIVACY_TITLE = "Política de privacidade";

export const PRIVACY_DESCRIPTION =
  "Quais dados o site da Coded by M coleta, para quê, com quem são compartilhados e como exercer seus direitos pela LGPD.";

export const PRIVACY_UPDATED = "28 de dezembro de 2026";

export const PRIVACY_LEAD =
  "Esta página explica quais dados o site da Coded by M coleta, para quê, e o que você pode decidir sobre eles.";

/** `{whatsapp}` é trocado pelo número na página. */
export const PRIVACY_SECTIONS: { heading: string; paragraphs: string[] }[] = [
  {
    heading: "Quem é o responsável",
    paragraphs: [
      "A Coded by M é o estúdio de web design de Matheus Mendes, em Florianópolis (SC). Para falar sobre seus dados, use o WhatsApp {whatsapp}.",
    ],
  },
  {
    heading: "O que é coletado com o seu consentimento",
    paragraphs: [
      "Se você aceitar os cookies, o Google Analytics, o Google Ads e o Meta Pixel passam a gravar cookies no seu navegador. Essas ferramentas registram as páginas visitadas, de qual anúncio você veio, os cliques nos botões, no WhatsApp e nos links de projetos e se o formulário foi enviado. Com isso, meço quais páginas e anúncios funcionam e ajusto as campanhas. O aceite também permite que Google e Meta usem esses dados para personalizar anúncios.",
      "Se você recusar, ou enquanto não decidir, esses cookies não são gravados e o Meta Pixel não é carregado.",
    ],
  },
  {
    heading: "O que é coletado sem cookies",
    paragraphs: [
      "A tag do Google, usada pelo Google Analytics e pelo Google Ads, carrega em todas as visitas. Sem o seu aceite, ela não lê nem grava cookies de medição ou de publicidade, mas envia ao Google sinais sem cookies: a visita à página, o clique no WhatsApp e o pedido de orçamento confirmado. Esses sinais incluem dados técnicos que o navegador já envia, como o endereço da página, que pode trazer o identificador do anúncio clicado, e o endereço de internet (IP). Eles servem para estimar o resultado dos anúncios.",
      "Os eventos enviados ao Google e à Meta não levam seu nome, telefone ou e-mail.",
      "O site usa o Coded Insights, uma ferramenta própria de métricas, para contar visitas e cliques com base no legítimo interesse de entender como o site é usado. Ela não usa cookies e não recebe seu telefone ou e-mail.",
    ],
  },
  {
    heading: "Quando você fala comigo pelo WhatsApp",
    paragraphs: [
      "Os botões abrem o WhatsApp com uma mensagem pronta, que pode indicar de qual campanha você veio. O que você enviar na conversa, como nome, telefone e dados do projeto, é usado para responder, preparar o orçamento e atender o projeto.",
    ],
  },
  {
    heading: "Quando você deixa seu contato no formulário",
    paragraphs: [
      "O formulário da página de criação de sites pede seu nome e seu e-mail. Guardo os dois para responder a você e preparar o orçamento. Junto ficam registrados a campanha de onde você veio e, só se você aceitou os cookies, o identificador do clique no anúncio.",
      "Para evitar envios em massa, o site também guarda por pouco tempo um código gerado a partir do seu endereço de internet (IP). O endereço em si não é guardado.",
    ],
  },
  {
    heading: "Com quem os dados são compartilhados",
    paragraphs: [
      "Os dados do formulário ficam num banco de dados da Neon, e o aviso de que você escreveu chega até mim por e-mail, enviado pela Resend. As duas empresas prestam esse serviço para o site e podem tratar os dados fora do Brasil.",
      "Google e Meta, que também controla o WhatsApp, recebem os dados das ferramentas descritas acima e podem tratá-los fora do Brasil, conforme as regras de cada empresa. Seus dados não são vendidos.",
    ],
  },
  {
    heading: "Por quanto tempo os dados ficam guardados",
    paragraphs: [
      "Pelo tempo necessário para as finalidades acima ou para cumprir obrigações legais. Nas ferramentas de terceiros, valem também as regras de cada uma.",
    ],
  },
  {
    heading: "Seus direitos",
    paragraphs: [
      "Pela LGPD, você pode pedir a confirmação de que seus dados são tratados, acesso, correção, anonimização ou eliminação de dados desnecessários, portabilidade, informações sobre o compartilhamento e a revogação do consentimento. Faça o pedido pelo WhatsApp {whatsapp}. Você também pode reclamar à Autoridade Nacional de Proteção de Dados (ANPD).",
    ],
  },
];

export const PRIVACY_CHOICE_HEADING = "Sua escolha sobre cookies";

export const PRIVACY_CHOICE_TEXT =
  "Você pode mudar sua escolha aqui. A recusa vale daqui em diante. Cookies já gravados podem ser apagados nas configurações do navegador.";
