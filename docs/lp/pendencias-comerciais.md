# Pendências comerciais da landing nova

> **Atualização de 2026-12-10 (Final Refinement V3).** Vários itens abaixo foram decididos pelo
> briefing V3 ou mudaram de natureza. **Leia primeiro a seção 8**, no fim: ela diz o que está
> resolvido, o que virou dependência externa e o que diverge em outras rotas. As seções 1 a 7
> ficam como histórico.

**Versão:** 2026-12-07 · **Escopo:** as seções construídas uma a uma no `/lab` para a
`/criacao-de-sites`. · **Status:** bloqueante para publicação.

Este documento existe para uma coisa só: **nenhum número, prazo ou condição comercial desta
landing pode ir ao ar antes de ser conferido aqui.** A procedência de cada resposta mora neste
arquivo e no playground do `/lab` — e em nenhum outro lugar. A seção publicada não exibe
procedência.

---

## 1. A documentação estratégica V1.2 não foi encontrada

O briefing da seção 07 (Essential Clarity, as onze perguntas frequentes) manda usar
**"integralmente as onze perguntas e respostas aprovadas na documentação estratégica V1.2"**.

**Essa documentação não existe neste repositório.** Foi procurada em `docs/`, em `data/`, nos
specs e planos de `docs/superpowers/` e no histórico do git. O que existe de mais próximo de
aprovado são as respostas canônicas de `data/servicePages.ts`, cada uma com data e autoria no
comentário, hoje compartilhadas pela home, pelas guias e pela landing atual.

### Como a seção foi construída sem ela

Em vez de bloquear ou de inventar, cada resposta declara de onde veio, no campo `fonte` de
`components/lab/perguntas/dados.ts`:

| | Significado | Quantas |
|---|---|---|
| `canonica` | **Importada** de `data/servicePages.ts`, sem cópia. Se a constante mudar lá, muda aqui. | 3 |
| `briefing` | Veio do briefing da seção, ao pé da letra, incluindo a microcopy obrigatória. | 2 |
| `montada` | Redação minha, feita **só** com fatos já aprovados em outro lugar do repositório. | 6 |

| # | Assunto | Fonte | Origem |
|---|---|---|---|
| 01 | Investimento | briefing | Valores e microcopy do briefing da seção 07. Os pisos conferem com `PUBLIC_PRICE`. |
| 02 | Formas de pagamento | montada | `INVESTMENT.changes` + `CONTRATO_NF` + a ressalva de prazo da seção 06. |
| 03 | Prazo | briefing | Números do briefing da seção 06. Ressalva de `PROCESS.deadline.note`. |
| 04 | Mensalidades | canônica | `PLANO_MENSAL` + `INVESTMENT.after`. |
| 05 | Propriedade | montada | `ESTUDIO_SOLO` + `DELIVERABLES`. |
| 06 | Participação do cliente | montada | Os quatro campos "Sua parte" de `PROCESS` + `LAYOUT_AJUSTES`. |
| 07 | Redesign | montada | `SERVICOS` da seção 05 + `INVESTMENT.changes`. **A que mais precisa da V1.2.** |
| 08 | Textos e imagens | montada | `DELIVERABLES.items`, `PROCESS`, `DELIVERABLES.excluded`. |
| 09 | Domínio e hospedagem | canônica | `HOSPEDAGEM_INCLUSA`, importada inteira. |
| 10 | Ajustes após a entrega | montada | `LAYOUT_AJUSTES` + `PLANO_MENSAL` + `DELIVERABLES.extras`. |
| 11 | Google e SEO | canônica | `GARANTIA_GOOGLE`, importada inteira. |

**Nenhuma resposta inventa condição comercial.** Onde o fato aprovado não existe, a resposta
cala em vez de preencher — é o caso do número de parcelas, do valor da entrada e do que
acontece com um pedido de mudança sem o plano mensal.

### O que fazer

