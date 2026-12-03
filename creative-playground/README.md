# Coded by M · Creative Playground V1.3 · rodada 06

App Next.js local, separado do site em produção. A rodada 01 (11h, 03/12/2026) está preservada sem alterações em `archive/rodada-01/` (código, README e capturas).

## Lab publicado (03/12/2026)

<https://lab-acquisition-hero.vercel.app>
- Projeto Vercel `lab-acquisition-hero`, separado do site de produção.
- O lab vai inteiro, com o material interno do Machado, por decisão do responsável.
- Link aberto e com `X-Robots-Tag: noindex`.
- Atualização: `build_deploy_bundle.py`, que monta uma cópia autossuficiente sem tocar no repositório (fontes de marca copiadas, package.json próprio, Node 24). As instruções estão no topo do script.

## Rodada 06 · Digital Exhibition Sequence (hero em três atos)

| Rota | Variante | Ideia |
|---|---|---|
| `/hero-seq-editorial` | Editorial | Planos chapados na grade. Ato 1: a primeira dobra do Machado revelada por máscara. Ato 2: coleção numa linha de topo comum (celular, Machado, MJ Engenharia) com legendas numeradas. Ato 3: Machado volta a protagonista e o celular se apoia na borda esquerda; o MJ sai pela máscara. Sem movimento depois. |
| `/hero-seq-cinema` | Cinematográfica | As peças deitam na mesa inclinada da C2. Ato 1 = C2. Ato 2: a câmera recua e gira 2,5°, as peças sobem da profundidade. Ato 3: a câmera volta, o MJ afunda e some, o celular pousa ao lado do Machado e as linhas de construção fecham. Depois, respiração da mesa < 1° (pausa fora da viewport + botão). |

Regras da sequência
- Três peças reais, nunca mais: Machado (desktop), Machado (celular; na cinema abaixo de 1024 px, a primeira dobra desktop) e MJ Engenharia. Ambos cases publicados, nenhum conceito. Sem moldura de device.
- O HTML já sai no ato 3 (composição final). Sem JS, com movimento reduzido ou na segunda visita da sessão, a hero é essa composição.
- Uma vez por sessão (`sessionStorage cbm-seq-<variante>`; o gate do `<head>` marca `seq-seen-*` antes da pintura). `?sequencia` repete; `?ato=1|2|3` congela um ato.
- Posições em `cqw` do palco (a composição escala com a largura); só `transform`/`opacity` via variáveis CSS (`--x --y --z --s --o` e câmera `--m-*`). Duração ~5,4 s no desktop, ~4,6 s no celular.
- Headline, descrição e CTA nunca se movem. Mídias novas: `prepare_sequence.py` → `public/fixtures/colecao/` (~200 KB).

Verificação (03/12/2026): CTA visível em 10/10 quadros da sequência nas duas variantes (390 e 1440); 2ª visita abre direto no ato 3; overflow 0 de 320 a 2560; peças não tocam texto no ato 2 nem no ato 3 (1024–1920 e 390); axe zero (390 e 1440); sem JS mostra a composição final; tsc e lint OK. A linha de construção da cinema termina na borda do CTA, como na C2.
Revisão: `public/review/seq-*-desktop-atos.png`, `seq-*-mobile-atos.png`, `seq-d-*.mp4|gif`, `seq-m-*.mp4`.
Riscos: no celular a coleção do ato 2 fica parcialmente abaixo da dobra (texto vem primeiro); o lab publicado ainda não tem esta rodada.

## Rodada 05 · motion sobre a C2

A C2 foi aprovada como base. Pedido: três variações de motion sem descaracterizar a composição. A C2 estática (`/hero-c2`) e a C original (`/hero-c`) continuam intactas.

