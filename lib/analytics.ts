/**
 * Configuração de métricas: GA4, Meta Pixel e Google Ads.
 *
 * IDs de pixel são públicos (ficam visíveis no HTML renderizado), então podem
 * viver no código. Env vars (NEXT_PUBLIC_*) permitem sobrescrever por ambiente
 * sem editar o código.
 *
 * Na LP, só o Ads pode iniciar sem decisão, em modo sem cookies.
 */

export const GA_ID = process.env.NEXT_PUBLIC_GA_ID ?? "G-Q83X8CQL3X";
export const META_PIXEL_ID =
  process.env.NEXT_PUBLIC_META_PIXEL_ID ?? "1776271733361459";

/**
 * Google Ads. Sem valor padrão: enquanto a conta não fornecer o ID e o rótulo
 * da conversão, nada é enviado e o site funciona igual.
 *
 * `GOOGLE_ADS_CONVERSION` é o `send_to` inteiro da conversão do clique no
 * WhatsApp, "AW-XXXXXXXXX/ROTULO". Dá para colar aqui ou definir
 * `NEXT_PUBLIC_GOOGLE_ADS_CONVERSION` na Vercel; o par antigo
 * (`NEXT_PUBLIC_GOOGLE_ADS_ID` + `_WA_LABEL`) continua valendo.
 *
 * TODO(Matheus): preencher com o "AW-XXXXXXXXX/ROTULO" da conversão
 * "Clique no WhatsApp" quando a conta do Google Ads criar a ação.
 */
const ADS_CONVERSION_FIXA = "";
const ADS_ID_ENV = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID || undefined;
const ADS_WA_LABEL_ENV = process.env.NEXT_PUBLIC_GOOGLE_ADS_WA_LABEL || undefined;
export const GOOGLE_ADS_CONVERSION: string | undefined =
  process.env.NEXT_PUBLIC_GOOGLE_ADS_CONVERSION ||
  ADS_CONVERSION_FIXA ||
  (ADS_ID_ENV && ADS_WA_LABEL_ENV ? `${ADS_ID_ENV}/${ADS_WA_LABEL_ENV}` : undefined);
/** O ID da conta ("AW-…"), para carregar a tag junto com o GA4. */
export const GOOGLE_ADS_ID = GOOGLE_ADS_CONVERSION?.split("/")[0] || ADS_ID_ENV;
/** Rótulo da conversão "formulário recebido" (lead confirmado pelo servidor). */
export const GOOGLE_ADS_LEAD_LABEL = process.env.NEXT_PUBLIC_GOOGLE_ADS_LEAD_LABEL || undefined;

/** Chave do consentimento no localStorage e evento de mudança. */
export const CONSENT_KEY = "cbm-cookie-consent";
export const CONSENT_EVENT = "cbm-consent-change";

export type ConsentValue = "granted" | "denied";

function isLanding(pathname: string | null) {
  return pathname === "/criacao-de-sites" || pathname === "/criacao-de-sites/";
}

/**
 * O aviso aparece em toda página enquanto não há escolha. Na landing ele só dá
 * lugar ao modo sem cookies quando o Google Ads estiver configurado: sem o Ads,
 * tirar o aviso deixaria o GA4 e a Meta sem dados (Matheus, 2026-12-17).
 */
export function showConsentBanner(pathname: string | null, undecided: boolean) {
  return undecided && !(GOOGLE_ADS_ID && isLanding(pathname));
}

/** Lê o consentimento salvo (só no client). */
export function getConsent(): ConsentValue | null {
  if (typeof window === "undefined") return null;
  try {
    const v = window.localStorage.getItem(CONSENT_KEY);
    return v === "granted" || v === "denied" ? v : null;
  } catch {
    // Sem decisão registrada, nunca presumir aceite.
    return null;
  }
}

