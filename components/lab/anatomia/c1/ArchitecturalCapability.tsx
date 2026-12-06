"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ATENDIMENTO,
  BLOCO_1,
  BLOCO_2,
  COMPETENCIAS,
  HEADLINE_2_LINHAS,
  INSIGHTS,
  INSIGHTS_TELAS,
  NOTA_PROCEDENCIA_INSIGHTS,
  SERVICOS,
} from "../dados";
import {
  CapacidadesInsights,
  DocumentosTexto,
  EstruturaNord,
  PlacaDocumentos,
  ProvaTecnica,
  TelaInsights,
  SiteMedido,
} from "../pecas";
import s from "./c1.module.css";

gsap.registerPlugin(ScrollTrigger);

/**
 * Seção 05, alternativa C1 — "Architectural Capability".
 *
 * A seção é organizada como uma prancha: fios horizontais sangrando de
 * ponta a ponta, conteúdo recuado para as colunas, e divisórias verticais
 * onde há de fato uma divisão. É o Studio Freight /info: a régua é visível
 * e o texto obedece a ela.
 *
 * TRÊS DECISÕES QUE CARREGAM A DIREÇÃO:
 *
 * 1. OS SERVIÇOS SÃO UMA CHAPA DIVIDIDA, NÃO TRÊS CARTÕES. Vão zero, canto
 *    reto, divisória de 1px. É o que o QU'ARTE faz: sem vão e sem sombra,
 *    três células leem como uma peça repartida. O briefing veda coleção
 *    genérica de cards, e o que separa uma coisa da outra é exatamente o
 *    vão.
 * 2. O DESTAQUE DO INSTITUCIONAL É UMA SUPERFÍCIE, NÃO UM SELO. A célula
 *    01 é off-white sobre grafite. Ninguém precisa escrever "principal":
 *    a superfície já disse. Também é do QU'ARTE, que usa a célula vermelha
 *    para a mesma função.
 * 3. CADA COMPETÊNCIA TEM UMA COMPOSIÇÃO DIFERENTE. Na 01 a evidência vem
 *    depois do texto, na 02 ela vem antes e maior, na 03 ela É o texto —
 *    os números ocupam o lugar que a imagem ocupa nas outras. O briefing
 *    pede isso de forma explícita, e é também o que o Non-Linear faz: cada
 *    mídia tratada individualmente, nunca três iguais.
 */
