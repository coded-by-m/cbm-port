# Passe de excelência da landing `/criacao-de-sites`

**Data:** 2026-12-10 · **Branch:** `refinement/excellence-pass` (commit `66c0037` sobre a `main`
em `5d6a62a`) · **Produção não foi tocada.**

Auditoria e correções localizadas. Nenhum conceito, texto aprovado, preço, depoimento, projeto ou
seção foi alterado. O que é mudança estrutural, artística ou comercial está no fim, **para
aprovação**, e não foi feito.

Evidências: `docs/lp/evidencias/2026-12-10-excelencia/` (comparativos e páginas inteiras).

> **Como este passe foi executado.** As auditorias de arte, conversão, acessibilidade e SEO foram
> feitas por agentes separados; as de mobile, movimento, medição e performance foram concluídas
> por mim, em linha, depois do pedido de remover os subagentes. Pelo mesmo motivo **não houve QA
> por um agente independente**: a conferência final é minha, sobre o build de produção, com os
> scripts e números abaixo. Vale como autoconferência, não como segunda opinião.

---

## 1. Scorecard

Notas de 0 a 10, com os pesos pedidos. A página entrou neste passe descrita como 9/10; medindo
critério por critério, ela estava perto de **7,0** e sai em **7,3**. Não cheguei a 10 em nenhum
critério e explico o que impede em cada um.

| Critério | Peso | Antes | Depois | O que impede a nota de subir |
|---|---:|---:|---:|---|
| Direção artística e identidade | 15% | 7,5 | 7,5 | Mídia da Machado é a mais fraca das três (celular com o terço de baixo em branco); nada de arte foi mexido neste passe |
| Composição e tipografia | 10% | 6,0 | 6,5 | Três sistemas de margem e de largura entre as seções; escala de títulos incoerente (33 a 88 px, pesos 600 e 700) |
| UI/UX desktop | 10% | 7,0 | 7,5 | ~15 telas entre a ação da hero e o encerramento com uma única ação comercial no meio |
| Experiência mobile | 15% | 7,0 | 7,2 | Num celular com a barra do navegador (390×664) o site só aparece depois da primeira tela |
| Motion e interações | 5% | 7,5 | 8,0 | Avaliação parcial: não refiz a medição quadro a quadro das transições |
| Copywriting e posicionamento | 10% | 7,5 | 7,5 | "criação de sites" não aparece no corpo da página; "website" e "site" alternam |
| Conversão comercial | 10% | 6,5 | 6,5 | Um único canal em produção (WhatsApp); formulário desligado; sem CNPJ nem link das avaliações |
| Performance | 10% | 7,0 | 7,3 | LCP simulado no celular em 4,5 s (meta 2,5 s) |
| Acessibilidade | 5% | 7,0 | 8,5 | Aviso de cookies cobre o foco no celular (componente do site todo) |
| SEO | 5% | 7,0 | 7,5 | A landing não recebe link de nenhuma outra página do site |
| Analytics e confiabilidade | 5% | 6,5 | 6,5 | Eventos saem do navegador, mas não foram conferidos dentro do GA4 nem do Google Ads |
| **Total ponderado** | | **7,0** | **7,3** | |

## 2. As oito seções

| # | Seção | Situação | Achados |
|---|---|---|---|
| 01 | Hero em cena | Corrigida | Troca de projetos sem pausa para teclado e toque (WCAG 2.2.2) · título cortado com espaçamento de texto aumentado (1.4.12) · linha vertical a 3,2:1 sobre o clarão vermelho · subtítulo encostando na chapa de metal entre 1100 e 1280 px · no celular, o monitor começava em y 723 |
| 02 | Depoimentos | Só testes, preservada | Contraste, ordem de leitura, alinhamento e responsividade sem falha |
| 03 | Projetos (Monumental) | Peso corrigido | O celular baixava capturas de 1440 px para mostrar em ~330 px · eixos e colunas de legenda desalinhados (não mexido: é composição) |
| 04 | Percepção (Nexa) | Corrigida a entrada | Rótulo "empresa fictícia" presente; nenhum resultado inventado; a nota fica longe das telas (proposta) |
| 05 | Anatomia | Corrigida | "94/100" saía 55 px da coluna a 1440 · captura do painel mostrava duas páginas de entrada que identificavam o cliente · quadro rolável sem nome para leitor de tela · procedência das métricas conferida |
| 06 | Processo | Corrigida | Fundia com o pilar 05 (mesmo fundo, nenhuma divisão) · "Imagens ilustrativas" presente · prazos 10/20 dias úteis coerentes |
| 07 | Perguntas | Corrigida | Resposta 4 px fora do eixo da pergunta · número colado no texto do título ("01Quanto custa…") · as onze respostas batem com as dez condições obrigatórias |
| 08 | Encerramento | Corrigida a entrada | Ficava invisível quando o gatilho de rolagem não era alcançável · formulário validado em local, desligado em produção por falta de configuração |