export function googleMode(pathname: string | null, consent: ConsentValue | null) {
  if (consent === "granted") return "full";
  if (consent === null && GOOGLE_ADS_ID && isLanding(pathname)) return "cookieless";
  return "off";
}

// Enfileira os padrões antes de carregar gtag.js. O mesmo script atende Ads e GA4.
export function configureGoogle(mode: "full" | "cookieless", initialized: boolean) {
  window.dataLayer ??= [];
  window.gtag ??= function () {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };
  const gtag = window.gtag;
  const storage = mode === "full" ? "granted" : "denied";
  gtag("consent", initialized ? "update" : "default", {
    ad_storage: storage,
    analytics_storage: storage,
    ad_user_data: storage,
    ad_personalization: "denied",
  });
  if (!initialized) {
    gtag("set", "ads_data_redaction", true);
    gtag("js", new Date());
    if (GOOGLE_ADS_ID) gtag("config", GOOGLE_ADS_ID);
  }
  if (mode === "full") gtag("config", GA_ID);
}

function adsConversion(destination: string | undefined) {
  if (!destination || googleMode(window.location?.pathname, getConsent()) === "off") return;
  window.gtag?.("event", "conversion", { send_to: destination, transport_type: "beacon" });
}

/**
 * Cookies de medição de terceiros: GA4 (`_ga`, `_ga_<ID>`, `_gid`, `_gat`),
 * vinculador de conversões do Google Ads (`_gcl_*`) e pixel da Meta
 * (`_fbp`, `_fbc`). O Coded Insights é primeira parte e não grava cookie.
 */
const COOKIE_DE_TERCEIRO = /^(_ga|_gid|_gat|_gcl_|_fbp$|_fbc$)/;

/**
 * Revogar tem de apagar o que o aceite gravou. Medido em 2026-12-10: depois
 * de "Recusar cookies" na /privacidade, `_ga`, `_ga_<ID>` e `_fbp` seguiam
 * no navegador. O gtag grava no domínio-raiz (`.codedbym.com`), então a
 * expiração vai para o host e para cada domínio-pai.
 */
function apagarCookiesDeTerceiros() {
  // O gtag já carregado regravava `_ga_<ID>` no descarregamento do reload
  // (medido em 2026-12-10). A flag oficial de opt-out corta envio e escrita
  // de cookie nesta página; o `consent update` cobre o armazenamento do Ads.
  (window as unknown as Record<string, unknown>)[`ga-disable-${GA_ID}`] = true;
  window.gtag?.("consent", "update", {
    analytics_storage: "denied",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  });
  const nomes = document.cookie
    .split(";")
    .map((par) => par.split("=")[0]?.trim())
    .filter((nome): nome is string => Boolean(nome && COOKIE_DE_TERCEIRO.test(nome)));
  if (!nomes.length) return;
  const partes = window.location.hostname.split(".");
  const dominios = [""];
  for (let i = 0; i < partes.length - 1; i++) dominios.push(`; domain=.${partes.slice(i).join(".")}`);
  for (const nome of nomes) {
    for (const dominio of dominios) {
      document.cookie = `${nome}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${dominio}`;
    }
  }
}

/** Salva o consentimento e notifica os listeners (Analytics reage sem reload). */
export function setConsent(value: ConsentValue) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CONSENT_KEY, value);
  } catch {
    /* sem armazenamento a decisão vale só para esta visita */
  }
  if (value === "denied") apagarCookiesDeTerceiros();
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: value }));
}

/**
 * Eventos de conversão.
 *
 * O Coded Insights (https://insights.codedbym.com/api/collect/v1) NÃO lê o
 * GA4. O `track()` público do tracker só aceita nome customizado com
 * separador (`.` `:` ou `-`): `track("whatsapp_click")` e
 * `track("project_view")` são descartados em silêncio. E o coletor responde
 * 400 `unsafe_property` — e joga o lote inteiro fora — se o evento trouxer
 * `location`, `project` ou `transport_type`.
 *
 * Por isso o destino first-party recebe o nome do protocolo e o "onde" em
 * `element_id` (o `data-cm-id`). O GA4, só depois do consentimento, recebe
 * `location` / `project` com `transport_type: "beacon"`.
 *
 * Nada de telefone, e-mail ou texto livre: o token do coletor não leva `@`
 * nem 6+ dígitos seguidos.
 */