| Variação | Rota | Material real | Movimento |
|---|---|---|---|
| **C1 · Engineered Reveal** | `/hero-c2-reveal` (`?projeto=zion` troca para Zion) | Grid, wireframe e interface final do mesmo projeto, em registro (05-assets) | A folha pousa; as linhas de construção nascem do canto. A estrutura é traçada a partir da aresta superior, o wireframe varre as colunas da esquerda para a direita e a interface desce por cima, com aresta vermelha de 1 px. A legenda 01 Estrutura · 02 Wireframe · 03 Interface acompanha. Toca uma vez, cerca de 3,5 s. |
| **C2 · Living Website** | `/hero-c2-living` | Home publicada inteira (`long-*`, 1440 × 6260; celular 560 × 5900) | Janela na folha. Paradas de 2,8 s em Início, Feito aqui, Diferenciais, Linha Leve e Confiança (títulos reais do site). Viagem com power3.inOut, duração proporcional à distância. Câmera de ±1,2° e até 56 px de profundidade entre paradas. A etiqueta mostra "03 / 05 Diferenciais" com troca por máscara e um fio de progresso. No celular são 3 paradas, sem câmera. |
| **C3 · Layered Experience** | `/hero-c2-layers` | A mesma home da C2; o cabeçalho fixo do site (y 19–99 no desktop, 17–109 no celular) | O cabeçalho é uma camada real do site, então ele se descola em registro, deixando o vão branco e a sombra que projeta. A folha flutua sobre a própria sombra. Desktop: respiração com três períodos primos (7,3 s, 9,1 s e 6,1 s), parallax de ponteiro de no máximo 18 px e separação ao rolar (scrub). Celular: só a separação inicial e a rolagem. |

**Regras comuns**
- **Texto parado.** Headline, descrição e CTA nunca se movem nem somem; só a folha anima.
- **Movimento:**
  - Só transform e opacity, com GSAP 3.15 (já era dependência da raiz) e ScrollTrigger só na C3. Sem WebGL.
  - A perspectiva continua no CSS (`--sheet-*`); o GSAP move apenas offsets (`--m-*`), então os breakpoints da composição seguem valendo.
  - As varreduras da C1 usam máscara com contra-translação em vez de clip-path animado.
- **Sem preloader.** Uma classe `motion` no `<head>` liga o estado inicial antes da primeira pintura, só sem movimento reduzido. Se a hidratação não acontecer em 4 s, a classe sai e a composição estática aparece.
- **Sem JS ou com movimento reduzido**, cada variação é uma composição estática completa:
  - C1: interface final, com a legenda em 03.
  - C2: a home no topo.
  - C3: o cabeçalho já descolado.
- **Loops:** pausam fora da viewport (IntersectionObserver) e têm o botão "Pausar movimento" (WCAG 2.2.2), que só aparece quando há loop.
- **Celular** tem coreografia própria e mais curta, sem câmera e sem loop ambiente.
- **Referências:** Basement, Locomotive, Non-Linear e Immersive Garden foram usadas como princípios de timing e profundidade (entradas longas em expo.out, viagens com aceleração e frenagem longas, câmera de baixa amplitude, sem efeito sem função). Os sites não foram navegados nesta rodada.

**Verificado em 03/12/2026, no Chromium**
- Frames capturados ao longo do tempo em 1440 × 900 e 390 × 844 (`shots/motion` no scratchpad).
- Sem erros nem avisos no console.
- A C2 anda na viewport (6 posições distintas em 10 s), para fora dela e para pelo botão (`aria-pressed`). A respiração da C3 para fora da viewport e o ponteiro move o rig.
- Movimento reduzido: sem a classe, folha visível, sem botão. Sem JS: folha visível e CTA na dobra.
- axe com zero violações nas três variações (390 e 1440 px); ordem de foco: pular, CTA do header, CTA, pausar.
- Overflow 0, CTA visível e linhas de construção sem cruzar texto de 320 a 2560 px.
- Typecheck, lint e build do Playground OK.
- Lighthouse não medido.

**Riscos e pendências**
- **C1 usa a atualização local não publicada do Machado** (05-assets, "uso interno de prototipagem até autorização"). A interface final dela é escura, então a folha perde o contraste branco da C2. Para produção é preciso autorizar o uso ou recapturar as três camadas da versão publicada. `?projeto=zion` mostra a mesma coreografia com material publicado.
- **Peso do GSAP:** como os componentes de laboratório importam `hero.tsx`, ele entra no chunk compartilhado do Playground (First Load de 136 kB). Na LP real, carregar só na hero e ScrollTrigger só se a C3 for escolhida.
- **Peso da C2:** a home inteira pesa 149 kB (960w) ou 259 kB (1440w), contra 87/144 kB da C2 estática.
- **C3 no celular** fica quase estática; a diferença para a C2 aparece só ao rolar.

