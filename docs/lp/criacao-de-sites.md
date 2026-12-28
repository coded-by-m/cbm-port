# Landing comercial `/criacao-de-sites`

> **2026-12-10 — Final Refinement V3** (branch `refinement/final-commercial-audit`, **não
> publicada**: merge e deploy aguardam aprovação). Não é redesign: onze decisões aprovadas, o resto
> preservado.
>
> | # | Decisão | Estado |
> |---|---|---|
> | 01 | Hero: subtítulo trocado ("Desenvolvemos sites personalizados…"). **Depois, a pedido do Matheus (2026-12-10): a ilha clara do CTA saiu e a primeira dobra foi recomposta** — ver nota abaixo da tabela | Aplicada |
> | 02 | Depoimentos: preservação integral | Conferida; nenhuma alteração |
> | 03 | Portfólio: link de case em hierarquia terciária — rótulo em caixa alta, sem sublinhado e sem seta | Aplicada |
> | 04 | Percepção: demonstração Nexa inerte, sem contato clicável nem evento; nota conceitual discreta | Aplicada |
> | 05 | Soluções: indicadores explicados para dono de empresa, com origem e período | Aplicada; números não alterados |
> | 06 | Processo: "Imagens ilustrativas."; prazos 10 / 20 dias úteis | Aplicada; autorização de uso das imagens a confirmar |
> | 07 | FAQ: onze perguntas e respostas aprovadas, ao pé da letra; primeira aberta | Aplicada |
> | 08 | Formulário independente do WhatsApp, com backend próprio | Implementada e testada localmente; **depende de banco e de canal de aviso para aparecer em produção** |
> | 09 | SEO e indexação | Implementada; indexação real só se comprova depois do deploy |
> | 10 | Analytics e Google Ads | Implementada no site; configuração das contas pendente |
> | 11 | Performance e responsividade | Medida; metas de celular não atingidas em laboratório, exceções documentadas |
>
> **Primeira dobra recomposta (2026-12-10, depois da entrega).** O Matheus rejeitou o cartão
> off-white do CTA ("card amarelo") e a primeira dobra como estava. O cartão saiu: as ações ficam
> direto no grafite, na linha do subtítulo — "Solicitar orçamento" (primária) e "Conhecer projetos"
> (contorno) lado a lado, a nota do WhatsApp e o atalho "Ver investimento" embaixo, este como rótulo
> em caixa alta, sem sublinhado e sem seta. O rótulo "Fale direto comigo" deixou de existir. O palco
> subiu: o computador entra na primeira dobra com 323 px visíveis em 1440×900 (antes, ~165 px) e
> 198 px em 390×844. Textos, ids de medição (`lp-hero`, `lp-hero-projetos`, `lp-hero-investimento`)
> e o conjunto do Machado não mudaram. `AcaoTexto` (link sublinhado com seta) foi removido do
> sistema de ações: ninguém mais o usava.
>
> Documentos desta rodada: `docs/lp/leads.md` (formulário), `docs/lp/medicao.md` (eventos e
> anúncios), `docs/lp/search-console.md` (indexação), `docs/lp/pendencias-comerciais.md` §8
> (o que ficou resolvido, dependências externas e divergências em outras rotas). As verificações
> estão em "Verificações (2026-12-10)", abaixo.
>
> **O formulário deixou de abrir o WhatsApp.** Sem as variáveis de `docs/lp/leads.md` §3, a linha
> "Prefere enviar uma solicitação?" não é exibida e `/api/lead` responde 503. `LEAD_WEBHOOK_URL`
> não existe mais.

