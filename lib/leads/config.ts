/**
 * Configuração do recebimento de leads. Tudo por variável de ambiente, nada
 * no código: são credenciais.
 *
 *   LEAD_DATABASE_URL          Postgres onde os leads ficam guardados
 *                              (aceita também DATABASE_URL / POSTGRES_URL,
 *                              os nomes que a integração da Vercel cria)
 *   RESEND_API_KEY             aviso por e-mail (Resend)
 *   LEAD_NOTIFY_TO             quem recebe o aviso (um ou mais, por vírgula)
 *   LEAD_NOTIFY_FROM           remetente; padrão: o endereço de testes do Resend
 *   LEAD_NOTIFY_WEBHOOK_URL    aviso por webhook (alternativa ou complemento)
 *   LEAD_NOTIFY_WEBHOOK_SECRET Bearer opcional do webhook
 *   CRON_SECRET                protege a rota que reenvia avisos pendentes
 *   LEAD_IP_SALT               opcional: sal do resumo de IP do limite de envios
 *
 * O formulário só aparece na página quando há ONDE GUARDAR e COMO AVISAR:
 * guardar sem avisar deixa a pessoa esperando uma resposta que ninguém sabe
 * que deve. Ver docs/lp/leads.md.
 */
export function urlBanco(): string {
  return process.env.LEAD_DATABASE_URL || process.env.DATABASE_URL || process.env.POSTGRES_URL || "";
}

export function canaisDeAviso() {
  return {
    email: Boolean(process.env.RESEND_API_KEY && process.env.LEAD_NOTIFY_TO),
    webhook: Boolean(process.env.LEAD_NOTIFY_WEBHOOK_URL),
  };
}

export function leadsProntos(): boolean {
  const aviso = canaisDeAviso();
  return Boolean(urlBanco()) && (aviso.email || aviso.webhook);
}

export function salDoIp(): string {
  return process.env.LEAD_IP_SALT || urlBanco();
}
