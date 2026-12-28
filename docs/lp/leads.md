# Recebimento de leads da landing `/criacao-de-sites`

**Versão:** 2026-12-09 · **Branch:** `refinement/final-commercial-audit` · decisão 08 do Final
Refinement V3.

O formulário do encerramento deixou de ser um gerador de mensagem para o WhatsApp. Ele é um canal
próprio: o pedido é **gravado num Postgres** e o responsável é **avisado**. O WhatsApp continua
sendo o canal principal da página; o formulário é a alternativa.

**Desde 2026-12-28 ele pede nome e e-mail** (era nome e WhatsApp): o WhatsApp já é o botão grande, e o
formulário é a alternativa para quem prefere e-mail. O aviso sai com `reply_to`: responder a ele escreve direto à pessoa.

**Desde 2026-12-17 ele é uma linha**: nome, contato e Enviar, sempre à vista abaixo do bloco da
conversa. Empresa, tipo de projeto, site e descrição saíram da página; as colunas continuam no banco
para as conversas registradas pelo terminal (seção 5).

Não é um CRM. É uma tabela, uma rota e um comando de terminal.

## 1. O que acontece em um envio

1. A pessoa escreve nome e e-mail e clica em **Enviar**.
2. O navegador valida (mesma regra do servidor) e envia para `POST /api/lead`.
3. O servidor confere origem, tamanho, campo-armadilha e tempo mínimo; valida de novo; aplica o
   limite por IP; e grava o lead.
4. **Só depois de gravado** ele responde `ok`. A página mostra "Recebi seu contato.", repete o e-mail e
   dispara `generate_lead`.
5. O servidor avisa o responsável por e-mail e/ou webhook. Se o aviso falhar, o lead **continua
   gravado**, a falha fica registrada nele, e um cron diário tenta de novo.

Nada abre o WhatsApp sozinho. Se o envio falhar, os dados ficam nos campos e a mensagem de erro
traz um link comum para a conversa, com a mensagem padrão (nada do que foi digitado vai no
endereço).

## 2. Arquivos

| Arquivo | Papel |
|---|---|
| `app/api/lead/route.ts` | Recebe, valida, grava, avisa |
| `app/api/lead/pendentes/route.ts` | Reenvia avisos pendentes (cron, protegido por `CRON_SECRET`) |
| `vercel.json` | Agenda o cron (todo dia, 11:00 UTC) |
| `lib/leads/config.ts` | Variáveis e a regra "o formulário só aparece se estiver pronto" |
| `lib/leads/banco.ts` | Conexão, limite por IP, gravação idempotente, estado do aviso |
| `lib/leads/avisar.ts` | E-mail (Resend) e webhook |
| `lib/leads/regras.ts` | Regras sem banco: limpeza, impressão, atribuição, CSV do Google Ads, indicadores |
| `lib/leads/esquema.ts` + `db/leads.sql` | O esquema (o mesmo texto nos dois; um teste confere) |
| `lib/attribution.ts` | UTMs e identificador de clique que acompanham o lead |
| `components/lab/contato/lead.ts` | O envio, no navegador |
| `scripts/leads.mts` | Operação pelo terminal (`npm run leads -- ajuda`) |

## 3. O que precisa ser configurado (dependências externas)

**Tudo configurado e no ar desde 2026-12-26** (banco, Resend e `CRON_SECRET`, só em produção). Se o banco ou o
aviso faltar, o formulário **não aparece** na página (sobra o WhatsApp) e `/api/lead` responde `503
not_configured`. Um formulário que guarda e não avisa — ou avisa e não guarda — seria um retorno
falso.

| Variável (Vercel › Settings › Environment Variables) | Obrigatória | Para quê |
|---|---|---|
| `LEAD_DATABASE_URL` (ou `DATABASE_URL` / `POSTGRES_URL`) | Sim | Postgres onde os leads ficam |
| `RESEND_API_KEY` + `LEAD_NOTIFY_TO` | Uma das duas formas de aviso | E-mail de aviso |
| `LEAD_NOTIFY_FROM` | Não | Remetente do e-mail. Sem ela: `Coded by M <onboarding@resend.dev>` |
| `LEAD_NOTIFY_WEBHOOK_URL` (+ `LEAD_NOTIFY_WEBHOOK_SECRET`) | Uma das duas formas de aviso | Aviso por webhook (automação, mensageria) |
| `CRON_SECRET` | Recomendada | Protege o reenvio de avisos. Sem ela o cron é recusado (401) e o reenvio fica manual |
| `LEAD_IP_SALT` | Não | Sal do resumo de IP. Sem ela, deriva da URL do banco |