## 3. Problemas resolvidos

| Id | Prior. | Problema | Correção | Verificação |
|---|---|---|---|---|
| SEO-04 | P1 | FAQ e encerramento invisíveis para quem não rola (janela mais alta que a página, leitores sem rolagem): 36 blocos em produção | `lib/entrada.ts`: a entrada se completa sozinha quando o gatilho fica além do fim da rolagem | 36 → 0 em 412×16000, 1440×15200 e 3840×2160 |
| A11Y-01 | P1 | Troca automática da hero sem como parar por teclado ou toque | Botão de pausa no piso da cena (`aria-pressed`, 44×44) | 13/13 no roteiro funcional |
| A11Y-02 | P1 | Título cortado com espaçamento de texto aumentado em 390 e 320 | As partes do título podem quebrar em último caso | Sem corte em 320, 390 e 1440; geometria normal idêntica |
| C4 | P1 | Captura pública do painel mostrava `/credito.html` e `/produtos.html`, que identificam o cliente que não autorizou | Rótulos apagados no arquivo; nenhum número alterado | Conferidas as três capturas |
| A06 | P2 | "94/100" saía da coluna e da seção | Corpo recalculado para caber de 901 a 2560 px | Sobra de +1 a +6 px em todas as larguras |
| A03 | P1 | Seções 05 e 06 fundidas | Fio fino na largura da coluna do Processo | Comparativo 05 |
| A14 | P2 | FAQ com três bordas esquerdas a 4–5 px uma da outra | Recuo da resposta amarrado à largura real da numeração | 681,9 / 681,9 / 681,9 px a 1440 |
| SEO-11 | P2 | Título da pergunta lido como "01Quanto custa…" | Número passa a vir por CSS | `textContent` do h3 limpo |
| A11Y-04 | P2 | Linha vertical ilegível sobre o clarão | Cor cheia e sombra da cor do fundo | Comparativo 01 |
| A11Y-05 | P2 | Subtítulo encostando no metal claro | Largura limitada a 30% da cena | Comparativo 02 |
| A11Y-07 | P2 | Quadro rolável do painel sem papel nem nome | `role="group"` com nome | — |
| SEO-03 | P1 | Só existia favicon em SVG | `favicon.ico` (16/32/48) e `apple-icon.png` (180) | Arquivos servidos pelo build |
| PERF | P1 | Celular baixava 665 KB de imagem | Cena menor no celular, variantes leves na vitrine, primeira imagem preguiçosa | Ver seção 5 |

## 4. Problemas encontrados e NÃO resolvidos

Ficam registrados com o motivo. Os que dependem de decisão estão na seção 13.

- **A11Y-03 (P1)** — aviso de cookies cobre o elemento em foco no celular e não gerencia o foco. É
  componente do site inteiro (`components/analytics/CookieConsent.tsx`); alterar afeta outras
  rotas, o que este passe proíbe sem autorização.
- **A01 / A02 (P1)** — três sistemas de margem e escala de títulos incoerente. É estrutural.
- **A04 (P1)** — primeira dobra do celular. Ganhei 40 px (o monitor passou de y 723 para 683); em
  390×664 o site continua abaixo da dobra. Resolver exige reordenar a hero no celular.
- **A05 (P1)** — mídia da Machado. Precisa de captura nova.
- **C1 (P1)** — ~13.450 px de desktop sem ação comercial além da de redesign. A correção é
  acrescentar um elemento, e o briefing pede para não acrescentar.
- **C2 (P1)** — sem formulário, e-mail ou telefone em produção. Depende de configuração (seção 6).
- **C3 (P1)** — a marca leva para `/`, que anuncia condições diferentes (5/15 dias, entre outras).
- **SEO-01 / SEO-02 (P1)** — a landing não recebe links internos; "criação de sites" fora do corpo.
- **A11Y-09 (P2)** — fio dos campos a 1,40:1 e `role="alert"` dentro de região `polite`. Não mexi
  no formulário depois de validá-lo de ponta a ponta; a correção pede nova validação.
- **A11Y-06, A11Y-08, A07–A13, A15, C5–C12, SEO-05, SEO-06/08, SEO-09, SEO-10 (P2)** — refinamentos
  de composição, prova social e documentação, descritos na seção 13 ou dependentes do dono.