1. Conferir as onze redações com o **Master estratégico** (ou localizar a V1.2).
2. Trocar os textos de `fonte: "montada"` pelos aprovados. É uma edição só, em um arquivo só.
3. As três `canonica` provavelmente nem precisam mudar — e se mudarem, mudam em
   `data/servicePages.ts`, que é o lugar certo.

**Até lá, as respostas comerciais da seção 07 NÃO estão definitivamente aprovadas.**

---

## 2. O prazo publicado diverge entre dois lugares

| Onde | O que diz |
|---|---|
| Briefing da seção 06 e seção 07 (`components/lab/processo/dados.ts`, `components/lab/perguntas/dados.ts`) | **10** dias úteis (landing) · **20** dias úteis (institucional) |
| Página atual (`data/criacaoDeSites.ts`, `PROCESS.deadline`) | **a partir de 5** dias úteis · **a partir de 15** dias úteis |

As duas não podem subir juntas. Decidir qual é o prazo publicado e escrever o mesmo nos dois
lugares antes de montar a landing nova.

---

## 3. Os termos do parcelamento

A resposta 02 diz que "dá para parcelar" e que há um pagamento inicial, porque os dois estão
aprovados em `INVESTMENT.changes` e `CONTRATO_NF`. **Quantas parcelas** e **quanto é a entrada**
não estão aprovados em lugar nenhum — e por isso não aparecem na seção.

---

## 4. O formulário da seção 08 não tem backend

> **Atualização de 2026-12-09.** A rota existe (`app/api/lead/route.ts`), com validação no
> servidor, verificação de origem, campo-armadilha, tempo mínimo, limite por IP e deduplicação.
> **O que continua faltando é o DESTINO**: para onde o lead vai (e-mail, planilha, automação, o
> próprio Coded Insights no futuro). Definir `LEAD_WEBHOOK_URL` (e, se o destino conferir,
> `LEAD_WEBHOOK_SECRET`) na Vercel liga o modo `api` no build seguinte. Até lá o formulário abre o
> WhatsApp com o resumo — o botão diz "Enviar pelo WhatsApp" e **não existe tela de sucesso**. O
> evento `generate_lead` entrou em `lib/analytics.ts` e só dispara com a confirmação do servidor.
> Limites conhecidos (limite por IP em memória, destino lento) estão em `docs/lp/medicao.md`, §3.
> O texto abaixo é o registro original, de 2026-12-07.

A seção 08 (The Final Statement, em `/lab/contato`) é o **primeiro formulário do
repositório**. Até ela, a landing não tinha nenhum — e isso era deliberado: o comentário de
`components/landing/Contact.tsx` (removido com a landing anterior em 08/12/2026) dizia que
*"um formulário sem backend seria um retorno falso"*.

| O que falta | Medida | Por quê |
|---|---|---|
| **Rota de API para o lead** | destino do lead + confirmação | Não existe. As duas rotas em `app/` servem o vCard e um SVG. |
| **Proteção contra spam e rate limiting** | no servidor | O que dá para fazer no cliente já está feito: campo-armadilha invisível, tempo mínimo de preenchimento e trava contra envio duplicado. Limite por IP e verificação de origem exigem servidor. |
| **O evento `generate_lead`** | aprovar a entrada em `lib/analytics.ts` | O briefing pede `generate_lead` após confirmação do backend. **Ele não está na estratégia aprovada**: `TrackName` tem `form_submit`, e o comentário de `lib/analytics.ts` diz que lead, proposta e contrato são registrados fora do site. Hoje a seção dispara `form_submit`, sem nenhum dado pessoal, e só com confirmação real. |
| **Razão social e CNPJ** | preencher `LEGAL` em `lib/site.ts` | A linha legal do rodapé só é renderizada quando os dois existirem. Até lá ela não aparece. |

### Como a seção se comporta enquanto isso

O componente recebe `onEnviar`. **Sem ela não existe caminho para o estado de sucesso** — a
mensagem aprovada *"Seu próximo projeto começa aqui."* só pode aparecer depois de uma
confirmação real, como o briefing exige. Sem backend, o envio válido cai no caminho honesto: o
WhatsApp, já preenchido com tudo o que a pessoa escreveu. Nada é simulado.

