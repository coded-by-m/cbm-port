// Testes da conversão do Google Ads. Roda com: node --test scripts/analytics.test.mts
// A query no import cria uma instância do módulo para cada estado do ambiente.
import { test } from "node:test";
import assert from "node:assert/strict";

process.env.NEXT_PUBLIC_GOOGLE_ADS_ID = "AW-123";
process.env.NEXT_PUBLIC_GOOGLE_ADS_WA_LABEL = "abc";
const withAds = await import("../lib/analytics.ts?ads=on");
process.env.NEXT_PUBLIC_GOOGLE_ADS_LEAD_LABEL = "lead";
const lpAds = await import("../lib/analytics.ts?ads=lp");
delete process.env.NEXT_PUBLIC_GOOGLE_ADS_LEAD_LABEL;

delete process.env.NEXT_PUBLIC_GOOGLE_ADS_ID;
delete process.env.NEXT_PUBLIC_GOOGLE_ADS_WA_LABEL;
const withoutAds = await import("../lib/analytics.ts?ads=off");

function stubWindow(consent) {
  const calls = [];
  globalThis.window = {
    localStorage: { getItem: () => consent },
    gtag: (...args) => calls.push(args),
    fbq: () => {},
    __codedInsightsInternals: { emit: () => {} },
  };
  return calls;
}

const conversions = (calls) => calls.filter((c) => c[0] === "event" && c[1] === "conversion");

test("com consentimento e IDs, o clique no WhatsApp envia uma conversão", () => {
  const calls = stubWindow("granted");
  withAds.trackEvent("whatsapp_click", { location: "lp-hero" });
  assert.deepEqual(conversions(calls), [
    ["event", "conversion", { send_to: "AW-123/abc", transport_type: "beacon" }],
  ]);
});

test("com a recusa, nenhuma conversão sai", () => {
  const calls = stubWindow("denied");
  withAds.trackEvent("whatsapp_click", { location: "lp-hero" });
  assert.equal(conversions(calls).length, 0);
});

test("fora da LP, sem decisão sobre cookies, nenhuma conversão sai", () => {
  const calls = stubWindow(null);
  withAds.trackEvent("whatsapp_click", { location: "lp-hero" });
  assert.equal(conversions(calls).length, 0);
});

test("LP sem escolha inicia só Ads com restrições antes da configuração", () => {
  const calls = stubWindow(null);
  window.location = { pathname: "/criacao-de-sites/" };
  window.fbq = () => assert.fail("Meta sem consentimento");
  const mode = lpAds.googleMode(window.location.pathname, null);
  assert.equal(mode, "cookieless");
  lpAds.configureGoogle(mode, false);
  assert.deepEqual(calls[0], ["consent", "default", {
    analytics_storage: "denied", ad_storage: "denied",
    ad_user_data: "denied", ad_personalization: "denied",
  }]);
  assert.deepEqual(calls[1], ["set", "ads_data_redaction", true]);
  assert.deepEqual(calls.filter(c => c[0] === "config"), [["config", "AW-123"]]);
  lpAds.trackEvent("form_submit", { form_id: "orcamento" });
  assert.equal(conversions(calls).length, 0);
  lpAds.trackEvent("whatsapp_click", { location: "lp-hero" });
  lpAds.trackEvent("generate_lead", { form_id: "orcamento" });
  assert.deepEqual(calls.filter(c => c[0] === "event").map(c => c[2].send_to),
    ["AW-123/abc", "AW-123/lead"]);
  window.location.pathname = "/privacidade";
  lpAds.trackEvent("whatsapp_click", {});
  assert.equal(conversions(calls).length, 2);
  lpAds.configureGoogle("full", true);
  assert.equal(calls.at(-2)[1], "update");
  assert.deepEqual(calls.at(-1), ["config", lpAds.GA_ID]);
});

test("LP com recusa ou sem ID não inicia Ads", () => {
  const calls = stubWindow("denied");
  window.location = { pathname: "/criacao-de-sites" };
  assert.equal(lpAds.googleMode(window.location.pathname, "denied"), "off");
  assert.equal(withoutAds.googleMode(window.location.pathname, null), "off");
  lpAds.trackEvent("whatsapp_click", {});
  lpAds.trackEvent("generate_lead", { form_id: "orcamento" });
  assert.deepEqual(calls, []);
});

test("o aviso de cookies aparece na LP enquanto o Ads não está configurado", () => {
  assert.equal(withoutAds.showConsentBanner("/criacao-de-sites", true), true);
  assert.equal(withoutAds.showConsentBanner("/criacao-de-sites", false), false);
  assert.equal(lpAds.showConsentBanner("/criacao-de-sites", true), false);
  assert.equal(lpAds.showConsentBanner("/", true), true);
});