## 5. Performance

Lighthouse 13.3, três rodadas por perfil, **mediana**. As duas colunas locais são o mesmo
computador, o mesmo `next build && next start` e o mesmo comando: é a comparação justa. A coluna
de produção é a linha de base do início do passe, na Vercel.

| | Produção (`5d6a62a`) | Local antes (`5d6a62a`) | Local depois (`66c0037`) | Meta |
|---|---:|---:|---:|---:|
| **Celular** — performance | 83 | 81 | **83** | 90+ ✗ |
| FCP | ~1,7 s | 1,96 s | 1,81 s | |
| LCP | 4,5 s | 4,74 s | **4,47 s** | ≤ 2,5 s ✗ |
| TBT | ~58 ms | 110 ms | **50 ms** | (INP ≤ 200 ms) |
| CLS | 0 | 0 | 0 | ≤ 0,1 ✓ |
| **Desktop** — performance | 99 | 99 | 99 | 95+ ✓ |
| LCP | ~0,9 s | 0,88 s | 0,89 s | ≤ 2,5 s ✓ |
| Acessibilidade (os dois) | 100 | 100 | 100 | 95+ ✓ |
| Boas práticas (os dois) | 100 | 100 | 100 | |
| SEO (os dois) | 100 | 69* | 69* | 95+ ✓ em produção |

\* Fora de produção o site responde `noindex` de propósito; por isso o 69 local. Em produção é 100.

**Peso no celular:** 1.146 KB → **845 KB** (−26%); imagens 665 → 365 KB.

**Por que o LCP simulado não caiu.** O LCP *observado* é 0,2 a 0,4 s. O número de 4,5 s é a
estimativa do Lighthouse para uma rede de 1,6 Mbps, e ela soma tudo o que não é imagem de baixa
prioridade antes da primeira pintura: ~245 KB de JavaScript, ~138 KB de fontes (seis arquivos,
todos usados na página), ~46 KB de CSS. As imagens que cortei pesam só na metade pessimista da
conta. Para chegar a 2,5 s nesse modelo é preciso reduzir fontes (seis arquivos para quatro, ou
recorte de caracteres) e adiar o JavaScript das seções de baixo. Isso é estrutural e toca a
identidade tipográfica; não fiz. **INP não é medido em laboratório**; TBT de 50 ms é o indicador
disponível. Não há dados de campo (CrUX) para esta página.

## 6. Formulário independente

**Por que `formulario: false` em produção:** o projeto `codedbym-site` na Vercel não tem
**nenhuma** variável de ambiente. Por desenho, sem banco e sem canal de aviso o formulário não
aparece e `/api/lead` responde 503 `not_configured`. Não é defeito de código.

**Validação de ponta a ponta (local, banco Postgres descartável e servidor de aviso falso):**
31/31 em 1440×900 e 31/31 em 390×844 — abertura por teclado, nada pré-selecionado, vazio e
inválido bloqueados, falha de rede preserva os dados e não simula sucesso nem abre o WhatsApp,
envio real gravado, e-mail e webhook recebidos uma vez cada, sucesso só depois do "ok" do
servidor, `generate_lead` uma única vez e sem dado pessoal, duplicado e clique duplo geram um
lead, lead `[TESTE]` não dispara evento, falha de aviso mantém o lead, reenvio por cron
autenticado, origem estranha recebe 403.

**Não validado:** Neon, Resend e o cron da Vercel de verdade. Por isso **o formulário continua
desligado**.

**O que o dono precisa configurar** (passo a passo em `docs/lp/leads.md`):

1. Banco Postgres pela Vercel (Storage → Neon), que cria `DATABASE_URL`.
2. Chave do Resend em `RESEND_API_KEY` e o destino em `LEAD_NOTIFY_TO` (e/ou
   `LEAD_NOTIFY_WEBHOOK_URL`).
3. `CRON_SECRET`.
4. Aprovar o parágrafo da política de privacidade (`docs/lp/leads.md` §8).
5. Novo deploy e um lead `[TESTE]` em produção antes de divulgar.

## 7. Ações (CTA)

Conferidas uma a uma em produção, no computador, com consentimento aceito (pedidos de rede lidos
clique a clique). Todas apontam para o WhatsApp certo com a mensagem pronta; nenhuma leva a erro.
A barra fixa só existe no celular: conferi em local, com os destinos externos bloqueados, o que
ela empurra para a camada de dados.

