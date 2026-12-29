# Medição da landing `/criacao-de-sites`

**Versão:** 2026-12-09 (Final Refinement V3, decisão 10) · **Branch:**
`refinement/final-commercial-audit` · substitui a versão da rodada anterior.

A página é **WhatsApp-first**: toda ação comercial abre a conversa. O formulário é a alternativa,
recolhida, e desde esta rodada é um canal próprio (grava o pedido e avisa o responsável — ver
`docs/lp/leads.md`). Este documento diz o que cada evento significa, quem o recebe, como a
campanha acompanha o lead, o que ainda precisa ser configurado fora do site e o que o Coded
Insights consegue (e não consegue) fazer hoje.

**Nada foi alterado em conta real**: nenhuma campanha, orçamento, estratégia de lance, ação de
conversão ou propriedade do GA4 foi tocada.

## 1. O que cada evento significa

Regra que organiza tudo: **clique é intenção; lead é confirmação; contrato é fato registrado.**

### Eventos do navegador

| Evento | Quando dispara | Significado | Quem recebe |
|---|---|---|---|
| `page_view` | Carga e troca de rota | Visita | GA4 (com aceite) · Insights (sempre, pelo tracker) |
| `section_view` | A seção cruza o meio da tela, uma vez por seção por visita | Leitura | GA4 (com aceite) · Insights mede sozinho por `data-cm-section` |
| `cta_click` | Clique em ação marcada com `data-cm-cta` | Interação | GA4 · Insights (`custom_event` `cta.click`) |
| `portfolio_click` | Clique no link de um case (`data-cm-portfolio`) | Interesse em um projeto | GA4 · Insights (`custom_event` `portfolio.click`) |
| `faq_expand` | Abrir uma pergunta | Dúvida | GA4 · Insights (`custom_event` `faq.expand`) |
| `whatsapp_click` | Clique em link que abre o WhatsApp | **Intenção de contato — não é lead** | GA4 · Insights · Meta `Contact` · Google Ads (conversão de clique, em qualquer consentimento) |
| `form_start` | Primeiro foco em um campo, uma vez por página | Começou a preencher | GA4 · Insights (`form_start` canônico) |
| `form_error` | Envio com campo inválido, ou falha do servidor | Atrito | GA4 · Insights (`custom_event` `form.error`) |
| `generate_lead` | **Só depois de o servidor confirmar que GRAVOU o pedido** | **Lead recebido** | GA4 · Insights (`form_submit`, `form_role=lead`) · Meta `Lead` · Google Ads (conversão de lead, em qualquer consentimento) |
| `project_view` / `project_open` | Projeto visto / site do cliente aberto | Prova conferida | GA4 · Insights |

`generate_lead` **não** sai em três casos: o servidor não confirmou; o pedido é idêntico a um já
gravado (duplicado); ou é um envio de teste (`[TESTE]`).

### Eventos comerciais (nunca saem do navegador)

| Evento | O que é | Como é registrado |
|---|---|---|
| `whatsapp_lead` | A pessoa **enviou** a mensagem e a conversa começou | `npm run leads -- conversa …` (canal `whatsapp`) |
| `qualify_lead` | Contato qualificado | `npm run leads -- etapa <id> qualificado` |
| `proposal_sent` | Proposta enviada | `npm run leads -- etapa <id> proposta --valor …` |
| `close_convert_lead` | Contrato fechado | `npm run leads -- etapa <id> fechado --valor …` |

Nenhum clique dispara esses quatro. Eles são linhas e datas na tabela de leads, registradas por
quem viveu o fato. `qualify_lead` e `close_convert_lead` são eventos recomendados do GA4;
`whatsapp_lead` e `proposal_sent` são nomes próprios (o GA4 não tem equivalente). Hoje eles
**existem no registro e na exportação para o Google Ads** (seção 5); **não são enviados ao GA4**
(ver "Measurement Protocol", seção 5).

A diferença entre as quatro coisas que costumam ser confundidas:

| | O que prova | Onde fica |
|---|---|---|
| Clique no WhatsApp | Que alguém tocou no botão | GA4, Insights, Google Ads (conversão de clique) |
| Conversa | Que a mensagem foi enviada e respondida | Tabela de leads, canal `whatsapp` |
| Lead | Que há um contato identificado, por formulário ou conversa | Tabela de leads |
| Contrato | Que o projeto foi fechado, com valor | Tabela de leads, etapa `fechado` |

### Parâmetros