test("sem as variáveis, nenhuma conversão sai e o GA4 continua", () => {
  const calls = stubWindow("granted");
  withoutAds.trackEvent("whatsapp_click", { location: "lp-hero" });
  assert.equal(conversions(calls).length, 0);
  assert.ok(calls.some((c) => c[1] === "whatsapp_click"));
});

test("o clique no WhatsApp não é enviado como lead", () => {
  const calls = stubWindow("granted");
  const meta = [];
  globalThis.window.fbq = (...args) => meta.push(args);
  withAds.trackEvent("whatsapp_click", { location: "lp-hero" });
  assert.equal(calls.filter((c) => c[1] === "generate_lead").length, 0);
  assert.deepEqual(meta, [["track", "Contact", { content_name: "lp-hero" }]]);
});

test("um clique no WhatsApp gera um único evento whatsapp_click no GA4", () => {
  const calls = stubWindow("granted");
  withAds.trackEvent("whatsapp_click", { location: "lp-hero" });
  assert.equal(calls.filter((c) => c[1] === "whatsapp_click").length, 1);
});

test("o clique no CTA sai separado do clique no WhatsApp", () => {
  const calls = stubWindow("granted");
  withAds.trackCta("lp-hero", "whatsapp");
  assert.deepEqual(
    calls.filter((c) => c[0] === "event"),
    [
      [
        "event",
        "cta_click",
        { cta_id: "lp-hero", cta_dest: "whatsapp", contact_channel: "whatsapp", transport_type: "beacon" },
      ],
    ],
  );
});

test("sem consentimento, o clique no CTA não chega ao GA4", () => {
  const calls = stubWindow(null);
  withAds.trackCta("lp-hero", "whatsapp");
  assert.equal(calls.length, 0);
});

test("o Insights recebe o CTA e a abertura de projeto como eventos nomeados", () => {
  assert.deepEqual(withAds.insightsEventFor("cta_click", { cta_id: "lp-hero", section: "hero" }), {
    name: "custom_event",
    properties: { name: "cta.click", element_id: "lp-hero", section_role: "hero" },
    urgency: "urgent",
  });
  assert.deepEqual(withAds.insightsEventFor("project_open", { project: "mj-engenharia" }), {
    name: "custom_event",
    properties: { name: "project.open", element_id: "mj-engenharia" },
    urgency: "urgent",
  });
});

test("nenhum parâmetro de evento aceita telefone ou e-mail", () => {
  assert.equal(withAds.insightsEventFor("cta_click", { cta_id: "5548999916638" }), null);
  assert.equal(withAds.insightsEventFor("cta_click", { cta_id: "a@b.com" }), null);
});

test("outro evento não vira conversão", () => {
  const calls = stubWindow("granted");
  withAds.trackEvent("email_click", { location: "footer" });
  assert.equal(conversions(calls).length, 0);
});

// ── Taxonomia de 2026-12-09: CTAs com contexto, FAQ, formulário e lead ──────

test("o clique no CTA leva texto, lugar, seção e serviço, sem dado pessoal", () => {
  const calls = stubWindow("granted");
  withAds.trackCta("lp-percepcao", "whatsapp", "percepcao", {
    cta_text: "Quero melhorar meu site",
    cta_location: "section",
    service_type: "redesign",
  });
  assert.deepEqual(calls.filter((c) => c[0] === "event"), [
    [
      "event",
      "cta_click",
      {
        cta_id: "lp-percepcao",
        cta_dest: "whatsapp",
        cta_text: "Quero melhorar meu site",
        cta_location: "section",
        section_id: "percepcao",
        contact_channel: "whatsapp",
        service_type: "redesign",
        transport_type: "beacon",
      },
    ],
  ]);
});

test("o texto de um botão que mostra telefone ou e-mail não vai para a medição", () => {
  assert.equal(withAds.safeLabel("+55 48 99991-6638"), undefined);
  assert.equal(withAds.safeLabel("fale@exemplo.com"), undefined);
  assert.equal(withAds.safeLabel("  Solicitar   orçamento 	 pelo WhatsApp "), "Solicitar orçamento pelo WhatsApp");
});

