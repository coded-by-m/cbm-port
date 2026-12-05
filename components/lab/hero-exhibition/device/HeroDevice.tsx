"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { HERO } from "@/data/home";
import { waLink } from "@/lib/contact";
import { FillButton } from "@/components/ui/FillButton";
import {
  BODY_D,
  BODY_H,
  BODY_W,
  COPY,
  DEVICES,
  FLOOR_Y,
  MACHADO,
  MARK,
  SCREEN_H,
  SCREEN_W,
  SESSION_KEY,
  STATES,
  tf,
  worldScale,
  type Breakpoint,
  type Cam,
  type DeviceId,
  type Pose,
  type StateId,
} from "./scene";
import s from "./hero-device.module.css";

const WA = waLink("Olá! Quero solicitar um orçamento de site com a Coded by M.");
const MOBILE_QUERY = "(max-width: 899px)";
const STATE_IDS: StateId[] = [1, 2, 3];

export interface HeroDeviceProps {
  /** Congela num estado (laboratório): 1 Exhibition, 2 Collection, 3 Final. */
  freeze?: 1 | 2 | 3;
  /** Congela num instante qualquer da sequência, em segundos (laboratório). */
  at?: number;
  /** Na home: quem já viu a sequência nesta sessão recebe o estado final. */
  respectSession?: boolean;
}

/** Antes da hidratação: se a sequência vai tocar, esconde a cena (o texto fica). */
function armScript(respectSession: boolean, frozen: boolean): string {
  if (frozen) return "";
  return `(function(){try{var h=document.currentScript.parentElement;if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;${
    respectSession ? `if(sessionStorage.getItem('${SESSION_KEY}'))return;` : ""
  }h.setAttribute('data-armed','');}catch(e){}})();`;
}

/**
 * Corpo de um aparelho como uma caixa: frente, verso e as quatro bordas.
 * As faces escondem o verso, então só aparecem as que a câmera enxerga.
 */
function Slab({
  w,
  h,
  d,
  r = 0,
  children,
  className,
}: {
  w: number;
  h: number;
  d: number;
  /** Raio do canto: as bordas encurtam para não vazar da frente arredondada. */
  r?: number;
  children: React.ReactNode;
  className?: string;
}) {
  const half = d / 2;
  const sh = h - r * 2;
  const tw = w - r * 2;
  const rad = { borderRadius: r };
  return (
    <>
      <div className={`${s.face} ${s.faceBack}`} style={{ ...rad, width: w, height: h, transform: `rotateY(180deg) translateZ(${half}px)` }} />
      <div className={`${s.face} ${s.faceSideL}`} style={{ width: d, height: sh, left: (w - d) / 2, top: r, transform: `rotateY(-90deg) translateZ(${w / 2}px)` }} />
      <div className={`${s.face} ${s.faceSideR}`} style={{ width: d, height: sh, left: (w - d) / 2, top: r, transform: `rotateY(90deg) translateZ(${w / 2}px)` }} />
      <div className={`${s.face} ${s.faceTop}`} style={{ width: tw, height: d, left: r, top: (h - d) / 2, transform: `rotateX(90deg) translateZ(${h / 2}px)` }} />
      <div className={`${s.face} ${s.faceBottom}`} style={{ width: tw, height: d, left: r, top: (h - d) / 2, transform: `rotateX(-90deg) translateZ(${h / 2}px)` }} />
      <div className={`${s.face} ${s.faceFront} ${className ?? ""}`} style={{ ...rad, width: w, height: h, transform: `translateZ(${half}px)` }}>
        {children}
      </div>
    </>
  );
}

/**
 * Sombras no tampo. A luz-chave vem de cima à esquerda, um pouco à frente:
 * cada objeto tem uma sombra de contato (curta e densa, onde encosta) e uma
 * sombra projetada (larga e macia, caindo para trás).
 */
