// Testes de lib/attribution.ts. Roda com: node --test scripts/attribution.test.mts
import { test } from "node:test";
import assert from "node:assert/strict";
import { ATTRIBUTION_KEY, currentAttribution, mergeAttribution, parseAttribution, withConsent } from "../lib/attribution.ts";

function janela(search, guardado) {
  const mem = new Map(guardado ? [[ATTRIBUTION_KEY, JSON.stringify(guardado)]] : []);
  globalThis.window = {
    location: { search },
    sessionStorage: { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v) },
  };
  return mem;
}

test("lê UTMs e identificadores de clique da URL", () => {
  assert.deepEqual(parseAttribution("?utm_source=google&utm_medium=cpc&utm_campaign=sites&gclid=Cj0abc_123-x&outra=1"), {
    utm_source: "google",
    utm_medium: "cpc",
    utm_campaign: "sites",
    gclid: "Cj0abc_123-x",
  });
});

test("valor estranho na URL é descartado", () => {
  assert.deepEqual(parseAttribution("?utm_source=%3Cscript%3E&utm_campaign=ok"), { utm_campaign: "ok" });
});

test("sem consentimento os identificadores de clique saem; as UTMs ficam", () => {
  const a = { utm_source: "google", gclid: "g", gbraid: "b", wbraid: "w" };
  assert.deepEqual(withConsent(a, false), { utm_source: "google" });
  assert.deepEqual(withConsent(a, true), a);
});

test("a campanha da URL atual vence a guardada; URL sem campanha não apaga", () => {
  assert.deepEqual(mergeAttribution({ utm_source: "a" }, { utm_source: "b" }), { utm_source: "b" });
  assert.deepEqual(mergeAttribution({ utm_source: "a" }, {}), { utm_source: "a" });
});

test("sem consentimento o gclid não é guardado nem devolvido", () => {
  const mem = janela("?utm_source=google&gclid=abc");
  assert.deepEqual(currentAttribution(false), { utm_source: "google" });
  assert.equal(mem.get(ATTRIBUTION_KEY), JSON.stringify({ utm_source: "google" }));
});

test("com consentimento o gclid acompanha, e sobrevive à navegação", () => {
  const mem = janela("?utm_source=google&gclid=abc");
  assert.deepEqual(currentAttribution(true), { utm_source: "google", gclid: "abc" });
  globalThis.window.location.search = "";
  assert.deepEqual(currentAttribution(true), { utm_source: "google", gclid: "abc" });
  // Consentimento retirado depois: o identificador guardado deixa de sair e é apagado.
  assert.deepEqual(currentAttribution(false), { utm_source: "google" });
  assert.equal(mem.get(ATTRIBUTION_KEY), JSON.stringify({ utm_source: "google" }));
});

test("armazenamento adulterado não vira atribuição", () => {
  janela("", { utm_source: "<img onerror=x>", gclid: "ok-1" });
  assert.deepEqual(currentAttribution(true), { gclid: "ok-1" });
});

test("visita sem campanha não guarda nada", () => {
  const mem = janela("");
  assert.deepEqual(currentAttribution(true), {});
  assert.equal(mem.size, 0);
});
