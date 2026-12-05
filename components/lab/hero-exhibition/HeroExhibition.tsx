"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { HERO } from "@/data/home";
import { waLink } from "@/lib/contact";
import { FillButton } from "@/components/ui/FillButton";
import { TriArrow } from "@/components/ui/TriArrow";
import {
  ACT_END,
  CAPTIONS,
  CHOREOGRAPHY,
  PIECES,
  SESSION_KEY,
  type Breakpoint,
  type PieceId,
  type Pose,
  type Variant,
} from "./choreography";
import s from "./hero-exhibition.module.css";

const WA = waLink("Olá! Quero iniciar um projeto com a Coded by M.");
const MOBILE_QUERY = "(max-width: 899px)";

export interface HeroExhibitionProps {
  variant: Variant;
  /** Congela no fim de um ato (screenshots do laboratório). */
  freeze?: 1 | 2 | 3;
  /** Na home: quem já viu a sequência nesta sessão recebe o estado final. */
  respectSession?: boolean;
}

/**
 * Script que roda no parse do HTML, antes da hidratação: se a sequência vai
 * tocar, esconde as peças para o estado final do SSR não piscar antes do
 * ato 1. Se o JS da página falhar, o CSS devolve as peças sozinho (failsafe).
 */
function armScript(respectSession: boolean, freeze: number | undefined): string {
  if (freeze) return "";
  return `(function(){try{var st=document.currentScript.previousElementSibling;if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;${
    respectSession ? `if(sessionStorage.getItem('${SESSION_KEY}'))return;` : ""
  }st.setAttribute('data-armed','');}catch(e){}})();`;
}

/**
 * Pose final (ato 3) como variáveis CSS, desktop e mobile: é o que o SSR
 * desenha. Sem JS, com reduced-motion ou antes da hidratação, a hero já está
 * composta; o GSAP assume a partir daí.
 */
function finalVars(variant: Variant, id: PieceId, base: Record<Breakpoint, number>): React.CSSProperties {
  const out: Record<string, string | number> = {};
  for (const [bp, k] of [["desktop", "d"], ["mobile", "m"]] as const) {
    const p = CHOREOGRAPHY[variant][bp].acts[2][id];
    const flat = variant === "editorial";
    out[`--x${k}`] = p.x;
    out[`--y${k}`] = p.y;
    out[`--w${k}`] = base[bp];
    out[`--s${k}`] = p.s;
    out[`--rx${k}`] = p.rx ?? 0;
    out[`--ry${k}`] = p.ry ?? 0;
    out[`--z${k}`] = flat ? 0 : (p.z ?? 0);
    out[`--zi${k}`] = p.zi ?? 1;
  }
  return out as React.CSSProperties;
}

/**
 * Hero "Digital Exhibition": a Machado em exibição (ato 1), a coleção se abre
 * com até três peças (ato 2) e se resolve numa composição final (ato 3).
 *
 * O texto e o CTA são HTML comum, visíveis desde o primeiro quadro e
 * independentes da animação. O estado final é o que o SSR entrega: sem JS,
 * com reduced-motion ou numa segunda visita, a hero já nasce composta.
 */
