// Testes da conversão do Google Ads. Roda com: node --test scripts/analytics.test.mts
import { test } from "node:test";
import assert from "node:assert/strict";
import * as withAds from "../lib/analytics.ts";

const WA = "AW-18566337719/4o_ICPGUhNcdELepj5VF";
const FORM = "AW-18566337719/uQjmCO6UhNcdELepj5VF";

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

const todos = (v) => ({ ad_storage: v, ad_user_data: v, ad_personalization: v, analytics_storage: v });

/** Janela sem gtag, como numa carga nova. Devolve a fila que o gtag.js leria. */
function janelaNova(consent, search = "") {
  globalThis.window = {
    localStorage: { getItem: () => consent },
    location: { pathname: "/criacao-de-sites", search },
  };
  withAds.iniciarGoogle();
  return () => window.dataLayer.map((a) => Array.from(a));
}

test("sem escolha: padrão negado antes dos dois config, GA4 e depois Ads", () => {
  const fila = janelaNova(null)();
  assert.deepEqual(fila[0], ["consent", "default", { ...todos("denied"), wait_for_update: 500 }]);
  assert.equal(fila[1][0], "js");
  assert.deepEqual(fila.slice(2), [["config", "G-Q83X8CQL3X"], ["config", "AW-18566337719"]]);
});

test("escolha salva entra como update logo depois do padrão", () => {
  for (const escolha of ["granted", "denied"]) {
    const fila = janelaNova(escolha)();
    assert.equal(fila[0][1], "default");
    assert.deepEqual(fila[1], ["consent", "update", todos(escolha)]);
    assert.deepEqual(fila.slice(2).map((c) => c[0]), ["js", "config", "config"]);
  }
});

test("iniciar de novo não repete a configuração", () => {
  const ler = janelaNova(null);
  withAds.iniciarGoogle();
  assert.equal(ler().filter((c) => c[0] === "config").length, 2);
});

test("debug_mode entra só no config do GA4", () => {
  const fila = janelaNova(null, "?debug_mode=true")();
  assert.deepEqual(fila.filter((c) => c[0] === "config"), [
    ["config", "G-Q83X8CQL3X", { debug_mode: true }],
    ["config", "AW-18566337719"],
  ]);
});

test("cada ação envia uma conversão, em qualquer estado de consentimento", () => {
  for (const consent of [null, "denied", "granted"]) {
    const calls = stubWindow(consent);
    withAds.trackEvent("whatsapp_click", { location: "lp-hero" });
    assert.deepEqual(conversions(calls), [["event", "conversion", { send_to: WA }]]);
    withAds.trackEvent("generate_lead", { form_id: "orcamento", section: "contato" });
    assert.deepEqual(conversions(calls).slice(1), [["event", "conversion", { send_to: FORM }]]);
  }
});

test("sem aceite, a Meta não recebe nada", () => {
  for (const consent of [null, "denied"]) {
    stubWindow(consent);
    window.fbq = () => assert.fail("Meta sem consentimento");
    withAds.trackEvent("whatsapp_click", { location: "lp-hero" });
    withAds.trackEvent("generate_lead", { form_id: "orcamento" });
  }
});

test("começar, errar ou tentar enviar o formulário não é conversão", () => {
  const calls = stubWindow("granted");
  for (const nome of ["form_start", "form_error", "form_submit"]) withAds.trackEvent(nome, { form_id: "orcamento" });
  withAds.trackCta("lp-hero", "whatsapp");
  assert.equal(conversions(calls).length, 0);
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
  withAds.trackEvent("form_start", { form_id: "orcamento" });
  withAds.trackEvent("faq_expand", { faq_id: "03", section: "perguntas" });
  withAds.trackEvent("generate_lead", { form_id: "orcamento" });
  withAds.trackEvent("section_view", { section: "hero" });
  assert.deepEqual(calls, [["event", "conversion", { send_to: FORM }]]);
});

test("o Insights recebe FAQ e formulário como eventos nomeados, e o lead como form_submit", () => {
  assert.deepEqual(withAds.insightsEventFor("faq_expand", { faq_id: "03", section: "perguntas" }), {
    name: "custom_event",
    properties: { name: "faq.expand", element_id: "03", section_role: "perguntas" },
    urgency: "normal",
  });
  assert.deepEqual(withAds.insightsEventFor("form_error", { form_id: "orcamento", section: "contato" }), {
    name: "custom_event",
    properties: { name: "form.error", element_id: "orcamento", section_role: "contato" },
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
  assert.deepEqual(calls, [["event", "conversion", { send_to: FORM }]]);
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

test("a escolha chega ao Google na hora, com os quatro sinais", () => {
  stubCookies("www.codedbym.com", []);
  const calls = [];
  window.gtag = (...a) => calls.push(a);
  withAds.setConsent("granted");
  assert.equal(window["ga-disable-G-Q83X8CQL3X"], false);
  withAds.setConsent("denied");
  assert.deepEqual(calls, [
    ["consent", "update", todos("granted")],
    ["consent", "update", todos("denied")],
  ]);
});

test("só quem revoga um aceite desliga o GA4 até recarregar", () => {
  stubCookies("www.codedbym.com", []);
  withAds.setConsent("denied");
  assert.equal(window["ga-disable-G-Q83X8CQL3X"], false);
  window.localStorage.getItem = () => "granted";
  withAds.setConsent("denied");
  assert.equal(window["ga-disable-G-Q83X8CQL3X"], true);
  withAds.setConsent("granted");
  assert.equal(window["ga-disable-G-Q83X8CQL3X"], false);
});
