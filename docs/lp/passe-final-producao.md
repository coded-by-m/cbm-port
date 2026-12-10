# Final Production Pass da landing `/criacao-de-sites`

**Data:** 2026-12-10 · **Branch:** `refinement/final-production-pass` (sobre a `main` em `ec8de6d`)
· **Produção não foi tocada:** nada foi mesclado nem publicado. Tudo abaixo vive na branch e espera
a sua autorização.

Evidências: `docs/lp/evidencias/2026-12-10-final/`.

> **Como foi executado.** Tudo em linha, nesta sessão, sem subagentes. Não houve QA por uma
> segunda pessoa ou agente: a conferência é minha, com navegador real (Chrome via Playwright, e
> WebKit onde dito), contra o build de produção local (`next build` + `next start`) e contra
> `www.codedbym.com`. Nas medições em produção, toda coleta (GA4, Meta, Google Ads, Coded Insights)
> foi interceptada e respondida localmente: **nenhum dado de teste chegou às plataformas**, e
> nenhum lead de teste entrou em banco real.

**Legenda.** **Validado** = conferido rodando, com o resultado anotado. **Corrigido** = defeito
medido, corrigido e medido de novo. **Preservado** = não mexido, e conferido que segue igual.
**Pendente** = falta algo que depende de decisão sua, de aparelho físico ou de dado de campo.
**Bloqueado** = depende de conta ou credencial externa que eu não tenho.

---

## 1. Resumo em uma tela

| Frente | Status | Em uma linha |
|---|---|---|
| Direção de arte, copy, preços, prazos, seções | **Preservado** | Abaixo da hero, 0% de diferença de pixel a partir de 1366 px; no celular, só deslocamento sub-pixel |
| Rótulo "CRIAÇÃO DE SITES PROFISSIONAIS" na hero | **Corrigido** | Voltou, discreto, com o tratamento editorial (barra vermelha + Satoshi caixa-alta) |
| Hero (rotação, pausas, movimento reduzido, CLS) | **Validado** | 13/13 no roteiro funcional; CLS ≤ 0,0002; aba oculta só em emulação (ver §3) |
| Imagens da hero (`srcset`/`sizes`) | **Corrigido** | Degrau intermediário @1.5x: celular dpr 3 baixa 74 KB em vez de 115 KB |
| Formulário em produção | **Bloqueado** | Faltam banco e canal de aviso na Vercel (0 variáveis). O código passou 31/31 de ponta a ponta |
| Medição (Insights, GA4, Meta) | **Validado** | 23/23 eventos em produção e no build local; nada duplicado, nenhum dado pessoal |
| Revogação de cookies | **Corrigido** | Em produção, `_ga`, `_ga_<ID>` e `_fbp` ficavam após revogar; agora são apagados (16/16) |
| Performance mobile | **Pendente** | 83 → 86 (mediana de 3). Meta de 90 **não** atingida; o gargalo restante é estrutural (§5) |
| Performance desktop | **Validado** | 99, LCP 0,84 s |
| CLS da sessão | **Corrigido** | 0,027 em 1024 px → 0 em todas as larguras (fonte da dobra pré-carregada) |
| Responsivo, 11 larguras | **Validado** | Chrome nas 11, WebKit em 5: sem rolagem lateral, sem alvo < 24 px |
| Barra fixa do celular | **Validado** | 30/30 (hero, encerramento, rodapé, cookies, formulário aberto, teclado, CLS 0) |
| Acessibilidade | **Validado** (automático) | Lighthouse 100; foco, alvos, contraste e espaçamento de texto conferidos. Leitor de tela real: Pendente |
| SEO técnico em produção | **Validado** | `index, follow`, canonical, OG, sitemap, robots, JSON-LD, 0 links quebrados |
| Indexação no Google | **Pendente** | Sem acesso ao Search Console; procedimento em `docs/lp/search-console.md` §3 |
| Testes, tipos, lint, build | **Validado** | 69/69 testes, `tsc` limpo, lint 0 erros (20 avisos antigos de `<img>`), build ok |

---

## 2. O que mudou (arquivos)