export function ArchitecturalCapability({ estatico = false }: { estatico?: boolean }) {
  const raiz = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const el = raiz.current;
    if (!el) return;
    if (estatico || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const quando = (alvo: Element | null, start = "top 80%") => ({
        trigger: alvo ?? el,
        start,
        once: true,
      });

      /* Cada bloco tem o próprio gatilho. O briefing pede movimento com
         propósito demonstrativo e proíbe animar tudo de uma vez — então
         nada aqui dispara a partir do topo da seção inteira. */

      gsap.from(el.querySelectorAll("[data-linha] > span"), {
        yPercent: 110,
        duration: 1,
        ease: "power3.out",
        stagger: 0.08,
        scrollTrigger: quando(el, "top 78%"),
      });

      gsap.from(el.querySelectorAll("[data-sobe]"), {
        opacity: 0,
        y: 16,
        duration: 0.75,
        ease: "power2.out",
        stagger: 0.07,
        scrollTrigger: quando(el, "top 74%"),
      });

      /* Serviços: as células abrem da esquerda, em ordem. A chapa se monta
         peça por peça, que é o que ela é. */
      const chapa = el.querySelector("[data-servicos]");
      gsap.from(el.querySelectorAll("[data-servico]"), {
        clipPath: "inset(0% 100% 0% 0%)",
        duration: 0.9,
        ease: "power3.inOut",
        stagger: 0.1,
        scrollTrigger: quando(chapa, "top 84%"),
      });

      /* 01 Estratégia: os documentos entram como quem põe material na
         mesa — um de cada vez, de baixo, sem fade sincronizado. */
      const docs = el.querySelector("[data-docs]");
      gsap.from(el.querySelectorAll("[data-doc]"), {
        opacity: 0,
        y: 26,
        duration: 0.7,
        ease: "power2.out",
        stagger: 0.09,
        scrollTrigger: quando(docs, "top 86%"),
      });

      /* 02 Design: a transformação. `--revela` vai de 0 a 1 com o scroll e
         troca o esqueleto pela interface. É a única animação com scrub da
         seção, porque é a única que demonstra alguma coisa em vez de
         apresentar. */
      const nord = el.querySelector<HTMLElement>("[data-nord]");
      if (nord) {
        gsap.fromTo(
          nord,
          { "--revela": 0 },
          {
            "--revela": 1,
            ease: "none",
            scrollTrigger: { trigger: nord, start: "top 78%", end: "bottom 55%", scrub: 0.5 },
          },
        );
      }

      /* 03 Tecnologia: os indicadores sobem um depois do outro. */
      const prova = el.querySelector("[data-prova]");
      gsap.from(el.querySelectorAll("[data-indicador]"), {
        opacity: 0,
        y: 18,
        duration: 0.7,
        ease: "power2.out",
        stagger: 0.12,
        scrollTrigger: quando(prova, "top 88%"),
      });

      /* 04 Insights: a prancha do painel entra por máscara, inteira, de
         baixo para cima — é a entrada de uma prancha sendo posta na mesa,
         não um fade. Uma só, porque é uma só. */
      const tela = el.querySelector("[data-tela]");
      if (tela) {
        gsap.from(tela, {
          clipPath: "inset(0% 0% 100% 0%)",
          duration: 1.1,
          ease: "power3.inOut",
          scrollTrigger: quando(tela, "top 84%"),
        });
      }
      gsap.from(el.querySelectorAll("[data-capacidade]"), {
        opacity: 0,
        y: 12,
        duration: 0.6,
        ease: "power2.out",
        stagger: 0.08,
        scrollTrigger: quando(el.querySelector("[data-capacidades]"), "top 92%"),
      });

      /* 05 Atendimento: entrada editorial simples, como o briefing pede.
         Depois da demonstração tecnológica, o contraponto humano não
         precisa de truque. */
      gsap.from(el.querySelectorAll("[data-humano]"), {
        opacity: 0,
        y: 20,
        duration: 0.85,
        ease: "power2.out",
        stagger: 0.1,
        scrollTrigger: quando(el.querySelector("[data-atendimento]"), "top 82%"),
      });
    }, el);

    return () => ctx.revert();
  }, [estatico]);

  return (
    <section className={s.secao} ref={raiz} data-cm-section="anatomia-c1">
      {/* ---------------- Bloco 1 — O que construímos ---------------- */}
      <div className={s.inner}>
        <header className={s.cabeca}>
          <p className={s.eyebrow} data-sobe>
            <span className={s.losango} aria-hidden />
            {BLOCO_1.eyebrow}
          </p>
          <h2 className={s.h2}>
            <span className={s.linha} data-linha>
              <span>{BLOCO_1.headline}</span>
            </span>
          </h2>
        </header>
      </div>

      {/* A chapa sangra para fora da medida: é uma peça da prancha, não um
          bloco centrado dentro dela. */}
      <div className={s.servicosFaixa}>
        <div className={s.servicos} data-servicos>
          {SERVICOS.map((v) => (
            <article
              className={s.servico}
              key={v.id}
              data-servico
              data-destaque={v.destaque || undefined}
            >
              <span className={s.servicoIndex}>{v.index}</span>
              {/* Título em cima, descrição embaixo, com o vazio entre os
                  dois: a tensão vertical do QU'ARTE. Juntos, viram card. */}
              <h3 className={s.servicoNome}>{v.nome}</h3>
              <p className={s.servicoTexto}>{v.texto}</p>
            </article>
          ))}
        </div>
      </div>

      {/* ---------------- Bloco 2 — Nossa abordagem ---------------- */}
      <div className={s.inner}>
        <header className={s.cabeca2}>
          <p className={s.eyebrow} data-sobe>
            <span className={s.losango} aria-hidden />
            {BLOCO_2.eyebrow}
          </p>
          <h2 className={s.h2Grande}>
            {HEADLINE_2_LINHAS.map((l) => (
              <span className={s.linha} key={l} data-linha>
                <span>{l}</span>
              </span>
            ))}
          </h2>
          <p className={s.subheadline} data-sobe>
            {BLOCO_2.subheadline}
          </p>
        </header>

        {/* NÍVEL 01 — três competências, três composições diferentes. */}
        <div className={s.competencias}>
          {COMPETENCIAS.map((c) => (
            <article className={s.competencia} key={c.id} data-competencia={c.id}>
              <header className={s.compCabeca}>
                <span className={s.compIndex}>{c.index}</span>
                <span className={s.compFio} aria-hidden />
                <span className={s.compRotulo}>{c.rotulo}</span>
              </header>

              {/* Design: a evidência vem ANTES do texto e maior — é ela que
                  faz o argumento daquele diferencial. */}
              {c.id === "design" && (
                <div className={s.compEvidencia} data-nord>
                  <EstruturaNord />
                </div>
              )}

              <h3 className={s.compTitulo}>{c.titulo}</h3>
              <p className={s.compTexto}>{c.texto}</p>

              {c.id === "estrategia" && (
                <div className={s.compEvidencia} data-docs>
                  <PlacaDocumentos />
                  <DocumentosTexto />
                </div>
              )}

              {/* Tecnologia: aqui a evidência É tipografia. Os números
                  reais ocupam o lugar que a imagem ocupa nas outras duas. */}
              {c.id === "tecnologia" && (
                <div className={s.compEvidencia} data-prova>
                  <ProvaTecnica />
                  <SiteMedido className={s.medidoC1} />
                </div>
              )}
            </article>
          ))}
        </div>
      </div>

      {/* NÍVEL 02 — Coded Insights.
          A tela ocupa a largura inteira da grade e aparece INTEIRA, dentro
          dos fios. Na C2 ela sangra e é cortada; aqui ela é uma prancha
          posicionada, que é a voz desta direção. A 725px, na montagem
          anterior em duas colunas, a interface virava textura e deixava de
          provar o que está ali para provar. */}
      <div className={s.insightsFaixa}>
        <div className={s.insightsCabeca}>
          <div className={s.insightsEsq}>
            <header className={s.compCabeca}>
              <span className={s.compIndex}>{INSIGHTS.index}</span>
              <span className={s.compFio} aria-hidden />
              <span className={s.compRotulo}>{INSIGHTS.rotulo}</span>
            </header>
            <h3 className={s.insightsTitulo}>{INSIGHTS.titulo}</h3>
          </div>
          <div className={s.insightsDir}>
            <p className={s.insightsDesc}>{INSIGHTS.texto}</p>
            <p className={s.microcopy}>{INSIGHTS.microcopy}</p>
          </div>
        </div>

        <TelaInsights className={s.telaC1} tela={INSIGHTS_TELAS[0]} prioritaria />

        {/* A régua de legenda embaixo da prancha: o que o painel mostra, e
            de onde veio a captura. */}
        <div className={s.capacidadesFaixa} data-capacidades>
          <CapacidadesInsights />
        </div>
        <p className={s.procedencia}>{NOTA_PROCEDENCIA_INSIGHTS}</p>
      </div>

      {/* NÍVEL 03 — o contraponto humano, em off-white. */}
      <div className={s.atendimento} data-atendimento>
        <div className={s.atendimentoInner}>
          <header className={s.compCabeca} data-humano>
            <span className={s.compIndex}>{ATENDIMENTO.index}</span>
            <span className={s.compFio} aria-hidden />
            <span className={s.compRotulo}>{ATENDIMENTO.rotulo}</span>
          </header>
          <h3 className={s.atendimentoTitulo} data-humano>
            {ATENDIMENTO.titulo}
          </h3>
          <p className={s.atendimentoTexto} data-humano>
            {ATENDIMENTO.texto}
          </p>
        </div>
      </div>
    </section>
  );
}