| Parâmetro | Vem de | Exemplo |
|---|---|---|
| `cta_id` | `data-cm-cta` / `data-cm-id` | `lp-hero` |
| `cta_text` | `data-cm-label` ou o texto do botão, limpo | `Solicitar orçamento` |
| `cta_location` | `data-cm-place` | `header`, `hero`, `sticky_mobile`, `investimento_institucional`, `investimento_lp`, `investimento_redesign` (2026-12-28), `antes_depois`, `projetos`, `processo`, `perguntas` (2026-12-28), `cta_final`, `form`, `footer`, `section` (2026-12-11: `sticky-bar` virou `sticky_mobile` e `closing` virou `cta_final`) |
| `section_id` | `data-cm-section` mais próximo | `hero`, `testimonials`, `projetos`, `percepcao`, `anatomia`, `processo`, `perguntas`, `contato` |
| `contact_channel` | destino | `whatsapp`, `form` |
| `service_type` | `data-cm-service` (o formulário não pergunta o tipo desde 2026-12-17) | `redesign`, `institucional`, `landing`, `nao-sei` |
| `project_id` | `data-cm-portfolio` / `data-cm-project` | `nord-arch`, `machado-plataformas`, `stige` |
| `faq_id` | o índice da pergunta | `01` … `11` |
| `cta_dest`, `form_id`, `error_fields` | o próprio componente | `whatsapp`, `orcamento`, `empresa.whatsapp` |

`project_open` e `project_view` continuam mandando também o parâmetro antigo `project`, para não
quebrar relatório existente; `project_id` é o padrão daqui em diante.

**Nenhum parâmetro leva nome, telefone, e-mail, empresa, endereço de site ou texto digitado.**
`error_fields` é a lista de *ids de campo*, não o que a pessoa escreveu. `cta_text` passa por
`safeLabel()`, que descarta qualquer rótulo com cara de telefone ou e-mail. O link de WhatsApp da
mensagem de erro do formulário leva só a mensagem padrão.

### Identificadores (`cta_id`)

| Onde | Id | Destino |
|---|---|---|
| Cabeçalho | `lp-header` | WhatsApp |
| Hero, primária | `lp-hero` | WhatsApp |
| Hero, secundária | `lp-hero-projetos` | âncora `#projetos` |
| Hero, terciária | `lp-hero-investimento` | âncora `#investimento` |
| Projetos, "Ver projeto" e lista complementar | — (`portfolio_click`, `project_id` = slug) | página do case |
| Projetos, portfólio completo | `lp-projetos-todos` | `/projetos` |
| Projetos, orçamento (acima de 760px) | `lp-projetos` | WhatsApp |
| Processo (acima de 760px) | `lp-processo` | WhatsApp |
| Perguntas (acima de 760px) | `lp-perguntas` | WhatsApp, mensagem de dúvida |
| Percepção | `lp-percepcao` | WhatsApp, mensagem de redesign |
| Encerramento | `lp-final` | WhatsApp |
| Barra do celular | `lp-barra-mobile` | WhatsApp |
| Formulário, link da mensagem de erro | `lp-contato-form-falha` | WhatsApp, mensagem padrão |
| Rodapé | `lp-rodape-instagram`, `lp-rodape-github`, `lp-rodape-whatsapp`, `lp-rodape-email` | externo |

### Contagem dupla: o que foi conferido

- Um script de cada: `gtag/js` uma vez, o tracker do Insights uma vez, **nenhum GTM** (o site usa
  `gtag.js` direto; não existe contêiner do Tag Manager).
- Um clique em botão de WhatsApp gera **um** `cta_click` e **um** `whatsapp_click`. São dois eventos
  de propósito (interação e intenção); só `whatsapp_click` deve ser evento-chave.
- O link de um case gera **um** `portfolio_click` e **nenhum** `cta_click`.
- O formulário relata os próprios eventos (`data-cm-manual` + `data-cm-ignore`): nem o listener
  global nem a captura automática do tracker contam o `submit`.
- A demonstração da Nexa é inerte e ignorada pela medição (`data-cm-ignore`): não há clique em
  contato fictício nem evento de conversão vindo dela.
- `section_view` sai uma vez por seção por visita (as oito, conferidas com rolagem contínua em 1440
  e 390 px).
- Verificado em 2026-12-09, em Chromium automatizado, com os rastreadores bloqueados: **91 verificações**
  (`qa3.py`), incluindo "nenhum dado do formulário em GA4/Insights", "clique no WhatsApp não vira
  lead" e "duplicado e teste não disparam `generate_lead`". Mais 22 testes unitários em
  `scripts/analytics.test.mts` e 35 verificações complementares (`qa4.py`: links, teclado,
  movimento reduzido e os mesmos fluxos no WebKit).

