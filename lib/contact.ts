/**
 * Contato — fonte única da verdade.
 *
 * Todo botão/link de contato do site aponta pro WhatsApp da Coded by M por aqui.
 * Nunca hardcode o número em componente: importe `WHATSAPP_NUMBER` ou `waLink()`.
 */

/** Número do WhatsApp (formato wa.me, sem símbolos). +55 48 99991-6638 */
export const WHATSAPP_NUMBER = "5548999916638";

export const INSTAGRAM_URL = "https://instagram.com/codedbymstudio";
export const INSTAGRAM_HANDLE = "@codedbymstudio";

/** GitHub da Coded by M (confirmado em 2026-09-30). Não há LinkedIn. */
export const GITHUB_URL = "https://github.com/coded-by-m";

/**
 * Perfil do estúdio no Google Maps. O cid é o NAP aprovado (2026-10-28).
 * O mesmo href aparece no HTML de /sobre, /contato e no `sameAs` do ProfessionalService.
 */
export const GOOGLE_MAPS_URL = "https://maps.google.com/?cid=1362888323480500884";

/** E-mail de contato (confirmado pelo Matheus em 2026-12-11): canal
 *  secundário, ao lado do WhatsApp, no encerramento e no rodapé da landing. */
export const EMAIL = "contato.codedbym@gmail.com";
export const EMAIL_HREF = `mailto:${EMAIL}`;

/** Número formatado pra exibição. */
export const WHATSAPP_DISPLAY = "+55 48 99991-6638";

const DEFAULT_MESSAGE =
  "Olá! Vim pelo site da Coded by M e gostaria de conversar sobre um projeto.";

/** Link wa.me com mensagem pré-preenchida (usa a padrão se nenhuma for dada). */
export function waLink(message: string = DEFAULT_MESSAGE) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

/**
 * Mensagens de abertura da landing `/criacao-de-sites`, num lugar só.
 *
 * WhatsApp é o canal principal (decisão de 2026-12-09): todo CTA comercial
 * da landing abre a conversa direto, sem formulário, sem escolha de serviço
 * e sem etapa intermediária. A mensagem é curta e diz só de onde a pessoa
 * veio e o que quer — o resto acontece na conversa.
 *
 * Um CTA novo NÃO escreve a própria mensagem: escolhe uma chave daqui.
 */
export const WA_LANDING = {
  /** Padrão: cabeçalho, hero, barra do celular, encerramento e rodapé. */
  orcamento:
    "Olá! Conheci a Coded by M pelo site e gostaria de conversar sobre a criação de um website para minha empresa.",
  /** Seção 04 (percepção de valor): quem já tem site e quer melhorar. */
  redesign:
    "Olá! Conheci a Coded by M pelo site e quero a avaliação gratuita do site da minha empresa.",
  /** Seção Perguntas: quem ainda tem uma dúvida antes de pedir orçamento. */
  duvida:
    "Olá! Conheci a Coded by M pelo site e tenho uma dúvida antes de pedir um orçamento.",
  /** Seção Investimento, card do site institucional. */
  institucional:
    "Olá! Conheci a Coded by M pelo site e quero um orçamento de site institucional para minha empresa.",
  /** Seção Investimento, card da landing page. */
  landing:
    "Olá! Conheci a Coded by M pelo site e quero um orçamento de landing page para minha empresa.",
} as const;

export type WaLandingKey = keyof typeof WA_LANDING;