| Arquivo | Mudança | Por quê (medido) |
|---|---|---|
| `data/criacaoDeSites.ts` | `HERO.eyebrow = "Criação de sites profissionais"` | Pedido do passe; caixa-alta só por CSS (leitor de tela não soletra) |
| `components/lab/hero/HeroCena.tsx` | Rótulo acima do `h1`, dentro de um bloco `.chamada`; `srcset` com degraus `[largura, sufixo]` | Rótulo + degrau @1.5x do monitor |
| `components/lab/hero/hero-cena.module.css` | Posicionamento passou de `.titulo` para `.chamada`; `.rotulo` com barra vermelha de 2 px | Mesmo alinhamento e mesma base do título que antes |
| `public/cases/{nord-arch,machado,stige}/hero-tela{,-cor}@1.5x.webp` (6 novos) | Degrau 1031 px | Celular dpr 3 e telas médias baixavam o @2x (1375 px) sem precisar |
| `scripts/hero-cena/telas.py`, `scripts/hero-cena/meio.py` | Geram o @1.5x | Reprodutível |
| `lib/gsap-tardio.ts` (novo) + 6 seções | GSAP carrega depois da primeira pintura (após `load` + ocioso, ou na primeira interação) | First Load JS 196 → 151 kB; TBT 76 → 17 ms. Animações idênticas |
| `lib/entrada.ts` | `ScrollTrigger.maxScroll` → cálculo próprio | Não depender do GSAP antes de ele chegar |
| `app/criacao-de-sites/page.tsx` | `preload()` de Satoshi-500 e 700 só nesta rota | A troca de fonte gerava CLS 0,027 em 1024 px |
| `public/lab/depoimentos/mj-engenharia.svg` | Fonte embutida reduzida às letras usadas | 54 → 8 KB (gzip 40 → 6 KB); render idêntico a 1×, diferença ≤ 2/255 a 3× |
| `lib/analytics.ts` | `setConsent("denied")` desliga o gtag na página e apaga `_ga*`, `_gid`, `_gat`, `_gcl_*`, `_fbp`, `_fbc` | Revogação deixava os cookies |
| `scripts/analytics.test.mts` | 2 testes novos (revogar apaga; aceitar não apaga) | Cobertura da correção |
| `docs/lp/search-console.md` | Status: publicado e `index, follow` conferido; indexação não verificada | Documento dizia "não publicado" |

**Não mexidos de propósito:** textos, preços, prazos, depoimentos, projetos, ordem das seções,
animações aprovadas, layout raiz e `not-found` (afetam o site inteiro, ver §9).

---

## 3. Hero

| Item | Status | Evidência |
|---|---|---|
| Rótulo, `h1`, subtítulo, 3 CTAs e nota de valor/prazo | **Corrigido** / **Preservado** | Texto igual ao pedido; um único `h1`; contraste do rótulo 11,9:1; sem sobreposição em 16 viewports. `01-hero-eyebrow-antes-depois-1440.jpg`, `02-…-390.jpg` |
| Perspectiva e qualidade das telas | **Preservado** | Mesmas imagens, mesmas frações; o @1.5x é derivado do @2x (LANCZOS, WebP q82) |
| Troca automática | **Validado** | Nord Arch → Machado Plataformas → Stige → Nord Arch; a cortina nunca mostra quadro vazio |
| Pausa manual | **Validado** | Botão por teclado e por toque, alvo de 44 px, estado anunciado |
| Pausa fora da tela | **Validado** | Ao rolar a hero para fora, o relógio para; volta ao retornar |
| Pausa com a aba inativa | **Validado em emulação** · **Pendente** em aba real | O Playwright mantém a página "visível" por emulação de foco; o teste com `document.hidden` emulado passa. Falta abrir outra aba num navegador comum e conferir |
| Movimento reduzido | **Validado** | Sem troca automática e sem transições |
| Carregamento responsivo | **Corrigido** | `srcset` adequado em todas as larguras (desktop 1× baixa o arquivo de 687 px, 2× o @2x; celular dpr 3 baixa o @1.5x) |
| Flashes e deslocamentos | **Validado** | CLS da hero ≤ 0,0002 nas larguras testadas |
| Celular | **Preservado** com ajuste | O rótulo empurraria a cena 29 px para baixo; o respiro de cima foi compensado e a cena desceu 20 px |

O indicador de 181 cliques não voltou.

---

## 4. Formulário: **Bloqueado em produção**

