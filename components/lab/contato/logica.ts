import { CAMPOS, PEDIDO, SERVICOS, type CampoId, type ServicoId } from "./dados";

/**
 * A lógica do formulário da seção 08, fora do componente.
 *
 * Existe porque há DUAS composições vivas — a V1 e a V2 do refinamento —
 * e elas precisam validar, mascarar e resumir exatamente igual. Regra de
 * negócio em dois lugares vira duas regras de negócio.
 */

export type Dados = {
  nome: string;
  empresa: string;
  whatsapp: string;
  servico: ServicoId | "";
  site: string;
  descricao: string;
};

/** Os sete estados do briefing. "inicial" cobre vazio, foco e preenchido,
 *  que são estados de CADA campo, não do formulário — eles vivem no CSS. */
export type Estado = "inicial" | "enviando" | "erro" | "sucesso" | "sem-backend";

export const VAZIO: Dados = {
  nome: "",
  empresa: "",
  whatsapp: "",
  servico: "",
  site: "",
  descricao: "",
};

/** Só os dígitos. É assim que o número é validado e enviado. */
export function digitos(v: string) {
  return v.replace(/\D/g, "");
}

/** (48) 99991-6638 enquanto digita. Não bloqueia a digitação: só formata. */
export function mascaraWhatsapp(v: string) {
  let d = digitos(v);
  // Número colado ou preenchido pelo navegador com o código do país: sem isto
  // o corte em 11 dígitos guardaria "55 48…" como se 55 fosse o DDD.
  if (d.startsWith("55") && (d.length === 13 || (d.length === 12 && v.includes("+")))) d = d.slice(2);
  d = d.slice(0, 11);
  if (d.length <= 2) return d;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

export function validar(d: Dados): Partial<Record<CampoId, string>> {
  const erros: Partial<Record<CampoId, string>> = {};
  const nome = d.nome.trim();
  if (!nome) erros.nome = CAMPOS.nome.vazio;
  else if (nome.length < 2) erros.nome = CAMPOS.nome.invalido;

  if (!d.empresa.trim()) erros.empresa = CAMPOS.empresa.vazio;

  const tel = digitos(d.whatsapp);
  if (!tel) erros.whatsapp = CAMPOS.whatsapp.vazio;
  else if (tel.length < 10 || tel.length > 11) erros.whatsapp = CAMPOS.whatsapp.invalido;

  if (!d.servico) erros.servico = CAMPOS.servico.vazio;
  return erros;
}

/** O formulário curto da landing: o que a página envia e o servidor grava. */
export type Contato = { nome: string; email: string };

export type ErrosContato = Partial<Record<keyof Contato, string>>;

/** Um endereço só, sem espaço, vírgula nem sinais que quebrem o cabeçalho do aviso. */
const EMAIL_OK = /^[^\s@,;:<>()"\\[\]]+@[^\s@,;:<>()"\\[\]]+\.[A-Za-z]{2,}$/;

export function emailValido(v: string) {
  return v.length <= 254 && !v.includes("..") && EMAIL_OK.test(v);
}

/** A MESMA regra na página e em `app/api/lead/route.ts`. */
export function validarContato(d: Contato): ErrosContato {
  const erros: ErrosContato = {};
  if (d.nome.trim().length < 2) erros.nome = PEDIDO.nome.vazio;
  const email = d.email.trim();
  if (!email) erros.email = PEDIDO.email.vazio;
  else if (!emailValido(email)) erros.email = PEDIDO.email.invalido;
  return erros;
}

/** Resumo para o caminho do WhatsApp. Só o que a pessoa escreveu. */
export function resumoWhatsapp(d: Dados) {
  const servico = SERVICOS.find((x) => x.id === d.servico)?.rotulo ?? "";
  const linhas: string[] = [
    "Olá! Vim pelo site da Coded by M e quero um orçamento.",
    "",
    `Nome: ${d.nome.trim()}`,
    `Empresa: ${d.empresa.trim()}`,
  ];
  if (servico) linhas.push(`Tipo de projeto: ${servico}`);
  if (d.site.trim()) linhas.push(`Site atual: ${d.site.trim()}`);
  if (d.descricao.trim()) linhas.push(`Sobre o projeto: ${d.descricao.trim()}`);
  return linhas.join("\n");
}