Os sete estados estão implementados e podem ser inspecionados em
`/lab/contato?estado=inicial|erro|sem-backend|enviando|sucesso`.

---

## 5. Um bug global de formulários foi corrigido junto

Durante a validação da seção 08 apareceu um problema que **não era da seção**:
`components/analytics/Analytics.tsx` tinha um `e.stopPropagation()` dentro de um listener de
`submit` registrado em **fase de captura na `window`**, condicionado a o Coded Insights estar
carregado.

Como esse listener roda antes de qualquer outro nó, o evento **nunca chegava ao `<form>`**.
Nenhum `onSubmit` do React rodava, ninguém chamava `preventDefault()`, e o navegador então
fazia o envio nativo: a página recarregava com os campos na query string e os dados da pessoa
iam embora. Comprovado por experimento — neutralizando o Insights no navegador, o mesmo
formulário passava a validar normalmente.

Ninguém tinha esbarrado nisso porque **não havia formulário nenhum no repositório**. A
intenção do `stopPropagation` era evitar contagem dupla com o emissor do Insights. Contar duas
vezes é um problema de métrica; formulário que não envia é um lead perdido — então a linha
saiu, e a deduplicação precisa ser resolvida no emissor.

**Fica em aberto:** o mesmo arquivo tem `if (tracked) e.stopPropagation()` no listener de
*clique*, também em captura na `window`. Ele não impede a navegação de links, mas mata
qualquer `onClick` do React em elemento com `data-cm-cta` ou `data-cm-id`. Não foi mexido —
está fora do escopo da seção 08 e merece uma decisão sua.

---

## 6. Preços públicos em vigor

Fonte única: `PUBLIC_PRICE`, em `data/servicePages.ts`. A seção 07 **importa** esses valores, não
os copia.

- Landing pages — a partir de **R$ 1.000** (desde 2026-12-28; era R$ 800, e R$ 600 até 2026-11-16).
- Escopo do preço de partida (`PUBLIC_SCOPE`, 2026-12-28): institucional até 5 páginas, landing até 6 seções, 2 rodadas de ajustes no design, Coded Insights em todo projeto. Redesign sob avaliação. Valor da renovação: não publicar, depende do caso.
- Sites institucionais — a partir de **R$ 1.500**.

A microcopy aprovada acompanha os dois, obrigatoriamente: *"Esses valores correspondem a projetos
de escopo essencial. Cada proposta é personalizada de acordo com a complexidade, os objetivos e os
recursos necessários para sua empresa."*

---

## 7. Rodada de refino e conversão (2026-12-09): o que depende de decisão

| Pendência | Quem decide | Estado |
|---|---|---|
| **Destino do lead do formulário** (`LEAD_WEBHOOK_URL`) | Matheus | Sem destino, o formulário leva ao WhatsApp. Nada é simulado. |
| **Copy do hero** — o briefing cita uma versão "original"; a página usa a aprovada em 08/12 | Matheus | Mantida a de 08/12. Divergência em `docs/lp/criacao-de-sites.md`. |
| **"Ver investimento" no hero** — não está na hierarquia de CTAs do briefing | Matheus | Mantido como terciário. |
| **`(origem: utm)` no fim da mensagem do WhatsApp** — o briefing pede mensagem sem identificadores "sem necessidade" | Matheus | Mantido: aparece só em visita vinda de anúncio e é a única ponte entre a campanha e a conversa. Sem ele, a planilha de leads não tem origem. |
| **Barra do celular enquanto o aviso de cookies está aberto** | Matheus | A barra espera a decisão para não cobrir o aviso. Alternativa: empilhar a barra acima do aviso. |
| **Configuração no Google Ads e no GA4** | Matheus (conta real) | **Bloqueia tráfego pago:** o projeto na Vercel não tem nenhuma variável de ambiente, então hoje nenhuma conversão chega ao Google Ads. Lista em `docs/lp/medicao.md`, §4. Nada foi alterado em conta. |
| **Integração mínima no Coded Insights** (`lead_ref`, estágios, exportação) | Matheus | Proposta em `docs/lp/medicao.md`, §5. Não implementada. |
| **Limite de envios compartilhado** (KV/Redis) | Matheus | Dependência nova; hoje é melhor esforço em memória. |
| **Prazo 10/20 × 5/15 dias úteis** (item 2 deste documento) | Matheus | Continua aberto. Bloqueia anúncio que cite prazo. |
| **6 das 11 respostas do FAQ** aguardam o Master estratégico (item 1) | Matheus | Continua aberto. |
| **Termos do parcelamento** (item 3) | Matheus | Continua aberto. |
| **Fotos da seção de processo** são provisórias | Matheus | Continua aberto. |
| **Razão social e CNPJ** no rodapé (`LEGAL` em `lib/site.ts`) | Matheus | Sem os dois, a linha legal não aparece. Nada foi inventado. |