test("o lead só existe quando generate_lead é chamado: clique e abertura não geram", () => {
  const calls = stubWindow("granted");
  const meta = [];
  globalThis.window.fbq = (...args) => meta.push(args);
  withAds.trackEvent("whatsapp_click", { location: "lp-final" });
  withAds.trackEvent("form_open", { form_id: "orcamento", section: "contato" });
  withAds.trackEvent("form_start", { form_id: "orcamento", section: "contato" });
  withAds.trackEvent("form_error", { form_id: "orcamento", section: "contato", error_fields: "nome.whatsapp" });
  assert.equal(calls.filter((c) => c[1] === "generate_lead").length, 0);
  assert.equal(meta.filter((m) => m[1] === "Lead").length, 0);
  withAds.trackEvent("generate_lead", { form_id: "orcamento", section: "contato", service_type: "landing" });
  assert.deepEqual(
    calls.filter((c) => c[1] === "generate_lead"),
    [
      [
        "event",
        "generate_lead",
        {
          form_id: "orcamento",
          section_id: "contato",
          contact_channel: "form",
          service_type: "landing",
          transport_type: "beacon",
        },
      ],
    ],
  );
  assert.equal(meta.filter((m) => m[1] === "Lead").length, 1);
});

test("sem consentimento, formulário e FAQ não chegam ao GA4", () => {
  const calls = stubWindow("denied");
  withAds.trackEvent("form_open", { form_id: "orcamento" });
  withAds.trackEvent("faq_expand", { faq_id: "03", section: "perguntas" });
  withAds.trackEvent("generate_lead", { form_id: "orcamento" });
  withAds.trackEvent("section_view", { section: "hero" });
  assert.equal(calls.length, 0);
});

test("o Insights recebe FAQ e formulário como eventos nomeados, e o lead como form_submit", () => {
  assert.deepEqual(withAds.insightsEventFor("faq_expand", { faq_id: "03", section: "perguntas" }), {
    name: "custom_event",
    properties: { name: "faq.expand", element_id: "03", section_role: "perguntas" },
    urgency: "normal",
  });
  assert.deepEqual(withAds.insightsEventFor("form_open", { form_id: "orcamento", section: "contato" }), {
    name: "custom_event",
    properties: { name: "form.open", element_id: "orcamento", section_role: "contato" },
    urgency: "normal",
  });
  assert.deepEqual(withAds.insightsEventFor("generate_lead", { form_id: "orcamento", section: "contato" }), {
    name: "form_submit",
    properties: { form_role: "lead", form_id: "orcamento", section_role: "contato" },
    urgency: "urgent",
  });
  // As seções o tracker mede sozinho: o site não duplica.
  assert.equal(withAds.insightsEventFor("section_view", { section: "hero" }), null);
});

test("form_start vai ao Insights como evento canônico, com o id do formulário", () => {
  assert.deepEqual(withAds.insightsEventFor("form_start", { form_id: "orcamento", section: "contato" }), {
    name: "form_start",
    properties: { form_id: "orcamento", section_role: "contato" },
    urgency: "normal",
  });
});

test("tudo que vai ao Insights usa só nomes e propriedades que o coletor aceita", () => {
  // O coletor recusa o LOTE inteiro por uma propriedade fora da lista.
  const porEvento = {
    whatsapp_click: ["element_id", "element_role", "section_role", "section_id"],
    email_click: ["element_id", "element_role", "section_role", "section_id"],
    custom_event: ["name", "element_id", "section_role", "section_id"],
    form_start: ["form_id", "form_role", "section_role", "section_id"],
    form_submit: ["form_id", "form_role", "section_role", "section_id"],
  };
  const token = /^[A-Za-z0-9_.:-]{1,120}$/;
  const nomeCustom = /^[a-z0-9]+([.:-][a-z0-9_]+)+$/;
  const amostras = [
    ["whatsapp_click", { location: "lp-hero", section: "hero", cta_text: "Solicitar orçamento", service_type: "redesign" }],
    ["cta_click", { cta_id: "lp-hero-projetos", cta_dest: "anchor", section: "hero", cta_text: "Conhecer projetos" }],
    ["faq_expand", { faq_id: "03", section: "perguntas" }],
    ["form_open", { form_id: "orcamento", section: "contato" }],
    ["form_start", { form_id: "orcamento", section: "contato" }],
    ["form_error", { form_id: "orcamento", section: "contato", error_fields: "nome.whatsapp" }],
    ["generate_lead", { form_id: "orcamento", section: "contato", service_type: "landing" }],
    ["project_open", { project: "machado-plataformas", section: "projetos" }],
    ["portfolio_click", { project: "nord-arch", section: "projetos" }],
  ];
  for (const [nome, params] of amostras) {
    const ev = withAds.insightsEventFor(nome, params);
    assert.ok(ev, nome);
    const permitidas = porEvento[ev.name];
    assert.ok(permitidas, `${nome} virou ${ev.name}, que o coletor não conhece`);
    for (const [k, v] of Object.entries(ev.properties)) {
      assert.ok(permitidas.includes(k), `${nome}: propriedade ${k} não é aceita em ${ev.name}`);
      assert.match(v, token, `${nome}: valor de ${k}`);
    }
    if (ev.name === "custom_event") {
      assert.match(ev.properties.name, nomeCustom, nome);
      assert.ok(ev.properties.name.length >= 3 && ev.properties.name.length <= 64);
    }
  }
});

