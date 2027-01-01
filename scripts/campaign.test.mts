// Testes de lib/campaign.ts. Roda com: node --test scripts/campaign.test.mts
import { test } from "node:test";
import assert from "node:assert/strict";
import { cameFromGoogle, messageWithCampaign, readCampaign } from "../lib/campaign.ts";

test("UTM legível vira a origem", () => {
  assert.equal(readCampaign("?utm_campaign=site-empresa"), "site-empresa");
});

test("utm_content tem preferência sobre utm_campaign", () => {
  assert.equal(readCampaign("?utm_campaign=site-empresa&utm_content=anuncio-2"), "anuncio-2");
});

test("gclid sozinho não vira origem", () => {
  assert.equal(readCampaign("?gclid=abc123"), null);
});

test("fbclid sozinho não vira origem", () => {
  assert.equal(readCampaign("?fbclid=abc123"), null);
});

test("gclid junto de UTM não atrapalha", () => {
  assert.equal(readCampaign("?gclid=abc123&utm_campaign=site-empresa"), "site-empresa");
});

test("sem campanha, a mensagem fica limpa", () => {
  assert.equal(messageWithCampaign("Olá", null), "Olá");
});

test("com campanha, a origem entra no fim da mensagem", () => {
  assert.equal(messageWithCampaign("Olá", "site-empresa"), "Olá (origem: site-empresa)");
});

test("clique pago ou utm_source=google: veio do Google", () => {
  assert.equal(cameFromGoogle("?gclid=abc123"), true);
  assert.equal(cameFromGoogle("?gbraid=abc123"), true);
  assert.equal(cameFromGoogle("?wbraid=abc123"), true);
  assert.equal(cameFromGoogle("?utm_source=google&utm_campaign=x"), true);
  assert.equal(cameFromGoogle("?utm_source=Google"), true);
  assert.equal(cameFromGoogle("?utm_source=meta"), false);
  assert.equal(cameFromGoogle(""), false);
});

test("vindo do Google, a mensagem diz em português", () => {
  assert.equal(messageWithCampaign("Olá", "site-empresa", true), "Olá (vim pelo Google)");
  assert.equal(messageWithCampaign("Olá", null, true), "Olá (vim pelo Google)");
});
