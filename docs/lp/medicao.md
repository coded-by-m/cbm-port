# Medição da landing `/criacao-de-sites`

**Versão:** 2026-12-09 · **Branch:** `refactor/landing-conversion-refinement` · substitui a seção
"Medição" de `docs/lp/criacao-de-sites.md` (que fica como histórico da landing anterior).

A página é **WhatsApp-first**: toda ação comercial abre a conversa. O formulário é secundário e
fica recolhido. Este documento diz o que cada evento significa, quem o recebe, o que ainda precisa
ser configurado fora do site e o que o Coded Insights consegue (e não consegue) fazer hoje.

## 1. O que cada evento significa

Regra que organiza tudo: **clique é intenção; lead é confirmação.** Um clique no WhatsApp não prova
que a pessoa mandou a mensagem.

| Evento | Quando dispara | Significado | Quem recebe |
|---|---|---|---|
| `page_view` | Carga e troca de rota | Visita | GA4 (com aceite) · Insights (sempre, pelo tracker) |
| `section_view` | A seção cruza o meio da tela, uma vez por seção por visita | Leitura | GA4 (com aceite) · Insights mede sozinho por `data-cm-section` |
| `cta_click` | Clique em qualquer ação marcada com `data-cm-cta` | Interação | GA4 · Insights (`custom_event` `cta.click`) |
| `whatsapp_click` | Clique em link que abre o WhatsApp, ou envio do formulário no modo WhatsApp | **Intenção de contato** | GA4 · Insights · Meta `Contact` · Google Ads (conversão de clique, se o rótulo existir) |
| `faq_expand` | Abrir uma pergunta | Dúvida | GA4 · Insights (`custom_event` `faq.expand`) |
| `form_open` | Expandir o formulário | Interesse no formulário | GA4 · Insights (`custom_event` `form.open`) |
| `form_start` | Primeiro foco em um campo, uma vez por abertura | Começou a preencher | GA4 · Insights (`form_start` canônico) |
| `form_error` | Envio com campo inválido, ou falha do servidor | Atrito | GA4 · Insights (`custom_event` `form.error`) |
| `generate_lead` | **Só depois de o servidor confirmar a entrega** do formulário | **Lead recebido** | GA4 · Insights (`form_submit`, `form_role=lead`) · Meta `Lead` · Google Ads (conversão de lead, se o rótulo existir) |
| `project_view` / `project_open` | Projeto visto / site do cliente aberto | Prova conferida | GA4 · Insights |

Eventos que **não existem no site** e nunca são disparados por clique — acontecem na conversa e
precisam de registro comercial: `whatsapp_lead` (mensagem recebida de fato), `qualify_lead`,
`proposal_sent`, `close_convert_lead`, `disqualify_lead`. Não há integração com a API do WhatsApp:
o site não sabe se a mensagem foi enviada.

### Parâmetros

| Parâmetro | Vem de | Exemplo |
|---|---|---|
| `cta_id` | `data-cm-cta` / `data-cm-id` | `lp-hero` |
| `cta_text` | `data-cm-label` ou o texto do botão, limpo | `Solicitar orçamento` |
| `cta_location` | `data-cm-place` | `header`, `hero`, `section`, `closing`, `form`, `sticky-bar`, `footer` |
| `section_id` | `data-cm-section` mais próximo | `hero`, `projetos`, `percepcao`, `perguntas`, `contato` |
| `contact_channel` | destino do link | `whatsapp`, `form` |
| `service_type` | `data-cm-service` ou a opção escolhida no formulário | `redesign`, `institucional`, `landing`, `nao-sei` |
| `cta_dest` | tipo do destino | `whatsapp`, `anchor`, `internal` |
| `faq_id`, `form_id`, `error_fields` | o próprio componente | `03`, `orcamento`, `empresa.whatsapp` |

**Nenhum parâmetro leva nome, telefone, e-mail, empresa, endereço de site ou texto digitado.**
`error_fields` é a lista de *ids de campo*, não o que a pessoa escreveu. `cta_text` passa por
`safeLabel()`, que descarta qualquer rótulo com cara de telefone ou e-mail. Os links de reenvio do
formulário são botões que abrem o WhatsApp por script — o resumo com o nome da pessoa nunca fica no
`href` de um link, onde a medição automática de cliques de saída poderia lê-lo.

### Identificadores (`cta_id`)