export type TrackName =
  | "whatsapp_click"
  | "email_click"
  | "form_submit"
  | "project_view"
  /** Clique num botão de ação, vá ele para o WhatsApp, uma âncora ou outro lugar. */
  | "cta_click"
  /** Abertura do site no ar de um projeto (link que sai da página). */
  | "project_open"
  /** Clique num projeto do portfólio dentro da página (leva ao case). */
  | "portfolio_click"
  /** Uma seção (`data-cm-section`) entrou na tela. Uma vez por página. */
  | "section_view"
  /** Uma pergunta do FAQ foi aberta. */
  | "faq_expand"
  /** O formulário secundário foi aberto ("Preencher formulário"). */
  | "form_open"
  /** Primeira interação com um campo do formulário. Uma vez por abertura. */
  | "form_start"
  /** O envio foi barrado pela validação, ou o servidor recusou. */
  | "form_error"
  /**
   * O SERVIDOR confirmou o recebimento do formulário. Nunca no clique, nunca
   * no envio: só depois da resposta de sucesso de `/api/lead`.
   */
  | "generate_lead";

/**
 * O que o NAVEGADOR não dispara, de propósito. São etapas que acontecem na
 * conversa e no comercial, depois da página:
 *
 *   whatsapp_lead        conversa efetivamente iniciada e confirmada
 *   qualify_lead         contato qualificado
 *   proposal_sent        proposta enviada
 *   close_convert_lead   projeto contratado
 *
 * Um clique no WhatsApp (`whatsapp_click`) não é uma conversa: a pessoa pode
 * fechar o aplicativo sem enviar. Essas quatro são REGISTRADAS quando
 * acontecem, na tabela de leads (`npm run leads -- conversa | etapa`,
 * lib/leads/regras.ts `ETAPAS`), e vão para o Google Ads por importação de
 * conversão offline quando o lead tem identificador de clique. Nenhum clique
 * as dispara. Ver docs/lp/medicao.md e docs/lp/leads.md.
 */

export interface TrackParams {
  /** `data-cm-id` do link (hero, footer, floating…). Não é dado pessoal. */
  location?: string;
  /** Slug do case. Vira `element_id` no Insights e `project_id` no GA4. */
  project?: string;
  /** `data-cm-section` onde o clique aconteceu. */
  section?: string;
  form_id?: string;
  form_role?: string;
  /** `data-cm-cta` do botão. Não é dado pessoal. */
  cta_id?: string;
  /** Para onde o botão leva: `whatsapp`, `anchor`, `internal` ou `external`. */
  cta_dest?: string;
  /** O texto do botão, como o visitante leu. Nunca texto digitado por ele. */
  cta_text?: string;
  /** Onde o botão fica no layout: `header`, `hero`, `section`, `sticky-bar`, `closing`, `form`, `footer`. */
  cta_location?: string;
  /** `whatsapp` ou `form`. */
  contact_channel?: string;
  /** Só quando o próprio CTA já diz o serviço (ex.: `redesign`). */
  service_type?: string;
  /** Id da pergunta do FAQ (`01`…`11`). */
  faq_id?: string;
  /** Ids dos campos que falharam (`nome`, `whatsapp`…). Nunca o conteúdo. */
  error_fields?: string;
}

/**
 * Texto de botão seguro para a medição: uma linha, até 60 caracteres, e
 * nada que pareça telefone ou e-mail (o link do rodapé mostra o número).
 */