## Rodada 04 · C refinada (`/hero-c2`)

Pedido: a C é a base. Refinar sem acrescentar elementos: integrar texto e mídia, dar matéria ao fundo, tratar a peça como curadoria, uma segunda camada muito discreta, etiqueta mais editorial e CTA com mais acabamento. A C original continua intacta em `/hero-c` para comparação.

| Ponto | O que mudou | Por quê |
|---|---|---|
| 1 · Integração | A aresta superior da folha continua como um fio de 1 px, no mesmo plano em perspectiva. Ele passa sob a descrição e termina escondido atrás do CTA. Um segundo fio, curto, prolonga a aresta lateral para o fundo. | Liga a peça ao texto pela geometria da própria folha, sem adicionar forma. A aresta "aponta" para a ação. |
| 2 · Fundo | #0e0e0e em vez de #101010; grão SVG de ~3%; queda vertical #141414 → #0b0b0b; luz rebatida muito fraca (5%) sob a folha; fade de 9rem no pé da hero. | Profundidade e matéria sem forma reconhecível (nada de orbe ou gradiente decorativo). |
| 3 · Peça | Perspectiva mais funda e menos torcida (3200 px, 52°/−15° contra 2600 px, 46°/−18°). A folha desce 0,5rem e ganha 2% de largura. A queda atmosférica escurece só o canto mais distante; o logotipo do Machado, no canto próximo, fica intacto. Aresta clara de 1 px no topo e na lateral; sombra longa e contida. | Uma folha impressa sobre uma mesa, e não um screenshot inclinado. |
| 4 · Segunda camada | São os dois fios de construção. Só existem a partir de 1024 px, onde a aresta tem destino. Entre 1024 e 1279 px a folha desce 2,5rem para o fio não cruzar a descrição em 5 linhas. | A camada estrutural explica a construção (a perspectiva) em vez de enfeitar. |
| 5 · Etiqueta | Fio superior de 22% e grid de duas colunas: nome (15 px/550) e ano (mono 11 px) na primeira linha, tipo · setor na segunda. Fica na base esquerda, alinhada à coluna do texto. Em telas baixas (altura ≤ 820 px) sobe 3rem para não ser cortada pela dobra. | Uma legenda de catálogo, não um card. |
| 6 · CTA | O mesmo vermelho com texto escuro (5,17:1), altura de 3,5rem, texto e seta fina (SVG de 1,5 px) separados, luz de borda superior de 1 px. A seta anda 3 px no hover e fica parada com movimento reduzido. | Mantém a força e ganha acabamento. Sem gradiente e sem sombra colorida. |

- **Verificado (03/12/2026):**
  - Overflow 0 e CTA visível em 320, 375, 390, 768, 1024, 1280, 1366, 1440, 1920 e 2560 px, em Geist e Panchang.
  - Os fios de construção não cruzam nenhum bloco de texto (teste por amostragem no script `cbm-matrix-c2.js`).
  - Etiqueta visível na primeira dobra em todos os desktops.
  - axe com zero violações (390 e 1440 px; Geist, Panchang e fundo da marca).
  - Teclado, sem JS e movimento reduzido OK; copy literal.
  - Typecheck e lint do Playground limpos.
  - Capturas: `public/review/hero-c2-{desktop,mobile}.png`.
  - Lighthouse não medido.
- **Riscos:**
  - O grão é um SVG de turbulência em `background-image`, com custo de pintura baixo, mas real em telas 4K.
  - No celular a C2 fica muito próxima da C: a folha vem abaixo da oferta e os fios ficam ocultos, porque ali eles viravam riscos soltos.
  - A integração no celular segue em aberto.

## Rodada 03 · Machado como capa (C e D)

Pedido do responsável: Machado Plataformas como capa. Referências enviadas: Linear, pela manchete com o produto em perspectiva nascendo da dobra, e Non-Linear, pela peça central com etiqueta do projeto. A copy é a mesma da V1.2.