> **2026-12-09 — rodada de refino e conversão** (branch `refactor/landing-conversion-refinement`,
> **não publicada**: aguarda aprovação para merge e deploy). Sete decisões aplicadas:
>
> 1. **WhatsApp-first.** Toda ação comercial primária abre o WhatsApp oficial, sem etapa antes.
>    Mensagens centralizadas em `WA_LANDING` (`lib/contact.ts`): uma de orçamento, uma de redesign.
> 2. **Encerramento conversacional** (`components/lab/contato/v3`). Superfície off-white, manchete
>    "O que você construiu merece ser visto.", bloco grafite "Vamos conversar." com a seta na
>    célula vermelha. O rodapé manteve identidade, manifesto e links.
> 3. **Formulário secundário, recolhido.** Abre dentro da própria seção. Nome, Empresa, WhatsApp e
>    Tipo de projeto obrigatórios; descrição e site atual (só em Redesign) opcionais. Sucesso só
>    com confirmação do servidor (`app/api/lead/route.ts`). **Sem destino configurado, o envio abre
>    o WhatsApp com o resumo e nenhuma tela de sucesso aparece.**
> 4. **Sistema de CTAs em três níveis** (`components/lp/acoes`): primária vermelha com glifo do
>    canal e seta diagonal; secundária em contorno; terciária tipográfica. Um só lugar para altura,
>    foco, hover, ativo e desabilitado.
> 5. **Barra de conversão no celular** (`components/lp/barra`). Aparece depois do CTA do hero, some
>    no encerramento, com o formulário aberto, com o teclado e enquanto o aviso de cookies está na
>    tela. Não existe no desktop.
> 6. **Medição** reescrita em `docs/lp/medicao.md` (taxonomia, consentimento, pendências do Google
>    Ads, diagnóstico do Coded Insights).
> 7. **Acabamento.** Cabeçalho que não quebra em 320–480px, CTAs que não estouram em telas
>    estreitas, foco visível, âncora de preferências de cookies.
>
> **Divergência registrada, não resolvida:** o briefing desta rodada lista como "copy original" do
> hero o eyebrow "CRIAÇÃO DE SITES PROFISSIONAIS", o subtítulo "Desenvolvemos sites
> personalizados…" e a microcopy "Design sob medida. Sem templates. Atendimento direto.". A página
> usa a copy aprovada depois, em 2026-12-08 (`data/criacaoDeSites.ts`, `HERO`). O título é o mesmo
> nas duas. **A copy em vigor foi mantida**; trocar é decisão do Matheus.
>
> **Fora da hierarquia do briefing, mantido:** o atalho "Ver investimento" no hero (terciário). Foi
> uma decisão aprovada antes ("preço fora da primeira tela, com um atalho"); removê-lo é decisão
> comercial.

> **2026-12-08 — landing nova no ar nesta rota.** A página foi remontada com as oito seções
> aprovadas no `/lab` (ordem e âncoras em `app/criacao-de-sites/page.tsx`). As decisões de
> copy e de estrutura descritas abaixo são da landing anterior e ficam como histórico; o que
> continua valendo: `noindex`, a única ação é o orçamento, voz em primeira pessoa e sem jargão.
> Agora **há formulário** (seção 08): sem backend de leads, ele leva ao WhatsApp com o resumo.
> Pendências comerciais: `docs/lp/pendencias-comerciais.md`.

**Versão:** 2026-11-17 · **Branch:** `feat/lp-criacao-de-sites-v2` · **Status:** pronta para revisão, não publicada.

Substitui a landing anterior (crítica de 27/40 no celular). Publicar e ligar campanha dependem da
aprovação do Matheus.

## Fontes usadas

- Documento de persona (`Persona-Coded-by-M.docx`, com a análise de mercado).
- Crítica da versão anterior (`.impeccable/critique/2026-11-17…`).
- Spec da landing de Google Ads (`docs/superpowers/specs/2026-11-05-lp-google-ads-design.md`).
- Dados já publicados no site: `data/servicePages.ts`, `data/cases.ts`, `data/clientProof.ts`.

**Não encontrado:** o documento de pesquisa citado no briefing (referências visuais e critérios
técnicos). Sem ele, os critérios técnicos usados foram os limites públicos de Core Web Vitals
(LCP até 2,5 s, INP até 200 ms, CLS até 0,1, no percentil 75 de usuários reais) e WCAG 2.2 AA. A
direção visual saiu da identidade da marca (`DESIGN-LANGUAGE.md`), não de referências externas.

## Estratégia

1. **Público:** dono ou sócio de PME de serviço técnico ou indústria, 35 a 50 anos, Grande
   Florianópolis e SC primeiro. Compara fornecedores no celular à noite e no computador de dia.
2. **Problema:** a empresa é boa e o site parece de empresa menor. Já teve fornecedor que atrasou ou
   sumiu com os acessos.
3. **Promessa:** um site à altura da empresa, feito por uma pessoa só, com valor e prazo fechados
   antes de começar e tudo no nome do cliente.
4. **Razões para acreditar:** três sites de clientes no ar; 181 cliques no WhatsApp medidos na
   Machado; contrato e nota fiscal; layout aprovado antes do código; domínio, código e acessos do
   cliente; painel de visitas.
5. **Objeções:** "é só bonito?", preço contra site de modelo pronto, estúdio de uma pessoa, poucos
   clientes reais, custo total e pós-entrega, contratar à distância.
6. **Ação:** pedir orçamento no WhatsApp, com mensagem pronta que diz o tipo de projeto.