type Owner = DeviceId | "monitor";
const SHADOWS: { owner: Owner; kind: "contact" | "cast" | "rect"; x: number; z: number; w: number; h: number; rot?: number; o?: number }[] = [
  { owner: "monitor", kind: "cast", x: 30, z: -150, w: 1080, h: 300, o: 0.75 },
  { owner: "monitor", kind: "contact", x: 0, z: -40, w: 380, h: 270 },
  { owner: "phone", kind: "cast", x: 585, z: 175, w: 300, h: 230, o: 0.7 },
  { owner: "phone", kind: "contact", x: 570, z: 262, w: 236, h: 46 },
  { owner: "tabletUp", kind: "cast", x: -590, z: 40, w: 700, h: 300, o: 0.7 },
  { owner: "tabletUp", kind: "contact", x: -600, z: 160, w: 620, h: 54 },
  { owner: "tabletFlat", kind: "rect", x: 96, z: 462, w: 612, h: 391.5, rot: 6 },
];

/**
 * Hero "Aparelho": aparelhos com projetos reais num mesmo ambiente, em três
 * estados (Exhibition, Collection, Final). O texto é HTML comum, visível desde
 * o primeiro quadro. O estado final é o que o SSR entrega: sem JS, com
 * reduced-motion ou numa segunda visita, a hero já nasce composta.
 */
