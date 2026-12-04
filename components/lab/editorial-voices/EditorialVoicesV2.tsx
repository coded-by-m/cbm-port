"use client";

import { useLayoutEffect, useRef, type CSSProperties } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FEATURED, SECONDARY, type Voice } from "./voices";
import s from "./editorial-voices-v2.module.css";

/**
 * V2 (2026-12-04), guardada para comparação. Substituída pela V3.
 *
 * Seção 02 da landing: depoimentos em composição editorial (V2).
 *
 * Grade de 12 colunas. Título nas colunas 1 a 5, voz principal nas colunas
 * 7 a 12; abaixo de uma régua, as duas vozes secundárias dividem a grade ao
 * meio, e a segunda começa na mesma vertical da voz principal.
 *
 * O vermelho aparece duas vezes: o losango do sobretítulo e a aspa de
 * abertura da voz principal. Logotipos em uma cor só, por máscara.
 *
 * O HTML já nasce legível: o GSAP só aplica o estado inicial depois de montar
 * e só quando o sistema não pede movimento reduzido. Sem JS, tudo está lá.
 * A V1 está em `EditorialVoicesV1.tsx`, para comparação.
 */
export function EditorialVoicesV2({ motion = true }: { /** `false` desliga as entradas. */ motion?: boolean }) {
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
          scrollTrigger: { trigger: group, start: "top 86%", once: true },
          defaults: { clearProps: "transform,opacity" },
        });
        // A régua se desenha da esquerda; o texto chega logo atrás dela.
        if (rules.length) {
          tl.from(rules, { scaleX: 0, transformOrigin: "left center", duration: 1.1, ease: "expo.out" });
        }
        tl.from(
          blocks,
          { y: 14, opacity: 0, duration: 0.8, ease: "power3.out", stagger: 0.08 },
          rules.length ? 0.15 : 0,
        );
      });
    });
    return () => mm.revert();
  }, [motion]);

  return (
    <section ref={root} className={s.section} aria-labelledby="depoimentos-titulo" data-cm-section="testimonials">
      <div className={s.inner}>
        <div className={s.top} data-ev-group>
          <header className={s.head}>
            <p className={s.eyebrow} data-ev-block>
              <span className={s.diamond} aria-hidden />
              Depoimentos
            </p>
            <h2 id="depoimentos-titulo" className={s.headline} data-ev-block>
              A experiência de quem já construiu com a gente.
            </h2>
          </header>

          <figure className={s.featured}>
            <blockquote className={s.quoteLarge} data-ev-block>
              <p>
                <span className={s.markSignal} aria-hidden>
                  “
                </span>
                {FEATURED.quote}
              </p>
            </blockquote>
            <figcaption className={s.byline} data-ev-block>
              <Credit voice={FEATURED} />
              <Stars value={FEATURED.rating} />
            </figcaption>
          </figure>
        </div>

        <div className={s.columns} data-ev-group>
          <span className={s.rule} data-ev-rule aria-hidden />
          {SECONDARY.map((v) => (
            <figure key={v.client} className={s.secondary} data-ev-block>
              <blockquote className={s.quote}>
                <p>“{v.quote}”</p>
              </blockquote>
              <figcaption className={s.byline}>
                <Credit voice={v} />
                <Stars value={v.rating} />
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Logotipo, quem assina e onde a avaliação foi publicada. */
function Credit({ voice }: { voice: Voice }) {
  const { logo } = voice;
  return (
    <span className={s.credit}>
      {logo && (
        <span
          className={s.logo}
          role="img"
          aria-label={`Logotipo ${voice.client}`}
          style={
            {
              "--logo": `url(${logo.src})`,
              width: Math.round(logo.height * logo.ratio),
              height: logo.height,
            } as CSSProperties
          }
        />
      )}
      <span className={s.who}>
        <span className={s.name}>{voice.person ?? voice.client}</span>
        <span className={s.source}>{voice.person ? `${voice.client} · ${voice.source}` : voice.source}</span>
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
