import { createHash } from "node:crypto";

/**
 * Regras do recebimento de leads que não dependem de banco nem de rede.
 * Arquivo sem import de projeto de propósito: os testes (`scripts/leads.test.mts`)
 * carregam este módulo direto pelo Node.
 *
 * SÓ NO SERVIDOR (usa `node:crypto`).
 */

/** Texto limpo: sem caracteres de controle, aparado e com teto. */
export function limpar(v: unknown, max: number): string {
  if (typeof v !== "string") return "";
  return v
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "")
    .trim()
    .slice(0, max);
}

/** Uma linha só: para campos que viram assunto de e-mail ou coluna. */
export function umaLinha(v: unknown, max: number): string {
  return limpar(v, max).replace(/\s+/g, " ");
}

/**
 * Valor que vai para uma planilha (pelo webhook): se começa com `=`, `+`, `-`
 * ou `@`, ganha um apóstrofo e chega como texto, não como fórmula.
 */
export function seguroParaPlanilha(v: string): string {
  return /^[=+\-@]/.test(v) ? `'${v}` : v;
}

const sha = (s: string) => createHash("sha256").update(s).digest("hex");

/**
 * Impressão do CONTEÚDO do pedido. Dois envios com o mesmo e-mail, telefone, serviço,
 * nome, empresa, site e descrição são o mesmo pedido, não dois leads. Caixa e
 * espaços repetidos não contam como diferença.
 */
export function impressaoDe(d: {
  nome: string;
  empresa: string;
  whatsapp: string;
  servico: string;
  site: string;
  descricao: string;
  email?: string;
}): string {
  const norma = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();
  const partes = [d.whatsapp.replace(/\D/g, ""), d.servico, norma(d.nome), norma(d.empresa), norma(d.site), norma(d.descricao)];
  if (d.email) partes.push(norma(d.email));
  return sha(partes.join("\u0001")).slice(0, 40);
}

/** O IP nunca é guardado: só este resumo, e por um dia, para o limite de envios. */
export function resumoDoIp(ip: string, sal: string): string {
  return sha(`${sal}\u0001${ip}`).slice(0, 32);
}

/**
 * Lead de teste: nome ou empresa começando com `[TESTE]`. É gravado e avisado
 * (para o caminho inteiro poder ser conferido), mas fica fora das conversões,
 * dos resumos e das exportações.
 */
export function ehTeste(nome: string, empresa: string): boolean {
  return /^\s*\[teste\]/i.test(nome) || /^\s*\[teste\]/i.test(empresa);
}

/** Chave de idempotência aceitável vinda do navegador (um UUID, na prática). */
export function chaveValida(v: unknown): v is string {
  return typeof v === "string" && /^[A-Za-z0-9-]{16,64}$/.test(v);
}

export const UTMS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;
export const CLIQUES = ["gclid", "gbraid", "wbraid"] as const;

export type Atribuicao = Record<(typeof UTMS)[number] | (typeof CLIQUES)[number], string> & {
  consentimento: boolean;
};

/**
 * A atribuição que acompanha o lead. As UTMs são rótulos de campanha e entram
 * sempre. Os identificadores de clique (`gclid`, `gbraid`, `wbraid`) só entram
 * quando o navegador declara consentimento — o servidor descarta o que chegar
 * sem ele, mesmo que o cliente mande.
 */
export function atribuicaoDe(corpo: Record<string, unknown>): Atribuicao {
  const consentimento = corpo.consentimento === true;
  const token = (v: unknown, max: number) => {
    const s = umaLinha(v, max);
    return /^[A-Za-z0-9_.~%+:\-| ]*$/.test(s) ? s : "";
  };
  const a = { consentimento } as Atribuicao;
  for (const k of UTMS) a[k] = token(corpo[k], 120);
  for (const k of CLIQUES) a[k] = consentimento ? token(corpo[k], 200) : "";
  return a;
}

/* ───────────────────────── Etapas comerciais ───────────────────────── */