export function safeLabel(value: string | null | undefined): string | undefined {
  if (!value) return undefined;
  const v = value.replace(/\s+/g, " ").trim().slice(0, 60);
  if (!v || v.includes("@") || /\d{6,}/.test(v.replace(/[\s().+-]/g, ""))) return undefined;
  return v;
}

/** Token do protocolo v1. Fora disto o coletor recusa o lote. */
const INSIGHT_TOKEN = /^[A-Za-z0-9][A-Za-z0-9_.:-]{0,119}$/;

export function insightToken(value: string | null | undefined): string | undefined {
  if (!value) return undefined;
  const v = value.trim();
  if (!v || v.includes("@") || /\d{6,}/.test(v)) return undefined;
  return INSIGHT_TOKEN.test(v) ? v : undefined;
}

export interface InsightsEvent {
  name: string;
  properties: Record<string, string>;
  urgency: "urgent" | "normal";
}

/**
 * Traduz o nome que o plano pede para o que o coletor aceita.
 * `project_view` vira `custom_event` com `name: "project.view"` —
 * o protocolo recusa o nome com underscore.
 */
export function insightsEventFor(
  name: TrackName,
  params: TrackParams,
): InsightsEvent | null {
  const section = insightToken(params.section);
  if (name === "whatsapp_click" || name === "email_click") {
    const properties: Record<string, string> = {
      element_id: insightToken(params.location) ?? "unknown",
      element_role: name === "email_click" ? "email" : "whatsapp",
    };
    if (section) properties.section_role = section;
    return { name, properties, urgency: "urgent" };
  }
  if (name === "form_submit") {
    const properties: Record<string, string> = {};
    const formId = insightToken(params.form_id);
    const formRole = insightToken(params.form_role);
    if (formId) properties.form_id = formId;
    if (formRole) properties.form_role = formRole;
    if (section) properties.section_role = section;
    return { name: "form_submit", properties, urgency: "urgent" };
  }
  if (name === "cta_click") {
    const cta = insightToken(params.cta_id);
    if (!cta) return null;
    const properties: Record<string, string> = { name: "cta.click", element_id: cta };
    if (section) properties.section_role = section;
    return { name: "custom_event", properties, urgency: "urgent" };
  }
  // O tracker já mede as seções vistas por conta própria (`data-cm-section`).
  if (name === "section_view") return null;
  if (name === "generate_lead") {
    // No protocolo do Insights o lead confirmado é o `form_submit` — que
    // aqui só sai depois da confirmação do servidor.
    const properties: Record<string, string> = { form_role: "lead" };
    const formId = insightToken(params.form_id);
    if (formId) properties.form_id = formId;
    if (section) properties.section_role = section;
    return { name: "form_submit", properties, urgency: "urgent" };
  }
  if (name === "form_start") {
    // Evento canônico do Insights: entra em "intenção de contato". O tracker
    // não o captura sozinho neste formulário (`data-cm-ignore`).
    const properties: Record<string, string> = {};
    const formId = insightToken(params.form_id);
    if (formId) properties.form_id = formId;
    if (section) properties.section_role = section;
    return { name: "form_start", properties, urgency: "normal" };
  }
  if (name === "faq_expand" || name === "form_open" || name === "form_error") {
    const properties: Record<string, string> = { name: name.replace("_", ".") };
    const id = insightToken(name === "faq_expand" ? params.faq_id : params.form_id);
    if (id) properties.element_id = id;
    if (section) properties.section_role = section;
    return { name: "custom_event", properties, urgency: "normal" };
  }
  const project = insightToken(params.project);
  if (!project) return null;
  const properties: Record<string, string> = {
    name: name === "project_open" ? "project.open" : name === "portfolio_click" ? "portfolio.click" : "project.view",
    element_id: project,
  };
  if (section) properties.section_role = section;
  // Abrir o site do cliente sai da página: precisa ir antes da navegação.
  // O clique num case troca de página: também vai antes da navegação.
  return { name: "custom_event", properties, urgency: name === "project_view" ? "normal" : "urgent" };
}