**Por que aparece `formulario: false`.** A página só mostra o formulário quando o servidor tem um
banco para guardar o pedido **e** um canal para avisar você. Na Vercel, o projeto `codedbym-site`
tem **0 variáveis de ambiente**. A integração do Neon está instalada no time (plano gratuito), mas
não está ligada a nenhum projeto e não tem banco criado. Sem isso, a página mostra só o WhatsApp e
`/api/lead` responde `503 not_configured`, que é o comportamento correto. Ativar o formulário
assim seria aceitar pedidos que ninguém recebe.

**Não criei o banco nem a conta de e-mail:** são recursos na sua conta (o Neon é cobrável fora do
plano gratuito, e o Resend exige a sua conta). Também não reimplementei nada nem criei CRM.

**O que o código faz, conferido de ponta a ponta** (build de desenvolvimento com Postgres
descartável e um servidor falso no lugar do Resend e do webhook; 31/31 em 1440×900 e 31/31 em
390×844):

1. Formulário recolhido, com os campos fora do alcance do teclado até abrir. Abre por teclado e
   nenhum tipo de projeto vem marcado.
2. Validação no navegador: envio vazio barrado sem POST, foco no primeiro erro, telefone inválido
   barrado.
3. Falha de rede: mensagem visível, dados preservados, **sem simular sucesso**, sem
   `generate_lead` e sem abrir o WhatsApp.
4. Envio: a linha é gravada no Postgres, chega 1 e-mail e 1 webhook (com Bearer) e o banco registra
   o aviso entregue.
5. A confirmação ao visitante só aparece **depois** da resposta do servidor, com `role=status` e
   foco nela.
6. `generate_lead` sai **exatamente 1 vez**, só depois da confirmação, sem dado pessoal.
7. Duplicado (mesmo conteúdo com caixa ou máscara diferente) e clique duplo: 1 lead, 1
   `generate_lead`, nenhum aviso novo.
8. Lead marcado `[TESTE]`: gravado como teste, sem `generate_lead`.
9. Aviso falhando: o lead fica gravado, a falha fica registrada, o reenvio sem credencial é
   recusado (401) e o reenvio com credencial entrega.
10. Origem de outro site: recusada (403).

Os 10 passos também valem no celular. Com o formulário aberto e com um campo em foco (teclado
virtual), a barra fixa fica escondida.

**Para ativar** (detalhes em `docs/lp/leads.md` §3):

1. **Banco:** Vercel › Storage › Create Database › Neon, ligado ao projeto `codedbym-site`. Isso
   cria `DATABASE_URL`; use a URL com pooler.
2. **Aviso:** conta no Resend, depois `RESEND_API_KEY` e `LEAD_NOTIFY_TO` (o seu e-mail). Ou então
   `LEAD_NOTIFY_WEBHOOK_URL` com `LEAD_NOTIFY_WEBHOOK_SECRET`.
3. **`CRON_SECRET`:** um valor longo e aleatório.
4. **Publicar de novo:** a decisão de mostrar o formulário acontece no build.

**Como validar depois:** abrir a página, enviar um pedido com `[TESTE]` no nome, conferir a linha
no banco (marcada como teste, portanto fora das conversões) e o e-mail recebido, e conferir no
DebugView do GA4 que **não** saiu `generate_lead` para o teste. Em seguida, um envio real seu com
outro nome, para ver o `generate_lead` uma única vez.

---

## 5. Performance

Lighthouse 12, mediana de 3 execuções, com as plataformas de medição bloqueadas (elas não fazem
parte do caminho de carregamento e distorcem o laboratório). Mobile = Moto G Power simulado com 4G
lento. A linha de base local é a `main` (`ec8de6d`) servida da mesma máquina, porque produção e
máquina local não são comparáveis entre si.

| | Produção antes | Local, `main` | Local, esta branch |
|---|---:|---:|---:|
| **Mobile: nota** | 85 | 83 | **86** |
| FCP | 1,69 s | 1,81 s | 1,81 s |
| LCP (simulado) | 4,12 s | 4,48 s | **4,07 s** |
| TBT | 65 ms | 76 ms | **17 ms** |
| CLS | 0 | 0 | 0 |
| **Desktop: nota** | 99 | 99 | 99 |
| LCP | 0,88 s | 0,89 s | 0,84 s |
| Acessibilidade / Boas práticas | 100 / 100 | 100 / 100 | 100 / 100 |
| SEO | 100 | 69\* | 69\* |
| First Load JS da rota | 196 kB | 196 kB | **152 kB** |