| Seção | Dúvida que responde | Argumento | Prova | Ação |
|---|---|---|---|---|
| Abertura | É para mim? O que vendem? | A empresa já entrega qualidade, o site precisa mostrar | Site da Machado em computador e celular, com o resultado medido | Pedir orçamento; atalhos para projetos e investimento |
| Projetos | Tem cliente de verdade? É só bonito? | Cada decisão de tela serve a quem compra | 3 sites com cotas numeradas, endereço no ar, página inteira; conceitos rotulados | Abrir o site; pedir orçamento |
| Situações | Resolve o meu caso? | Cinco situações do dono e o que muda | Remete aos sites acima e ao que é entregue | sem CTA |
| O que entra | O que recebo? E o que não? | Sete itens em linguagem comum, mais o que fica de fora | Itens já publicados nas páginas de serviço | sem CTA |
| Processo | Quanto do meu tempo? Onde aprovo? | Quatro etapas com a parte do cliente | Contrato antes de começar, layout aprovado antes do código | sem CTA |
| Quem faz | Quem é? E se sumir? | Fala com quem faz; nada fica preso | Perfil no Google, Instagram, três garantias | Conferir perfis |
| Investimento | Quanto custa no total? | Pisos, o que muda o valor, custos depois | Valores e prazos de `PUBLIC_PRICE` | Pedir orçamento |
| Dúvidas | Objeções que sobraram | Respostas diretas, inclusive os "não" | Fatos publicados | sem CTA |
| Contato | O que acontece quando eu clicar? | Três passos e escolha do tipo de projeto | Identificação do estúdio no rodapé | WhatsApp |

## Decisões

- **Título mantido:** "Sua empresa já entrega qualidade. Seu site precisa mostrar isso." Começa
  reconhecendo o que o dono fez e só depois aponta a lacuna. A linha acima do título diz o que é
  vendido e onde, porque o título sozinho não diz "criação de sites".
- **Preço fora da primeira tela.** A análise de mercado avisa que o piso sozinho pode parecer amador.
  O piso aparece na seção Investimento, sempre com tamanho, prazo e o que muda o valor. A abertura
  tem um atalho "Ver investimento". Isto é uma hipótese a validar (ver abaixo).
- **Links para os sites dos clientes.** A versão anterior não tinha, e a crítica apontou "prova sem
  verificação". Abrem em nova aba e são medidos (`project_open`).
- **Ideia visual: prancha de conferência.** Página escura como mesa de luz, sites dos clientes como
  objetos claros, cotas numeradas que ligam um detalhe da tela a um argumento. Vermelho só no CTA,
  na cota ativa e no foco. Investimento em superfície off-white, como proposta impressa.
- **Passe "mais ousada" (2026-11-18).** A página deixava de fora os recursos mais fortes da marca
  que a home usa. Entraram: título no corpo de display (até 76px; antes 36px, menor que os H2),
  régua de micro-labels no topo e em cada seção (`SECTION_RULES`, com contagens tiradas dos
  dados), terreno triangulado em SVG estático na abertura e no contato (`Terrain.tsx`, sem WebGL,
  uma face vermelha), numerais vazados nas pranchas e nas etapas, o "181" em display na abertura
  e na prancha da Machado, e os preços em display. Copy e estrutura não mudaram. O CTA continua
  na primeira tela de 320×640 a 1920×1080.
- **"Quem faz" sem foto (2026-11-18).** O quadro do retrato mostra o símbolo CbM, que se desenha
  com a rolagem (CSS `view-timeline`; sem suporte ou com movimento reduzido, aparece inteiro), com
  nome e função embaixo. Mesmo estado do bloco Sobre da home. Ao preencher `ABOUT.founder.photo`,
  a foto ocupa o mesmo quadro. As três garantias viraram faixa própria, em colunas.
