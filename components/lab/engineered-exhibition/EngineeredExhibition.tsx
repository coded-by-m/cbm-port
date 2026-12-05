"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FillButton } from "@/components/ui/FillButton";
import { TriArrow } from "@/components/ui/TriArrow";
import { waLink } from "@/lib/contact";
import { COPY, INDEX, MACHADO, NORD, ZION, type Clip, type Media, type Project } from "./projects";
import s from "./engineered-exhibition.module.css";

const WA = waLink("Olá! Quero solicitar um orçamento de site com a Coded by M.");
const REDUCED = "(prefers-reduced-motion: reduce)";

/**
 * Seção 03 da landing: portfólio em exposição editorial ("Featured
 * Exhibition"). Mesma grade de 12 colunas, superfície e réguas da seção de
 * depoimentos.
 *
 * - 01 Machado: palco preto (a superfície do próprio site) na largura toda,
 *   com a vitrine das linhas em vídeo. No celular, os painéis de cada linha.
 * - 02 Nord Arch: superfície mineral off-white, impressões sobrepostas como
 *   numa prancha de arquitetura; a tela do computador ganha vida em vídeo.
 * - 03 Zion: computador e celular na mesma linha de base; o celular rola.
 *
 * Só um vídeo toca por vez (o mais visível, com pelo menos metade na tela),
 * nada toca fora da viewport nem com a aba escondida, e nada toca com
 * movimento reduzido: aí ficam os posters. Os vídeos têm `preload="none"`.
 */
