# Pendências comerciais da landing nova

**Versão:** 2026-12-06 · **Escopo:** as seções construídas uma a uma no `/lab` para a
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

## 4. Preços públicos em vigor

Fonte única: `PUBLIC_PRICE`, em `data/servicePages.ts`. A seção 07 **importa** esses valores, não
os copia.

- Landing pages — a partir de **R$ 800** (era R$ 600 até 2026-11-16).
- Sites institucionais — a partir de **R$ 1.500**.

A microcopy aprovada acompanha os dois, obrigatoriamente: *"Esses valores correspondem a projetos
de escopo essencial. Cada proposta é personalizada de acordo com a complexidade, os objetivos e os
recursos necessários para sua empresa."*
