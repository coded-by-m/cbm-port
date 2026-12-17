"use client";

import { useLayoutEffect, useRef, type CSSProperties } from "react";
import { carregarGsap } from "@/lib/gsap-tardio";
import { entrada } from "@/lib/entrada";
import { GOOGLE_MAPS_URL } from "@/lib/contact";
import { FEATURED, SECONDARY, type Voice } from "./voices";
import s from "./editorial-voices.module.css";

/**
 * Seção 02 da landing: depoimentos em composição editorial (V4: V3 com
 * claros em três níveis, branco, off-white quente e cinza suave).
 *
 * Grade de 12 colunas. Título e linha-fina nas colunas 1 a 5; voz principal
 * nas colunas 7 a 12, aberta por uma aspa vermelha grande. Abaixo de uma
 * régua, as duas vozes secundárias dividem a grade ao meio, separadas por um
 * fio vertical no vão; a segunda começa na mesma vertical da principal.
 *
 * O vermelho tem três usos, sempre o mesmo #FB3640: o losango do sobretítulo,
 * a aspa da voz principal e as estrelas. Nada mais leva cor.
 *
 * O HTML já nasce legível: o GSAP só aplica o estado inicial depois de montar
 * e só quando o sistema não pede movimento reduzido. Sem JS, tudo está lá.
 * V1 e V2 estão ao lado, para comparação.
 */
export function EditorialVoices({
  motion = true,
  lightHead = false,
  cena = false,
}: {
  /** `false` desliga as entradas. */
  motion?: boolean;
  /** Variante V5: coluna do título numa lâmina off-white (superfície INK do DS). */
  lightHead?: boolean;
  /**
   * Variante "em cena" (2026-12-10): a mesma composição no mundo da hero
   * escura (`HeroCena`) — fundo, margem e peso dela, sem a lâmina clara, e
   * a escala acompanha a tela acima de 1440px. Tem precedência sobre
   * `lightHead`.
   */
  cena?: boolean;
}) {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el || !motion) return;

    /* O GSAP chega depois da primeira pintura (lib/gsap-tardio.ts). */
    let mm: { revert(): void } | undefined;
    let vivo = true;
    carregarGsap().then(({ gsap }) => {
      if (!vivo) return;
      const m = gsap.matchMedia();
      mm = m;
      m.add("(prefers-reduced-motion: no-preference)", () => {
        el.querySelectorAll<HTMLElement>("[data-ev-group]").forEach((group) => {
          const rules = group.querySelectorAll("[data-ev-rule]");
          const marks = group.querySelectorAll("[data-ev-mark]");
          const blocks = group.querySelectorAll("[data-ev-block]");
          const stars = group.querySelectorAll("[data-ev-star]");
          /* 2026-12-11 (tráfego pago): a entrada inteira cabe em 300ms e
             dispara 15% de tela ANTES de o grupo aparecer (o equivalente a
             um rootMargin positivo). Antes eram ~1,3s a partir de 86% da
             tela: quem rola rápido via os depoimentos ainda apagados. */
          const tl = gsap.timeline({
            scrollTrigger: entrada(group, "top 115%"),
            defaults: { clearProps: "transform,opacity", duration: 0.3, ease: "power2.out" },
          });
          // Régua desenha da esquerda, a aspa sobe, o texto chega junto, e as
          // estrelas acendem em sequência curta: tudo termina em 0,3s.
          if (rules.length) {
            tl.from(rules, { scaleX: 0, transformOrigin: "left center" }, 0);
          }
          if (marks.length) {
            tl.from(marks, { yPercent: 25, opacity: 0 }, 0);
          }
          tl.from(blocks, { y: 10, opacity: 0, duration: 0.24, stagger: 0.015 }, 0);
          if (stars.length) {
            tl.from(stars, { scale: 0.5, opacity: 0, transformOrigin: "50% 50%", duration: 0.2, stagger: 0.01 }, 0);
          }
        });
      });
    });

    return () => {
      vivo = false;
      mm?.revert();
    };
  }, [motion]);

  return (
    <section
      ref={root}
      className={cena ? `${s.section} ${s.cena}` : lightHead ? `${s.section} ${s.lightHead}` : s.section}
      aria-labelledby="depoimentos-titulo" data-cm-section="testimonials">
      <div className={s.inner}>
        <div className={s.top} data-ev-group>
          <header className={s.head}>
            <div>
              <p className={s.eyebrow} data-ev-block>
                <span className={s.diamond} aria-hidden />
                Depoimentos
              </p>
              <h2 id="depoimentos-titulo" className={s.headline} data-ev-block>
                A experiência de quem já construiu com a gente.
              </h2>
            </div>
            <div className={s.standfirst} data-ev-block>
              <p>Avaliações publicadas no Google, reproduzidas como foram escritas.</p>
              <GoogleReviews />
            </div>
          </header>

          <figure className={s.featured}>
            <div>
              <span className={s.markLarge} data-ev-mark aria-hidden>
                “
              </span>
              <blockquote className={s.quoteLarge} data-ev-block>
                <p>
                  <Emphasized voice={FEATURED} />
                </p>
              </blockquote>
            </div>
            <figcaption className={s.creditRow} data-ev-block>
              <Credit voice={FEATURED} />
              <Rating value={FEATURED.rating} />
            </figcaption>
          </figure>
        </div>

        <div className={s.columns} data-ev-group>
          <span className={s.rule} data-ev-rule aria-hidden />
          {SECONDARY.map((v) => (
            <figure key={v.client} className={s.secondary}>
              {cena && <span className={s.mobileMark} aria-hidden>“</span>}
              <Rating value={v.rating} />
              <blockquote className={s.quote} data-ev-block>
                <p><span className={s.punctuation}>“</span>{v.quote}<span className={s.punctuation}>”</span></p>
              </blockquote>
              <figcaption className={s.creditFoot} data-ev-block>
                <Credit voice={v} />
              </figcaption>
            </figure>
          ))}
        </div>
        {cena && <GoogleReviews mobile />}
      </div>
    </section>
  );
}