Preços conferidos nesta rodada na landing: "a partir de R$ 800" (landing page) e "a partir de
R$ 1.500" (site institucional). Nenhum valor foi alterado.

---

## 8. Final Refinement V3 (2026-12-10): o que ficou resolvido e o que continua aberto

Branch `refinement/final-commercial-audit`. **Não publicada**: merge e deploy aguardam aprovação.

### Resolvido pelo briefing V3

| Item deste documento | Como ficou |
|---|---|
| **1. Respostas do FAQ sem fonte** | As onze perguntas e respostas foram aprovadas no briefing V3 e estão na página ao pé da letra (`components/lab/perguntas/dados.ts`). A V1.2 continua não existindo no repositório, mas deixou de ser bloqueio para o FAQ. |
| **2. Prazo na landing** | A landing publica **10 dias úteis** (landing page) e **20 dias úteis** (site institucional), com as duas ressalvas. As outras rotas continuam com 5 e 15: ver a tabela de divergências. |
| **3. Parcelamento** | Aprovado: "Pix, débito e cartão de crédito em até 6 vezes sem juros. As condições de contratação são definidas na proposta." |
| **4. Formulário sem backend** | O backend existe: gravação em Postgres, aviso por e-mail e/ou webhook, limite de envios, deduplicação, reenvio de avisos pendentes. `LEAD_WEBHOOK_URL` **não existe mais**; as variáveis novas estão em `docs/lp/leads.md`, §3. O formulário deixou de gerar mensagem de WhatsApp. |
| **Fotos da seção de processo** | A nota passou a ser "Imagens ilustrativas." A promessa de troca por fotografia própria saiu da página. |
| **`generate_lead`** | Só dispara depois que o servidor confirma a gravação, e nunca para envio duplicado ou de teste. |

### Dependências externas (bloqueiam o formulário em produção, não a página)

Enquanto elas não existirem, **a linha do formulário não é exibida** e o WhatsApp segue como único
caminho; `/api/lead` responde 503. Nada é simulado.

| Dependência | Quem faz | Onde está o passo a passo |
|---|---|---|
| ~~Banco Postgres~~ **criado em 2026-12-17** (`codedbym-leads`, Neon gratuito, só produção) | Feito | `docs/lp/leads.md`, §3 |
| ~~Aviso ao responsável~~ **Resend ligado em 2026-12-26** | Feito | `docs/lp/leads.md`, §3 |
| ~~`CRON_SECRET`~~ **definido em 2026-12-26** | Feito | `docs/lp/leads.md`, §3 |
| Texto da política de privacidade citando o formulário (aplicado em 2026-12-17, **aprovado e publicado em 2026-12-26**) | Feito | `docs/lp/leads.md`, §8 |
| Variáveis do GA4 e do Google Ads na Vercel; ações de conversão; importação offline | Matheus (contas reais) | `docs/lp/medicao.md`, §7 |
| Validação e pedido de indexação no Search Console, depois do deploy | Matheus | `docs/lp/search-console.md` |

### Continua aberto