| Onde | Id | Destino |
|---|---|---|
| Cabeçalho | `lp-header` | WhatsApp |
| Hero, primária | `lp-hero` | WhatsApp |
| Hero, secundária | `lp-hero-projetos` | âncora `#projetos` |
| Hero, terciária | `lp-hero-investimento` | âncora `#investimento` |
| Projetos | `lp-projetos-todos` | `/projetos` |
| Percepção | `lp-percepcao` | WhatsApp, mensagem de redesign |
| Encerramento | `lp-final` | WhatsApp |
| Barra do celular | `lp-barra-mobile` | WhatsApp |
| Formulário, envio no modo WhatsApp | `lp-contato-form` | WhatsApp com o resumo |
| Formulário, "Abrir de novo" | `lp-contato-form-reabrir` | WhatsApp (só `cta_click`, não conta outro contato) |
| Rodapé | `lp-rodape-instagram`, `lp-rodape-github`, `lp-rodape-whatsapp` | externo |

### Contagem dupla: o que foi conferido

- Um clique em botão de WhatsApp gera **um** `cta_click` e **um** `whatsapp_click`. São dois eventos
  de propósito (interação e intenção); só `whatsapp_click` deve ser evento-chave.
- O formulário relata os próprios eventos (`data-cm-manual` + `data-cm-ignore`): nem o listener
  global nem a captura automática do tracker contam o `submit`. Tentativa inválida não é lead.
- Reenvio do **mesmo** pedido: o servidor responde que já recebeu e o site **não** dispara
  `generate_lead` de novo. Pedido corrigido (qualquer campo diferente) é entregue de novo.
- `section_view` sai uma vez por seção por visita.
- Verificado em navegador automatizado, com os rastreadores bloqueados: 69 verificações, incluindo
  "nenhum dado do formulário em GA4/Insights" e "nenhum evento ao GA4 depois de revogar".

## 2. Consentimento

| Situação | GA4 / Google Ads / Meta | Coded Insights | Contato comercial |
|---|---|---|---|
| Sem decisão (banner aberto) | Nada carrega, nenhum pedido sai | Mede (primeira parte, sem cookie) | Funciona |
| Recusou | Nada carrega | Mede | Funciona |
| Aceitou | Scripts carregam; eventos saem | Mede | Funciona |
| Revogou depois de aceitar | Eventos param na hora; os scripts já carregados só somem na próxima carga | Mede | Funciona |

- O contato **não depende** de cookie: todos os links de WhatsApp funcionam em qualquer estado.
- "Preferências de cookies" no rodapé leva a `/privacidade#cookies`, onde ficam os botões
  "Aceitar cookies" e "Recusar cookies". A âncora `#cookies` não existia: foi criada nesta rodada
  (um `id` na página de privacidade, sem mudança visual).
- O `gclid` só acompanha o lead do formulário quando há aceite. A origem da campanha (`utm_campaign`
  / `utm_content`) vai como rótulo, não como identificador de pessoa.
- A mensagem do WhatsApp termina com `(origem: <utm>)` **apenas** quando a URL do anúncio tem
  `utm_campaign` ou `utm_content`. Fora de campanha a mensagem é a frase limpa. É a única atribuição
  individual disponível hoje para a conversa; ver a seção 5.

## 3. Formulário e destino do lead