function GoogleReviews({ mobile = false }: { mobile?: boolean }) {
  return (
    <a
      className={mobile ? s.mobileLink : s.verTodas}
      href={GOOGLE_MAPS_URL}
      target="_blank"
      rel="noopener noreferrer"
      data-cm-cta="lp-depoimentos-google"
      data-cm-place="depoimentos">
      {mobile ? "Ver avaliações no Google" : "Ver todas as avaliações no Google"}
      {mobile && (
        <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden>
          <path d="M4 16 16 4M4 4h12v12" stroke="currentColor" strokeWidth="2" />
        </svg>
      )}
      <span className={s.sr}> (abre em outra aba)</span>
    </a>
  );
}

/** O texto original, com o trecho de `emphasis` em tom pleno. */
function Emphasized({ voice }: { voice: Voice }) {
  const { quote, emphasis } = voice;
  const at = emphasis ? quote.indexOf(emphasis) : -1;
  if (!emphasis || at < 0) return <>{quote}</>;
  return (
    <>
      <span className={s.lead}>{quote.slice(0, at)}</span>
      <span className={s.payoff}>{emphasis}</span>
      {quote.slice(at + emphasis.length)}
    </>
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
              "--logo-w": Math.round(logo.height * logo.ratio),
              "--logo-h": logo.height,
            } as CSSProperties
          }
        />
      )}
      <span className={s.who}>
        <span className={s.name}>
          {voice.person ?? voice.client}
          {voice.person && <span className={s.org}><span className={s.separator}> · </span>{voice.client}</span>}
        </span>
        <span className={s.source}>{voice.source}</span>
      </span>
    </span>
  );
}

/** Estrelas no vermelho da marca e a nota escrita ao lado. */
function Rating({ value }: { value: number }) {
  return (
    <span className={s.rating} role="img" aria-label={`Nota ${value} de 5`}>
      <span className={s.stars}>
        {Array.from({ length: 5 }, (_, i) => (
          <svg key={i} viewBox="0 0 12 12" aria-hidden data-ev-star data-on={i < value || undefined}>
            <path d="M6 .6l1.62 3.5 3.83.42-2.85 2.6.8 3.78L6 8.98 2.6 10.9l.8-3.78L.55 4.52l3.83-.42z" />
          </svg>
        ))}
      </span>
      <span className={s.score} aria-hidden>
        {value.toFixed(1).replace(".", ",")}
      </span>
    </span>
  );
}