**Não verificado:** a chegada dos eventos nas propriedades reais (GA4 DebugView, Tag Assistant,
painel do Insights). Os testes bloqueiam os rastreadores de propósito, para não contaminar os
dados. A conferência nas contas é o passo 8 da seção 7.

## 2. Consentimento

Desde 2026-12-28 o site usa o **Consent Mode v2 avançado**: um único `gtag.js`
(`?id=G-Q83X8CQL3X`), carregado em todas as visitas, com `config` do GA4 e do Google Ads
(`AW-18566337719`). O banner aparece em todas as páginas até haver escolha.

Ordem da fila (`iniciarGoogle`, `lib/analytics.ts`): `consent default` (quatro sinais negados,
`wait_for_update: 500`) → `consent update` com a escolha salva, se houver → `js` →
`config G-Q83X8CQL3X` → `config AW-18566337719`.

| Situação | Google (GA4 e Ads) | Eventos próprios no GA4 (`cta_click`, `whatsapp_click`…) | Meta | Coded Insights |
|---|---|---|---|---|
| Sem decisão | Carrega; `page_view` e conversões saem sem cookies | Não saem | Não carrega | Mede sem cookie |
| Recusou | Igual a "sem decisão" | Não saem | Não carrega | Mede |
| Aceitou | `consent update` com os quatro sinais liberados; cookies gravados | Saem | Carrega | Mede |
| Revogou depois de aceitar | Sinais negados, cookies apagados e GA4 desligado até a página recarregar | Param na hora | Some na recarga | Mede |

- `ads_data_redaction` **não** está ligado: sem aceite, o Google recebe o identificador de clique que
  estiver na URL, sem cookies. A política de privacidade diz isso.
- O contato **não depende** de cookie: WhatsApp e formulário funcionam em qualquer estado.
- "Preferências de cookies" no rodapé leva a `/privacidade#cookies`.
- O identificador de clique (`gclid`, `gbraid`, `wbraid`) só é guardado e enviado com o aceite. O
  servidor descarta o que chegar sem ele.

## 3. Formulário

Fluxo, variáveis, proteções, operação e testes: **`docs/lp/leads.md`**.

## 4. Atribuição: como a campanha acompanha o contato

| Canal | O que acompanha | Como |
|---|---|---|
| WhatsApp (clique) | Rótulo da campanha | A mensagem termina com `(origem: <utm_content ou utm_campaign>)` quando a URL do anúncio tem UTM (`lib/campaign.ts`). Fora de campanha a mensagem é a frase limpa |
| Formulário | `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term` | Sempre, gravados com o lead |
| Formulário | `gclid`, `gbraid`, `wbraid` | **Só com consentimento**, gravados com o lead |

`lib/attribution.ts` guarda as UTMs da chegada em `sessionStorage` (só nesta aba, só nesta visita)
para não perdê-las se a pessoa navegar antes de enviar; a campanha mais recente vence. Os
identificadores de clique só entram nesse armazenamento com o aceite e são apagados dele se o
consentimento for retirado. Nada disso identifica a pessoa: UTM é rótulo de campanha, e o `gclid`
é o identificador de um clique, que só o Google sabe ligar a um anúncio.

`gbraid` e `wbraid` aparecem no lugar do `gclid` em tráfego de iOS 14+ sem permissão de
rastreamento; por isso os três são capturados.

## 5. Conversões offline (lead qualificado, proposta, contrato)

O que está pronto:

- Cada lead guarda o identificador de clique (com consentimento), as datas de cada etapa e os
  valores de proposta e contrato.
- `npm run leads -- exportar-ads <etapa> --conversao "<nome exato da ação>"` gera um CSV por tipo
  de identificador, no modelo de **importação de conversões offline por clique** do Google Ads:
  linha `Parameters:TimeZone=America/Sao_Paulo`, colunas `Google Click ID` (ou `GBRAID` /
  `WBRAID`), `Conversion Name`, `Conversion Time` (`2026-12-09 14:03:11-03:00`),
  `Conversion Value`, `Conversion Currency`. Sem dado pessoal.
- `npm run leads -- resumo --gasto <valor>` calcula CPL, custo por lead qualificado, CAC, taxa de
  fechamento, ticket médio e ROAS com o que existir. O que não tem base sai como "não calculado".