| Pendência | Estado |
|---|---|
| **Autorização de uso comercial das imagens de processo** | As quatro foram geradas por IA em 06/12/2026 (gpt-image, pelo Figma; `scripts/prepara-processo.py`), sem pessoas, marcas ou texto legível. Os termos da ferramenta e do plano usado precisam ser conferidos por quem tem a conta. **Não é possível comprovar a autorização a partir do repositório.** |
| **Números da Machado (LCP 1,59 s; PageSpeed 94/100)** | Entraram no repositório em 04/11/2026 com origem no Coded Insights e no PageSpeed; dia, hora e aparelho exatos da medição de LCP não estão registrados, então a página diz só "novembro de 2026". A API do PageSpeed recusou as consultas de 09/12 (cota). Em 10/12, três execuções do Lighthouse 13 local em modo computador deram nota 94 / 91 / 85 (mediana 91) e LCP 1,25 / 1,52 / 2,38 s (mediana 1,52 s): compatível com o publicado, mas é outro instrumento, e o número da página **não foi trocado**. |
| **181 cliques no WhatsApp (hero)** | Mantido como estava: é contagem de cliques no botão, do painel do Coded Insights, e a página diz isso. Não é número de leads nem de clientes. |
| **Voz do hero e do aviso "Ainda não sei"** | O subtítulo e o FAQ aprovados estão no plural ("Desenvolvemos"); a etiqueta "Fale direto comigo" e os textos "Analiso…" / "Eu indico o caminho." continuam no singular. Não foram autorizados a mudar; ficam para decisão. |
| **Razão social e CNPJ** (`LEGAL` em `lib/site.ts`) | Sem os dois, a linha legal do rodapé não aparece. |

### Divergências comerciais em outras rotas e documentos (identificadas, **não alteradas**)

> **2026-12-17: o prazo foi resolvido.** O Matheus confirmou 10 e 20 dias úteis para o site todo. A
> fonte é `PUBLIC_DEADLINE` (`data/servicePages.ts`); home, calculadora e guias foram alinhadas. As
> linhas de prazo da tabela abaixo ficam como histórico; as demais divergências continuam abertas.

A copy aprovada da landing diz: prazo de 10 e 20 dias úteis; código-fonte "mediante solicitação,
após a quitação"; 60 dias de ajustes pontuais dentro do escopo; nada de revisões ilimitadas, de
funcionalidade extra gratuita ou de CMS em todo projeto; voz no plural.

| Onde | O que diz hoje | Diverge em |
|---|---|---|
| `data/home.ts:112` | prazo a partir de 5 e de 15 dias úteis | prazo |
| `data/calculadoraPreco.ts` | prazos de 5 e 15 dias úteis | prazo |
| `app/quanto-custa-um-site-florianopolis/page.tsx:229` | 5 e 15 dias úteis | prazo |
| `data/comoEscolherEmpresa.ts:166` | 5 e 15 dias úteis | prazo |
| `data/landingOuInstitucional.ts:98-99` | 5 e 15 dias úteis | prazo |
| `data/home.ts:119`, `data/servicePages.ts:121`, `data/about.ts:45` | "código e acessos ficam com você na entrega" | propriedade do código (a landing condiciona à solicitação e à quitação) |
| `data/servicePages.ts:110` (`LAYOUT_AJUSTES`) | layout ajustado até ficar do agrado | ajustes sem limite (a landing fala em escopo contratado e 60 dias) |
| `data/services.ts:77` | "CMS leve e handover" entre as entregas do site institucional | CMS em todo projeto |
| Home, guias, `/sobre` | primeira pessoa do singular | voz |
| `PRODUCT.md:35` | "layout ajustado até aprovação" | ajustes sem limite |
| `PRODUCT.md:40` | voz em primeira pessoa | voz |
| `docs/lp/criacao-de-sites.md` (blocos de 2026-11-17) | prazos 5 e 15 citados como vigentes | documentação histórica |

Alinhar ou não é decisão do Matheus; o briefing V3 pediu só a identificação.

