# Indexação da `/criacao-de-sites`: o que mudou e como validar no Search Console

**Versão:** 2026-12-10 (Final Refinement V3, decisão 09; status revisto no Final Production Pass)
· **Status:** **publicado.** Em produção a página responde `index, follow` (conferido em
2026-12-10 sobre `https://www.codedbym.com/criacao-de-sites`). **A presença no índice do Google
não foi verificada:** não houve acesso ao Search Console nesta sessão.

> **Nada aqui afirma que a página está indexada.** Indexação é uma decisão do Google e só pode ser
> comprovada dentro do Search Console (Inspeção de URL: "O URL está no Google"). O procedimento
> está na seção 3.

---

## 1. O que o código faz

| Item | Produção (`VERCEL_ENV=production`) | Preview, desenvolvimento e build local |
|---|---|---|
| `<meta name="robots">` | `index, follow` | `noindex, nofollow` |
| `<meta name="googlebot">` | `index, follow, max-image-preview:large, max-snippet:-1` | herda o `noindex` |
| Cabeçalho `X-Robots-Tag` | não é enviado | `noindex, nofollow` em todas as rotas |
| `robots.txt` | libera tudo e aponta o sitemap | o mesmo arquivo (o bloqueio vem do cabeçalho e da meta) |
| `sitemap.xml` | inclui `https://www.codedbym.com/criacao-de-sites` | idem |

A regra mora em um lugar só: `INDEXAVEL` em `lib/site.ts`. O cabeçalho é montado em
`next.config.js` (`headers()`). As páginas `/lab/*` continuam `noindex` em qualquer ambiente.

Metadados da landing (`data/criacaoDeSites.ts`, `app/criacao-de-sites/page.tsx`):

- **Título:** Criação de Sites Profissionais | Coded by M
- **Descrição:** Sites institucionais e landing pages sob medida. Design exclusivo, desenvolvimento
  personalizado e atendimento direto em todo o Brasil. Solicite seu orçamento.
- **Canonical:** `https://www.codedbym.com/criacao-de-sites`
- **Open Graph / Twitter Card:** imagem exclusiva de 1200×630 (`public/og/criacao-de-sites.jpg`,
  gerada por `scripts/build-og-landing.py`), `summary_large_image`.
- **Dados estruturados (JSON-LD):** `WebPage`, três `Service` (site institucional a partir de
  R$ 1.500, landing page a partir de R$ 1.000, redesign sem preço) e `FAQPage` com as onze perguntas
  — o texto é o mesmo que está visível na página. Nenhuma avaliação ou nota foi marcada.

## 2. O que foi conferido (build local com `VERCEL_ENV=production`)

- Título, descrição, canonical, robots, googlebot, Open Graph e Twitter Card lidos do HTML servido.
- Nenhum `X-Robots-Tag` na resposta; `robots.txt` libera `*` (logo, Googlebot e AdsBot-Google);
  o sitemap lista a landing.
- Um único `h1`; nenhuma imagem sem `alt` (seis decorativas com `alt=""`).
- A demonstração da Nexa (empresa fictícia) está marcada com `data-nosnippet` e `inert`: não vira
  trecho de resultado nem recebe clique.
- Lighthouse SEO: 69 → 100 (a única falha era `is-crawlable`, o `noindex`).
- No build **sem** a variável de produção: meta `noindex, nofollow` e cabeçalho `X-Robots-Tag`
  presentes.

**Não conferido:** a página em produção (não houve deploy), o Teste de Pesquisa Aprimorada do
Google sobre a URL pública e o comportamento real do Googlebot e do AdsBot.

**Observação para decidir depois:** na seção "Nossa abordagem", quatro rótulos das pranchas
("Brand foundation", "Site map", "Visual direction", "Design system") são `h4` logo depois de um
`h2`, antes dos `h3`. Já era assim; o Lighthouse não acusa. Trocar o nível pede conferência visual.

### Conferido em produção (Final Production Pass, 2026-12-10)