| Ação | Destino | GA4 | Coded Insights | Meta |
|---|---|---|---|---|
| `lp-header`, `lp-hero`, `lp-percepcao`, `lp-final` | WhatsApp | `cta_click` + `whatsapp_click` | `cta.click` + `whatsapp_click` | `Contact` |
| `lp-rodape-whatsapp` | WhatsApp | `whatsapp_click` | `whatsapp_click` | `Contact` |
| `lp-barra-mobile` | WhatsApp | `cta_click` + `whatsapp_click` (camada de dados, em local) | não capturado | não capturado |
| `lp-hero-projetos`, `lp-hero-investimento` | âncoras | `cta_click` | `cta.click` | — |
| "Ver projeto" e nomes do portfólio | `/cases/…` | `portfolio_click` (no código; a captura só o pegou em 1 de 10 cliques, porque a navegação corta o pedido) | `portfolio.click` | — |
| `lp-projetos-todos` | `/projetos` | — | `cta.click` | — |
| Instagram, GitHub | externos | `click` | `outbound_click` | — |

## 8. Responsividade

Varredura automática em **320, 360, 390, 430, 768, 1024, 1366, 1440, 1920, 2560 e 3840**, no build
de produção: nenhuma rolagem horizontal, nenhum elemento fora da tela, nenhum alvo de toque abaixo
de 24 px (os nomes do portfólio têm 43 px de altura, 1 px abaixo do ideal de 44), nenhum texto
invisível depois de rolar.

**Isto é emulação.** Nada aqui foi testado em aparelho físico. Faltam conferir num celular de
verdade: a barra fixa contra o aviso de cookies, o teclado sobre o formulário e a rolagem lateral
do painel.

## 9. Acessibilidade (WCAG 2.2 AA)

Resolvidos: 2.2.2 (pausa), 1.4.12 (espaçamento de texto), 1.4.3 na linha vertical, nome do quadro
rolável. Conferidos sem falha: contraste de texto, ordem de teclado (36 paradas na auditoria, mais o botão de pausa), ARIA do FAQ,
movimento reduzido (sem troca e sem botão), um único h1, refluxo em 320, rótulos do formulário.
**Pendente:** 2.4.11 no aviso de cookies (P1, componente global) e os dois itens do formulário.
Lighthouse: 100 antes e depois — a nota automática não enxergava nenhum dos problemas acima.

## 10. SEO

Conferidos e corretos: `robots`, canonical, sitemap (22 URLs respondendo 200), metadados, JSON-LD,
links. Corrigidos: conteúdo invisível sem rolagem, favicon, título das perguntas.
**Não declaro a página indexada:** não tenho acesso ao Search Console. A imagem de
compartilhamento existe e é válida, mas ainda mostra a hero anterior. `docs/lp/search-console.md`
está desatualizado (resultado avançado de FAQ descontinuado pelo Google; cabeçalho ainda fala em
`noindex`).

## 11. Medição

**Observado no navegador** (produção, pedidos de rede lidos um a um):

- Sem decisão de cookies: só o Coded Insights carrega (primeira parte, sem cookie). Nenhum pedido
  a Google ou Meta.
- Recusou: igual. Aceitou: GA4 e Meta carregam e os eventos da tabela da seção 7 saem.
- Nenhum evento carrega dado pessoal.

**Não validado, e portanto não afirmado:**

- Que os eventos chegam e são contados no GA4 e no Google Ads (não tenho acesso aos painéis).
- Qualquer ligação entre clique e conversa real no WhatsApp: o site mede o clique, não a conversa.
- `generate_lead` em produção (o formulário está desligado).

**Dois pontos de atenção:**

1. **Não existe tag de conversão do Google Ads no site.** O id só entra por
   `NEXT_PUBLIC_GOOGLE_ADS_ID`, e o projeto não tem variável nenhuma. Hoje a campanha só consegue
   otimizar por conversão se `whatsapp_click` for importado do GA4 para o Ads.
2. **O pixel da Meta envia sozinho um `SubscribedButtonClick` a cada clique**, com o texto do botão
   e o endereço da página (incluindo `utm` e `gclid`). Não é dado pessoal, mas é mais do que o site
   declara medir. Desligar é uma linha no componente global ou um ajuste no Gerenciador de Eventos.

**Checklist operacional (o dono executa; eu não alterei campanha nenhuma):**

- [ ] No GA4, marcar `whatsapp_click` como evento principal e conferir em Tempo real clicando no
      site com os cookies aceitos.
- [ ] Vincular GA4 ao Google Ads e importar `whatsapp_click`; ou definir
      `NEXT_PUBLIC_GOOGLE_ADS_ID` e o rótulo de conversão na Vercel.