- **Mídia.** Usa o case **publicado** do portfólio (`public/cases/machado`, `status: published` em `data/cases.ts`), não a atualização local do ZIP (que continua uso interno). Derivados em `public/fixtures/machado-capa` via `python creative-playground/prepare_cover.py`.
- **Etiqueta.** Machado Plataformas · 2025 · Site institucional · Indústria. Nome e classificação vêm da V1.2; o ano, de `data/cases.ts`. Sem link "Ver projeto", para não competir com o CTA.
- **C · Capa em perspectiva:** <http://127.0.0.1:3103/hero-c>. A home publicada (0–3240 px) vira um plano inclinado (CSS 3D estático, sem animação) que sobe para a direita e sangra para fora da grade. A etiqueta fica no vazio inferior esquerdo. No celular, a home de celular entra inclinada abaixo da oferta.
- **D · Capa exposta:** <http://127.0.0.1:3103/hero-d>. Primeira dobra do Machado de frente (colunas 1–7) sobre a seção Linha Leve do mesmo site (colunas 7–12), com a etiqueta cruzando as duas, como na Non-Linear. No celular, só a primeira dobra com a etiqueta sobreposta.
- **Verificado:** overflow 0 e CTA visível de 320 a 2560 px; copy literal; axe zero violações (390/1440, Geist e Panchang); teclado e sem JS OK; typecheck e lint do Playground limpos. Lighthouse ainda não medido para C/D.
- **Tensões com o Art Direction Master (para decidir):** o plano inclinado da C se aproxima do padrão "hero SaaS" que o documento pede para evitar, mas mostra o site real, sem moldura de notebook. A D se aproxima de colagem. Nenhuma usa ornamento, círculo, faixa ou partícula.

## Preview local

Next.js 14.2.35, React 18 e TypeScript já instalados no repositório. Nenhuma dependência foi adicionada. Execute na raiz do repositório. A preparação de mídia requer o ZIP original e Python com Pillow.

```powershell
python creative-playground/prepare_media.py "$env:USERPROFILE/Downloads/Coded-by-M_Creative-Development_V1.3.zip"
npm exec -- next dev creative-playground --hostname 127.0.0.1 --port 3103
```

| Tela | URL |
|---|---|
| Playground | <http://127.0.0.1:3103/> |
| Tokens | <http://127.0.0.1:3103/tokens> |
| Hero A · Editorial | <http://127.0.0.1:3103/hero-a> |
| Hero B · Registro | <http://127.0.0.1:3103/hero-b> |
| Comparar (capturas reais) | <http://127.0.0.1:3103/comparar> |
| QA | <http://127.0.0.1:3103/qa> |

