"use client";

import { Fragment, useLayoutEffect, useRef } from "react";
import { carregarGsap } from "@/lib/gsap-tardio";
import { entrada } from "@/lib/entrada";
import { AcaoWhatsApp } from "@/components/lp/acoes/Acoes";
import { NexaQuadro } from "../nexa/NexaQuadro";
import { NexaConvencional } from "../nexa/NexaConvencional";
import { NexaEstrategico } from "../nexa/NexaEstrategico";
import { NexaComparador } from "../nexa/NexaComparador";
import { CONCLUSAO_LINHAS, COPY, DIFERENCAS, HEADLINE_LINHAS, NOTA_CONCEITUAL, VERSOES } from "../dados";
import s from "./a2.module.css";


/**
 * Seção 04, alternativa A2 — "Architectural Contrast".
 *
 * A seção é lida como um corte de projeto: a grade de doze colunas aparece
 * em fios de 1px, e uma lâmina off-white mineral entra pela direita e
 * sangra na borda. A comparação fica a cavaleiro da fronteira entre as duas
 * superfícies — e é a superfície que faz o argumento antes do texto.
 *
 * POR QUE A LÂMINA FICA SOB A TELA 02 E NÃO SOB A 01. A tela convencional é
 * branca: sobre off-white ela sumiria, e a comparação viraria injusta. Sobre
 * o grafite ela salta como um retângulo colado, que é exatamente como ela se
 * comporta no mundo. A tela estratégica é escura: sobre o off-white ela vira
 * uma peça em exposição, com plinto. Cada tela ganha o fundo que a mostra
 * melhor, e mesmo assim a diferença de percepção fica evidente — é esse o
 * teste honesto.
 *
 * A faixa embaixo é o que esta direção tem e a A1 não: um carimbo de
 * prancha com três termos — Hierarquia, Enquadramento, Respiro. Só os
 * termos. Três, não dez, e sem glosa: a seção vende percepção, não dá aula.
 */
