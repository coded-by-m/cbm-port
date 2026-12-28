// Operação dos leads pelo terminal. NÃO é um CRM: é o mínimo para ver o que
// chegou, registrar o que aconteceu de verdade (conversa confirmada, lead
// qualificado, proposta, contrato) e levar isso para o Google Ads.
//
//   node scripts/leads.mts ajuda
//
// Lê a URL do banco de LEAD_DATABASE_URL / DATABASE_URL / POSTGRES_URL (do
// ambiente ou de `.env.local`). Documentação: docs/lp/leads.md.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { join } from "node:path";
import postgres from "postgres";
import { ETAPAS, csvAds, ehTeste, impressaoDe, indicadores, limpar, umaLinha, type Etapa } from "../lib/leads/regras.ts";

const AJUDA = `
Leads da landing /criacao-de-sites

  preparar                              cria as tabelas (idempotente)
  listar [--limite 30] [--testes]       últimos leads (sem --testes, só os reais)
  ver <id>                              um lead inteiro
  pendentes                             leads gravados cujo aviso ainda não foi entregue
  conversa --nome N --empresa E --whatsapp 48999990000 --servico institucional|landing|redesign|nao-sei
           [--descricao "..."] [--utm_source S --utm_medium M --utm_campaign C]
           [--gclid X --consentimento] [--quando 2026-12-09T14:00]
                                        registra uma CONVERSA REAL de WhatsApp como lead (whatsapp_lead)
  etapa <id> qualificado|proposta|fechado|perdido [--valor 1500] [--motivo "..."] [--quando ...]
                                        registra o que aconteceu com o lead
  resumo [--desde 2026-12-01] [--ate 2026-12-31] [--gasto 350]
                                        funil do período; com --gasto: CPL, custo por qualificado, CAC, ROAS
  exportar-ads recebido|conversa|qualificado|proposta|fechado --conversao "Nome exato da ação no Google Ads"
           [--desde ...] [--saida exportacoes-ads]
                                        CSV de conversões offline (só leads com identificador de clique)
  apagar-testes --sim                   apaga os leads de teste ([TESTE])

<id> aceita o começo do identificador (8 caracteres bastam).
`;

if (existsSync(".env.local")) process.loadEnvFile(".env.local");
const [comando, ...resto] = process.argv.slice(2);
const posicionais: string[] = [];
const opcoes: Record<string, string> = {};
for (let i = 0; i < resto.length; i++) {
  const a = resto[i];
  if (!a.startsWith("--")) posicionais.push(a);
  else if (i + 1 < resto.length && !resto[i + 1].startsWith("--")) opcoes[a.slice(2)] = resto[++i];
  else opcoes[a.slice(2)] = "sim";
}

function sair(msg: string): never {
  console.error(msg);
  process.exit(1);
}

if (!comando || comando === "ajuda") {
  console.log(AJUDA);
  process.exit(0);
}

const url = process.env.LEAD_DATABASE_URL || process.env.DATABASE_URL || process.env.POSTGRES_URL;
if (!url) sair("Sem banco: defina LEAD_DATABASE_URL (ou DATABASE_URL) no ambiente ou em .env.local.");
const sql = postgres(url, { max: 1, prepare: false, connect_timeout: 10, onnotice: () => {} });

const data = (v: string | undefined, nome: string) => {
  if (!v) return null;
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) sair(`--${nome}: data inválida (use 2026-12-09 ou 2026-12-09T14:00).`);
  return d;
};
const dinheiro = (v: number | null) =>
  v == null ? "não calculado" : v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const pct = (v: number | null) => (v == null ? "não calculado" : `${(v * 100).toFixed(1).replace(".", ",")}%`);
const quando = (d: Date | null) =>
  d ? new Date(d).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", dateStyle: "short", timeStyle: "short" }) : "";

async function achar(prefixo: string | undefined) {
  if (!prefixo || !/^[0-9a-f-]{6,36}$/i.test(prefixo)) sair("Informe o identificador do lead (ou o começo dele, 6+ caracteres).");
  const achados = await sql`select * from leads where id::text like ${prefixo.toLowerCase() + "%"} limit 2`;
  if (achados.length === 0) sair("Nenhum lead com esse identificador.");
  if (achados.length > 1) sair("Mais de um lead começa assim: informe mais caracteres.");
  return achados[0];
}