- [ ] Conferir no Ads, 24 h depois, se a conversão aparece como "registrando".
- [ ] Decidir sobre os eventos automáticos da Meta.
- [ ] Depois de ligar o formulário: enviar um lead `[TESTE]`, depois um real, e conferir
      `generate_lead` no GA4.
- [ ] Anotar à mão, por duas semanas, quantas conversas reais chegam no WhatsApp para comparar
      com os cliques medidos.

## 12. Build, lint, tipos e testes

| | Resultado |
|---|---|
| `tsc --noEmit` | sem erros |
| `next lint` | 0 erros; 20 avisos antigos de `<img>` |
| `npm test` | 67/67 |
| `next build` | concluído; `/criacao-de-sites` com 196 kB de primeiro carregamento |
| Roteiro funcional da hero (build de produção) | 13/13 |
| Blocos invisíveis em janela alta | 0 |
| Varredura em 11 larguras | limpa |

## 13. Para aprovação (nada disto foi feito)

Em ordem do que mais mudaria o resultado:

1. **Ligar o formulário** — configuração da seção 6 e o parágrafo da política.
2. **Conversão do Google Ads** — item 1 da seção 11, antes de investir em mídia.
3. **Primeira dobra do celular** — reordenar a hero para o site aparecer na primeira tela. É
   layout novo: mando wireframe com opções antes de construir.
4. **Uma ação comercial no meio da página** — "Solicitar orçamento" ao fim da Anatomia, com o
   botão que já existe.
5. **Mídia da Machado** — recaptura; com ela boa, vale abrir a hero pela Machado (cliente real)
   em vez do Nord Arch (estudo conceitual). Hoje a ordem atual é a certa.
6. **Sistema único de margem, largura e escala de títulos** entre as seções.
7. **Aviso de cookies** — foco, ordem e posição no celular (componente do site todo).
8. **Marca da hero** — levar ao topo da própria landing, ou alinhar as condições anunciadas em `/`.
9. **"Criação de sites" no corpo** e **links internos para a landing** a partir das outras páginas.
10. **Peso de fontes e JavaScript** para o LCP do celular (seção 5).
11. **Prova e identificação** — link das avaliações do Google (preciso da URL), CNPJ e razão
    social, imagem de compartilhamento com a hero nova, eventos automáticos da Meta.

## 14. Arquivos modificados

- `components/lab/hero/HeroCena.tsx`, `hero-cena.module.css`
- `components/lab/vitrine/monumental/AMonumental.tsx`
- `components/lab/anatomia/pecas.tsx`, `pecas.module.css`, `dados.ts`, `c2/EditorialTechnology.tsx`
- `components/lab/processo/EditorialMasonry.tsx`, `processo.module.css`
- `components/lab/perguntas/EssentialClarity.tsx`, `perguntas.module.css`
- `components/lab/percepcao/a2/ArchitecturalContrast.tsx`
- `components/lab/editorial-voices/EditorialVoices.tsx`
- `components/lab/contato/v3/FinalStatementV3.tsx` (só a entrada por rolagem)
- `lib/entrada.ts` (novo) · `scripts/variantes-vitrine.py` (novo)
- `app/favicon.ico`, `app/apple-icon.png` (novos; valem para o site todo)
- `public/lab/anatomia/insights-origem-trafego.webp` (tarja)
- `public/cases/{nord-arch,machado,stige}/desktop-top-720.webp` e `mobile-top.webp` (novos)

Os componentes de `components/lab/*` também aparecem nas páginas `/lab/*` (internas, `noindex`).
Os únicos arquivos que alcançam rotas públicas além da landing são os dois ícones.

## 15. Prévia

A Vercel gerou a prévia da branch, protegida por login da conta:
`https://codedbym-site-bftspzbee-theusinshows-projects.vercel.app/criacao-de-sites`.
Por estar protegida, o Lighthouse não a alcança; as medições "depois" são do build de produção
local.

## 16. Parecer: a página está pronta para tráfego pago?

**Pode receber tráfego hoje pelo WhatsApp**, e não vai quebrar: carrega bem, não tem erro, as
ações funcionam e os cliques são medidos. **Não recomendo aumentar o investimento antes de dois
itens**, porque sem eles se paga pelo clique sem conseguir provar nem otimizar o retorno:

1. a conversão precisa existir dentro do Google Ads (seção 11);
2. o formulário precisa estar ligado, para quem não quer abrir o WhatsApp (seção 6).

O terceiro ponto, de maior efeito e ainda sem número que o comprove, é a primeira tela do celular:
é por onde a maior parte do tráfego pago entra e é onde o site ainda não aparece. Não estimo taxa
de conversão: não há dados reais para isso.
