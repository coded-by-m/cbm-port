"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { NexaQuadro } from "../nexa/NexaQuadro";
import { NexaConvencional } from "../nexa/NexaConvencional";
import { NexaEstrategico } from "../nexa/NexaEstrategico";
import { COPY, HEADLINE_LINHAS, NOTA_CONCEITUAL, VERSOES } from "../dados";
import s from "./a1.module.css";

gsap.registerPlugin(ScrollTrigger);

/**
 * Seção 04, alternativa A1 — "Editorial Contrast".
 *
 * Grafite do começo ao fim, grade de 12 colunas e réguas de 1px, na mesma
 * língua da seção 02. A comparação é o acontecimento: as duas telas têm
 * exatamente a mesma largura, a mesma proporção e a mesma redução, e a
 * única diferença de tratamento entre os dois lados é o plinto.
 *
 * O PLINTO É O ARGUMENTO. A tela 01 pousa num grafite mais claro que o
 * fundo: ela é um retângulo branco colado por cima, e o plinto deixa isso
 * visível. A tela 02 pousa num quase-preto: ela se funde com a página e lê
 * como parte do mesmo objeto. É a diferença de percepção acontecendo na
 * própria seção, antes de o visitante ler uma palavra sobre ela — e é por
 * isso que os fundos são quase iguais entre si, para não competirem com as
 * interfaces, que é o que o briefing pede.
 *
 * Vermelho da marca em dois lugares: o losango do sobretítulo e o fio sob o
 * índice 02. Só.
 */
export function EditorialContrast({ estatico = false }: { estatico?: boolean }) {
  const raiz = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const el = raiz.current;
    if (!el) return;
    const reduzido = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (estatico || reduzido) return;

    const ctx = gsap.context(() => {
      gsap.from(el.querySelectorAll("[data-linha] > span"), {
        yPercent: 110,
        duration: 1.05,
        ease: "power3.out",
        stagger: 0.08,
        scrollTrigger: { trigger: el, start: "top 78%", once: true },
      });

      gsap.from(el.querySelectorAll("[data-sobe]"), {
        opacity: 0,
        y: 18,
        duration: 0.8,
        ease: "power2.out",
        stagger: 0.08,
        scrollTrigger: { trigger: el, start: "top 72%", once: true },
      });

      el.querySelectorAll<HTMLElement>("[data-regua]").forEach((r) => {
        gsap.from(r, {
          scaleX: 0,
          transformOrigin: "left center",
          duration: 1,
          ease: "power3.inOut",
          scrollTrigger: { trigger: r, start: "top 92%", once: true },
        });
      });

      /* As duas telas entram juntas, a 02 um respiro depois. A máscara sobe
         em vez de a caixa crescer: nada se deforma, e a tela aparece já no
         tamanho final — que é o tamanho em que ela vai ser comparada. */
      el.querySelectorAll<HTMLElement>("[data-painel]").forEach((p, i) => {
        gsap.from(p, {
          clipPath: "inset(0% 0% 100% 0%)",
          duration: 1.15,
          delay: i * 0.12,
          ease: "power3.inOut",
          scrollTrigger: { trigger: el.querySelector("[data-comparacao]"), start: "top 82%", once: true },
        });
      });

      /* O pan sincronizado: um só ScrollTrigger escreve `--pan` no invólucro
         da comparação, e as duas molduras leem a mesma variável. Duas
         animações separadas poderiam dessincronizar; uma não pode. */
      const comparacao = el.querySelector<HTMLElement>("[data-comparacao]");
      if (comparacao) {
        gsap.fromTo(
          comparacao,
          { "--pan": 0 },
          {
            "--pan": 1,
            ease: "none",
            scrollTrigger: {
              trigger: comparacao,
              start: "top 72%",
              end: "bottom 28%",
              scrub: 0.6,
            },
          },
        );
      }
    }, el);

    return () => ctx.revert();
  }, [estatico]);

  return (
    <section className={s.secao} ref={raiz} data-cm-section="percepcao-a1">
      <div className={s.inner}>
        <header className={s.cabeca}>
          <p className={s.eyebrow} data-sobe>
            <span className={s.losango} aria-hidden />
            {COPY.eyebrow}
          </p>
          <h2 className={s.headline}>
            {HEADLINE_LINHAS.map((l) => (
              <span className={s.linha} key={l} data-linha>
                <span>{l}</span>
              </span>
            ))}
          </h2>
          <p className={s.subheadline} data-sobe>
            {COPY.subheadline}
          </p>
        </header>

        <span className={s.regua} data-regua />
      </div>

      <div className={s.comparacao} data-comparacao>
          {VERSOES.map((v) => (
            <article className={s.painel} key={v.id} data-versao={v.id} data-painel>
              <header className={s.painelCabeca}>
                <span className={s.painelIndex}>{v.index}</span>
                <h3 className={s.painelRotulo}>{v.rotulo}</h3>
              </header>
              <NexaQuadro rotulo={`Tela da Nexa Engenharia — ${v.rotulo.toLowerCase()}`}>
                {v.id === "convencional" ? <NexaConvencional /> : <NexaEstrategico />}
              </NexaQuadro>
              <p className={s.painelResumo}>{v.resumo}</p>
            </article>
          ))}
      </div>

      <div className={s.inner}>
        <span className={s.regua} data-regua />

        <footer className={s.pe}>
          <p className={s.conclusao} data-sobe>
            {COPY.conclusao}
          </p>
          <div className={s.acao} data-sobe>
            <a className={s.cta} href="#orcamento" data-cm-cta="percepcao-a1-orcamento">
              {COPY.cta}
            </a>
            <p className={s.nota}>{NOTA_CONCEITUAL}</p>
          </div>
        </footer>
      </div>
    </section>
  );
}