\* Local é `noindex` de propósito (só produção indexa). A única auditoria que falha é
`is-crawlable`; em produção, a mesma página marca 100.

**Metas:** mobile 90+ **não atingida** (86) e LCP ≤ 2,5 s **não atingido no laboratório**
(4,07 s). Desktop 95+, acessibilidade 95+, SEO 95+ (produção) e CLS ≤ 0,1 atingidos.

**O que o LCP de 4 s é, e o que não é.** No navegador, o LCP observado da página é igual ao FCP
(0,2 a 0,6 s): o título pinta logo. O valor de 4 s vem da simulação do Lighthouse, que soma ao
LCP todo pedido iniciado antes dele, incluindo o JavaScript do Next. Medi o teto antes de mexer:

- Bloqueando **todo** o JavaScript: nota 95, LCP 2,86 s. Nem sem JS a meta de LCP fecha no
  simulado.
- Bloqueando as fontes não usadas na dobra: cerca de −300 ms.
- Bloqueando as imagens abaixo da dobra: nenhum ganho. Por isso não houve lazy-load extra.

O que resta para chegar a 90 é estrutural e afeta o site inteiro (§9): o `not-found.tsx` da raiz
arrasta o pacote da home (~26 KB gz) para todas as rotas, e o layout raiz pré-carrega Satoshi-400 e
Panchang-800, que a dobra desta página não usa.

**INP e dados de campo:** **Pendente.** O TBT é um proxy de laboratório, não INP. A API do
PageSpeed bateu na cota diária, então não houve leitura do CrUX. O Coded Insights coleta Web Vitals
de campo (`web_vital` com INP/CLS/LCP), e é por ele, ou pelo CrUX quando a cota voltar, que o INP
real deve ser lido. No laboratório, o INP medido nos cliques foi de 8 ms.

---

## 6. Medição: Coded Insights, GA4 e Meta (**Validado**)

Bibliotecas reais carregadas (gtag.js, fbevents.js, tracker do Insights); todo pedido de coleta
interceptado. Os resultados valem para produção e para o build local desta branch (23/23 em cada).
Arquivos: `analytics-eventos-producao.json`, `analytics-eventos-local.json` e
`analytics-consentimento-*.json`.

**Consentimento**

| Estado | Resultado |
|---|---|
| Sem decisão | Faixa visível; GA4 e Meta **não carregam**; nenhum cookie. O Insights (primeira parte, sem cookie) registra `session_start` e `page_view` |
| Recusa | Faixa some, decisão gravada; na revisita, sem GA4, sem Meta e sem cookies |
| Aceite | gtag e fbq carregam sem recarregar; 1 `page_view` no GA4 e 1 `PageView` na Meta; `_ga`, `_ga_<ID>` e `_fbp` gravados |
| Revogação (`/privacidade`) | **Corrigido.** Antes, em produção: a decisão virava `denied` e GA4 e Meta paravam, mas os três cookies **ficavam**. Agora são apagados, inclusive no domínio-raiz, e o gtag é desligado na página antes do recarregamento (ele regravava `_ga_<ID>` ao descarregar). 16/16 no build local |

**Eventos** (cada linha = 1 evento por plataforma, atribuído pelo parâmetro e não pela janela de
tempo, porque o GA4 envia em lote)

| Ação | GA4 | Meta | Insights |
|---|---|---|---|
| WhatsApp: cabeçalho, hero, percepção, encerramento | `cta_click` + `whatsapp_click` | `Contact` | `cta.click` + `whatsapp_click` |
| WhatsApp: rodapé, barra fixa do celular | `whatsapp_click` | `Contact` | `whatsapp_click` |
| Conhecer projetos, Ver investimento, Ver todos os projetos | `cta_click` | — | `cta.click` |
| Case na vitrine | `portfolio_click` (sem `cta_click`) | — | `portfolio.click` |
| Pergunta do FAQ aberta | `faq_expand` (`faq_id` = número) | — | `faq.expand` |
| Seções abaixo da hero | `section_view`, 1× por seção por página | — | `section_view` próprio do tracker |
| Formulário | `generate_lead` 1× só após o servidor (**validado** no navegador, teste de ponta a ponta) · `form_open`, `form_start`, `form_error` cobertos **só por teste unitário** neste passe | `Lead` só após o servidor (unitário) | `form_submit` só após o servidor (unitário) |

