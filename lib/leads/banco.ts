import postgres from "postgres";
import { urlBanco } from "./config";
import { ESQUEMA } from "./esquema";

/**
 * O armazenamento dos leads: Postgres, pelo driver `postgres`.
 *
 * - Uma conexão por instância (`max: 1`), sem prepared statements nomeados
 *   (`prepare: false`): é o que funciona atrás de um pooler em modo transação,
 *   como o do Neon. O cliente fica em `globalThis` para sobreviver ao
 *   recarregamento do dev e ser reaproveitado entre chamadas da mesma função.
 * - O esquema é aplicado na primeira conexão de cada instância
 *   (`create ... if not exists`), então não há passo manual de migração.
 * - Nenhuma função daqui escreve dado pessoal em log.
 */
type Sql = ReturnType<typeof postgres>;
type Cofre = { url: string; sql: Sql; pronto?: Promise<void> };
const global = globalThis as unknown as { __cbmLeads?: Cofre };

function cofre(): Cofre {
  const url = urlBanco();
  if (!url) throw new Error("sem_banco");
  if (global.__cbmLeads?.url !== url) {
    global.__cbmLeads = {
      url,
      sql: postgres(url, {
        max: 1,
        prepare: false,
        connect_timeout: 8,
        idle_timeout: 20,
        onnotice: () => {},
      }),
    };
  }
  return global.__cbmLeads;
}

async function banco(): Promise<Sql> {
  const c = cofre();
  if (!c.pronto) {
    c.pronto = c.sql.unsafe(ESQUEMA).then(
      () => undefined,
      (erro) => {
        c.pronto = undefined;
        throw erro;
      },
    );
  }
  await c.pronto;
  return c.sql;
}

/**
 * Roda uma operação com o banco pronto. Se a tabela sumiu debaixo de uma
 * instância que já tinha aplicado o esquema (banco recriado, restauração),
 * o esquema é reaplicado e a operação tenta mais uma vez.
 */
async function comBanco<T>(operacao: (sql: Sql) => Promise<T>): Promise<T> {
  try {
    return await operacao(await banco());
  } catch (erro) {
    if (!erro || typeof erro !== "object" || (erro as { code?: string }).code !== "42P01") throw erro;
    cofre().pronto = undefined;
    return operacao(await banco());
  }
}

export const JANELA_MINUTOS = 10;
export const LIMITE_POR_IP = 5;

/**
 * Limite de envios por IP, guardado no banco: vale para todas as instâncias,
 * ao contrário de um contador em memória. Registra a tentativa e devolve se
 * ela cabe no limite. O IP chega aqui já resumido (`resumoDoIp`).
 */
export async function tentativaPermitida(ipHash: string): Promise<boolean> {
  return comBanco(async (sql) => {
    // O `insert` do CTE não é visto pelo `select` da mesma instrução: a
    // contagem é das tentativas ANTERIORES dentro da janela.
    const [{ n }] = await sql<{ n: number }[]>`
      with nova as (insert into lead_tentativas (ip_hash) values (${ipHash}) returning 1)
      select count(*)::int as n from lead_tentativas
      where ip_hash = ${ipHash} and em > now() - make_interval(mins => ${JANELA_MINUTOS})
    `;
    // Faxina ocasional: os resumos de IP não ficam mais de um dia.
    if (Math.random() < 0.05) {
      await sql`delete from lead_tentativas where em < now() - interval '1 day'`.catch(() => undefined);
    }
    return n < LIMITE_POR_IP;
  });
}

export type NovoLead = {
  canal: "formulario" | "whatsapp";
  chave: string;
  impressao: string;
  nome: string;
  empresa: string;
  email: string;
  whatsapp: string;
  servico: string;
  descricao: string;
  site: string;
  pagina: string;
  origem: string;
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  utm_content: string;
  utm_term: string;
  gclid: string;
  gbraid: string;
  wbraid: string;
  consentimento: boolean;
  teste: boolean;
};

export type LeadGravado = NovoLead & { id: string; criado_em: Date };

/**
 * Grava o lead UMA vez.
 *
 * - Mesma chave de idempotência (a mesma tentativa reenviada: toque duplo,
 *   rede que caiu depois de o servidor gravar): devolve o registro que já
 *   existe, `repetido: true`.
 * - Mesmo conteúdo nas últimas 24 h (recarregou a página e mandou de novo):
 *   idem.
 * - Um bloqueio consultivo pela impressão, dentro da transação, impede que
 *   dois envios idênticos e simultâneos gravem dois registros.
 */
export async function registrarLead(l: NovoLead): Promise<{ lead: LeadGravado; repetido: boolean }> {
  return comBanco((sql) =>
    sql.begin(async (tx) => {
      await tx`select pg_advisory_xact_lock(hashtext(${l.impressao}))`;
      const [porChave] = await tx<LeadGravado[]>`select * from leads where chave = ${l.chave}`;
      if (porChave) return { lead: porChave, repetido: true };
      const [igual] = await tx<LeadGravado[]>`
        select * from leads
        where impressao = ${l.impressao} and criado_em > now() - interval '24 hours'
        order by criado_em desc limit 1
      `;
      if (igual) return { lead: igual, repetido: true };
      const [novo] = await tx<LeadGravado[]>`
        insert into leads ${tx(l)} on conflict (chave) do nothing returning *
      `;
      if (novo) return { lead: novo, repetido: false };
      const [corrida] = await tx<LeadGravado[]>`select * from leads where chave = ${l.chave}`;
      return { lead: corrida, repetido: true };
    }),
  );
}

/** Marca o resultado do aviso. O erro guardado é um código, nunca o conteúdo. */
export async function registrarAviso(id: string, ok: boolean, erro = "") {
  const sql = await banco();
  if (ok) {
    await sql`
      update leads set notificado_em = now(), notificacao_tentativas = notificacao_tentativas + 1, notificacao_erro = null
      where id = ${id}
    `;
  } else {
    await sql`
      update leads set notificacao_tentativas = notificacao_tentativas + 1, notificacao_erro = ${erro.slice(0, 200)}
      where id = ${id}
    `;
  }
}

export const TENTATIVAS_MAXIMAS = 12;

/** Leads gravados cujo aviso ainda não chegou a ninguém. */
export async function avisosPendentes(limite = 20): Promise<LeadGravado[]> {
  const sql = await banco();
  return sql<LeadGravado[]>`
    select * from leads
    where notificado_em is null
      and notificacao_tentativas < ${TENTATIVAS_MAXIMAS}
      and criado_em > now() - interval '30 days'
    order by criado_em asc limit ${limite}
  `;
}