Sobre `https://www.codedbym.com/criacao-de-sites`, com as plataformas de medição bloqueadas:

- Resposta 200, `<meta name="robots" content="index, follow">`, sem `X-Robots-Tag`, HSTS ativo,
  compressão brotli.
- Canonical `https://www.codedbym.com/criacao-de-sites`; título e descrição iguais aos da seção 1.
- Redirecionamentos: `http://` → `https://` → `www` (308) e barra final → sem barra (308).
- Open Graph: `og.jpg` responde 200, 1200×630, 86 KB.
- `robots.txt` libera tudo; `sitemap.xml` com 22 URLs, a landing entre elas.
- JSON-LD lido do HTML publicado: `ProfessionalService`, `Person`, `WebSite`, `WebPage`, três
  `Service` e `FAQPage` com as onze perguntas, equivalentes ao texto visível. Nenhuma avaliação.
- Nenhum link ou imagem quebrada (18 links, 35 imagens).

**Ainda não conferido:** Inspeção de URL, Teste de Pesquisa Aprimorada sobre a URL pública e o
relatório de páginas do Search Console. Isso exige a conta do Google da propriedade.

## 3. Procedimento no Search Console

1. **Conferir a resposta pública.** Abrir `https://www.codedbym.com/criacao-de-sites`, ver o
   código-fonte e confirmar `<meta name="robots" content="index, follow">`. Na aba Rede, confirmar
   que não há `X-Robots-Tag`.
2. **Inspeção de URL.** No Search Console (propriedade `codedbym.com`), colar a URL na barra de
   inspeção. O resultado esperado no primeiro momento é "O URL não está no Google" — o índice
   ainda guarda o `noindex` antigo.
3. **Testar URL publicada.** Na mesma tela, "Testar URL publicada". Conferir: "A página pode ser
   indexada", canonical declarada igual à inspecionada, rastreamento permitido, captura de tela
   renderizada. Se aparecer "Excluída pela tag noindex", o deploy não é o desta branch ou a
   variável `VERCEL_ENV` não está como `production`.
4. **Solicitar indexação.** Só depois do teste passar. O pedido entra numa fila; não há prazo
   garantido.
5. **Sitemap.** Em Sitemaps, reenviar `https://www.codedbym.com/sitemap.xml` e conferir que a
   landing aparece entre as URLs descobertas.
6. **Dados estruturados.** Rodar a URL no Teste de Pesquisa Aprimorada
   (`search.google.com/test/rich-results`) e conferir que o FAQ é lido sem erro. O Google
   restringe a exibição de FAQ nos resultados a poucos tipos de site; a marcação serve para o
   entendimento da página, não é promessa de resultado visual.
7. **Acompanhar.** Em Páginas › "Por que as páginas não estão indexadas", a URL deve sair de
   "Excluída pela tag noindex". Em Desempenho, filtrar pela página para ver impressões e cliques
   quando existirem.
8. **Google Ads.** Na conta, conferir em Páginas de destino que a URL final não aparece como
   "Destino não rastreável". O AdsBot não é bloqueado pelo `robots.txt`.

**Só dizer "indexada" quando a Inspeção de URL mostrar "O URL está no Google".**

## 4. Grupos semânticos atendidos, sem repetição forçada

| Grupo | Onde aparece |
|---|---|
| criação de sites (profissionais) | título; linha acima do `h1` no hero ("Criação de sites e landing pages sob medida") |
| sites institucionais / site institucional | descrição, seção de soluções, FAQ, dados estruturados |
| landing pages | descrição, seção de soluções, FAQ, dados estruturados |
| redesign / modernizar site | seção de soluções, FAQ, formulário |
| sites sob medida / design exclusivo / sem modelos prontos | descrição, seção de anatomia |
| orçamento de site / quanto custa | FAQ (investimento), CTAs |
| atendimento em todo o Brasil | cabeçalho, descrição |

Nenhum termo foi inserido só para busca: todos já estavam na copy aprovada.
