/**
 * Vitrine de projetos — matéria-prima das duas novas direções.
 *
 * Nada aqui é digitado à mão: os dez projetos saem de `data/cases.ts` (os
 * `published`, na ordem do próprio site) e a curadoria dos três primeiros sai
 * de `BOBINA` em `data/projetos.ts`. Se um case mudar, as duas direções
 * acompanham — não existe segunda lista para desencontrar da primeira.
 *
 * Mídia: `preview.top` é o primeiro quadro do site, 1440×900 em todos os dez,
 * com `preview.top2x` em 2880×1800 ao lado. As direções servem os dois por
 * `srcSet` + `sizes` medidos: a tela grande recebe o 2x, o celular o leve.
 * Proporção idêntica nos dez é o que permite comparar projeto com projeto sem
 * que o enquadramento decida quem parece melhor.
 *
 * Prova: `data/clientProof.ts` tem resultado medido de UM projeto só (Machado,
 * 181 cliques). Por isso nenhuma das direções tem chapa de número por projeto:
 * um número em dez seria ornamento nos outros nove. O fato entra como anotação
 * no índice, onde a assimetria é natural, e em lugar nenhum mais.
 */

import { cases } from "@/data/cases";
import { CLIENT_PROOF } from "@/data/clientProof";
import { BOBINA } from "@/data/projetos";

export interface Peca {
  slug: string;
  /** "01".."10", na ordem do site. */
  index: string;
  nome: string;
  /** Entrega: "Landing Page", "Site Institucional"… */
  tipo: string;
  setor: string;
  ano: string;
  /** Endereço sem protocolo. Vazio = não publicado / sem link. */
  site?: string;
  /** Estudo autoral, sem cliente contratante. */
  conceito: boolean;
  /** Primeiro quadro do site, 1440×900. */
  quadro: string;
  /** O mesmo quadro em 2880x1800, servido por srcSet em tela grande. */
  quadro2x?: string;
  /** Primeira tela do celular, 780x1688. */
  celular?: string;
  /** Frase de apoio da curadoria (`BOBINA.line`); só os três curados têm. */
  linha?: string;
  /** Página do case no próprio site. */
  href: string;
  /**
   * Resultado medido e JÁ PUBLICADO. Só existe onde existe de verdade:
   * hoje, um projeto. Nunca preencher por simetria.
   */
  resultado?: { valor: string; rotulo: string; periodo: string };
}

const proofDe = (slug: string) => CLIENT_PROOF.find((p) => p.slug === slug);

export const PECAS: Peca[] = cases
  .filter((c) => c.status !== "coming-soon" && c.preview?.top)
  .map((c, i) => {
    const m = proofDe(c.slug)?.metric;
    return {
      slug: c.slug,
      index: String(i + 1).padStart(2, "0"),
      nome: c.title,
      tipo: c.meta.tipo,
      setor: c.meta.setor,
      ano: c.meta.ano,
      site: c.siteUrl,
      conceito: c.concept === true,
      quadro: c.preview!.top!,
      quadro2x: c.preview?.top2x,
      celular: c.preview?.mobileTop2x,
      linha: BOBINA.find((b) => b.slug === c.slug)?.line,
      href: `/cases/${c.slug}`,
      resultado: m
        ? { valor: m.value, rotulo: m.label, periodo: m.period }
        : undefined,
    };
  });

/** Os três curados por qualidade de design (decisão de 2026-11-24). */
export const CURADOS: Peca[] = BOBINA.map((b) =>
  PECAS.find((p) => p.slug === b.slug),
).filter((p): p is Peca => Boolean(p));

/** Os sete restantes, na ordem do site. */
export const RESTANTES: Peca[] = PECAS.filter(
  (p) => !CURADOS.some((c) => c.slug === p.slug),
);

/** Copy aprovada no briefing de 2026-12-04. Não muda entre as direções. */
export const COPY = {
  eyebrow: "Projetos selecionados",
  headline: "Diferentes empresas. Projetos à altura de cada uma.",
  todos: "Ver todos os projetos",
} as const;

/** Rótulo de procedência — o site nunca apresenta conceito como entrega. */
export const procedencia = (p: Peca) =>
  p.conceito ? "Estudo conceitual" : p.site ? "Cliente · no ar" : "Cliente";