`cta_click` e `whatsapp_click` no mesmo botão são **etapas diferentes**, não duplicata: um mede o
botão, o outro é a conversão. Nenhum clique gera `generate_lead` nem `Lead`.

**Atribuição:** UTMs chegam ao Insights (`source`, `medium`, `campaign`, `term`) e o `gclid` segue
no `dl` do `page_view` do GA4. **Higiene:** nenhum e-mail, telefone ou nome nos hits de coleta (URL
e corpo varridos). **Navegação para outra página** (case, `/projetos`): o GA4 entrega o evento
antes do descarregamento, conferido com navegação real.

**Funil: o que cada etapa é, e onde é medida**

| Etapa | Onde | Observação |
|---|---|---|
| Clique | Navegador (`cta_click`, `whatsapp_click`) | Intenção, não contato |
| Conversa | Fora do site (WhatsApp) | O site não sabe se a mensagem foi enviada |
| Lead | Navegador, só após o servidor (`generate_lead`); hoje só existe com o formulário ativo | Bloqueado até o formulário ter banco e aviso |
| Lead qualificado, proposta, contrato | Fora do site, importação offline | `docs/lp/medicao.md` §5; nada disso sai do navegador |

**Observação (Pendente, do lado do Insights):** com rolagem lenta, o tracker do Insights nem
sempre registra `section_view` da seção de projetos na primeira carga. Ela é alta e a regra de
permanência do tracker é dele, não da página. O GA4 registra normalmente. Não duplica, mas fica a
lacuna no relatório de seções do Insights.

Campanhas e configurações do Google Ads: **não tocadas.**

---

## 7. Responsivo e barra fixa

**Larguras:** 320, 360, 390, 430, 768, 1024, 1366, 1440, 1920, 2560 e 3840, com página inteira
capturada e as 8 seções inspecionadas (`03-`, `04-`, `05-folha-*.jpg`).

| Item | Status |
|---|---|
| Chrome, 11 larguras | **Validado**: nenhuma rolagem lateral, nenhum alvo de toque < 24 px, nada escondido por engano. Os "cortados" do varredor são textos só para leitor de tela; a distorção da imagem da Nexa é proposital (demonstração) |
| WebKit (motor do Safari), 320/390/768/1440/1920 | **Validado** (emulação) |
| Antes × depois abaixo da hero | **Preservado**: 0% a partir de 1366; no celular, deslocamento sub-pixel (`06-diferenca-abaixo-da-hero-390.jpg`) |
| Firefox e Edge | **Pendente**: o Firefox do Playwright não está instalado e o Edge não existe na máquina |
| Aparelho físico | **Pendente**: tudo acima é emulação, não celular de verdade |

**Barra fixa (30/30):** escondida na hero e visível depois, colada ao pé. Escondida no
encerramento e no rodapé. Alvo ≥ 44 px, CLS 0. Escondida enquanto a faixa de cookies espera
decisão e entra no lugar dela depois. Ausente a partir de 768 px. Escondida com o formulário
aberto e com um campo em foco. **Área segura (notch/home bar):** está no CSS
(`env(safe-area-inset-bottom)`), mas só se confere em iPhone físico, então fica **Pendente**.

---

## 8. Acessibilidade e SEO

**Acessibilidade (Validado, automático):** Lighthouse 100. Um único `h1`. Pausa da hero por
teclado. Indicador de foco presente nos 40 primeiros pontos de Tab, em 1440 e em 390, em
produção e no local. Alvos ≥ 24 px (CTAs ≥ 44 px). Rótulo com contraste 11,9:1. Teste de
espaçamento de texto (WCAG 1.4.12) em 320, 390 e 1440 sem corte. Movimento reduzido respeitado.
Confirmação do formulário com `role=status` e foco. **Pendente:** passada com leitor de tela real
(NVDA/VoiceOver). Automático não substitui.