O que a documentação oficial do Google diz hoje (lida em 2026-12-09) e o que isso muda:

- O caminho **recomendado** para leads é o das **conversões otimizadas para leads**, pelo **Data
  Manager** do Google Ads (envia e-mail/telefone com hash junto do identificador de clique). A
  importação de arquivo por `gclid` é tratada como método **legado**: continua funcionando, mas
  implementações novas por API usam a Data Manager API.
- O envio pode acontecer até **90 dias** depois do clique (63 no caso das conversões otimizadas
  para leads). O Google deduplica por identificador + conversão + data.
- A política de consentimento do Google para usuários finais vale para o EEE, Reino Unido e Suíça;
  não encontrei exigência específica do Google para o Brasil. A regra daqui (só com aceite) vem da
  LGPD e é a mais conservadora.

Consequência prática: o CSV resolve já, sem integração nova. Migrar para conversões otimizadas
para leads **exige** aceitar os termos de dados do cliente na conta do Google Ads e enviar
telefone com hash — é decisão do responsável e está na lista da seção 7.

**Measurement Protocol do GA4 (não implementado).** Mandar `qualify_lead` e `close_convert_lead`
ao GA4 a partir do servidor exige o `api_secret` da propriedade e o `client_id` do GA de cada
visitante guardado junto do lead. A sessão só é atribuída se o evento chegar em até 24 h, e
eventos retroativos têm limite de 72 h — contrato raramente fecha nesse prazo. Guardar o
`client_id` é guardar mais um identificador. Por isso ficou como proposta, não como código.

## 6. WhatsApp: dá para ligar uma conversa real a uma campanha?

**Não automaticamente, hoje.** Não existe mecanismo oficial do Google que confirme que uma mensagem
foi enviada depois de um clique em `wa.me`. O clique abre outro aplicativo; o site não vê mais
nada. O objeto `referral` da API do WhatsApp Business só existe para anúncios *Click-to-WhatsApp*
da Meta, não para tráfego do Google.

O que existe hoje, e funciona à mão: a mensagem chega com `(origem: <campanha>)`. Quem atende vê a
campanha na própria conversa e registra o lead com `npm run leads -- conversa … --utm_campaign …`.
Isso liga a conversa à **campanha**, não ao **clique** — serve para CPL e CAC por campanha, não
para devolver a conversão ao Google Ads.

Proposta para ligar ao clique (**não implementada; precisa de aprovação**): no momento do clique,
com consentimento, o site grava o identificador de clique no servidor e recebe um código curto
(`ref: A1B2`), que entra na mensagem pré-preenchida. Ao registrar a conversa, informa-se o código,
e o lead herda o `gclid`. Custos: a mensagem ganha um código visível, a pessoa pode apagá-lo antes
de enviar, e um identificador de clique passa a ser guardado antes de existir um lead. Alternativa
de terceiros: a API oficial do WhatsApp Business (conta, número dedicado e custo por conversa).

## 7. Pendências no Google Ads, GA4 e Vercel

**Estado em 2026-12-28:**

- As duas conversões do Google Ads estão no código (`lib/analytics.ts`), sem variável de ambiente:
  clique no WhatsApp `AW-18566337719/4o_ICPGUhNcdELepj5VF` e formulário
  `AW-18566337719/uQjmCO6UhNcdELepj5VF`.
- O GA4 carrega sempre (Consent Mode); o Meta Pixel, só depois do aceite.
- O formulário está no ar desde 2026-12-26 (`docs/lp/leads.md`).

O que fazer, na ordem:

1. ~~Variáveis do Google Ads na Vercel~~: não são mais usadas.
2. **GA4 › Eventos-chave:** marcar `generate_lead` (lead do formulário) e, separado,
   `whatsapp_click` (intenção). Não marcar `cta_click`, `form_start` nem
   `portfolio_click`.
3. **GA4 › Medição otimizada:** desligar "Interações com formulário" (ela criaria `form_start` e
   `form_submit` próprios, em dobro).
4. **GA4 › Definições personalizadas:** registrar `cta_id`, `cta_text`, `cta_location`,
   `section_id`, `contact_channel`, `service_type`, `project_id` e `faq_id` como dimensões de
   evento, senão não aparecem nos relatórios.