export function HeroExhibition({ variant, freeze, respectSession = false }: HeroExhibitionProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const groupRef = useRef<HTMLDivElement>(null);
  const capRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const stage = stageRef.current;
    const group = groupRef.current;
    const capBox = capRef.current;
    if (!stage || !group || !capBox) return;

    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let seen = false;
    try {
      seen = respectSession && sessionStorage.getItem(SESSION_KEY) === "1";
    } catch {}
    const skip = reduced || seen;

    const pieceEl = (id: PieceId) => stage.querySelector<HTMLElement>(`[data-piece="${id}"]`)!;
    const clipEl = (id: PieceId) => stage.querySelector<HTMLElement>(`[data-clip="${id}"]`)!;
    const tags = stage.querySelectorAll<HTMLElement>("[data-tag]");
    const caps = capBox.querySelectorAll<HTMLElement>("[data-cap]");

    let tl: gsap.core.Timeline | null = null;
    let ambient: (() => void) | null = null;

    const build = (at: number) => {
      tl?.kill();
      const bp: Breakpoint = matchMedia(MOBILE_QUERY).matches ? "mobile" : "desktop";
      const ch = CHOREOGRAPHY[variant][bp];
      const W = stage.clientWidth;
      const H = stage.clientHeight;
      const flat = variant === "editorial";

      const vars = (p: Pose): gsap.TweenVars => ({
        x: p.x * W,
        y: p.y * H,
        scale: p.s,
        rotationX: p.rx ?? 0,
        rotationY: p.ry ?? 0,
        z: flat ? 0 : (p.z ?? 0),
        opacity: p.o ?? 1,
        zIndex: p.zi ?? 1,
      });

      for (const piece of PIECES) {
        const el = pieceEl(piece.id);
        gsap.set(el, { left: 0, top: 0, width: piece.base[bp] * W, xPercent: -50, yPercent: -50, ...vars(ch.from[piece.id]) });
        gsap.set(clipEl(piece.id), { clipPath: "inset(0% 0% 0% 0%)" });
        /* Rótulo do lado de dentro do palco: peça à direita, rótulo alinhado à direita. */
        const right = ch.acts[1][piece.id].x > 0.6 && bp === "mobile";
        const tag = el.querySelector<HTMLElement>("[data-tag]");
        if (tag) gsap.set(tag, right ? { left: "auto", right: 0 } : { left: 0, right: "auto" });
      }
      gsap.set(tags, { opacity: 0 });
      gsap.set(caps, { opacity: (i) => (i === 0 ? 1 : 0) });
      gsap.set(group, { x: 0, y: 0, rotationX: 0, rotationY: 0 });

      const t = gsap.timeline({ paused: true, defaults: { ease: "power3.inOut" } });

      /* Ato 1: a peça entra em exibição. */
      if (flat) {
        t.fromTo(clipEl("main"), { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.15, ease: "power3.out" }, 0.15);
        t.to(pieceEl("main"), { ...vars(ch.acts[0].main), duration: 1.45, ease: "power3.out" }, 0.15);
      } else {
        t.to(pieceEl("main"), { ...vars(ch.acts[0].main), duration: 1.5, ease: "expo.out" }, 0.1);
      }

      /* Ato 2: a coleção se abre. */
      const a2 = ACT_END[0] + 0.35;
      t.to(pieceEl("main"), { ...vars(ch.acts[1].main), duration: 1.2 }, a2);
      t.to(pieceEl("second"), { ...vars(ch.acts[1].second), duration: 1.15, ease: "power3.out" }, a2 + 0.15);
      t.to(pieceEl("phone"), { ...vars(ch.acts[1].phone), duration: 1.05, ease: "power3.out" }, a2 + 0.3);
      if (flat) {
        t.fromTo(clipEl("second"), { clipPath: "inset(0% 0% 0% 100%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1, ease: "power3.out" }, a2 + 0.15);
        t.fromTo(clipEl("phone"), { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.95, ease: "power3.out" }, a2 + 0.3);
        t.to(tags, { opacity: 1, duration: 0.5, stagger: 0.08, ease: "power2.out" }, a2 + 0.7);
      }
      t.to(caps[0], { opacity: 0, duration: 0.3, ease: "power1.in" }, a2);
      t.to(caps[1], { opacity: 1, duration: 0.45, ease: "power2.out" }, a2 + 0.3);

      /* Ato 3: a composição se resolve; a Machado volta a ser a protagonista. */
      const a3 = ACT_END[1] + 0.3;
      (["main", "phone", "second"] as const).forEach((id, i) => {
        t.to(pieceEl(id), { ...vars(ch.acts[2][id]), duration: 1.3 }, a3 + i * 0.06);
      });
      if (flat) t.to(tags, { opacity: 0, duration: 0.35, ease: "power1.in" }, a3);
      t.to(caps[1], { opacity: 0, duration: 0.3, ease: "power1.in" }, a3);
      t.to(caps[2], { opacity: 1, duration: 0.45, ease: "power2.out" }, a3 + 0.4);

      t.eventCallback("onComplete", () => {
        if (respectSession) {
          try {
            sessionStorage.setItem(SESSION_KEY, "1");
          } catch {}
        }
        startAmbient();
      });

      tl = t;
      stage.removeAttribute("data-armed");
      t.seek(at, false);
      if (at < t.duration() && !freeze) t.play();
      if (at >= t.duration()) startAmbient();
    };

    /* Depois da sequência: só o cursor inclina o conjunto, muito pouco. */
    const startAmbient = () => {
      if (ambient || reduced || freeze || !matchMedia("(pointer: fine)").matches) return;
      const flat = variant === "editorial";
      const qa = gsap.quickTo(group, flat ? "x" : "rotationY", { duration: 1.2, ease: "power2.out" });
      const qb = gsap.quickTo(group, flat ? "y" : "rotationX", { duration: 1.2, ease: "power2.out" });
      const section = stage.closest("section") ?? stage;
      const onMove = (e: PointerEvent) => {
        const r = section.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - 0.5;
        const ny = (e.clientY - r.top) / r.height - 0.5;
        if (flat) {
          qa(nx * 10);
          qb(ny * 8);
        } else {
          qa(nx * 3);
          qb(-ny * 2);
        }
      };
      section.addEventListener("pointermove", onMove as EventListener);
      ambient = () => section.removeEventListener("pointermove", onMove as EventListener);
    };

    const freezeAt = freeze ? ACT_END[freeze - 1] : undefined;
    build(freezeAt ?? (skip ? Infinity : 0));
    if (skip && !freeze) {
      tl!.progress(1);
    }

    /* Redimensionou: refaz as poses no tamanho novo, no mesmo instante. */
    let lastW = stage.clientWidth;
    let lastH = stage.clientHeight;
    const ro = new ResizeObserver(() => {
      if (Math.abs(stage.clientWidth - lastW) < 2 && Math.abs(stage.clientHeight - lastH) < 2) return;
      lastW = stage.clientWidth;
      lastH = stage.clientHeight;
      const at = tl ? tl.time() : Infinity;
      const done = tl ? tl.progress() >= 1 : true;
      build(done ? Infinity : at);
      if (done) tl!.progress(1);
    });
    ro.observe(stage);

    return () => {
      ro.disconnect();
      ambient?.();
      tl?.kill();
    };
  }, [variant, freeze, respectSession]);

  return (
    <section id="top" data-cm-section="hero" data-variant={variant} className={s.hero}>
      <div className={s.inner}>
        <div className={`${s.rule} ${s.ruleTop}`}>
          <span className={s.meta}>{HERO.eyebrow}</span>
          <span className={s.meta}>{HERO.meta}</span>
        </div>

        <div className={s.body}>
          <div className={s.copy}>
            <h1 className={s.lead}>{HERO.lead}</h1>
            <p className={s.headline}>{HERO.headline}</p>
            <p className={s.sub}>{HERO.sub}</p>
            <div className={s.ctas}>
              <FillButton
                href={WA}
                target="_blank"
                size="lg"
                data-cm-role="whatsapp"
                data-cm-id="hero-whatsapp"
              >
                {HERO.ctaPrimary}
              </FillButton>
              <a href="#projetos" className={s.link} data-cm-role="primary-cta" data-cm-id="hero-projects">
                {HERO.ctaSecondary}
                <TriArrow />
              </a>
            </div>
          </div>

          <div ref={stageRef} className={s.stage} aria-label="Projetos em exibição" role="group">
            <div ref={groupRef} className={s.group}>
              {PIECES.map((p) => (
                <figure key={p.id} data-piece={p.id} className={s.piece} style={finalVars(variant, p.id, p.base)}>
                  <span data-tag className={s.tag} aria-hidden>
                    {p.tag}
                  </span>
                  {p.id === "main" && variant === "editorial" && <span className={s.ticks} aria-hidden />}
                  <div data-clip={p.id} className={s.clip}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={p.src}
                      width={p.width}
                      height={p.height}
                      alt={p.alt}
                      className={s.img}
                      decoding="async"
                      fetchPriority={p.id === "main" ? "high" : "auto"}
                      loading={p.id === "main" ? "eager" : "lazy"}
                      draggable={false}
                    />
                  </div>
                </figure>
              ))}
            </div>
          </div>
          <script dangerouslySetInnerHTML={{ __html: armScript(respectSession, freeze) }} />
        </div>

        <div className={`${s.rule} ${s.ruleBottom}`}>
          <span className={s.meta}>Seleção 2026</span>
          <div ref={capRef} className={s.caps}>
            {CAPTIONS.map(([k, v], i) => (
              <span key={i} data-cap className={s.cap} aria-hidden={i !== 2}>
                <span className={s.capKey}>{k}</span>
                <span className={s.capVal}>{v}</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