try {
  if (comando === "preparar") {
    const esquema = readFileSync(new URL("../db/leads.sql", import.meta.url), "utf8");
    await sql.unsafe(esquema);
    console.log("Tabelas prontas.");
  } else if (comando === "listar" || comando === "pendentes") {
    const limite = Math.min(Number(opcoes.limite) || 30, 500);
    const linhas =
      comando === "pendentes"
        ? await sql`select * from leads where notificado_em is null order by criado_em desc limit ${limite}`
        : opcoes.testes
          ? await sql`select * from leads order by criado_em desc limit ${limite}`
          : await sql`select * from leads where teste = false order by criado_em desc limit ${limite}`;
    if (linhas.length === 0) console.log(comando === "pendentes" ? "Nenhum aviso pendente." : "Nenhum lead.");
    for (const l of linhas) {
      const campanha = [l.utm_source, l.utm_campaign].filter(Boolean).join("/") || l.origem || "-";
      console.log(
        [
          l.id.slice(0, 8),
          quando(l.criado_em),
          l.canal.padEnd(10),
          l.estagio.padEnd(11),
          (l.servico || "-").padEnd(13),
          [l.nome, l.empresa, l.email].filter(Boolean).join(" · "),
          `[${campanha}]`,
          l.teste ? "(teste)" : "",
          l.notificado_em ? "" : `(aviso pendente: ${l.notificacao_erro ?? "não enviado"})`,
        ].join("  "),
      );
    }
  } else if (comando === "ver") {
    const l = await achar(posicionais[0]);
    for (const [k, v] of Object.entries(l)) {
      if (v === null || v === "" || k === "impressao" || k === "chave") continue;
      console.log(`${k.padEnd(24)} ${v instanceof Date ? quando(v) : v}`);
    }
  } else if (comando === "conversa") {
    const nome = umaLinha(opcoes.nome, 120);
    const empresa = umaLinha(opcoes.empresa, 160);
    const whatsapp = (opcoes.whatsapp ?? "").replace(/\D/g, "");
    const servico = opcoes.servico ?? "";
    if (!nome || !empresa) sair("--nome e --empresa são obrigatórios.");
    if (whatsapp.length < 10 || whatsapp.length > 11) sair("--whatsapp: DDD + número, 10 ou 11 dígitos.");
    if (!["institucional", "landing", "redesign", "nao-sei"].includes(servico)) sair("--servico: institucional, landing, redesign ou nao-sei.");
    const consentimento = opcoes.consentimento === "sim";
    const clique = (k: string) => (consentimento ? umaLinha(opcoes[k], 200) : "");
    if ((opcoes.gclid || opcoes.gbraid || opcoes.wbraid) && !consentimento) {
      console.error("Aviso: identificador de clique ignorado (sem --consentimento).");
    }
    const lead = {
      canal: "whatsapp",
      chave: randomUUID(),
      impressao: impressaoDe({ nome, empresa, whatsapp, servico, site: "", descricao: `whatsapp:${opcoes.quando ?? new Date().toISOString().slice(0, 10)}` }),
      nome,
      empresa,
      whatsapp,
      servico,
      descricao: limpar(opcoes.descricao, 2000),
      pagina: "/criacao-de-sites",
      origem: umaLinha(opcoes.origem, 64),
      utm_source: umaLinha(opcoes.utm_source, 120),
      utm_medium: umaLinha(opcoes.utm_medium, 120),
      utm_campaign: umaLinha(opcoes.utm_campaign, 120),
      utm_content: umaLinha(opcoes.utm_content, 120),
      utm_term: umaLinha(opcoes.utm_term, 120),
      gclid: clique("gclid"),
      gbraid: clique("gbraid"),
      wbraid: clique("wbraid"),
      consentimento,
      teste: ehTeste(nome, empresa),
      criado_em: data(opcoes.quando, "quando") ?? new Date(),
      // Registrada à mão por quem conversou: não há a quem avisar.
      notificado_em: new Date(),
    };
    const [novo] = await sql`insert into leads ${sql(lead)} returning id`;
    console.log(`Conversa registrada como lead ${novo.id.slice(0, 8)} (whatsapp_lead).`);
  } else if (comando === "etapa") {
    const l = await achar(posicionais[0]);
    const etapa = posicionais[1];
    const em = data(opcoes.quando, "quando") ?? new Date();
    const valor = opcoes.valor ? Number(opcoes.valor.replace(",", ".")) : null;
    if (opcoes.valor && (valor === null || !Number.isFinite(valor) || valor < 0)) sair("--valor: número em reais (ex.: 1500 ou 1500,00).");
    if (etapa === "qualificado") {
      await sql`update leads set estagio = 'qualificado', qualificado_em = ${em} where id = ${l.id}`;
    } else if (etapa === "proposta") {
      await sql`update leads set estagio = 'proposta', proposta_em = ${em}, proposta_valor = ${valor},
                qualificado_em = coalesce(qualificado_em, ${em}) where id = ${l.id}`;
    } else if (etapa === "fechado") {
      if (valor === null) sair("Contrato fechado pede --valor (o valor contratado).");
      await sql`update leads set estagio = 'fechado', fechado_em = ${em}, fechado_valor = ${valor},
                qualificado_em = coalesce(qualificado_em, ${em}) where id = ${l.id}`;
    } else if (etapa === "perdido") {
      await sql`update leads set estagio = 'perdido', perdido_em = ${em}, perdido_motivo = ${limpar(opcoes.motivo, 300) || null} where id = ${l.id}`;
    } else sair("Etapa: qualificado, proposta, fechado ou perdido.");
    console.log(`Lead ${l.id.slice(0, 8)}: ${etapa}${valor !== null ? ` (${dinheiro(valor)})` : ""}.`);
  } else if (comando === "resumo") {
    const desde = data(opcoes.desde, "desde") ?? new Date("2000-01-01");
    const ate = data(opcoes.ate, "ate") ?? new Date("2100-01-01");
    const gasto = opcoes.gasto ? Number(opcoes.gasto.replace(",", ".")) : null;
    if (opcoes.gasto && (gasto === null || !Number.isFinite(gasto))) sair("--gasto: número em reais.");
    const [f] = await sql`
      select count(*)::int as leads,
             count(*) filter (where canal = 'formulario')::int as formulario,
             count(*) filter (where canal = 'whatsapp')::int as whatsapp,
             count(qualificado_em)::int as qualificados,
             count(proposta_em)::int as propostas,
             count(fechado_em)::int as fechados,
             count(perdido_em)::int as perdidos,
             coalesce(sum(fechado_valor), 0)::float8 as receita
      from leads where teste = false and criado_em >= ${desde} and criado_em < ${ate}
    `;
    const i = indicadores(f as never, gasto);
    console.log(`Leads recebidos ........ ${f.leads}  (formulário ${f.formulario} · conversas de WhatsApp confirmadas ${f.whatsapp})`);
    console.log(`Qualificados ........... ${f.qualificados}  (${pct(i.taxaQualificacao)})`);
    console.log(`Propostas enviadas ..... ${f.propostas}`);
    console.log(`Contratos fechados ..... ${f.fechados}  (taxa de fechamento ${pct(i.taxaFechamento)})`);
    console.log(`Perdidos ............... ${f.perdidos}`);
    console.log(`Receita contratada ..... ${dinheiro(f.receita)}`);
    console.log(`Ticket médio ........... ${dinheiro(i.ticketMedio)}`);
    if (gasto === null) {
      console.log("CPL, custo por qualificado, CAC e ROAS: não calculados (informe o gasto do período com --gasto).");
    } else {
      console.log(`Gasto informado ........ ${dinheiro(gasto)}`);
      console.log(`CPL .................... ${dinheiro(i.cpl)}`);
      console.log(`Custo por qualificado .. ${dinheiro(i.custoPorQualificado)}`);
      console.log(`CAC .................... ${dinheiro(i.cac)}`);
      console.log(`ROAS ................... ${i.roas == null ? "não calculado" : i.roas.toFixed(2).replace(".", ",")}`);
    }
    console.log("Cliques no WhatsApp não entram aqui: clique não é lead. Eles estão no Coded Insights e no GA4.");
  } else if (comando === "exportar-ads") {
    const etapa = posicionais[0] as Etapa;
    if (!(etapa in ETAPAS)) sair("Etapa: recebido, conversa, qualificado, proposta ou fechado.");
    const conversao = opcoes.conversao;
    if (!conversao) sair('Informe --conversao com o nome EXATO da ação de conversão criada no Google Ads.');
    const desde = data(opcoes.desde, "desde") ?? new Date("2000-01-01");
    const def = ETAPAS[etapa];
    const canal = etapa === "recebido" ? "formulario" : etapa === "conversa" ? "whatsapp" : null;
    const linhas = await sql`
      select gclid, gbraid, wbraid, ${sql(def.coluna)} as quando, ${def.valor ? sql(def.valor) : sql`null`}::float8 as valor
      from leads
      where teste = false and consentimento = true
        and (gclid <> '' or gbraid <> '' or wbraid <> '')
        and ${sql(def.coluna)} is not null and ${sql(def.coluna)} >= ${desde}
        ${canal ? sql`and canal = ${canal}` : sql``}
      order by ${sql(def.coluna)}
    `;
    if (linhas.length === 0) {
      console.log("Nada a exportar: nenhum lead dessa etapa tem identificador de clique com consentimento.");
    } else {
      const pasta = opcoes.saida ?? "exportacoes-ads";
      mkdirSync(pasta, { recursive: true });
      for (const coluna of ["gclid", "gbraid", "wbraid"] as const) {
        const csv = csvAds(linhas as never, conversao, coluna);
        if (csv.trim().split("\n").length <= 2) continue;
        const arquivo = join(pasta, `ads-${def.evento}-${coluna}.csv`);
        writeFileSync(arquivo, csv);
        console.log(`${arquivo}: ${csv.trim().split("\n").length - 2} conversão(ões).`);
      }
      console.log("Os arquivos não contêm dado pessoal: só identificador do clique, conversão, data e valor.");
    }
  } else if (comando === "apagar-testes") {
    if (opcoes.sim !== "sim") sair("Confirme com --sim. Apaga só os leads marcados como teste.");
    const apagados = await sql`delete from leads where teste = true returning id`;
    console.log(`${apagados.length} lead(s) de teste apagado(s).`);
  } else {
    console.log(AJUDA);
  }
} finally {
  await sql.end({ timeout: 5 });
}
