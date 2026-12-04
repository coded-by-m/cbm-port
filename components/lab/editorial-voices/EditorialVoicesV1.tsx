"use client";

import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FEATURED, SECONDARY, type Voice } from "./voices";
import s from "./editorial-voices-v1.module.css";

/**
 * V1 (2026-12-04), guardada para comparação: escala de manchete, muito ar.
 * Substituída pela V2 em `EditorialVoices.tsx`.
 *
 * Seção 02 da landing: depoimentos em composição editorial.
 *
 * Uma voz em escala de manchete, duas em colunas abaixo, réguas finas no
 * lugar de cards. O vermelho aparece duas vezes: o losango do sobretítulo e
 * a aspa de abertura da voz principal.
 *
 * O HTML já nasce legível: o GSAP só aplica o estado inicial depois de montar
 * e só quando o sistema não pede movimento reduzido. Sem JS, tudo está lá.
 */
export function EditorialVoicesV1({ motion = true }: { /** `false` desliga as entradas. */ motion?: boolean }) {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el || !motion) return;
    gsap.registerPlugin(ScrollTrigger);

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      el.querySelectorAll<HTMLElement>("[data-ev-group]").forEach((group) => {
        const rules = group.querySelectorAll("[data-ev-rule]");
        const blocks = group.querySelectorAll("[data-ev-block]");
        const tl = gsap.timeline({
          scrollTrigger: { trigger: group, start: "top 84%", once: true },
          defaults: { clearProps: "transform,opacity" },
        });
        // A régua se desenha da esquerda; o texto chega logo atrás dela.
        if (rules.length) {
          tl.from(rules, {
            scaleX: 0,
            transformOrigin: "left center",
            duration: 1.2,
            ease: "expo.out",
            stagger: 0.12,
          });
        }
        tl.from(
          blocks,
          { y: 22, opacity: 0, duration: 0.9, ease: "power3.out", stagger: 0.09 },
          rules.length ? 0.18 : 0,
        );
      });
    });
    return () => mm.revert();
  }, [motion]);

  return (
    <section
      ref={root}
      className={s.section}
      aria-labelledby="depoimentos-titulo"
      data-cm-section="testimonials"
    >
      <div className={s.inner}>
        <header className={s.head} data-ev-group>
          <p className={s.eyebrow} data-ev-block>
            <span className={s.diamond} aria-hidden />
            Depoimentos
          </p>
          <h2 id="depoimentos-titulo" className={s.headline} data-ev-block>
            A experiência de quem já construiu com a gente.
          </h2>
        </header>

        <figure className={s.featured} data-ev-group>
          <span className={s.rule} data-ev-rule aria-hidden />
          <blockquote className={s.quoteLarge} data-ev-block>
            <p>
              <span className={s.markSignal} aria-hidden>
                “
              </span>
              {FEATURED.quote}
            </p>
          </blockquote>
          <figcaption className={s.bylineLarge} data-ev-block>
            <Signature voice={FEATURED} />
            <Stars value={FEATURED.rating} />
          </figcaption>
        </figure>

        <div className={s.columns} data-ev-group>
          <span className={s.rule} data-ev-rule aria-hidden />
          {SECONDARY.map((v) => (
            <figure key={v.client} className={s.secondary} data-ev-block>
              <Stars value={v.rating} />
              <blockquote className={s.quote}>
                <p>“{v.quote}”</p>
              </blockquote>
              <figcaption>
                <Signature voice={v} />
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Quem assina e onde a avaliação foi publicada. */
function Signature({ voice }: { voice: Voice }) {
  return (
    <span className={s.signature}>
      <span className={s.name}>{voice.person ?? voice.client}</span>
      <span className={s.source}>
        {voice.person ? `${voice.client} · ${voice.source}` : voice.source}
      </span>
    </span>
  );
}

/** Estrelas monocromáticas, com a nota lida por extenso. */
function Stars({ value }: { value: number }) {
  return (
    <span className={s.stars} role="img" aria-label={`Nota ${value} de 5`}>
      {Array.from({ length: 5 }, (_, i) => (
        <svg key={i} viewBox="0 0 12 12" width="11" height="11" aria-hidden data-on={i < value || undefined}>
          <path d="M6 .6l1.62 3.5 3.83.42-2.85 2.6.8 3.78L6 8.98 2.6 10.9l.8-3.78L.55 4.52l3.83-.42z" />
        </svg>
      ))}
    </span>
  );
}