type PendingInsight = InsightsEvent;
const pendingInsights: PendingInsight[] = [];
let flushingInsights = false;

function flushInsights() {
  if (typeof window === "undefined") return;
  const emit = window.__codedInsightsInternals?.emit;
  if (!emit) return;
  flushingInsights = false;
  const batch = pendingInsights.splice(0);
  for (const item of batch) emit(item.name, item.properties, { urgency: item.urgency });
}

/** Envia já, ou guarda até o tracker `defer` terminar de carregar. */
function emitInsights(event: InsightsEvent) {
  if (typeof window === "undefined") return;
  const emit = window.__codedInsightsInternals?.emit;
  if (!emit) {
    pendingInsights.push(event);
    if (flushingInsights) return;
    flushingInsights = true;
    const started = Date.now();
    const tick = () => {
      if (window.__codedInsightsInternals?.emit) {
        flushInsights();
        return;
      }
      if (Date.now() - started > 8000) {
        flushingInsights = false;
        pendingInsights.splice(0);
        return;
      }
      window.setTimeout(tick, 200);
    };
    window.setTimeout(tick, 200);
    return;
  }
  emit(event.name, event.properties, { urgency: event.urgency });
}

/** Só os parâmetros que existem: o GA4 não recebe chave com `undefined`. */
function compact(params: Record<string, string | undefined>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(params)) if (v) out[k] = v;
  return out;
}

function gtagEvent(name: string, params: Record<string, string>) {
  if (typeof window === "undefined") return;
  if (getConsent() !== "granted") return;
  window.gtag?.("event", name, { ...params, transport_type: "beacon" });
}

/**
 * Um evento de conversão. Seguro no SSR (não toca `window` se não houver).
 * O flush do Insights é urgente nos cliques — `fetch` com `keepalive`, o
 * equivalente ao beacon — e sai antes da navegação.
 */
export function trackEvent(name: TrackName, params: TrackParams = {}) {
  const event = insightsEventFor(name, params);
  if (event) emitInsights(event);
  if (typeof window === "undefined") return;
  if (name === "whatsapp_click" || name === "email_click") {
    const location = event?.properties.element_id ?? "unknown";
    gtagEvent(
      name,
      compact({
        location,
        cta_id: insightToken(params.cta_id),
        cta_location: insightToken(params.cta_location),
        section_id: insightToken(params.section),
        contact_channel: name === "whatsapp_click" ? "whatsapp" : "email",
        service_type: insightToken(params.service_type),
      }),
    );
    if (name === "whatsapp_click") {
      // Um clique no WhatsApp não é um lead: a pessoa pode não enviar a
      // mensagem. Por isso o GA4 recebe só `whatsapp_click` (acima) e a Meta
      // recebe `Contact`, não `Lead`. Lead, proposta e contrato são
      // registrados fora do site (docs/lp/criacao-de-sites.md, "Medição").
      if (getConsent() === "granted") window.fbq?.("track", "Contact", { content_name: location });
      adsConversion(GOOGLE_ADS_CONVERSION);
    }
    return;
  }
  if (name === "form_submit") {
    const formId = event?.properties.form_id;
    gtagEvent("form_submit", formId ? { form_id: formId } : {});
    return;
  }
  if (name === "cta_click") {
    const cta = event?.properties.element_id;
    if (!cta) return;
    gtagEvent(
      "cta_click",
      compact({
        cta_id: cta,
        cta_dest: insightToken(params.cta_dest),
        cta_text: safeLabel(params.cta_text),
        cta_location: insightToken(params.cta_location),
        section_id: insightToken(params.section),
        contact_channel: insightToken(params.contact_channel),
        service_type: insightToken(params.service_type),
      }),
    );
    return;
  }
  if (name === "section_view") {
    const id = insightToken(params.section);
    if (id) gtagEvent("section_view", { section_id: id });
    return;
  }
  if (name === "faq_expand") {
    gtagEvent("faq_expand", compact({ faq_id: insightToken(params.faq_id), section_id: insightToken(params.section) }));
    return;
  }
  if (name === "form_open" || name === "form_start" || name === "form_error") {
    gtagEvent(
      name,
      compact({
        form_id: insightToken(params.form_id),
        section_id: insightToken(params.section),
        error_fields: insightToken(params.error_fields),
      }),
    );
    return;
  }
  if (name === "generate_lead") {
    gtagEvent(
      "generate_lead",
      compact({
        form_id: insightToken(params.form_id),
        section_id: insightToken(params.section),
        contact_channel: "form",
        service_type: insightToken(params.service_type),
      }),
    );
    if (getConsent() === "granted") {
      // Aqui sim é `Lead`: o servidor confirmou o recebimento.
      window.fbq?.("track", "Lead", { content_name: "form" });
    }
    if (GOOGLE_ADS_ID && GOOGLE_ADS_LEAD_LABEL) {
      adsConversion(`${GOOGLE_ADS_ID}/${GOOGLE_ADS_LEAD_LABEL}`);
    }
    return;
  }
  const project = event?.properties.element_id;
  if (!project) return;
  if (name === "portfolio_click") {
    gtagEvent("portfolio_click", compact({ project_id: project, section_id: insightToken(params.section) }));
    return;
  }
  // `project` é o nome antigo do parâmetro; `project_id` é o padrão desde
  // 2026-12-09. Os dois seguem juntos para não quebrar relatório existente.
  gtagEvent(name === "project_open" ? "project_open" : "project_view", { project, project_id: project });
}