Passo a passo sugerido:

1. **Banco. Feito em 2026-12-17.** `codedbym-leads`, no Neon da conta da Vercel, plano gratuito, região
   `iad1` (a mesma das funções do site). Ligado ao projeto `codedbym-site` **só em produção**: a
   integração criou `DATABASE_URL`, já com pooler. As tabelas estão criadas. Para operar pelo
   terminal sem gravar a credencial em arquivo, numa pasta ligada ao projeto (`vercel link`):
   `vercel env run -e production -- npm run leads -- listar`.
2. **Aviso por e-mail. Feito em 2026-12-26**, para `contato.codedbym@gmail.com`. Criar uma conta no Resend, gerar uma chave de API e definir
   `RESEND_API_KEY` e `LEAD_NOTIFY_TO` (o e-mail que deve receber os avisos). Com o remetente padrão
   `onboarding@resend.dev`, o Resend só entrega **para o e-mail da própria conta** — o que é
   exatamente este caso. Para usar um remetente `@codedbym.com`, verificar o domínio no Resend e
   definir `LEAD_NOTIFY_FROM`.
3. **`CRON_SECRET`. Feito em 2026-12-26.** Qualquer valor longo e aleatório. A Vercel o envia sozinha no cron.
4. **Publicar de novo.** A página decide no build se mostra o formulário.
5. **Conferir de ponta a ponta** com um envio de teste (seção 6).

## 4. Proteções

| Proteção | Como |
|---|---|
| Validação | No navegador e no servidor, pela mesma função (`validarContato`) |
| Origem | O `Origin` do pedido precisa ser o do próprio site (403 fora disso) |
| Tamanho | Corpo acima de 8 KB é recusado (413) |
| Robôs | Campo-armadilha invisível e tempo mínimo de 2,5 s |
| Limite de envios | 5 por IP a cada 10 minutos, **contado no banco** (vale para todas as instâncias). O IP não é guardado: só um resumo (hash com sal), apagado em um dia |
| Idempotência | Cada tentativa leva uma chave única; reenviar a mesma não cria outro lead |
| Duplicidade | Mesmo conteúdo em 24 h é reconhecido (caixa, espaços e máscara do telefone não contam). Um bloqueio por conteúdo dentro da transação impede a corrida de dois envios simultâneos |
| Falha | Banco fora do ar = erro (`503`), nunca sucesso. Os dados ficam nos campos |
| Credenciais | Só em variável de ambiente, só no servidor. Nada com `NEXT_PUBLIC_` |
| Log | Só códigos de erro. Nenhum dado de lead é escrito em log |
| Injeção | Consultas parametrizadas; valores a caminho de planilha (webhook) são neutralizados contra fórmula; assunto do e-mail em uma linha só |

Limites conhecidos: o campo-armadilha e o tempo mínimo param robô ingênuo, não um script escrito
para esta rota (para esse caso existem o limite por IP e a deduplicação). Não há CAPTCHA, de
propósito: o volume esperado é baixo e o atrito não compensa. Se aparecer spam, o passo seguinte é
um desafio invisível (Turnstile), que pede aprovação.

## 5. Operação

```
npm run leads -- listar                 últimos leads reais
npm run leads -- listar --testes        inclui os de teste
npm run leads -- ver <id>               um lead inteiro
npm run leads -- pendentes              gravados cujo aviso não chegou
npm run leads -- conversa --nome "…" --empresa "…" --whatsapp 48999990000 --servico institucional
                                        registra uma CONVERSA REAL de WhatsApp como lead
npm run leads -- etapa <id> qualificado
npm run leads -- etapa <id> proposta --valor 1500
npm run leads -- etapa <id> fechado --valor 1800
npm run leads -- etapa <id> perdido --motivo "sem orçamento"
npm run leads -- resumo --desde 2026-12-01 --gasto 350
npm run leads -- exportar-ads fechado --conversao "Contrato fechado"
npm run leads -- apagar-testes --sim
```

O comando lê a URL do banco do ambiente ou de `.env.local` (que não é versionado).

**As etapas correspondem a acontecimentos reais, registrados por quem os viveu:**

| Etapa | Evento | Quando registrar |
|---|---|---|
| formulário recebido | `generate_lead` | automático, no envio confirmado |
| `conversa` | `whatsapp_lead` | a pessoa **mandou** a mensagem e a conversa começou |
| `qualificado` | `qualify_lead` | o contato tem perfil e projeto |
| `proposta` | `proposal_sent` | a proposta foi enviada (com o valor) |
| `fechado` | `close_convert_lead` | o contrato foi fechado (com o valor contratado) |