export function ArchitecturalContrast({
  estatico = false,
  /* O nome da seção na medição: "percepcao-a2" no laboratório, o nome curto na landing. */
  secao = "percepcao-a2",
}: {
  estatico?: boolean;
  secao?: string;
}) {
  const raiz = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const el = raiz.current;
    if (!el) return;
    if (estatico || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    /* O GSAP chega depois da primeira pintura (lib/gsap-tardio.ts). */
    let ctx: { revert(): void } | undefined;
    let vivo = true;
    carregarGsap().then(({ gsap }) => {
      if (!vivo) return;
      ctx = gsap.context(() => {
        gsap.from(el.querySelectorAll("[data-coluna-fio]"), {
          scaleY: 0,
          transformOrigin: "top center",
          duration: 1.2,
          ease: "power3.inOut",
          stagger: 0.035,
          scrollTrigger: entrada(el, "top 85%"),
        });

        gsap.from(el.querySelectorAll("[data-linha] > span"), {
          yPercent: 110,
          duration: 1.05,
          ease: "power3.out",
          stagger: 0.08,
          scrollTrigger: entrada(el, "top 78%"),
        });

        gsap.from(el.querySelectorAll("[data-sobe]"), {
          opacity: 0,
          y: 18,
          duration: 0.8,
          ease: "power2.out",
          stagger: 0.07,
          scrollTrigger: entrada(el, "top 72%"),
        });

        /* A lâmina NÃO entra animada, de propósito. Ela é a superfície de onde
           o painel 02 tira a própria legibilidade; anime-a e o numeral, o
           rótulo e o resumo passam um segundo invisíveis, escuro sobre
           escuro. A entrada fica por conta das máscaras dos painéis. */

        el.querySelectorAll<HTMLElement>("[data-painel]").forEach((p, i) => {
          gsap.from(p, {
            clipPath: "inset(0% 0% 100% 0%)",
            duration: 1.15,
            delay: 0.18 + i * 0.12,
            ease: "power3.inOut",
            scrollTrigger: entrada(el.querySelector("[data-comparacao]"), "top 84%"),
          });
        });

        /* Um só ScrollTrigger escreve `--pan`; as duas molduras leem a mesma
           variável e nunca dessincronizam. */
        const comparacao = el.querySelector<HTMLElement>("[data-comparacao]");
        if (comparacao) {
          gsap.fromTo(
            comparacao,
            { "--pan": 0 },
            {
              "--pan": 1,
              ease: "none",
              scrollTrigger: { trigger: comparacao, start: "top 72%", end: "bottom 28%", scrub: 0.6 },
            },
          );
        }

        gsap.from(el.querySelectorAll("[data-carimbo] > li"), {
          opacity: 0,
          y: 12,
          duration: 0.7,
          ease: "power2.out",
          stagger: 0.09,
          scrollTrigger: entrada(el.querySelector("[data-carimbo]"), "top 92%"),
        });
      }, el);
    });

    return () => {
      vivo = false;
      ctx?.revert();
    };
  }, [estatico]);

  return (
    <section className={s.secao} ref={raiz} data-cm-section={secao}>
      {/* A grade do projeto, à vista. Doze fios, o do meio um pouco mais
          forte: é nele que a lâmina encosta. */}
      <div className={s.grade} aria-hidden>
        {Array.from({ length: 11 }, (_, i) => (
          <span key={i} className={s.gradeFio} data-coluna-fio data-eixo={i === 5 || undefined} />
        ))}
      </div>

      <div className={s.inner}>
        <header className={s.cabeca}>
          <p className={s.eyebrow} data-sobe>
            <span className={s.losango} aria-hidden />
            {COPY.eyebrow}
          </p>
          <h2 className={s.headline}>
            {/* O espaço entre as linhas não aparece (cada linha é um bloco),
                mas existe no texto: sem ele o título chega ao leitor de tela
                e ao buscador com as palavras coladas. */}
            {HEADLINE_LINHAS.map((l, i) => (
              <Fragment key={l}>
                {i > 0 && " "}
                <span className={s.linha} data-linha>
                  <span>{l}</span>
                </span>
              </Fragment>
            ))}
          </h2>
          <p className={s.subheadline} data-sobe>
            {COPY.subheadline}
          </p>
        </header>
      </div>

      <div className={s.comparacao} data-comparacao>
        {/* Sangra na borda direita: é intervenção na página, não um cartão. */}
        <div className={s.lamina} data-lamina aria-hidden />

        <div className={s.comparacaoInner}>
          {VERSOES.map((v) => (
            <article className={s.painel} key={v.id} data-versao={v.id} data-painel>
              <header className={s.painelCabeca}>
                <span className={s.numeral}>{v.index}</span>
                <span className={s.painelFio} aria-hidden />
                <h3 className={s.painelRotulo}>{v.rotulo}</h3>
              </header>
              <NexaQuadro
                rotulo={`Tela da Nexa Engenharia — ${v.rotulo.toLowerCase()}`}
                className={s.quadro}
              >
                {v.id === "convencional" ? <NexaConvencional /> : <NexaEstrategico />}
              </NexaQuadro>
              <p className={s.painelResumo}>{v.resumo}</p>
            </article>
          ))}
        </div>

        {/* Abaixo de 768px (2026-12-11, tráfego pago): no lugar das duas telas
            inteiras empilhadas, o hero das duas num comparador de arrastar,
            com os dois resumos embaixo. As molduras acima somem por CSS. */}
        <div className={s.celular}>
          <NexaComparador
            rotulos={{ convencional: VERSOES[0].rotulo, estrategico: VERSOES[1].rotulo }}
          />
          <dl className={s.resumos}>
            {VERSOES.map((v) => (
              <div key={v.id}>
                <dt>
                  <span className={s.resumoNumeral}>{v.index}</span> {v.rotulo}
                </dt>
                <dd>{v.resumo}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div className={s.inner}>
        {/* O carimbo da prancha: nomeia as três diferenças e para aí mesmo.
            Sem nota explicativa — a comparação acima já fez o argumento. */}
        <ul className={s.carimbo} data-carimbo>
          {DIFERENCAS.map((d) => (
            <li key={d.id}>
              <span className={s.carimboRotulo}>{d.rotulo}</span>
            </li>
          ))}
        </ul>

        <footer className={s.pe}>
          {/* A primeira frase em cinza, a virada em branco: a frase inteira
              no mesmo tom não teria clímax. */}
          <p className={s.conclusao} data-sobe>
            {CONCLUSAO_LINHAS.map((l, i) => (
              <Fragment key={l}>
                {i > 0 && " "}
                <span data-virada={i > 0 || undefined}>{l}</span>
              </Fragment>
            ))}
          </p>
          <div className={s.acao} data-sobe>
            {/* Primária do sistema de ações: abre o WhatsApp com a mensagem de
                quem já tem site e quer melhorar (WA_LANDING.redesign). */}
            <AcaoWhatsApp id="lp-percepcao" lugar="antes_depois" mensagem="redesign" servico="redesign">
              {COPY.cta}
            </AcaoWhatsApp>
            <p className={s.nota}>{NOTA_CONCEITUAL}</p>
          </div>
        </footer>
      </div>
    </section>
  );
}