Parâmetros combináveis nas duas heroes: `?tipo=marca` (Panchang/Satoshi), `?fundo=marca` (#000F08), `?projeto=machado` (prévia interna). O CTA leva a um destino local de demonstração, com retorno à página.

## O que mudou em relação à rodada 01

Revisão crítica da rodada 01, a partir das capturas:

1. **Logotipo fora do manual.** "Coded by M" em Geist, caixa mista. O manual define CODED BY M em Panchang 700, caixa alta, BY em #FB3640. Corrigido nas duas heroes e no laboratório.
2. **A hero lia como landing de guincho.** A manchete "PRECISOU DE GUINCHO?" aparecia praticamente do mesmo tamanho que o H1, ao lado da oferta. O Art Direction Master veta esse efeito.
3. **A camada da B parecia uma captura com defeito.** O recorte cortava o botão de telefone e a faixa inferior em pontos sem relação com o DOM.
4. **Mobile A e B eram quase idênticos**, e a comparação não se sustentava no celular.

## Composições

**A · Editorial.** A manchete ocupa 9 colunas no topo. Abaixo, a oferta (colunas 1–4) e a primeira dobra inteira da Zion (colunas 5–12), sem recorte. A legenda ancora a base da coluna esquerda. Em 1440 px, a manchete da Zion aparece a 56 px e o H1 a 72 px. No celular, a captura de celular da Zion entra abaixo da oferta.

**B · Registro.** O H1 ocupa as colunas 1–7, e oferta e ação as colunas 8–12. O site da Zion ocupa a grade inteira, dimensionado pela razão 1440/1312 (viewport/container do site). Com isso, as 12 colunas do site coincidem com as 12 colunas da página. Na prática, o logo da Zion fica na mesma margem do nosso texto, o "(48)" do telefone começa na coluna 9 e o botão do WhatsApp termina na borda do nosso header. A coluna de texto do site, onde ficava a manchete do guincho, é substituída pela própria estrutura de layout. Os limites seguem `geometry.json`: x 0–560, y 88–808.

- **Desktop:** grid medido, com rótulos H1/TEXT/CTA gerados do DOM real, na coluna de texto e wireframe na faixa inferior.
- **Celular:** wireframe na coluna e grid na faixa, porque reduzido o grid fica ilegível.

O site continua reconhecível pela navegação e pela fotografia. Com Machado não há registro: o container de 1072/1440 transbordaria a viewport, então a placa ocupa a largura útil.

## Tokens candidatos (não congelados)

| Grupo | Hipótese |
|---|---|
| Cor | fundo #101010 · superfície #191919 · divisória #303030 · contorno #77746F · texto #F5F2ED · secundário #C8C4BE · ação #FB3640 (texto #101010) · teste de fundo #000F08 |
| Tipo | Geist 520 no display e no corpo, tracking −0,045em · JetBrains Mono só no eyebrow · alternativa Panchang 600 + Satoshi · logotipo sempre em Panchang 700 |
| Grade | 4 / 8 / 12 colunas · margem 20–24 / 32–56 / 48–96 px · largura útil máx. 1600 px · gap 16/24/24–32 px (na B, largura × 24/1312) |
| Espaço | 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96 · 128 |
| Forma | cantos retos · alvo ≥ 44 px · foco 2 px off-white, afastamento 4 px |

Contraste calculado pela fórmula WCAG: texto/fundo 17,04:1 · secundário 10,96:1 · CTA 5,17:1 (hover 6,46:1) · fundo da marca 17,55:1 · contorno de campo 3,78:1. Off-white sobre vermelho dá **3,30:1** e falha para texto normal; por isso o CTA usa texto escuro.

Geist e JetBrains Mono são WOFF2 locais sob SIL OFL 1.1, com as licenças junto aos arquivos. Panchang e Satoshi são os WOFF2 que já existem em `public/fonts` (Fontshare). Panchang ocupa uma linha a mais no H1 em 1024–1440 px na B e em 320 px.

## Evidência

Capturas da primeira dobra no Chromium (Playwright), viewport exata, sem interface do laboratório. Barra de rolagem ocultada só na captura. Celular com `isMobile`, toque e DPR 2, exportado em pixels CSS. Os arquivos ficam em `public/review/`, ignorados pelo Git.

| | 1440 × 900 | 390 × 844 |
|---|---|---|
| A | [hero-a-desktop.png](public/review/hero-a-desktop.png) | [hero-a-mobile.png](public/review/hero-a-mobile.png) |
| B | [hero-b-desktop.png](public/review/hero-b-desktop.png) | [hero-b-mobile.png](public/review/hero-b-mobile.png) |

| Verificação | Resultado |
|---|---|
| Larguras 320/375/390/768/1024/1366/1440/1920/2560 × A, B, Panchang e Machado | overflow horizontal 0 em todas · CTA acima da dobra em todas · B registrada às margens da página em todas as larguras (placa ultrapassa a grade apenas dentro da margem) |
| Copy | eyebrow, H1, subheadline, CTA e microcopy idênticos à V1.2 no DOM das duas heroes. A microcopy só quebra entre frases (`white-space: nowrap` por frase) |
| axe-core 4.11.4 (wcag2a/aa, 21a/aa, 22aa, best-practice) | zero violações em A, B, A/B Panchang e Tokens, a 390 e 1440 px |
| Teclado | skip link → CTA do header → CTA da hero, contorno sólido de 2 px em todos |
| Sem JS + `prefers-reduced-motion` | copy completa, CTA visível e imagens carregadas (não há motion nesta fase) |
| Typecheck | raiz OK · Playground OK |
| ESLint | Playground sem avisos · raiz com os mesmos 7 avisos `no-img-element` já existentes em `components/case/*` |
| Build | Playground OK · raiz OK. A build da raiz não contém rotas, mídia ou capturas do Playground |

Lighthouse 13.6.0, mobile simulado (412 × 823, DPR 1,75), build de produção do Playground, mediana de 3 execuções:

| | Perf. | A11y | Boas práticas | LCP | CLS | TBT | Transferência | JS | CSS | Fontes | Imagens |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| A | 97 | 100 | 100 | **2,64 s** | 0,009 | 0 ms | 262 kB | 89 kB | 3 kB | 82 kB | 83 kB |
| B | 98 | 100 | 100 | 2,48 s | 0,009 | 0 ms | 256 kB | 89 kB | 3 kB | 82 kB | 76 kB |

Tudo dentro dos orçamentos V1.2, exceto o LCP simulado da A, 0,14 s acima da meta de 2,5 s. O elemento LCP é a captura de celular (650w, 82 kB). Opções, não aplicadas: WebP q80 (64 kB) ou preload da fonte. LCP de campo e INP continuam pendentes.

```powershell
npm run typecheck; npm run lint; npm run build
npm exec -- tsc -p creative-playground/tsconfig.json --noEmit
npm exec -- next lint creative-playground
$env:NODE_ENV='production'; npm exec -- next build creative-playground
```

## Matriz do gate (julgamento interno, 0–10)

| Critério | Peso | A | B | Justificativa |
|---|---:|---:|---:|---|
| Clareza da oferta | 15% | 9 | 9 | Nas duas, H1 e CTA ficam no topo, sem concorrência. Na A, a manchete da Zion a 56 px ainda disputa o olhar. Na B, ela some. |
| Direção de arte e identidade | 15% | 8 | 9 | A é precisa, mas a cor e a manchete da Zion dominam a dobra. B faz a página e o site do cliente compartilharem a mesma grade: Coded by M aparece como quem constrói. |
| Hierarquia | 15% | 8,5 | 8,5 | A: H1 → oferta → prova, em Z. B: H1 → CTA → placa, mas a placa em escala quase 1:1 pesa muito no desktop. |
| Potencial persuasivo | 15% | 8,5 | 8 | A mostra o site entregue inteiro. B mostra método, mas em 1440 × 900 só cerca de 60% da placa fica visível e o caminhão aparece no limite da dobra. |
| Mobile | 15% | 8,5 | 7,5 | A: oferta completa e captura de celular legível. B: a placa de desktop reduzida vira diagrama, com detalhes ilegíveis e legenda em duas linhas. |
| Originalidade | 10% | 7 | 9 | A segue a estrutura texto + captura, já familiar. B não se apoia em ornamento: o alinhamento é a ideia. |
| Credibilidade | 5% | 9 | 8,5 | Projeto real nas duas. Na B, mostra-se menos da interface final. |
| Acessibilidade | 5% | 9 | 9 | Medida acima. Auditoria manual WCAG 2.2 completa pendente. |
| Viabilidade | 5% | 9,5 | 8,5 | A usa uma imagem. B usa três camadas e depende da geometria de cada projeto (Machado não registra). |
| **Total** | | **84,5** | **85,0** | Nenhuma passa folgada da meta de 85. Nenhum problema crítico encontrado. |

## Pendências e riscos

- Direitos de uso comercial da captura da Zion (MEDIA-REGISTER). Machado só para uso interno.
- **Texto novo na hero B:** a legenda "Interface e estrutura de layout do mesmo projeto, em registro." não consta da V1.2 e precisa de aprovação. A legenda "Zion Guinchos · Serviços · Landing page" vem da classificação de portfólio V1.2.
- Decisões em aberto: tipografia (Geist/JetBrains Mono vs. Panchang/Satoshi), fundo (#101010 vs. #000F08), a troca grid/wireframe por breakpoint na B, e a escala da placa da B no desktop.
- Firefox, Safari, aparelhos físicos, zoom 200% e teste com compradores ainda não executados.

## Registro de decisão

03/12/2026 | Hero A/B, rodada 02 | Art Direction Master V1.3, copy V1.2, `geometry.json` da Zion | lockup do manual, A Editorial com dobra inteira, B Registro com grade compartilhada, mobile distinto | 4 capturas, matriz de larguras, axe, Lighthouse | A 84,5 · B 85,0 | direitos da Zion, legenda da B, tipografia e fundo | **decisão humana pendente** | próxima ação somente após a escolha do responsável.

## Arquivos desta rodada

`app/content.ts`, `app/hero.tsx`, `app/playground.css`, `app/tokens.css`, `app/tokens/page.tsx`, `app/comparar/page.tsx`, `app/qa/page.tsx`, `app/page.tsx`, `.gitignore`, `README.md`. Também `archive/rodada-01/` (cópia da rodada anterior) e `public/review/*.png` (ignorados pelo Git).