test("portfolio_click: um clique num case leva o projeto como project_id", () => {
  assert.deepEqual(withAds.insightsEventFor("portfolio_click", { project: "nord-arch", section: "projetos" }), {
    name: "custom_event",
    properties: { name: "portfolio.click", element_id: "nord-arch", section_role: "projetos" },
    urgency: "urgent",
  });
  const calls = stubWindow("granted");
  withAds.trackPortfolio("nord-arch", "projetos");
  assert.deepEqual(calls, [
    ["event", "portfolio_click", { project_id: "nord-arch", section_id: "projetos", transport_type: "beacon" }],
  ]);
});

test("project_open segue com o parâmetro antigo e ganha project_id", () => {
  const calls = stubWindow("granted");
  withAds.trackProjectOpen("machado-plataformas", "projetos");
  assert.deepEqual(calls, [
    ["event", "project_open", { project: "machado-plataformas", project_id: "machado-plataformas", transport_type: "beacon" }],
  ]);
});

test("sem consentimento o GA4 não recebe nada; o Insights recebe sem dado pessoal", () => {
  const calls = stubWindow("denied");
  const insights = [];
  globalThis.window.__codedInsightsInternals = { emit: (...a) => insights.push(a) };
  withAds.trackPortfolio("nord-arch", "projetos");
  withAds.trackEvent("generate_lead", { form_id: "orcamento", section: "contato", service_type: "landing" });
  withAds.trackEvent("faq_expand", { faq_id: "03", section: "perguntas" });
  assert.equal(calls.length, 0);
  assert.equal(insights.length, 3);
});

test("generate_lead leva canal e serviço, e nunca um dado do visitante", () => {
  const calls = stubWindow("granted");
  withAds.trackEvent("generate_lead", { form_id: "orcamento", section: "contato", service_type: "redesign" });
  const lead = calls.find((c) => c[1] === "generate_lead");
  assert.deepEqual(lead[2], {
    form_id: "orcamento",
    section_id: "contato",
    contact_channel: "form",
    service_type: "redesign",
    transport_type: "beacon",
  });
});

/** Pote de cookies mínimo: nome + domínio, apaga quando expira no passado. */
function stubCookies(hostname, inicial) {
  const pote = new Map(inicial.map(([nome, dominio]) => [`${nome}|${dominio}`, nome]));
  globalThis.document = {
    get cookie() {
      return [...pote.values()].map((n) => `${n}=1`).join("; ");
    },
    set cookie(linha) {
      const [par, ...attrs] = linha.split(";").map((s) => s.trim());
      const nome = par.split("=")[0];
      const dominio = attrs.find((a) => a.startsWith("domain="))?.slice(7) ?? hostname;
      if (attrs.some((a) => a.startsWith("expires=") && a.includes("1970"))) pote.delete(`${nome}|${dominio}`);
      else pote.set(`${nome}|${dominio}`, nome);
    },
  };
  globalThis.window = {
    location: { hostname },
    localStorage: { getItem: () => null, setItem: () => {} },
    dispatchEvent: () => {},
  };
  globalThis.CustomEvent ??= class extends Event {
    constructor(type, init) {
      super(type);
      this.detail = init?.detail;
    }
  };
  return pote;
}

test("revogar apaga os cookies do GA4, do Google Ads e da Meta, inclusive no domínio-raiz", () => {
  const pote = stubCookies("www.codedbym.com", [
    ["_ga", ".codedbym.com"],
    ["_ga_Q83X8CQL3X", ".codedbym.com"],
    ["_gcl_au", ".codedbym.com"],
    ["_fbp", ".codedbym.com"],
    ["_gid", "www.codedbym.com"],
    ["preferencia-propria", "www.codedbym.com"],
  ]);
  withAds.setConsent("denied");
  assert.deepEqual([...pote.values()], ["preferencia-propria"]);
});

test("aceitar não apaga cookie nenhum", () => {
  const pote = stubCookies("www.codedbym.com", [["_ga", ".codedbym.com"], ["_fbp", ".codedbym.com"]]);
  withAds.setConsent("granted");
  assert.equal(pote.size, 2);
});
