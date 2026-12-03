# Coded by M · Creative Playground V1.3

## Preview local

O Playground usa o Next.js 14.2.35, React e TypeScript já instalados no repositório. É um app separado, com servidor local, estilos e mídia próprios. A raiz do repositório continua sendo o alvo do build do site comercial.

Execute na raiz do repositório. A preparação precisa do ZIP original e de Python com Pillow.

```powershell
python creative-playground/prepare_media.py "$env:USERPROFILE/Downloads/Coded-by-M_Creative-Development_V1.3.zip"
npm exec -- next dev creative-playground --hostname 127.0.0.1 --port 3103
```

| Tela | URL |
|---|---|
| Creative Playground | <http://127.0.0.1:3103/> |
| Tokens | <http://127.0.0.1:3103/tokens> |
| Hero A · editorial | <http://127.0.0.1:3103/hero-a> |
| Hero B · arquitetura da interface | <http://127.0.0.1:3103/hero-b> |
| Comparação com capturas reais | <http://127.0.0.1:3103/comparar> |
| QA | <http://127.0.0.1:3103/qa> |

Nas duas heroes, `?tipo=marca` ativa Panchang/Satoshi, `?fundo=marca` ativa o fundo #000F08 e `?projeto=machado` ativa a prévia interna de Machado Plataformas. Os parâmetros podem ser combinados. O CTA abre um destino de demonstração local com retorno ao preview.

## Evidência visual

Capturas da primeira dobra em Chrome 158 via Playwright, com viewport real em CSS pixels. Mobile em modo de dispositivo, toque e DPR 2, com exportação no tamanho solicitado. A tela Comparar referencia os PNGs locais em `public/review/`.

| Variante | 1440 × 900 | 390 × 844 |
|---|---|---|
| A | [Desktop](public/review/hero-a-desktop.png) | [Mobile](public/review/hero-a-mobile.png) |
| B | [Desktop](public/review/hero-b-desktop.png) | [Mobile](public/review/hero-b-mobile.png) |
| A com tipografia do manual | [Desktop](public/review/hero-a-tipo-marca-desktop.png) | [Mobile](public/review/hero-a-tipo-marca-mobile.png) |

### Composição

- **A · Editorial.** A oferta e o orçamento ocupam uma coluna própria. A captura completa da Zion é a prova visual, posicionada à direita no desktop. No mobile, entra abaixo da copy em largura útil, com o topo da captura original de celular. O contraste entre a página clara da Zion e o grafite dá presença à prova, mas a manchete do cliente pode disputar atenção no desktop.
- **B · Arquitetura da interface.** Manchete e ação abrem a composição em duas colunas. A prova ocupa um plano abaixo, com recortes na navegação e na faixa estrutural inferior do desktop. No mobile, o recorte fica na navegação do projeto e a placa se alinha à direita. As três imagens compartilham dimensão, escala e origem. A fotografia e a manchete da Zion são preservadas. A leitura das camadas exige mais atenção do que a imagem contínua da A.

Zion é a mesma em A e B. A origem é o `05-assets` do handoff. O script verifica SHA-256 e dimensões dos 12 masters selecionados e deriva WebPs em duas larguras desktop e três mobile. Os originais permanecem no ZIP. As duas prévias de Machado estão marcadas como internas. O símbolo vem do SVG oficial do pacote e a assinatura tipográfica segue o uso da marca no repositório.

### Hipóteses de tokens