**SEO em produção (Validado):** 200, `index, follow`, canonical correto, título e descrição,
brotli, HSTS. `http` → `https` → `www` e barra final, tudo em 308. OG 1200×630. `robots.txt` livre.
Sitemap com 22 URLs, a landing incluída. JSON-LD (`ProfessionalService`, `Person`, `WebSite`,
`WebPage`, 3 `Service`, `FAQPage` com as 11 perguntas equivalentes ao texto visível, sem
avaliações). 0 links e 0 imagens quebradas. **Indexação: Pendente.** Sem acesso ao Search Console,
não afirmo que a página está no índice. O procedimento (inspecionar, testar a URL publicada,
reenviar o sitemap, solicitar indexação, acompanhar) está em `docs/lp/search-console.md` §3.

---

## 9. Para aprovação (não feito)

1. **`app/not-found.tsx` da raiz** usa `Link` e `FillButton` e, por uma peculiaridade do Next 14,
   arrasta o pacote da home (~26 KB gz) para **todas** as rotas. Separar isso é o maior ganho de
   performance que sobra, mas mexe no site inteiro.
2. **Layout raiz** pré-carrega Satoshi-400 e Panchang-800 em todas as páginas. A dobra desta
   landing não usa nenhuma das duas (Panchang-800 = 18 KB desperdiçados). Teto medido: cerca de
   −300 ms no LCP simulado.
3. **Imagem de compartilhamento (OG)** ainda mostra a composição antiga (Machado), não a hero em
   cena. É decisão de arte.
4. **Cabeçalhos de segurança** (CSP, `X-Content-Type-Options`, `Referrer-Policy`,
   `Permissions-Policy`): não existem. Valem para o site inteiro e pedem teste com GA4, Meta e
   Insights ligados.
5. **Publicar esta branch.** Tudo acima está só aqui. Em produção ainda faltam o rótulo da hero, o
   GSAP tardio, o @1.5x, a fonte pré-carregada, o SVG leve e a correção da revogação.

---

## 10. Testes executados

| Verificação | Resultado |
|---|---|
| `npm test` | 69/69 (2 novos) |
| `tsc --noEmit` | limpo |
| `next lint` | 0 erros; 20 avisos antigos de `<img>` |
| `next build` | ok; `/criacao-de-sites` 4,92 kB, First Load 152 kB |
| Formulário de ponta a ponta | 31/31 em 1440×900 · 31/31 em 390×844 |
| Barra fixa | 30/30 |
| Hero funcional | 13/13 |
| Medição: eventos | 23/23 produção · 23/23 local |
| Medição: consentimento | 16/16 local (produção antes da correção: 15/16, a falha era a revogação) |
| Responsivo | 11 larguras no Chrome, 5 no WebKit, sem rolagem lateral |
| Console | 0 erros e 0 exceções na landing, rolada inteira, em 1440 e 390, produção e local (as falhas de rede das plataformas bloqueadas foram descontadas) |
| Foco por teclado | indicador presente nos 40 primeiros pontos de Tab, 1440 e 390 |

---

## 11. Pronta para Google Ads?

**Para tráfego com o WhatsApp como conversão: sim, com ressalvas.** A página indexa, carrega rápido
no desktop e de forma aceitável no celular (86 no laboratório, CLS 0, título pintando em menos de
1 s no navegador). O WhatsApp é medido uma vez por clique nas três plataformas, com UTM e `gclid`
preservados. O consentimento se comporta como a política descreve, e passa a se comportar
totalmente quando a correção da revogação for publicada.

**Ressalvas, em ordem:**

1. **O clique no WhatsApp é intenção, não lead.** Se a campanha otimizar por `whatsapp_click`, ela
   otimiza por cliques. Para otimizar por lead é preciso o formulário ativo (Bloqueado, §4) ou a
   importação offline das conversas qualificadas (`docs/lp/medicao.md` §5).
2. **A conversão do Ads em si não está ligada:** `NEXT_PUBLIC_GOOGLE_ADS_ID` e os rótulos não
   existem na Vercel. Hoje o Ads só veria o que importar do GA4.
3. **Celular abaixo de 90 no laboratório.** Não impede a veiculação, mas pesa na experiência da
   página de destino. Os itens 1 e 2 do §9 são o caminho.
4. **Publicar esta branch antes de investir**, para que a revogação de cookies esteja correta em
   produção.

Nota: não dou 10/10. A página está sólida no que foi pedido para este passe, e as lacunas estão
listadas acima com o motivo de cada uma.