`POST /api/lead` (`app/api/lead/route.ts`) valida no servidor e repassa o lead, em JSON, a um
destino configurado por variável de ambiente. **O destino ainda não foi escolhido** — sem ele a
rota responde `not_configured` e o formulário trabalha no modo WhatsApp (o botão diz "Enviar pelo
WhatsApp" e nenhuma tela de sucesso aparece).

| Variável | Papel |
|---|---|
| `LEAD_WEBHOOK_URL` | Endereço que recebe o lead. Definida, liga o modo `api` no próximo build. |
| `LEAD_WEBHOOK_SECRET` | Opcional. Vai como `Authorization: Bearer …` para o destino conferir. |
| `NEXT_PUBLIC_GOOGLE_ADS_ID` | Conta do Google Ads (`AW-…`). |
| `NEXT_PUBLIC_GOOGLE_ADS_WA_LABEL` | Rótulo da conversão de clique no WhatsApp. |
| `NEXT_PUBLIC_GOOGLE_ADS_LEAD_LABEL` | Rótulo da conversão de lead do formulário. |

Corpo entregue ao destino: `tipo`, `recebidoEm`, `pagina`, `nome`, `empresa`, `whatsapp` (só
dígitos), `servico`, `servicoRotulo`, `site`, `descricao`, `origem`, `gclid`.

O destino precisa responder **2xx com um corpo que não seja HTML**. Resposta em HTML (tela de
login, página de erro de um script publicado sem acesso) é tratada como falha: a pessoa vê a
mensagem de erro com o caminho do WhatsApp, e nenhum lead é contado.

Proteções: verificação de origem (o pedido precisa vir da própria página), teto de tamanho,
campo-armadilha, tempo mínimo de 2,5 s, validação igual à do navegador, 5 envios por IP a cada
10 minutos, deduplicação de pedido idêntico e neutralização de fórmula (um valor que começa com
`=`, `+`, `-` ou `@` chega como texto).

**Limites conhecidos, registrados e não resolvidos nesta rodada:**

- O limite por IP e a deduplicação vivem **na memória de cada instância**. Em serverless isso é
  melhor esforço: instâncias diferentes não se enxergam. Para garantia, usar um armazenamento
  compartilhado (KV/Redis) — é uma dependência nova, por isso ficou como proposta.
- O campo-armadilha e o tempo mínimo são declarados pelo cliente. Param robô ingênuo, não um
  script escrito para esta rota.
- Se o destino demorar mais de 8 s, a pessoa vê erro e pode reenviar: o lead pode chegar em dobro.
  Preferimos o dobro à perda.

## 4. Pendências no Google Ads e no GA4 (nada foi alterado em conta real)

Nenhuma configuração de campanha, conversão ou propriedade foi tocada.

**Estado conferido em 2026-12-09:** o projeto `codedbym-site` na Vercel **não tem nenhuma variável
de ambiente**. Consequências, hoje, em produção:

- **Nenhuma conversão é enviada ao Google Ads** (faltam `NEXT_PUBLIC_GOOGLE_ADS_ID` e os rótulos).
  Uma campanha ligada agora mediria cliques no anúncio e nada depois deles. **Isto bloqueia
  declarar a página pronta para tráfego pago.**
- O GA4 e o Meta Pixel funcionam (os ids têm valor padrão no código), só depois do aceite.
- O formulário opera no modo WhatsApp (falta `LEAD_WEBHOOK_URL`).

O que fazer, na ordem:

0. **Vercel › Settings › Environment Variables:** criar `NEXT_PUBLIC_GOOGLE_ADS_ID` e
   `NEXT_PUBLIC_GOOGLE_ADS_WA_LABEL` (produção e preview) e publicar de novo. Variável `NEXT_PUBLIC_`
   só entra no site no build seguinte.

1. **GA4 › Eventos-chave:** marcar `generate_lead` (lead do formulário) e, separado,
   `whatsapp_click` (intenção). Não marcar `cta_click`, `form_start` nem `form_open`.
2. **GA4 › Medição otimizada:** desligar "Interações com formulário". Ligada, ela cria `form_start`
   e `form_submit` próprios — `form_start` em dobro e `form_submit` até em tentativa inválida.
   Conferir também se "Cliques de saída" está ligada; se estiver, tudo bem: nenhum link da página
   carrega dado pessoal no endereço.
3. **GA4 › Definições personalizadas:** registrar `cta_id`, `cta_location`, `section_id`,
   `contact_channel`, `service_type` e `faq_id` como dimensões de evento, senão não aparecem nos
   relatórios.
4. **Google Ads › Conversões:** criar duas ações distintas.
   - "Clique no WhatsApp" — categoria *Contato*, **secundária** (observação), contagem "uma".
     Rótulo em `NEXT_PUBLIC_GOOGLE_ADS_WA_LABEL`.
   - "Lead do formulário" — categoria *Enviar formulário de lead*, **primária**, contagem "uma".
     Rótulo em `NEXT_PUBLIC_GOOGLE_ADS_LEAD_LABEL`. Só faz sentido depois de `LEAD_WEBHOOK_URL`.
   - Enquanto não houver registro da conversa, a campanha só consegue otimizar para clique. Isso
     precisa estar claro na leitura dos resultados: **custo por clique no WhatsApp não é custo por
     lead.**
5. **Google Ads › URL final:** usar `utm_source=google&utm_medium=cpc&utm_campaign=<nome>` (e
   `utm_content` por anúncio). É o `utm_campaign` que aparece como `(origem: …)` na mensagem.
   Manter a marcação automática (`gclid`) ligada.
6. **Meta:** o clique no WhatsApp manda `Contact`; o lead confirmado manda `Lead`. Se alguma
   campanha otimiza para `Lead`, ela só recebe o evento com o formulário em modo `api`.
7. **Validar** com o Tag Assistant e o DebugView (`?debug_mode=true`, depois do aceite) antes de
   ligar campanha.
8. **`noindex`:** a página continua com `noindex` de propósito (recebe clique pago e não deve
   competir com `/`). Isso **não** impede anúncio. Derruba a nota de SEO do Lighthouse (69) — é
   esperado.

## 5. Coded Insights: diagnóstico

Lido no código do próprio Insights (`packages/tracker-schema`, `packages/tracker-web`,
`apps/web/features/tracking`, `packages/db/prisma/schema.prisma`, `docs/`). Não foi conferido se o
`v1.js` em produção corresponde a esse código, nem os dados do banco.

| Capacidade | Estado | Observação |
|---|---|---|
| Origem da sessão (UTMs, referrer, página de entrada) | **Existe** | Gravado por evento na tabela `events` |
| Click IDs (`gclid`, `gbraid`, `wbraid`, `msclkid`…) | **Existe** | Capturado de propósito; só o primeiro encontrado |
| Eventos de contato (`whatsapp_click`, `form_start`, `form_submit`) | **Existe** | Metas por nome de evento + uma condição |
| Evento customizado | **Existe, com regra estrita** | `custom_event` + `name` com separador (`faq.expand`). Só aceita `element_id`, `section_role`, `section_id` |
| Identidade persistente | **Não existe** | UUID de sessão por aba, 30 min. Liga evento a sessão, nunca a pessoa |
| Contato / lead (nome, telefone, empresa) | **Não existe** | "Não é CRM" está nos não-objetivos do produto |
| Entrada autenticada vinda de servidor (webhook, chave secreta) | **Não existe** | Único endpoint: `/api/collect/v1`, público, autenticado por chave pública + `Origin` |
| Funil comercial (qualificado, proposta, contrato, valor) | **Não existe** | O mais próximo é "Auditar campanha", com totais digitados à mão |
| Exportação / importação de conversões offline | **Não existe** | Há lista de sessões pagas na tela (até 200), sem exportar e sem dizer se converteu |

**Risco tratado nesta rodada.** O coletor recusa o **lote inteiro** quando um evento traz nome ou
propriedade fora da lista, e o site usa `__codedInsightsInternals.emit`, que não valida nada no
navegador. Tudo que o site manda passa por `insightsEventFor()`, e um teste
(`scripts/analytics.test.mts`) confere cada evento contra a lista aceita. `__codedInsightsInternals`
é interface interna do tracker: se ela mudar, o site para de mandar eventos próprios (os automáticos
continuam). Vale trocar por `codedInsights.track` quando houver janela.

### O que o site já manda, sem mudar nada no Insights

Cliques, seções e os eventos da tabela da seção 1. Para acompanhar no painel, criar as metas:
`whatsapp_click` (intenção), `form_submit` com `form_role = lead` (lead do formulário),
`custom_event` com `name = form.open` e `custom_event` com `name = faq.expand`.

### O que **não** é possível prometer hoje

- Dizer **qual clique no anúncio virou contrato**. O Insights sabe a origem da *sessão*; a conversa
  acontece no WhatsApp, fora dele. A ponte hoje é manual: o `(origem: …)` na mensagem.
- Importar conversões offline no Google Ads. Exige guardar o `gclid` junto de cada lead e exportar
  no formato do Ads. O formulário já entrega o `gclid` ao destino (com aceite); o WhatsApp não.

### Proposta mínima de integração (não implementada — precisa de aprovação)

Sem CRM novo. Três peças pequenas, no Insights:

1. Uma propriedade opcional `lead_ref` (token aleatório, sem dado pessoal) em `form_submit` e
   `custom_event`. Liga o lead à sessão e, por ela, a UTM e `gclid`.
2. Um `POST` autenticado por chave secreta do site que grava estágios por `lead_ref`:
   recebido, qualificado, proposta, fechado, perdido, com data e valor.
3. Uma visão ou CSV que junte estágio + campanha + `click_id`, no formato de importação do
   Google Ads.

Nome, telefone e empresa continuam **fora** do Insights. Enquanto isso não existir, o registro é
uma planilha com: data, origem (o texto entre parênteses), tipo de projeto, qualificado (sim/não e
por quê), proposta (data e valor), contrato (data, valor, margem).