export function HeroDevice({ freeze, at: atTime, respectSession = false }: HeroDeviceProps) {
  const heroRef = useRef<HTMLElement>(null);
  const frozen = freeze !== undefined || atTime !== undefined;
  const ssr = STATES[freeze ?? 3];

  useLayoutEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;
    const q = <T extends HTMLElement = HTMLElement>(sel: string) => hero.querySelector<T>(sel)!;
    const qa = (sel: string) => Array.from(hero.querySelectorAll<HTMLElement>(sel));

    const stage = q("[data-stage]");
    const rig = q("[data-rig]");
    const tilt = q("[data-tilt]");
    const cam = q("[data-cam]");
    const camY = q("[data-cam-y]");
    const power = qa("[data-power]");
    const deviceEls = Object.fromEntries(DEVICES.map((d) => [d.id, q(`[data-device='${d.id}']`)])) as Record<DeviceId, HTMLElement>;
    const shadowEls = (id: Owner) => qa(`[data-shadow='${id}']`);
    const caps = qa("[data-cap]");
    const skipBtn = q<HTMLButtonElement>("[data-skip]");

    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let seen = false;
    try {
      seen = respectSession && sessionStorage.getItem(SESSION_KEY) === "1";
    } catch {}
    const skip = reduced || seen;

    let tl: gsap.core.Timeline | null = null;
    let ambient: (() => void) | null = null;
    let breath: gsap.core.Tween | null = null;

    const poseVars = (p: Pose): gsap.TweenVars => ({
      x: p.x,
      y: p.y,
      z: p.z,
      rotationX: p.rx ?? 0,
      rotationY: p.ry ?? 0,
      rotation: p.rz ?? 0,
      scale: p.s ?? 1,
    });
    /*
     * Câmera em duas peças: o giro (Y) roda o mundo em volta da vertical dele,
     * e só então a inclinação (X) é aplicada em volta da horizontal da tela.
     * Na ordem inversa a vertical do mundo tomba e os aparelhos parecem cair.
     */
    const setCam = (c: Cam) => {
      gsap.set(cam, { rotationX: c.rx });
      gsap.set(camY, { rotationY: c.ry });
    };

    const build = (at: number) => {
      tl?.kill();
      breath?.kill();
      breath = null;
      const bp: Breakpoint = matchMedia(MOBILE_QUERY).matches ? "mobile" : "desktop";
      const W = stage.clientWidth;
      const H = stage.clientHeight;
      const k = worldScale(bp, W, H);

      /* A lente acompanha o enquadramento (como uma objetiva com shift):
         o ponto de fuga fica no centro da composição, não no centro da tela. */
      const lens = (id: StateId, mul = 1): { rig: gsap.TweenVars; stage: gsap.TweenVars } => {
        const r = STATES[id].rig[bp];
        return {
          rig: { x: r.x * W, y: r.y * H, scale: r.s * k * mul },
          stage: { perspective: STATES[id].persp, perspectiveOrigin: `${50 + r.x * 100}% ${50 + r.y * 100}%` },
        };
      };

      const go = (t: gsap.core.Timeline, id: StateId, at: number, dur: number) => {
        const st = STATES[id];
        const l = lens(id);
        const ease = "power3.inOut";
        t.to(rig, { ...l.rig, duration: dur, ease }, at);
        t.to(stage, { ...l.stage, duration: dur, ease }, at);
        t.to(cam, { rotationX: st.cam.rx, duration: dur, ease }, at);
        t.to(camY, { rotationY: st.cam.ry, duration: dur, ease }, at);
        for (const d of DEVICES) {
          const on = st.show.includes(d.id);
          const el = deviceEls[d.id];
          /* Entra depois que a câmera já andou um pouco; sai antes. */
          const dAt = on ? at + dur * 0.3 : at;
          t.to(el, { ...poseVars(on ? d.pose : d.off), duration: dur * 0.75, ease: on ? "power3.out" : "power2.in" }, dAt);
          t.to(el, { autoAlpha: on ? 1 : 0, duration: dur * 0.4, ease: "power1.inOut" }, on ? dAt : at + dur * 0.15);
          t.to(shadowEls(d.id), { autoAlpha: on ? 1 : 0, duration: dur * 0.5, ease: "power1.inOut" }, on ? dAt + dur * 0.2 : at);
        }
      };

      const setState = (id: StateId, mul = 1) => {
        const st = STATES[id];
        const l = lens(id, mul);
        gsap.set(rig, l.rig);
        gsap.set(stage, l.stage);
        setCam(st.cam);
        for (const d of DEVICES) {
          const on = st.show.includes(d.id);
          gsap.set(deviceEls[d.id], { xPercent: -50, yPercent: -50, ...poseVars(on ? d.pose : d.off), autoAlpha: on ? 1 : 0 });
          gsap.set(shadowEls(d.id), { autoAlpha: on ? 1 : 0 });
        }
        caps.forEach((c, i) => gsap.set(c, { opacity: i === id - 1 ? 1 : 0 }));
      };

      gsap.set(tilt, { rotationX: 0, rotationY: 0 });
      gsap.set(power, { opacity: 0 });

      /* Congelado num estado: só a pose, sem linha do tempo. */
      if (freeze && atTime === undefined) {
        setState(freeze);
        hero.removeAttribute("data-armed");
        return;
      }

      /* Partida: o estado 1 um pouco mais perto e de lado, telas apagadas. */
      setState(1, 1.05);
      setCam({ rx: STATES[1].cam.rx + 4, ry: STATES[1].cam.ry - 8 });
      gsap.set(power, { opacity: 1 });

      const t = gsap.timeline({ paused: true });

      /* ---- 1. Exhibition: a câmera assenta, as telas acendem. ---- */
      const l1 = lens(1);
      t.to(rig, { ...l1.rig, duration: MARK.s1, ease: "power2.out" }, 0);
      t.to(cam, { rotationX: STATES[1].cam.rx, duration: MARK.s1, ease: "power2.out" }, 0);
      t.to(camY, { rotationY: STATES[1].cam.ry, duration: MARK.s1, ease: "power2.out" }, 0);
      t.to(power, { opacity: 0, duration: 0.8, stagger: 0.18, ease: "power2.inOut" }, 0.3);

      /* ---- 2. Collection e 3. Final (provisório: o motion vem depois dos keyframes). ---- */
      const d2 = 1.7;
      const d3 = 1.6;
      go(t, 2, MARK.s2 - d2, d2);
      go(t, 3, MARK.s3 - d3, d3);

      /* Legendas. */
      const capAt = [0, MARK.s2 - d2 + 0.6, MARK.s3 - d3 + 0.6];
      caps.forEach((c, i) => {
        if (i > 0) {
          t.to(caps[i - 1], { opacity: 0, duration: 0.3, ease: "power1.in" }, capAt[i] - 0.3);
          t.to(c, { opacity: 1, duration: 0.45, ease: "power2.out" }, capAt[i]);
        }
      });

      t.eventCallback("onComplete", finish);
      tl = t;
      hero.removeAttribute("data-armed");
      t.seek(Math.min(at, t.duration()), false);
      if (at < t.duration() && !frozen) {
        hero.setAttribute("data-playing", "");
        t.play();
      } else if (at >= t.duration()) finish();
    };

    function finish() {
      hero!.removeAttribute("data-playing");
      if (respectSession) {
        try {
          sessionStorage.setItem(SESSION_KEY, "1");
        } catch {}
      }
      startAmbient();
    }

    /* Pular: vai direto para o estado final, acelerado. */
    const onSkip = () => {
      if (!tl || tl.progress() >= 1) return;
      if (tl.time() < MARK.s2) tl.seek(MARK.s2);
      tl.timeScale(1.8);
    };
    skipBtn.addEventListener("click", onSkip);

    /* Depois da sequência: respiração lenta da câmera e o cursor inclina o conjunto, bem pouco. */
    const startAmbient = () => {
      if (!breath && !reduced && !frozen) {
        breath = gsap.to(camY, { rotationY: STATES[3].cam.ry + 2, duration: 8, ease: "sine.inOut", yoyo: true, repeat: -1 });
      }
      if (ambient || reduced || frozen || !matchMedia("(pointer: fine)").matches) return;
      const qy = gsap.quickTo(tilt, "rotationY", { duration: 1.4, ease: "power2.out" });
      const qx = gsap.quickTo(tilt, "rotationX", { duration: 1.4, ease: "power2.out" });
      const onMove = (e: PointerEvent) => {
        const r = hero!.getBoundingClientRect();
        qy(((e.clientX - r.left) / r.width - 0.5) * 4);
        qx(-((e.clientY - r.top) / r.height - 0.5) * 2.4);
      };
      hero!.addEventListener("pointermove", onMove);
      ambient = () => hero!.removeEventListener("pointermove", onMove);
    };

    const startAt = atTime !== undefined ? atTime : skip ? Infinity : 0;
    build(startAt);

    /* Redimensionou: refaz o enquadramento no mesmo instante da sequência. */
    let lastW = stage.clientWidth;
    let lastH = stage.clientHeight;
    const ro = new ResizeObserver(() => {
      if (Math.abs(stage.clientWidth - lastW) < 2 && Math.abs(stage.clientHeight - lastH) < 2) return;
      lastW = stage.clientWidth;
      lastH = stage.clientHeight;
      const now = tl ? tl.time() : Infinity;
      const done = tl ? tl.progress() >= 1 : true;
      const scale = tl?.timeScale() ?? 1;
      build(done ? Infinity : now);
      tl?.timeScale(scale);
    });
    ro.observe(stage);

    return () => {
      ro.disconnect();
      ambient?.();
      skipBtn.removeEventListener("click", onSkip);
      breath?.kill();
      tl?.kill();
    };
  }, [freeze, atTime, frozen, respectSession]);

  const shown = (id: DeviceId) => ssr.show.includes(id);

  return (
    <section ref={heroRef} id="top" data-cm-section="hero" className={s.hero}>
      {/* Palco: a cena 3D ocupa a hero inteira, atrás do texto. */}
      <div data-stage className={s.stage} aria-hidden>
        <div className={s.backdrop} />
        <div data-rig className={s.rig}>
          <div data-tilt className={s.tilt}>
            <div data-cam className={s.cam} style={{ transform: `rotateX(${ssr.cam.rx}deg)` }}>
              <div data-cam-y className={s.cam} style={{ transform: `rotateY(${ssr.cam.ry}deg)` }}>
                {/* Superfície: um tampo só, que se dissolve no fundo grafite. */}
                <div className={s.floor} style={{ transform: `translate3d(-50%, -50%, 160px) translateY(${FLOOR_Y + 3}px) rotateX(90deg)` }} />
                {SHADOWS.map((sh, i) => (
                  <div
                    key={i}
                    data-shadow={sh.owner}
                    className={`${s.shadow} ${s[`shadow_${sh.kind}`]}`}
                    style={{
                      width: sh.w,
                      height: sh.h,
                      opacity: sh.owner === "monitor" || shown(sh.owner) ? (sh.o ?? 1) : 0,
                      visibility: sh.owner === "monitor" || shown(sh.owner) ? undefined : "hidden",
                      transform: `translate3d(calc(-50% + ${sh.x}px), -50%, ${sh.z}px) translateY(${FLOOR_Y - 1}px) rotateX(90deg) rotate(${sh.rot ?? 0}deg)`,
                    }}
                  />
                ))}

                {/* Monitor */}
                <div className={s.monitor} style={{ width: BODY_W, height: BODY_H, transform: tf({ x: 0, y: 0, z: 0 }) }}>
                  <div className={s.stand} style={{ top: BODY_H / 2 + 254, transform: `translate3d(-50%, -50%, ${-BODY_D / 2 - 62}px) rotateX(-21deg)` }} />
                  <div className={s.foot} style={{ top: BODY_H / 2 + FLOOR_Y - 4, transform: `translate3d(-50%, -50%, -40px) rotateX(90deg)` }} />
                  <Slab w={BODY_W} h={BODY_H} d={BODY_D} r={16} className={s.bezel}>
                    <div className={s.screen} style={{ width: SCREEN_W, height: SCREEN_H }}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={MACHADO.screen}
                        alt="Site da Machado Plataformas, nova versão, aberto num monitor"
                        className={s.shot}
                        draggable={false}
                        fetchPriority="high"
                      />
                      <span className={s.exposure} />
                      <span data-power className={s.power} />
                      <span className={s.glare} />
                    </div>
                  </Slab>
                </div>

                {/* Celular e tablets */}
                {DEVICES.map((d) => (
                  <div
                    key={d.id}
                    data-device={d.id}
                    className={s.device}
                    style={{
                      width: d.w,
                      height: d.h,
                      transform: tf(shown(d.id) ? d.pose : d.off),
                      visibility: shown(d.id) ? undefined : "hidden",
                      opacity: shown(d.id) ? undefined : 0,
                    }}
                  >
                    {d.stand && (
                      <div className={s.kick} style={{ width: d.w * 0.34, height: d.h * 0.62, top: d.h * 0.4, transform: `translate3d(-50%, 0, ${-d.d / 2 - 1}px) rotateX(-38deg)` }} />
                    )}
                    <Slab w={d.w} h={d.h} d={d.d} r={d.r} className={s.deviceBody}>
                      <div className={s.deviceScreen} style={{ inset: d.bezel, borderRadius: Math.max(4, d.r - d.bezel) }}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={d.src} alt="" className={s.shot} draggable={false} decoding="async" />
                        <span className={s.exposure} />
                        <span data-power className={s.power} />
                        <span className={s.glare} />
                      </div>
                    </Slab>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Moldura e texto */}
      <div className={s.frame}>
        <div className={`${s.rule} ${s.ruleTop}`}>
          <span className={s.meta}>{HERO.eyebrow}</span>
          <span className={s.meta}>{HERO.meta}</span>
        </div>

        <div className={s.copy}>
          <p className={s.eyebrow}>{COPY.eyebrow}</p>
          <h1 className={s.h1}>{COPY.h1}</h1>
          <p className={s.sub}>{COPY.sub}</p>
          <div className={s.cta}>
            <FillButton href={WA} target="_blank" size="lg" data-cm-role="primary-cta" data-cm-id="hero-orcamento">
              {COPY.cta}
            </FillButton>
            <p className={s.micro}>{COPY.micro}</p>
          </div>
        </div>

        <div className={`${s.rule} ${s.ruleBottom}`}>
          <div className={s.caps}>
            {STATE_IDS.map((id) => {
              const [k, v] = STATES[id].caption;
              const on = id === (freeze ?? 3);
              return (
                <span key={id} data-cap className={s.cap} style={{ opacity: on ? 1 : 0 }} aria-hidden={!on}>
                  <span className={s.capIdx}>0{id}</span>
                  <span className={s.capKey}>{k}</span>
                  <span className={s.capVal}>{v}</span>
                </span>
              );
            })}
          </div>
          <button type="button" data-skip className={s.skip}>
            Pular abertura
          </button>
        </div>
      </div>
      <script dangerouslySetInnerHTML={{ __html: armScript(respectSession, frozen) }} />
    </section>
  );
}
