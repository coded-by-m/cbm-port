/**
 * O esquema das tabelas de leads, como texto. É o MESMO de `db/leads.sql`
 * (o arquivo de referência, sem as linhas de comentário); o teste
 * `scripts/leads.test.mts` confere que os dois continuam idênticos.
 *
 * Tudo é `if not exists`: a rota aplica o esquema na primeira conexão de
 * cada instância e rodar de novo não altera nada.
 */
export const ESQUEMA = `create table if not exists leads (
  id uuid primary key default gen_random_uuid(),
  criado_em timestamptz not null default now(),
  canal text not null default 'formulario',
  chave text not null unique,
  impressao text not null,
  nome text not null,
  empresa text not null,
  whatsapp text not null,
  servico text not null,
  descricao text not null default '',
  site text not null default '',
  pagina text not null default '',
  origem text not null default '',
  utm_source text not null default '',
  utm_medium text not null default '',
  utm_campaign text not null default '',
  utm_content text not null default '',
  utm_term text not null default '',
  gclid text not null default '',
  gbraid text not null default '',
  wbraid text not null default '',
  consentimento boolean not null default false,
  teste boolean not null default false,
  estagio text not null default 'novo',
  qualificado_em timestamptz,
  proposta_em timestamptz,
  proposta_valor numeric(12, 2),
  fechado_em timestamptz,
  fechado_valor numeric(12, 2),
  perdido_em timestamptz,
  perdido_motivo text,
  notificado_em timestamptz,
  notificacao_tentativas integer not null default 0,
  notificacao_erro text
);

alter table leads add column if not exists email text not null default '';

create index if not exists leads_impressao_idx on leads (impressao, criado_em desc);

create index if not exists leads_pendentes_idx on leads (criado_em) where notificado_em is null;

create table if not exists lead_tentativas (
  ip_hash text not null,
  em timestamptz not null default now()
);

create index if not exists lead_tentativas_idx on lead_tentativas (ip_hash, em desc);
`;