`resumo` calcula taxa de qualificação, taxa de fechamento, ticket médio e, quando o gasto do
período é informado, **CPL, custo por lead qualificado, CAC e ROAS**. O gasto é digitado: não há
integração com a conta do Google Ads. O que não tem base aparece como "não calculado" — nunca um
zero inventado. Cliques no WhatsApp **não** entram: clique não é lead.

`exportar-ads` gera o CSV no modelo de importação de conversões offline por clique do Google Ads,
só com os leads que têm identificador de clique **e** consentimento. O arquivo não tem dado
pessoal. Detalhes em `docs/lp/medicao.md`, seção 6.

## 6. Envio de teste

Um lead cujo **nome começa com `[TESTE]`** percorre o caminho inteiro (é gravado e
avisado, com `[TESTE]` no assunto), mas:

- **não** dispara `generate_lead` (GA4, Meta, Google Ads e Insights não o contam);
- fica fora de `listar` (sem `--testes`), de `resumo` e de `exportar-ads`;
- é apagado por `npm run leads -- apagar-testes --sim`.

É assim que se confere a produção sem contaminar os indicadores.

## 7. O que foi testado, e como

**Formulário de uma linha (2026-12-17)**, contra um PostgreSQL 17.5 real e um servidor no lugar do
Resend, em 1440, 900, 390 e 320 px: envio vazio e número curto barrados, foco no primeiro erro,
número colado com +55 reconhecido, rede caída com os dados preservados, gravação, e-mail de aviso,
confirmação com o número e nenhuma aba aberta sozinha; na rota, validação, armadilha, tempo mínimo e
origem estranha recusados.

O que segue é o registro da versão anterior (2026-12-09, formulário recolhido com seis campos). A
gravação, o aviso e as proteções são as mesmas.

Contra um **PostgreSQL 17.5 real** rodando localmente e um servidor falso no lugar do Resend e do
webhook (os dois caminhos de aviso foram exercitados; a **entrega por um Resend de verdade não
foi testada**, porque não existe conta):

- **35 verificações na rota**: origem, JSON inválido, corpo grande, armadilha, tempo mínimo,
  validação, gravação, UTMs, `gclid` descartado sem consentimento e gravado com ele, e-mail e
  webhook recebidos uma vez com chave de idempotência, mesma chave / mesmo conteúdo / caixa
  diferente reconhecidos como duplicado, seis envios idênticos simultâneos = uma linha, limite por
  IP (5 passam, o 6º recebe 429), IP guardado só como resumo, aviso que falha = lead gravado +
  falha registrada, reenvio recusado sem credencial e entregue com ela.
- **Banco fora do ar** (banco parado de verdade): a rota responde 503; no navegador, a página
  mostra o erro com o caminho pelo WhatsApp, mantém tudo o que foi preenchido, não abre aba
  nenhuma e não dispara `generate_lead` (5 verificações). Quando o banco volta, o mesmo envio é
  gravado e a tabela é recriada sozinha.
- **Sem configuração** (build sem as variáveis): a linha do formulário não é exibida, o WhatsApp
  continua sendo o caminho e `/api/lead` responde 503 — nunca finge receber (7 verificações).
- **No navegador** (Chromium, 1440 e 390 px): formulário recolhido, abertura pelo teclado, nenhuma
  opção marcada, ordem das opções, aviso de avaliação gratuita no Redesign, campo de site opcional,
  envio vazio barrado, falha de rede com dados preservados e sem abrir o WhatsApp, sucesso só
  depois da confirmação, linha conferida no banco, duplicado sem segundo `generate_lead`.
- **WebKit** (motor do Safari, emulado no Windows, 1440 e 390 px): o formulário envia e só
  confirma depois da resposta do servidor.
- **21 testes unitários** das regras (`scripts/leads.test.mts`, `scripts/attribution.test.mts`).

**Neon real (2026-12-17)**, pelo pooler, com o site rodando localmente: tabelas criadas, um envio
`[TESTE]` gravado, o mesmo envio repetido reconhecido como duplicado, e o teste apagado depois.

**Produção (2026-12-26)**, chamando a rota direto: envio `[TESTE]` gravado, e-mail entregue pelo Resend real,
repetição reconhecida como duplicada, origem estranha recusada (403), cron sem credencial recusado (401) e o
teste apagado depois.

Não testado: o cron da Vercel disparando de fato.

## 8. Privacidade

A política (`data/privacidade.ts`) descreve o formulário desde 2026-12-17: o que ele guarda, para quê,
e que o banco é da Neon e o e-mail sai pela Resend. Se os fornecedores forem outros, trocar lá antes
de publicar.