- **Cor.** Fundo #101010, superfície #191919, divisória #303030, texto #F5F2ED, texto secundário #C8C4BE, ação #FB3640, foco #F5F2ED. O fundo oficial #000F08 também foi testado. #77746F é o contorno de controles. O grafite dá uma base neutra à fotografia da Zion. O fundo oficial reforça a identidade e pode ser avaliado separadamente.
- **Tipografia.** Geist para display e corpo, JetBrains Mono para oferta e metadados pontuais. Panchang/Satoshi foi testada com a mesma copy e enquadramento. Aos 390 px, Geist ocupou três linhas no H1 e Panchang ocupou quatro. Panchang dá mais identidade, com maior custo de espaço e leitura. Geist e JetBrains Mono são WOFF2 locais sob SIL OFL 1.1, com os avisos junto aos arquivos. Panchang/Satoshi usam os WOFF2 que já constam do repositório. [Geist](https://github.com/vercel/geist-font), [JetBrains Mono](https://github.com/JetBrains/JetBrainsMono), [Fontshare](https://www.fontshare.com/about).
- **Grade.** 12 / 8 / 4 colunas. Margens 48–96 px no desktop e 20–24 px no mobile, com largura útil máxima de 1600 px. Escala de espaço 4 / 8 / 12 / 16 / 24 / 32 / 48 / 64 / 96 / 128 px. Corpo 16–18 px, cantos retos e alvo mínimo 44 px. A página Tokens demonstra foco, hover, desabilitado e campo com erro.

## Validação

| Verificação | Resultado |
|---|---|
| Build da raiz e build separado do Playground | Passaram |
| Typecheck da raiz e do Playground | Passaram |
| ESLint do Playground | Sem avisos ou erros |
| ESLint da raiz | Passou com sete avisos existentes de `<img>` nos componentes de cases |
| Isolamento na build da raiz | `/criacao-de-sites` retornou 200. As heroes, comparação, tokens, amostra Machado e PNG de review retornaram 404. A amostra e as rotas do Playground ficaram fora do bundle e do sitemap do site |
| Chromium, 320 / 375 / 390 / 768 / 1024 / 1366 / 1440 / 1920 / 2560 px | Em A e B, copy literal, H1 único, CTA visível e sem overflow horizontal. Imagens corretas por dispositivo. Os retângulos renderizados das três camadas de B coincidiram em todos os tamanhos |
| Teclado e navegação | Skip link focou `main`, Tab chegou ao CTA com contorno, Enter abriu o destino local e o retorno restaurou a variante |
| Axe 4.14.0 | Zero violações reportadas em A e B, a 390 e 1440 px, nas regras automáticas WCAG A/AA executadas |
| Sem JS e movimento reduzido | As duas composições, incluindo Machado e a tipografia do manual, mantiveram copy e ação disponíveis em 320, 390 e 1440 px |
| Contraste | Texto/fundo grafite 17,04:1. Texto secundário/grafite 10,96:1. Texto do CTA/vermelho 5,17:1. Texto/fundo oficial 17,55:1. Contorno de campo/superfície 3,78:1. Erro/superfície 4,78:1 |

Build e lint avisaram sobre a base antiga do Browserslist. Chromium e axe cobrem parte da validação. Safari, Firefox, dispositivos físicos, CWV de campo e teste qualitativo com compradores permanecem para as fases aplicáveis.

Transferência com cache frio no build local do Playground. Valores em kB decimais. O total inclui cabeçalhos e recursos iniciais, e as imagens incluem as camadas quando presentes.

| Variante | Viewport | JS | CSS | Fontes | Imagem final | Imagens totais | Transferência |
|---|---|---:|---:|---:|---:|---:|---:|
| A | 390 × 844 | 87,7 | 2,8 | 60,8 | 99,9 | 99,9 | 258,7 |
| B | 390 × 844 | 87,7 | 2,8 | 60,8 | 81,6 | 120,2 | 279,8 |
| A | 1440 × 900 | 87,7 | 2,8 | 60,8 | 141,0 | 141,0 | 299,8 |
| B | 1440 × 900 | 87,7 | 2,8 | 60,8 | 141,0 | 192,7 | 352,3 |

As duas alternativas ficaram dentro dos orçamentos V1.2. A captura inicial requereu apenas mídia e fontes locais, com zero requisições externas, vídeo ou WebGL.

Lighthouse 13.6.0 em modo mobile simulado, com 412 × 823 px, DPR 1,75 e a mediana de três execuções por variante no build local.

| Variante | Performance | Acessibilidade | Boas práticas | LCP | CLS | TBT |
|---|---:|---:|---:|---:|---:|---:|
| A | 98 | 100 | 100 | 2,405 s | 0,0006 | 0 ms |
| B | 97 | 100 | 100 | 2,631 s | 0,0006 | 0 ms |

O LCP simulado da B ficou 0,131 s acima da meta de 2,5 s. A largura intermediária da mídia reduziu a transferência mobile da B de 305,7 kB para 279,8 kB. LCP de campo e INP permanecem pendentes.

```powershell
npm run build
npm run typecheck
npm run lint
npm exec -- next build creative-playground
npm exec -- tsc -p creative-playground/tsconfig.json --noEmit
npm exec -- next lint creative-playground
```

## Matriz do gate visual

Escala 0–10 por critério. O potencial persuasivo é julgamento editorial. A resposta de compradores e a conversão estão pendentes de teste.

| Critério | Peso | A | B | Justificativa |
|---|---:|---:|---:|---|
| Clareza da oferta | 15% | 9,5 | 9 | Em A, oferta e ação formam um bloco. Em B, o olho cruza duas colunas no desktop. |
| Direção de arte e identidade | 15% | 8,5 | 9 | A tem contraste editorial preciso. B expressa o processo de construção com material próprio. |
| Hierarquia | 15% | 9 | 8,5 | Em A, a relação da copy com o CTA é mais imediata. B posiciona a ação mais alto, com maior afastamento da headline. |
| Potencial persuasivo | 15% | 8,5 | 8 | A apresenta o trabalho completo de forma direta. B agrega método a quem explora a prova. |
| Mobile | 15% | 8,5 | 8 | Ambas entregam a oferta completa acima da dobra. A dá mais largura ao projeto. B dedica espaço à legenda das camadas. |
| Originalidade | 10% | 7,5 | 8,5 | A tem estrutura familiar. B explora o registro de captura, wireframe e grid do mesmo site. |
| Credibilidade | 5% | 9 | 9 | Capturas do mesmo projeto real. A página identifica a mídia como projeto. |
| Acessibilidade | 5% | 9 | 9 | Copy em HTML, CTA operável por teclado e contraste medido. Auditoria manual completa ainda pendente. |
| Viabilidade | 5% | 9,5 | 9 | A carrega uma imagem. B carrega três imagens registradas e exige ajuste de recorte por mídia. |
| **Total ponderado** | **100%** | **87,25** | **85,75** | Meta interna de elegibilidade de 85. Aprovação humana pendente. |

**Revisão independente.** O primeiro recorte de B sobre a foto podia parecer uma captura falha. A revisão confirmou que, ao preservar a fotografia e transferir as camadas para a navegação e a faixa estrutural, a proposta ficou legível nos dois dispositivos. A recomendação do executor e do revisor é A com Geist para a abertura comercial. B é a alternativa se a decisão for privilegiar a construção visual da interface.

## Arquivos da rodada

- `app/[variant]/page.tsx`, `app/hero.tsx` e `app/content.ts` contêm a composição, a copy aprovada e a seleção de mídia.
- `app/tokens.css` e `app/playground.css` contêm os tokens e os estilos. `app/tokens/page.tsx` mostra os estados e as combinações tipográficas.
- `app/layout.tsx`, `app/lab.tsx`, `app/page.tsx`, `app/comparar/page.tsx`, `app/qa/page.tsx` e `app/orcamento/page.tsx` implementam a navegação e as telas locais.
- `prepare_media.py`, `public/brand.svg`, `fonts/`, `next.config.mjs`, `tsconfig.json` e `.gitignore` preparam os recursos e o isolamento do Playground. `README.md` contém este registro. `public/fixtures/` e `public/review/` são saídas locais ignoradas pelo Git.

## Registro de decisão

03/12/2026 | Hero A/B | Art Direction Master V1.3 e copy V1.2 | Playground independente, Zion nas duas alternativas e Machado para uso interno | quatro capturas e revisão independente | A 87,25 e B 85,75 | aguarda aprovação da composição e dos tokens e confirmação dos direitos de Zion para uso comercial | próxima ação autorizada após escolha do responsável.