/**
 * As etapas depois do recebimento. Nenhuma é disparada pelo site: cada uma é
 * registrada à mão (`scripts/leads.mjs`) quando ACONTECE de verdade.
 *
 *   whatsapp_lead        conversa confirmada pelo WhatsApp (canal `whatsapp`)
 *   generate_lead        formulário recebido pelo servidor (canal `formulario`)
 *   qualify_lead         contato qualificado
 *   proposal_sent        proposta enviada
 *   close_convert_lead   contrato fechado
 */
export const ETAPAS = {
  recebido: { evento: "generate_lead", coluna: "criado_em", valor: null },
  conversa: { evento: "whatsapp_lead", coluna: "criado_em", valor: null },
  qualificado: { evento: "qualify_lead", coluna: "qualificado_em", valor: null },
  proposta: { evento: "proposal_sent", coluna: "proposta_em", valor: "proposta_valor" },
  fechado: { evento: "close_convert_lead", coluna: "fechado_em", valor: "fechado_valor" },
} as const;

export type Etapa = keyof typeof ETAPAS;

/** `2026-12-09 14:03:11-03:00`: o formato de data que a importação do Google Ads aceita. */
export function dataParaAds(d: Date, fuso = "America/Sao_Paulo"): string {
  const p = new Intl.DateTimeFormat("en-CA", {
    timeZone: fuso,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
    timeZoneName: "longOffset",
  }).formatToParts(d);
  const v = (t: string) => p.find((x) => x.type === t)?.value ?? "";
  const desvio = v("timeZoneName").replace("GMT", "") || "+00:00";
  return `${v("year")}-${v("month")}-${v("day")} ${v("hour")}:${v("minute")}:${v("second")}${desvio}`;
}

export type LinhaAds = {
  gclid: string;
  gbraid: string;
  wbraid: string;
  quando: Date;
  valor: number | null;
};

/**
 * CSV no modelo de importação de conversões offline por clique do Google Ads
 * (um arquivo por tipo de identificador: o Google não aceita `gclid` e
 * `gbraid`/`wbraid` na mesma linha). Só entra quem tem identificador de
 * clique — sem ele não há o que importar, e nada é inventado.
 *
 * Nenhum dado pessoal sai aqui: só o identificador do clique, o nome da
 * conversão, a data e, quando existe, o valor.
 */
export function csvAds(linhas: LinhaAds[], conversao: string, coluna: "gclid" | "gbraid" | "wbraid"): string {
  const titulo = { gclid: "Google Click ID", gbraid: "GBRAID", wbraid: "WBRAID" }[coluna];
  const campo = (s: string) => (/[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
  const saida = [
    "Parameters:TimeZone=America/Sao_Paulo",
    [titulo, "Conversion Name", "Conversion Time", "Conversion Value", "Conversion Currency"].join(","),
  ];
  for (const l of linhas) {
    const id = l[coluna];
    if (!id) continue;
    // Uma linha com gclid não repete nos arquivos de gbraid/wbraid.
    if (coluna !== "gclid" && l.gclid) continue;
    if (coluna === "wbraid" && l.gbraid) continue;
    saida.push(
      [campo(id), campo(conversao), dataParaAds(l.quando), l.valor == null ? "" : l.valor.toFixed(2), l.valor == null ? "" : "BRL"].join(
        ",",
      ),
    );
  }
  return saida.join("\n") + "\n";
}

export type Funil = {
  leads: number;
  qualificados: number;
  propostas: number;
  fechados: number;
  receita: number;
};

/**
 * Indicadores do funil. O que não tem base (divisão por zero, gasto não
 * informado) volta `null` — "não calculado", nunca um zero inventado.
 */
export function indicadores(f: Funil, gasto: number | null) {
  const div = (a: number, b: number) => (b > 0 ? a / b : null);
  return {
    taxaQualificacao: div(f.qualificados, f.leads),
    taxaFechamento: div(f.fechados, f.leads),
    ticketMedio: div(f.receita, f.fechados),
    cpl: gasto == null ? null : div(gasto, f.leads),
    custoPorQualificado: gasto == null ? null : div(gasto, f.qualificados),
    cac: gasto == null ? null : div(gasto, f.fechados),
    roas: gasto == null ? null : div(f.receita, gasto),
  };
}
