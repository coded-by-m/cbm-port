// Testes das regras de leads. Roda com: node --test scripts/leads.test.mts
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ESQUEMA } from "../lib/leads/esquema.ts";
import {
  atribuicaoDe,
  chaveValida,
  csvAds,
  dataParaAds,
  ehTeste,
  impressaoDe,
  indicadores,
  limpar,
  resumoDoIp,
  seguroParaPlanilha,
  umaLinha,
} from "../lib/leads/regras.ts";

const base = { nome: "Ana", empresa: "Empresa", whatsapp: "48999990000", servico: "landing", site: "", descricao: "" };

test("o esquema do código é o mesmo de db/leads.sql", () => {
  const arquivo = readFileSync(new URL("../db/leads.sql", import.meta.url), "utf8")
    .replace(/\r\n/g, "\n")
    .split("\n")
    .filter((l) => !l.startsWith("--"))
    .join("\n")
    .trim();
  assert.equal(ESQUEMA.trim(), arquivo);
});

test("limpar tira caracteres de controle, apara e corta", () => {
  assert.equal(limpar("  a\u0000b\u0007c  ", 10), "abc");
  assert.equal(limpar("abcdef", 3), "abc");
  assert.equal(limpar(42, 10), "");
  assert.equal(limpar("linha 1\nlinha 2", 50), "linha 1\nlinha 2");
});

test("umaLinha não deixa quebra de linha passar (assunto de e-mail)", () => {
  assert.equal(umaLinha("Empresa\r\nBcc: x", 50), "Empresa Bcc: x");
});

test("valor que parece fórmula ganha apóstrofo só a caminho da planilha", () => {
  assert.equal(seguroParaPlanilha("=SOMA(A1)"), "'=SOMA(A1)");
  assert.equal(seguroParaPlanilha("+55 48"), "'+55 48");
  assert.equal(seguroParaPlanilha("Empresa"), "Empresa");
});

test("a impressão ignora caixa, espaços e a máscara do telefone", () => {
  const a = impressaoDe(base);
  assert.equal(impressaoDe({ ...base, nome: "  ANA ", whatsapp: "(48) 99999-0000" }), a);
  assert.notEqual(impressaoDe({ ...base, empresa: "Outra" }), a);
  assert.notEqual(impressaoDe({ ...base, servico: "redesign" }), a);
  assert.match(a, /^[0-9a-f]{40}$/);
  const e = impressaoDe({ ...base, whatsapp: "", email: "ana@empresa.com" });
  assert.equal(impressaoDe({ ...base, whatsapp: "", email: " ANA@empresa.com" }), e);
  assert.notEqual(impressaoDe({ ...base, whatsapp: "", email: "bia@empresa.com" }), e);
});

test("o IP vira um resumo que depende do sal", () => {
  assert.match(resumoDoIp("203.0.113.9", "sal"), /^[0-9a-f]{32}$/);
  assert.notEqual(resumoDoIp("203.0.113.9", "sal"), resumoDoIp("203.0.113.9", "outro"));
  assert.ok(!resumoDoIp("203.0.113.9", "sal").includes("203"));
});

test("lead de teste é reconhecido pelo prefixo [TESTE]", () => {
  assert.equal(ehTeste("[TESTE] Ana", "Empresa"), true);
  assert.equal(ehTeste("Ana", " [teste] Empresa"), true);
  assert.equal(ehTeste("Ana Teste", "Empresa de Testes"), false);
});

test("chave de idempotência: só o formato de um UUID passa", () => {
  assert.equal(chaveValida("0b7f0e0c-3f2a-4a53-9c0d-1f2e3d4c5b6a"), true);
  assert.equal(chaveValida("curta"), false);
  assert.equal(chaveValida("com espaço e ; drop table"), false);
  assert.equal(chaveValida(123), false);
});

test("identificador de clique só entra com consentimento", () => {
  const corpo = { utm_source: "google", utm_campaign: "sites", gclid: "abc", gbraid: "g1", wbraid: "w1" };
  const sem = atribuicaoDe({ ...corpo, consentimento: false });
  assert.deepEqual([sem.utm_source, sem.utm_campaign, sem.gclid, sem.gbraid, sem.wbraid], ["google", "sites", "", "", ""]);
  const com = atribuicaoDe({ ...corpo, consentimento: true });
  assert.deepEqual([com.gclid, com.gbraid, com.wbraid, com.consentimento], ["abc", "g1", "w1", true]);
  // "true" em texto não é consentimento.
  assert.equal(atribuicaoDe({ ...corpo, consentimento: "true" }).gclid, "");
});

test("parâmetro de campanha com conteúdo estranho é descartado", () => {
  const a = atribuicaoDe({ utm_source: "<script>", utm_campaign: "ok_1", consentimento: true, gclid: "a'b" });
  assert.deepEqual([a.utm_source, a.utm_campaign, a.gclid], ["", "ok_1", ""]);
});

test("data no formato da importação do Google Ads, no fuso de São Paulo", () => {
  assert.equal(dataParaAds(new Date("2026-12-09T17:03:11Z")), "2026-12-09 14:03:11-03:00");
});

test("CSV do Google Ads: cabeçalho, fuso e nenhum dado pessoal", () => {
  const linhas = [
    { gclid: "G1", gbraid: "", wbraid: "", quando: new Date("2026-12-09T17:03:11Z"), valor: 1500 },
    { gclid: "", gbraid: "B1", wbraid: "", quando: new Date("2026-12-09T18:00:00Z"), valor: null },
    { gclid: "", gbraid: "", wbraid: "", quando: new Date("2026-12-09T18:00:00Z"), valor: null },
  ];
  assert.equal(
    csvAds(linhas, "Contrato fechado", "gclid"),
    "Parameters:TimeZone=America/Sao_Paulo\nGoogle Click ID,Conversion Name,Conversion Time,Conversion Value,Conversion Currency\nG1,Contrato fechado,2026-12-09 14:03:11-03:00,1500.00,BRL\n",
  );
  const g = csvAds(linhas, "Contrato fechado", "gbraid").trim().split("\n");
  assert.equal(g.length, 3);
  assert.equal(g[2], "B1,Contrato fechado,2026-12-09 15:00:00-03:00,,");
});

test("indicadores: sem base, o resultado é nulo — nunca zero inventado", () => {
  const vazio = indicadores({ leads: 0, qualificados: 0, propostas: 0, fechados: 0, receita: 0 }, null);
  assert.deepEqual(Object.values(vazio), [null, null, null, null, null, null, null]);
  const f = indicadores({ leads: 10, qualificados: 4, propostas: 3, fechados: 2, receita: 5000 }, 1000);
  assert.deepEqual(f, {
    taxaQualificacao: 0.4,
    taxaFechamento: 0.2,
    ticketMedio: 2500,
    cpl: 100,
    custoPorQualificado: 250,
    cac: 500,
    roas: 5,
  });
  // Sem gasto informado, custo nenhum é calculado.
  const semGasto = indicadores({ leads: 10, qualificados: 4, propostas: 3, fechados: 2, receita: 5000 }, null);
  assert.deepEqual([semGasto.cpl, semGasto.cac, semGasto.roas], [null, null, null]);
});