/** Contexto opcional de um clique: de onde ele veio no layout e o que dizia. */
export interface ClickContext {
  cta_id?: string;
  cta_text?: string;
  cta_location?: string;
  service_type?: string;
}

/** Clique de contato. `location` é o `data-cm-id`, nunca o número ou o e-mail. */
export function trackContact(
  kind: "whatsapp" | "email",
  location: string,
  section?: string,
  context: ClickContext = {},
) {
  trackEvent(kind === "email" ? "email_click" : "whatsapp_click", { location, section, ...context });
}

/** O tipo de contato de um link, ou null se não for contato. */
export function contactKind(href: string): "whatsapp" | "email" | null {
  let url: URL;
  try {
    url = new URL(href, window.location.href);
  } catch {
    return null;
  }
  if (url.protocol === "mailto:") return "email";
  if (url.protocol === "whatsapp:") return "whatsapp";
  return /(^|\.)(wa\.me|whatsapp\.com)$/.test(url.hostname) ? "whatsapp" : null;
}

/** Clique num botão de ação. `id` é o `data-cm-cta`; `dest`, o tipo de destino. */
export function trackCta(id: string, dest: string, section?: string, context: ClickContext = {}) {
  trackEvent("cta_click", {
    ...context,
    cta_id: id,
    cta_dest: dest,
    section,
    contact_channel: dest === "whatsapp" ? "whatsapp" : undefined,
  });
}

/** Clique num projeto do portfólio (o link do case). `slug` é o `data-cm-portfolio`. */
export function trackPortfolio(slug: string, section?: string) {
  trackEvent("portfolio_click", { project: slug, section });
}

/** Abertura do site no ar de um projeto, a partir de um link da página. */
export function trackProjectOpen(slug: string, section?: string) {
  trackEvent("project_open", { project: slug, section });
}

/**
 * Abertura de um case. No Insights sai como `custom_event` `project.view`
 * (o protocolo recusa o nome `project_view`). No GA4, com consentimento,
 * o nome continua `project_view`.
 */
export function trackProjectView(slug: string) {
  trackEvent("project_view", { project: slug });
}