5. **Google Ads › Conversões**, três grupos:
   - "Clique no WhatsApp" — categoria *Contato*, **secundária**, contagem "uma".
   - "Lead do formulário" — categoria *Enviar formulário de lead*, **primária**, contagem "uma".
   - Ações de **importação** (origem "Importar › Outras fontes de dados ou CRMs › Acompanhar
     conversões de cliques"): "Conversa confirmada", "Lead qualificado", "Proposta enviada",
     "Contrato fechado". O nome de cada uma é o que vai em `--conversao` no `exportar-ads`.
   - Decidir se a conta passa a usar **conversões otimizadas para leads** (aceite dos termos de
     dados do cliente).
6. **Google Ads › URL final:** `utm_source=google&utm_medium=cpc&utm_campaign=<nome>` (e
   `utm_content` por anúncio). Manter a marcação automática (`gclid`) ligada. O grupo de
   anúncios de "landing page" usa `/criacao-de-sites/landing-page` (mesma página, com a
   abertura, o formato marcado e a mensagem do WhatsApp de landing page); os demais,
   `/criacao-de-sites`.
7. **Meta:** o clique no WhatsApp manda `Contact`; o lead confirmado manda `Lead`.
8. **Validar** com o Tag Assistant e o DebugView (`?debug_mode=true`) antes de
   ligar campanha, e conferir no painel do Insights.

Até existir registro das conversas, a campanha só consegue otimizar para clique: **custo por clique
no WhatsApp não é custo por lead.**

## 8. Coded Insights: diagnóstico

Lido no código do próprio Insights (`packages/tracker-schema`, `packages/tracker-web`,
`apps/web/features/tracking`, `packages/db/prisma/schema.prisma`, `docs/`). Não foi conferido se o
`v1.js` em produção corresponde a esse código, nem os dados do banco.

| Capacidade | Estado | Observação |
|---|---|---|
| Origem da sessão (UTMs, referrer, página de entrada) | **Existe** | Gravado por evento |
| Click IDs (`gclid`, `gbraid`, `wbraid`, `msclkid`…) | **Existe** | Na sessão; só o primeiro encontrado |
| Eventos de contato (`whatsapp_click`, `form_start`, `form_submit`) | **Existe** | Metas por nome de evento + uma condição; **só contagem** |
| Evento customizado | **Existe, com regra estrita** | `custom_event` + `name` com separador. Só aceita `element_id`, `section_role`, `section_id`; nome ou propriedade fora da lista derruba o **lote inteiro** |
| Identidade persistente | **Não existe** | UUID de sessão por aba. Liga evento a sessão, nunca a pessoa |
| Armazenamento de lead (nome, telefone, empresa) | **Não existe** | "Não é CRM" está nos não-objetivos do produto |
| Entrada autenticada vinda de servidor | **Não existe** | Único endpoint: `/api/collect/v1`, público, por chave pública + `Origin` |
| Notificação (e-mail, mensagem) | **Não existe em produção** | Há uma interface `EmailSender` só com adaptadores de log e de teste |
| Funil comercial (qualificado, proposta, contrato, valor) | **Não existe** | "Auditar campanha" calcula CPA/CAC/ROAS com CSV enviado e totais digitados |
| Exportação de conversões offline | **Não existe** | |

**Conclusão para a decisão 08:** não há nada no Insights que sirva para guardar um lead ou avisar
alguém, e adaptá-lo seria construir o CRM que o próprio produto recusa ser. Por isso o recebimento
é um backend mínimo no site. **O Insights continua sendo a plataforma central da medição de
comportamento** (visitas, seções, cliques, intenção de contato, lead do formulário como
`form_submit`); a tabela de leads guarda o que ele não guarda: quem é o contato e o que aconteceu
com ele.

**Risco tratado.** O site usa `__codedInsightsInternals.emit`, que não valida nada no navegador.
Tudo que o site manda passa por `insightsEventFor()`, e um teste confere cada evento contra a
lista aceita pelo coletor. É interface interna do tracker: se ela mudar, o site para de mandar
eventos próprios (os automáticos continuam). Vale trocar por `codedInsights.track` quando houver
janela.

Metas a criar no painel: `whatsapp_click` (intenção), `form_submit` com `form_role = lead` (lead
do formulário), `custom_event` com `name = faq.expand` e `portfolio.click`.

### Proposta mínima de integração (não implementada — precisa de aprovação)

Sem CRM novo no Insights. Uma propriedade opcional `lead_ref` (token aleatório, sem dado pessoal)
em `form_submit`, ligando o lead à sessão do Insights; e uma tela que cruze as etapas exportadas
da tabela de leads com as sessões pagas. Nome, telefone e empresa continuam **fora** do Insights.