export function EngineeredExhibition({ motion = true }: { /** `false` desliga entradas e vídeos. */ motion?: boolean }) {
  const root = useRef<HTMLElement>(null);
  useExclusivePlayback(root, motion);
  useReveal(root, motion);

  return (
    <section ref={root} className={s.section} aria-labelledby="projetos-titulo" data-cm-section="portfolio">
      <div className={s.inner}>
        <header className={s.head} data-ex-group>
          <div className={s.headMain}>
            <p className={s.eyebrow} data-ex-text>
              <span className={s.diamond} aria-hidden />
              {COPY.eyebrow}
            </p>
            <h2 id="projetos-titulo" className={s.headline} data-ex-text>
              {COPY.headline}
            </h2>
          </div>
          {/* No desktop é uma coluna à direita; abaixo de 1024px vira uma
              fileira sob o título. Some nunca: é o que dá o ar de catálogo. */}
          <nav className={s.index} aria-label="Projetos desta seção" data-ex-text>
            <ol>
              {INDEX.map((p) => (
                <li key={p.id}>
                  <a href={`#${p.id}`}>
                    <span className={s.indexNum}>{p.index}</span>
                    <span className={s.indexName}>{p.name}</span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>
          <span className={s.rule} data-ex-rule aria-hidden />
        </header>

        {/* 01 — Machado */}
        <article id={MACHADO.id} className={s.feature} data-ex-group>
          <StageLink project={MACHADO} className={`${s.stage} ${s.stageMachado}`}>
            <div className={s.machadoFrame}>
              <ClipFrame clip={MACHADO.clip} className={s.fill} eager />
            </div>
            <LineCycle lines={MACHADO.lines} enabled={motion} />
          </StageLink>
          <Caption project={MACHADO} wide />
        </article>

        <div className={s.pair}>
          {/* 02 — Nord Arch */}
          <article id={NORD.id} className={s.half} data-ex-group>
            <StageLink project={NORD} className={`${s.stage} ${s.stageNord}`}>
              <div className={`${s.print} ${s.nordDesk}`}>
                <ClipFrame clip={NORD.clip} className={s.fill} />
              </div>
              <div className={`${s.print} ${s.printMobile} ${s.nordMob}`}>
                <Img media={NORD.mobile} className={s.fill} />
              </div>
            </StageLink>
            <Caption project={NORD} />
          </article>

          {/* 03 — Zion */}
          <article id={ZION.id} className={s.half} data-ex-group>
            <StageLink project={ZION} className={`${s.stage} ${s.stageZion}`}>
              <div className={`${s.print} ${s.zionDesk}`}>
                <Img media={ZION.desktop} className={s.fill} />
              </div>
              <div className={`${s.print} ${s.printMobile} ${s.zionMob}`}>
                <ClipFrame clip={ZION.clip} className={s.fill} />
              </div>
            </StageLink>
            <Caption project={ZION} />
          </article>
        </div>

        <footer className={s.ctaRow} data-ex-group>
          <span className={s.rule} data-ex-rule aria-hidden />
          <div className={s.ctas} data-ex-text>
            <FillButton href={WA} target="_blank" size="lg" data-cm-role="primary-cta" data-cm-id="portfolio-orcamento">
              {COPY.ctaPrimary}
            </FillButton>
            <a href="/projetos" className={`site-link-underline ${s.more}`} data-cm-role="secondary-cta" data-cm-id="portfolio-todos">
              {COPY.ctaSecondary}
              <span aria-hidden className={s.moreArrow}>
                <TriArrow dir="right" />
              </span>
            </a>
          </div>
        </footer>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */

function Caption({
  project,
  wide = false,
}: {
  project: Project;
  wide?: boolean;
}) {
  return (
    <div className={wide ? s.captionWide : s.caption}>
      <div className={s.title} data-ex-text>
        <span className={s.num}>{project.index}</span>
        <h3 className={wide ? s.nameLarge : s.name}>{project.name}</h3>
        <p className={s.category}>{project.category}</p>
        {/* O endereço é a prova — dá para conferir — e é o único ponto de
            foco do projeto: texto de link que já diz para onde leva. */}
        {project.site && (
          <p className={s.site}>
            <a href={href(project)} className={s.siteLink} {...OPEN} {...cm(project)}>
              {project.site}
              <span aria-hidden className={s.siteArrow}>
                <TriArrow dir="up-right" />
              </span>
              <span className="sr-only"> (abre o site em nova aba)</span>
            </a>
          </p>
        )}
      </div>
      <p className={s.desc} data-ex-text>
        {project.description}
      </p>
    </div>
  );
}

const OPEN = { target: "_blank", rel: "noopener noreferrer" } as const;

const href = (p: Project) => `https://${p.site}`;

/** `data-cm-project` basta: o listener global em Analytics.tsx emite o evento. */
const cm = (p: Project) => ({ "data-cm-project": p.slug, "data-cm-id": `lp-projeto-${p.slug}` });

/**
 * O palco repete o link da legenda, porque é nele que a pessoa clica. Fora da
 * ordem de foco e da árvore de acessibilidade: para o leitor de tela o projeto
 * tem um link só, o do nome.
 */
function StageLink({ project, children, className }: { project: Project; children: React.ReactNode; className: string }) {
  if (!project.site) return <div className={className} data-ex-media>{children}</div>;
  return (
    <a href={href(project)} className={className} data-ex-media tabIndex={-1} aria-hidden {...OPEN} {...cm(project)}>
      {children}
    </a>
  );
}

function Img({ media, className, eager = false }: { media: Media; className?: string; eager?: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={media.src}
      width={media.width}
      height={media.height}
      alt={media.alt}
      // A entrada abre o palco com clip-path: se a imagem ainda não chegou, a
      // revelação roda sobre um palco vazio. A primeira peça não espera.
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : undefined}
      decoding="async"
      className={className}
    />
  );
}

/** Poster por cima do vídeo; some quando o vídeo de fato começa a tocar. */
function ClipFrame({ clip, className, eager = false }: { clip: Clip; className?: string; eager?: boolean }) {
  return (
    <div className={s.clip} data-ex-clip>
      <video
        className={className}
        src={clip.video}
        muted
        playsInline
        preload="none"
        aria-hidden
        tabIndex={-1}
        data-ex-video
      />
      <Img media={clip.poster} className={`${className ?? ""} ${s.poster}`} eager={eager} />
    </div>
  );
}

/** Celular: as três linhas da Machado se revezam enquanto o palco está na tela. */
function LineCycle({ lines, enabled }: { lines: Media[]; enabled: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled || window.matchMedia(REDUCED).matches) return;
    let timer: number | undefined;
    const io = new IntersectionObserver(
      ([e]) => {
        window.clearInterval(timer);
        if (e.isIntersecting) timer = window.setInterval(() => setActive((i) => (i + 1) % lines.length), 2600);
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearInterval(timer);
    };
  }, [enabled, lines.length]);

  return (
    <div ref={ref} className={s.cycle}>
      {lines.map((m, i) => (
        <span key={m.src} className={s.cycleItem} data-on={i === active || undefined} aria-hidden={i !== active}>
          <Img media={m} className={s.fill} />
        </span>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */

/**
 * Toca um vídeo por vez, entre os que estão pelo menos metade na tela. Quando
 * dois dividem a tela (Nord e Zion, lado a lado no desktop), eles se revezam:
 * cada um toca uma volta inteira e passa a vez. Sozinho na tela, repete.
 */
function useExclusivePlayback(root: React.RefObject<HTMLElement>, enabled: boolean) {
  useEffect(() => {
    const el = root.current;
    if (!el || !enabled || window.matchMedia(REDUCED).matches) return;
    const videos = Array.from(el.querySelectorAll<HTMLVideoElement>("[data-ex-video]"));
    let current: HTMLVideoElement | null = null;

    const onPlaying = (e: Event) => (e.currentTarget as HTMLElement).parentElement?.setAttribute("data-playing", "");

    // Área na tela medida pela geometria, não pelo observer: durante a
    // revelação (clip-path) o observer vê o palco parcialmente cortado e daria
    // a vez a quem aparece primeiro, não a quem é maior.
    const visibleArea = (v: HTMLVideoElement) => {
      const r = v.getBoundingClientRect();
      const w = Math.min(r.right, window.innerWidth) - Math.max(r.left, 0);
      const h = Math.min(r.bottom, window.innerHeight) - Math.max(r.top, 0);
      return w > 0 && h > 0 ? w * h : 0;
    };
    // Escondido por breakpoint (display: none) não concorre.
    const eligible = () =>
      document.hidden
        ? []
        : videos.filter((v) => {
            if (v.offsetParent === null) return false;
            const r = v.getBoundingClientRect();
            return visibleArea(v) >= 0.5 * r.width * r.height;
          });

    const switchTo = (next: HTMLVideoElement | null) => {
      if (next === current) return;
      current?.pause();
      current = next;
      if (next) {
        if (next.ended) next.currentTime = 0;
        next.play().catch(() => {});
      }
    };

    const pick = () => {
      const list = eligible();
      if (current && list.includes(current)) return;
      // O de maior área visível entra primeiro.
      switchTo(list.sort((a, b) => visibleArea(b) - visibleArea(a))[0] ?? null);
    };

    // Fim da volta: passa a vez ao próximo da tela, na ordem do documento.
    const onEnded = (e: Event) => {
      const done = e.currentTarget as HTMLVideoElement;
      if (done !== current) return;
      const list = eligible();
      const others = list.filter((v) => v !== done);
      if (!others.length) {
        done.currentTime = 0;
        done.play().catch(() => {});
        return;
      }
      const after = others.find((v) => videos.indexOf(v) > videos.indexOf(done));
      switchTo(after ?? others[0]);
    };

    videos.forEach((v) => {
      v.addEventListener("playing", onPlaying);
      v.addEventListener("ended", onEnded);
    });

    // O observer só avisa quando algo muda; quem decide é a geometria.
    const io = new IntersectionObserver(pick, { threshold: [0, 0.25, 0.5, 0.75, 1] });
    videos.forEach((v) => io.observe(v));
    const onVisibility = () => {
      if (document.hidden) {
        current?.pause();
        current = null;
      } else pick();
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      videos.forEach((v) => {
        v.removeEventListener("playing", onPlaying);
        v.removeEventListener("ended", onEnded);
        v.pause();
      });
    };
  }, [root, enabled]);
}

/** Revelação editorial: régua desenha, a mídia abre de baixo para cima, o texto chega. */
function useReveal(root: React.RefObject<HTMLElement>, enabled: boolean) {
  useLayoutEffect(() => {
    const el = root.current;
    if (!el || !enabled) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      el.querySelectorAll<HTMLElement>("[data-ex-group]").forEach((group) => {
        const rules = group.querySelectorAll("[data-ex-rule]");
        const media = group.querySelectorAll<HTMLElement>("[data-ex-media]");
        const texts = group.querySelectorAll("[data-ex-text]");
        const tl = gsap.timeline({
          scrollTrigger: { trigger: group, start: "top 85%", once: true },
          defaults: { clearProps: "transform,opacity,clipPath" },
        });
        if (rules.length) tl.from(rules, { scaleX: 0, transformOrigin: "left center", duration: 1.1, ease: "expo.out" }, 0);
        media.forEach((m) => {
          tl.from(m, { clipPath: "inset(100% 0% 0% 0%)", duration: 1.15, ease: "expo.inOut" }, 0).from(
            m.children,
            { scale: 1.06, duration: 1.6, ease: "expo.out" },
            0.15,
          );
        });
        if (texts.length) {
          tl.from(texts, { y: 14, opacity: 0, duration: 0.8, ease: "power3.out", stagger: 0.08 }, media.length ? 0.55 : 0.1);
        }
      });
    });
    return () => mm.revert();
  }, [root, enabled]);
}