- **Rodada de ajustes do Matheus (2026-11-18).**
  - **Abertura:** o terreno e o mockup da Machado saíram. No lugar, a parede à deriva da seção
    Projetos da home (`DriftWall` via `HeroWall.tsx`), com todos os projetos publicados (`HERO_WALL`), só primeira dobra e telas de abertura. É ambiente, sem rótulo: a prova de cliente fica nas pranchas. No
    desktop ela fica de fundo, à direita, com o escuro da página vindo da esquerda e de cima. No
    celular vira uma faixa entre o botão e o "181".
  - **Réguas numeradas** (`SECTION_RULES`, `SectionRule.tsx`) removidas de todas as seções. A régua
    da abertura (o que é vendido e onde) ficou.
  - **Contato:** o terreno virou SVG gerado no build (`lib/terrain.ts`, servido em
    `/criacao-de-sites/terreno.svg`), com triângulos menores e traço mais visível.
  - **Copy:** o título de Projetos não conta mais os sites ("Sites de clientes, no ar para
    conferir."). O título das garantias virou "Tudo por escrito e no nome da sua empresa.".
    Domínio e hospedagem agora dizem "incluídos no primeiro ano".
- **Sem formulário.** O canal de venda é a conversa. Um formulário sem backend seria retorno falso.
- **Sem WebGL nesta rota.** O 3D do estúdio aparece nos projetos conceituais, que a pessoa pode abrir.
- **`noindex` mantido.** A página recebe clique pago e competiria com `/` e `/site-institucional`.
- **Voz:** primeira pessoa do singular na página inteira (a crítica apontou mistura de "vocês" e "eu").
- **Sem jargão:** "handover", "CMS", "deploy", "design system" e "dados estruturados" saíram.

## Arquivos

| Arquivo | Papel |
|---|---|
| `app/criacao-de-sites/page.tsx` | Rota, metadados e ordem das oito seções |
| `app/criacao-de-sites/page.module.css` | Só o link "Pular para o conteúdo" e o fundo da página |
| `data/criacaoDeSites.ts` | Endereço, metadados, mensagem do WhatsApp e a copy da abertura |
| `components/lab/hero`, `editorial-voices`, `vitrine/faixas`, `percepcao/a2`, `anatomia/c2` (com `enxuta`), `processo`, `perguntas`, `contato/v2` | As oito seções, na ordem. Cada uma guarda a própria copy em `dados.ts` e tem rota de comparação no `/lab` |
| `public/cases/machado/reel-hero-*` | Vídeo e pôster do palco da abertura (Machado local) |
| `lib/analytics.ts`, `components/analytics/Analytics.tsx` | Taxonomia de eventos e consentimento (`docs/lp/medicao.md`) |
| `components/lp/acoes` | Os dois botões do sistema de CTA (`AcaoWhatsApp`, `AcaoExplorar`); o link terciário é escrito por seção, como rótulo |
| `components/lp/barra` | Barra de conversão do celular |
| `components/lab/contato/v3` | Encerramento conversacional, formulário recolhível e rodapé (substitui `contato/v2` na rota; a V2 segue em `/lab/contato?v=v2`) |
| `components/lab/contato/lead.ts`, `app/api/lead/route.ts`, `lib/leads/*` | Recebimento do lead: gravação em Postgres e aviso ao responsável (`docs/lp/leads.md`) |
| `lib/contact.ts` (`WA_LANDING`) | Número oficial e as duas mensagens de WhatsApp |
| `lib/campaign.ts` | Origem da campanha anexada às mensagens de WhatsApp |
| `lib/site.ts` (`LEGAL`) | Razão social e CNPJ do rodapé, quando informados |

Removidos em 2026-12-08 com a landing anterior: `components/landing/*`,
`app/criacao-de-sites/landing.css`, `lib/terrain.ts` e a rota `terreno.svg`,
`scripts/build-lp-shots.py` e os três `mobile-top.webp`.

`components/lp/LpBlocks.tsx`, `LpHeroWall.tsx` e `data/landings.ts` (`LANDING`) ficaram como estavam:
ainda são usados pelo `/lab/revisao` e pelo design-sync. Podem sair depois do envio ao Claude Design.

## Medição

> **Substituída em 2026-12-09 por `docs/lp/medicao.md`.** O texto abaixo descreve a landing anterior
> (sem formulário) e fica como histórico.

O funil tem seis etapas. O site mede as duas primeiras. As outras quatro acontecem na conversa e
precisam de registro comercial.

| Etapa | O que é | Onde é medida | Estado |
|---|---|---|---|
| Clique no CTA | Clique em qualquer botão de ação | GA4 `cta_click` (`cta_id`, `cta_dest`); Insights `cta.click` | Implementado |
| Clique no WhatsApp | Clique em link que abre o WhatsApp | GA4 `whatsapp_click` (`location`); Insights `whatsapp_click`; Meta `Contact`; Google Ads (conversão de clique) | Implementado |
| Contato confirmado | Mensagem recebida de fato | Conversa no WhatsApp | Registro manual |
| Lead qualificado | Empresa com projeto no escopo e verba compatível | Critério do Matheus | Registro manual |
| Proposta | Proposta enviada com valor e prazo | Registro comercial | Registro manual |
| Contrato | Contrato assinado; valor e margem | Registro comercial | Registro manual |

**Um clique no WhatsApp não é uma conversa.** A pessoa pode fechar o aplicativo sem enviar. Por isso:

- O GA4 deixou de receber `generate_lead` no clique. Fica só `whatsapp_click`.
- A Meta passou a receber `Contact` no lugar de `Lead`.
- A conversão do Google Ads continua no clique, e deve se chamar "Clique no WhatsApp" na conta.

Essas duas mudanças valem para o site inteiro, não só para a landing. Se alguma campanha da Meta
estiver otimizando para `Lead`, ela deixa de receber o evento no próximo deploy: conferir antes de
publicar. Para voltar atrás, restaurar o bloco de `whatsapp_click` em `lib/analytics.ts`.

### Identificadores

`cta_id` e `location`: `lp-header`, `lp-hero`, `lp-projetos`, `lp-investimento`,
`lp-contato-institucional`, `lp-contato-landing`, `lp-contato-indefinido`, `lp-contato-numero`,
`lp-footer`. Âncoras: `lp-hero-projetos`, `lp-hero-investimento`. O tipo de projeto escolhido vai no
próprio identificador, sem parâmetro novo.

`project_open`: slug do projeto (`machado-plataformas`, `mj-engenharia`, `valdete-costuras`,
`estudio-lentz`, `nord-arch`, `stige`).

Nenhum parâmetro leva telefone, e-mail ou texto digitado. Duplo clique no mesmo link conta uma vez.
GA4, Meta e Google Ads só carregam depois do aceite de cookies. O Coded Insights conta todos, sem
cookie.

### Como ligar o clique ao contrato

1. A mensagem do WhatsApp identifica a página e o tipo de projeto, e termina com
   `(origem: <utm>)` quando a URL do anúncio tem `utm_campaign` ou `utm_content`.
2. Para cada conversa recebida, anotar: data, origem (o texto entre parênteses), tipo de projeto,
   qualificado (sim ou não, e por quê), proposta (data e valor), contrato (data, valor, margem).
   Uma planilha com essas colunas basta para começar.
3. Taxas a acompanhar: contatos confirmados por clique no WhatsApp; qualificados por contato;
   propostas por qualificado; contratos por proposta; margem por contrato.

### Depende de integração

- **Google Ads:** (superado em 2026-12-28: os códigos estão em `lib/analytics.ts`, ver `medicao.md`) definir as variáveis em produção
  e validar com o Tag Assistant. Sem elas, nenhuma conversão é enviada.
- **Conversão offline no Google Ads** (contrato atribuído ao clique no anúncio): exige guardar o
  `gclid` de cada lead. Hoje o `gclid` não entra na mensagem, por decisão anterior. Sem isso, o Ads
  otimiza para clique, não para contrato.
- **GA4:** registrar `cta_click`, `whatsapp_click` e `project_open` como eventos; marcar só
  `whatsapp_click` como evento-chave, sabendo que ele é clique.
- **Consentimento:** quem recusa ou ignora o banner não aparece no GA4, na Meta nem no Ads. A
  diferença para o Coded Insights mostra o tamanho dessa perda.

## Verificações (2026-12-10)

Feitas em build de produção **local** da branch (`VERCEL_ENV=production`), com os rastreadores e o
WhatsApp bloqueados, contra um PostgreSQL 17.5 local e um servidor falso no lugar do e-mail e do
webhook. Todo envio de teste foi identificado (`[TESTE]`) e apagado; nenhum dado chegou a GA4,
Google Ads, Coded Insights ou a uma caixa de entrada real. **Nada foi testado em aparelho físico,
em Safari, Firefox ou Edge reais, nem em produção.**

**Automático.** `tsc` sem erros; `lint` com 0 erros (17 avisos antigos); 67/67 testes unitários;
build de produção concluído.

**Navegador (Chromium, 1440 e 390 px) — 91/91** (`qa3.py`): barra do celular, consentimento
(sem decisão, recusado, aceito), um só carregamento de GA4 e do Insights, parâmetros dos eventos,
formulário do começo ao fim, linha conferida no banco, duplicado e teste sem `generate_lead`,
nenhum dado pessoal em evento, nenhum erro de console.

**Complementar — 35/35** (`qa4.py`): quatro âncoras e treze links internos respondem; seis CTAs de
WhatsApp para o número oficial, em nova aba; demonstração Nexa sem nada clicável; conclusão
"A mesma empresa. Duas percepções completamente diferentes." lida palavra por palavra; depoimentos
sem link, botão ou carrossel; ordem de Tab com foco visível; FAQ por Enter e Espaço; movimento
reduzido sem vídeo tocando e sem texto preso; **WebKit emulado no Windows** (página, FAQ e envio do
formulário em 1440 e 390 px).

**Falhas reais.** Banco parado: a página mostra o erro, mantém os dados, não abre aba e não mede
lead (5/5). Build sem configuração: a linha do formulário some, `/api/lead` responde 503 e a
página sai `noindex` fora de produção (7/7). Rota: 35/35 (`docs/lp/leads.md`, §7).

**Responsividade.** Capturas de página inteira em 320, 360, 390, 430, 768, 1024, 1366, 1440,
1920, 2560 e 3840 px, antes e depois: sem rolagem horizontal, um `h1`, nenhum erro de console, os
mesmos elementos de sempre passando da largura (a faixa arrastável do painel). **Depoimentos:**
mesma altura nas onze larguras e 0,0 % de pixels diferentes em sete delas (360 e de 1024 a
3840 px). Em 320, 390, 430 e 768 px o conteúdo é o mesmo, deslocado em até 1 px: o subtítulo novo
do hero ocupa uma linha a menos nessas larguras, a seção passa a começar em outra fração de pixel
e o serrilhado do texto muda (0,4 % a 6 % dos pixels; abaixo de 1 % alinhando 1 px). Conferido
lado a lado. As demais seções mudaram só onde havia decisão.

**Lighthouse 13 (laboratório, build local, mediana de 3; não é dado de campo).**

| | Antes | Depois | Meta |
|---|---|---|---|
| Computador — desempenho | 99 | 99 | 95+ ✔ |
| Computador — LCP | 0,94 s | 0,91 s | ≤ 2,5 s ✔ |
| Computador — CLS | 0,011 | 0,011 | ≤ 0,1 ✔ |
| Celular — desempenho, limitação simulada | 71 (68–81 em 6 execuções) | 81 (80–82 em 6) | 90+ ✘ |
| Celular — desempenho, limitação aplicada (CPU 4×, 4G lento) | 72 | 74 | 90+ ✘ |
| Celular — LCP, limitação simulada / aplicada | 4,65 s / 2,55 s | 4,70 s / 2,53 s | ≤ 2,5 s ✘ / no limite |
| Celular — CLS | 0,001 | 0,001 | ≤ 0,1 ✔ |
| Acessibilidade | 100 | 100 | 95+ ✔ |
| SEO | 69 | 100 | 95+ ✔ |
| Boas práticas | 100 | 100 | — |

Leitura honesta: **o único ganho real é o de SEO** (a página deixou de ser `noindex` em produção).
**Nenhuma otimização de desempenho foi feita nesta rodada**, e a diferença de 71 para 81 no celular
não é melhora: a versão anterior, medida de novo, deu 81 / 68 / 80. As metas de celular (90 e
LCP ≤ 2,5 s) **não foram atingidas em laboratório**. INP não se mede em laboratório; não há dado
de campo (CrUX) para uma página que estava fora do índice.

**Onde está o gargalo** (perfil de CPU com limitação 4×): 1,1 s de trabalho do próprio navegador
(estilo, layout e pintura de uma página de 1.133 elementos e ~16.000 px) contra ~0,6 s de
JavaScript. Não há um erro para corrigir; reduzir esse custo pede mudança estrutural
(`content-visibility` nas seções abaixo da dobra), que interfere nas entradas animadas aprovadas e
por isso ficou como proposta.

**Orçamentos (celular, primeira carga, comprimido).**

| Orçamento | Medido | |
|---|---|---|
| CSS ≤ 50 KB | 41 KB | ✔ |
| JavaScript ≤ 200 KB | 241 KB | ✘ +41 KB |
| Fontes prioritárias ≤ 120 KB | 64 KB pré-carregadas (154 KB somando as sete usadas na página) | ✔ nas prioritárias |
| Imagem prioritária ≤ 250 KB (celular) / ≤ 500 KB (computador) | 38 KB / 51 KB | ✔ |
| Transferência inicial ≤ 700 KB | 910 KB sem os vídeos; 3.329 KB com eles | ✘ |
| Nenhum vídeo pesado necessário para a primeira renderização | a primeira tela usa imagens; os dois vídeos do hero (1,39 MB + 1,03 MB) carregam depois, em baixa prioridade | ✔ |

**Exceções, com justificativa.** Os dois vídeos do hero são a animação aprovada ("Machado em
movimento nas duas telas") e não bloqueiam a primeira renderização; tirá-los ou degradá-los seria
trocar direção de arte por nota. O JavaScript passa do orçamento por causa de GSAP, Lenis e das
oito seções animadas, mais ~11 KB de compatibilidade com navegadores antigos. Nenhum dos dois foi
alterado sem aprovação.

**Propostas que pedem aprovação** (nenhuma aplicada): `content-visibility` abaixo da dobra;
versão mais leve dos vídeos só para celular; remover a compatibilidade com navegadores antigos
(−11 KB); carregar o código do formulário só ao abrir; nível dos títulos das pranchas na seção de
abordagem; voz do hero ("Fale direto comigo") alinhada ao plural; texto da política de privacidade
para o formulário; código de referência na mensagem do WhatsApp; `lead_ref` no Coded Insights;
Turnstile no formulário se aparecer spam.

## Verificações (2026-12-09)

Feitas em build de produção local da branch, com os rastreadores bloqueados (cliques de teste não
viram dado real). Scripts em Playwright; nada foi testado em aparelho físico.

**Funcional — 70/70 na página, 27/27 no formulário com servidor, 15/15 no WebKit.**
Todos os CTAs primários abrem o WhatsApp oficial; "Conhecer projetos" rola até a seção; a barra do
celular obedece às seis regras de visibilidade e não desloca o layout; o formulário começa
recolhido, abre por teclado, preserva dados ao recolher e no erro, e só mostra sucesso quando o
destino confirma (testado com destino falso local: sucesso, pedido repetido, erro 500, resposta em
HTML, limite de envios). Sem rolagem horizontal e sem erro de console em 320, 390, 768, 1024,
1366, 1440, 1920 e 2560 px. Um único `h1`.

**Lighthouse (laboratório, build local; não é dado de campo).** Antes = landing publicada em 08/12.

| | Antes | Depois | Meta |
|---|---|---|---|
| Desktop — desempenho | 98 | 99 | 95+ ✔ |
| Desktop — LCP | 1,05 s | 0,94 s | ≤ 2,5 s ✔ |
| Celular — desempenho, limitação simulada (padrão) | 77 | 71 (70–78 em 5 execuções) | 90+ ✘ |
| Celular — desempenho, limitação aplicada (CPU 4×, 4G lento) | 70 | 74 | 90+ ✘ |
| Celular — LCP, limitação aplicada | 3,06 s | 2,49 s | ≤ 2,5 s (no limite) |
| Celular — bloqueio da thread (TBT), limitação aplicada | 0,74 s | 0,85 s | — (INP não se mede em laboratório) |
| Celular — tempo até interativo, limitação aplicada | 8,4 s | 7,2 s | — |
| CLS | 0,029 | 0,029 | ≤ 0,1 ✔ |
| Acessibilidade | 97 | 100 | 95+ ✔ |
| SEO | 69 | 69 | 95+ — só falha `is-crawlable`, que é o `noindex` deliberado |
| Boas práticas | 100 | 100 | — |

Leitura honesta: **a meta de 90 no celular não foi atingida, nem antes nem depois.** A limitação
simulada do Lighthouse oscila nesta página (a mesma build deu de 69 a 82); a limitação aplicada é
estável e é a que vale para comparar. O ganho real foi no LCP e no tempo até interativo; o custo
foi +0,11 s de bloqueio, do código novo (formulário, barra, medição).

**De onde vem o peso no celular** (medido com a API de quadros longos, CPU 4×): ≈ 0,4 s é o
primeiro cálculo de estilo e layout de uma página de ~16.000 px; ≈ 0,2 s é a hidratação; os dois
vídeos do hero somam 2,4 MB. Nada disso nasceu nesta rodada. As saídas estão em "Propostas".

**Acessibilidade (auditoria independente, WCAG 2.2 AA).** Nenhum bloqueio. Corrigido nesta rodada:
foco de teclado coberto pela barra do celular, entrada do hero que ignorava "movimento reduzido",
papéis de cabeçalho e rodapé, aviso de nova aba nos links do rodapé, anel de foco nos campos,
quatro alertas simultâneos no envio vazio. Em aberto: o aviso de cookies (componente global) cobre
o foco em 390 px enquanto não há decisão e não fecha com Esc; o painel rolável da seção de anatomia
não tem nome para leitor de tela. **Não testado:** leitor de tela real, Safari, Firefox, aparelho
físico. O WebKit do Playwright no Windows não decodifica os vídeos (o evento de carga não dispara,
na build antiga também) — conferir em um iPhone de verdade.

**Propostas que pedem aprovação** (mudam estrutura ou adicionam dependência):

1. `content-visibility: auto` nas seções abaixo da dobra, para o navegador não calcular o layout
   da página inteira na carga. É o que mais mexe na nota do celular. Pede teste com as entradas
   animadas e com as âncoras.
2. Carregar o código do formulário só quando ele for aberto.
3. Um vídeo só no hero do celular, ou uma codificação mais leve (hoje 1,4 MB + 1,0 MB).
4. Variante de 720 px das primeiras telas dos projetos (hoje o celular baixa a de 1440 px).
5. Aviso de cookies: reservar o espaço na rolagem e fechar com Esc.
6. Limite de envios em armazenamento compartilhado; `lead_ref` e estágios no Coded Insights
   (`docs/lp/medicao.md`, §3 e §5).
7. Tirar as seções da landing de `components/lab/` agora que estão em produção.

## Verificações (2026-11-17)

Build de produção local (`next build` e `next start`), Chromium via Playwright.

- 56 verificações automáticas passaram: eventos com e sem consentimento, duplo clique, UTM na
  mensagem, âncoras, "ver a página inteira", seletor de tipo por teclado, ordem e contorno de foco,
  rolagem horizontal em 320, 360, 390, 768, 1024, 1440 e 1920 px, CTA em uma linha e dentro da
  primeira tela, alvos de toque de 44 px, contraste AA de todo texto, movimento reduzido e página
  sem JavaScript.
- `npm run typecheck`, `npm run lint` (sem erros) e `npm run build` passam. 35 testes de `scripts/`.
- **Laboratório, celular** (390 px, CPU 4x mais lenta, rede 1,6 Mbps e 150 ms, mediana de 3):
  LCP 1,1 s, CLS 0, TBT 44 ms, pior interação medida 64 ms, 452 KB em 30 requisições.
- **Laboratório, desktop** (1440 px, rede 10 Mbps, mediana de 3): LCP 0,3 s, CLS 0.

São números de laboratório, em `localhost`, sem CDN e com terceiros bloqueados. Não são dados de
usuários reais: o LCP, o INP e o CLS de verdade só existem depois da publicação, no relatório de
Core Web Vitals do Search Console ou no CrUX, e a página `noindex` com pouco tráfego pode nem
aparecer lá. Não foram testados: Safari no iPhone, leitor de tela real e o envio da conversão ao
Google Ads (não há ID configurado).

## Pendências que dependem do Matheus

| # | Pendência | Efeito na página hoje |
|---|---|---|
| 1 | **Piso da landing page:** a persona diz R$ 600, o site diz R$ 800 | Página usa R$ 800 (`PUBLIC_PRICE`) |
| 2 | **Prazo:** a persona diz cerca de 20 dias úteis; o site diz a partir de 5 (landing) e de 15 (institucional) | Página usa 5 e 15 |
| 3 | **CNPJ e razão social** | Rodapé mostra só "Coded by M, estúdio de Matheus Mendes. Florianópolis, SC." |
| 4 | **Foto do Matheus** | Seção "Quem faz" sem imagem; entra sozinha ao preencher `ABOUT.founder.photo` |
| 5 | **Depoimentos autorizados** | Nenhum na página; `CLIENT_PROOF` aceita `quote` e `author` |
| 6 | **Parcelamento:** em quantas vezes, cartão ou Pix | Página diz só "Dá para parcelar" |
| 7 | **Hospedagem inclusa:** por quanto tempo, e quanto custa depois | Resolvido: primeiro ano incluso em todo o site; custo depois não é informado (decisão do Matheus) |
| 8 | **Plano mensal:** valor ou faixa | Página diz "o valor depende do serviço" |
| 9 | **"Respondo no mesmo dia com valor e prazo":** vale à noite e no fim de semana? | Frase mantida como já estava publicada |
| 10 | **Videochamada:** confirmar que é oferecida | Citada em "Quem faz" e em uma dúvida, a partir da persona |
| 11 | **"Enviar os textos e as fotos que ainda faltarem"** como parte do cliente na programação | Citado no processo; confirmar |
| 12 | **MJ Engenharia em `mj-engenharia-flame.vercel.app`:** tem domínio próprio? | Página mostra o endereço atual |
| 13 | **Resultado da MJ e da Valdete** | Só a Machado tem número |
| 14 | **Evento da Meta:** alguma campanha otimiza para `Lead`? | Ver "Medição" |
| 15 | **Documento de pesquisa** | Não chegou; ver "Fontes usadas" |
| 16 | **Texto de `/privacidade`** | Ajustado para citar os novos cliques; segue sendo rascunho sem revisão jurídica |

## Hipóteses para validar com compradores

1. **Preço fora da primeira tela filtra menos, mas não espanta quem valoriza design.** Medir a taxa
   de `lp-hero-investimento` e a proporção de contatos que perguntam só o preço. Se a maioria dos
   contatos for de curioso de preço, levar o piso para a abertura.
2. **Abrir o site do cliente aumenta a confiança em vez de tirar a pessoa da página.** Comparar a
   taxa de clique no WhatsApp entre quem disparou `project_open` e quem não disparou.
3. **O título fala com quem já tem empresa estruturada.** Perguntar nas primeiras conversas o que fez
   a pessoa chamar. Alternativa a testar: "Sua empresa é maior do que o site dela mostra."
4. **Dizer que o estúdio é novo e solo gera mais confiança do que esconder.** Observar se a objeção
   "é só você?" aparece menos nas conversas vindas da página.
5. **Escolher o tipo de projeto antes do clique melhora a conversa.** Comparar a proporção de
   qualificados entre `lp-contato-*` e os outros CTAs.
6. **Três clientes reais bastam para a persona de ticket alto, se der para conferir.** Se a objeção
   "tem mais experiência?" for frequente, a prioridade passa a ser depoimento e resultado da MJ e da
   Valdete, não mais design.

O desempenho da página se mede em contatos qualificados, contratos e margem, não na entrega dela.
