'use client';

/**
 * Variações de motion da C2 (rodada 05). Mesma composição estática da C2; o movimento só existe com
 * prefers-reduced-motion: no-preference e só depois da hidratação. Sem JS ou com movimento reduzido,
 * cada variação é uma composição estática completa.
 *
 * Princípios comuns
 * - A headline, a descrição e o CTA nunca se movem nem somem. Só a peça (a folha) tem movimento.
 * - Movimento por transform/opacity. A perspectiva-base vem do CSS (--sheet-*); o GSAP só desloca
 *   variáveis de offset (--m-*), então os breakpoints da composição continuam valendo.
 * - Loops pausam fora da viewport (IntersectionObserver) e têm controle de pausa visível (WCAG 2.2.2).
 * - Celular tem coreografia própria, mais curta e sem loops contínuos de câmera.
 */

import { useEffect, useRef, useState, type RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { cover } from './content';

declare global {
  interface Window { __cbmMotion?: boolean }
}

export const MQ = {
  desktop: '(min-width: 1024px) and (prefers-reduced-motion: no-preference)',
  mobile: '(max-width: 1023px) and (prefers-reduced-motion: no-preference)',
  reduce: '(prefers-reduced-motion: reduce)',
};
/** Mesmo corte do <source> das imagens: abaixo disso a folha mostra a home de celular. */
export const PHONE_IMAGE = '(max-width: 699px)';

export type Conditions = { desktop?: boolean; mobile?: boolean; reduce?: boolean };
type Build = (scope: HTMLElement, conditions: Conditions) => (() => void) | void;

/** gsap.matchMedia com escopo no componente. Limpa tudo na desmontagem e quando a mídia muda. */
export function useMotion(root: RefObject<HTMLElement>, build: Build) {
  useEffect(() => {
    const scope = root.current;
    if (!scope) return;
    gsap.registerPlugin(ScrollTrigger);
    window.__cbmMotion = true;
    const mm = gsap.matchMedia();
    mm.add(MQ, (context) => {
      const conditions = context.conditions as Conditions;
      if (conditions.reduce) {
        document.documentElement.classList.remove('motion');
        return;
      }
      return build(scope, conditions);
    }, scope);
    return () => mm.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- a coreografia é montada uma vez por instância
  }, []);
}

/** A folha pousa na mesa: vem um pouco mais inclinada e mais baixa, desacelera até a perspectiva-base. */
function settle(timeline: gsap.core.Timeline, sheet: Element, mobile: boolean) {
  timeline
    .fromTo(sheet, { '--m-rx': mobile ? '5deg' : '8deg', '--m-y': mobile ? '24px' : '56px' },
      { '--m-rx': '0deg', '--m-y': '0px', duration: mobile ? 1.4 : 1.9, ease: 'expo.out' }, 0)
    .fromTo(sheet, { opacity: 0 }, { opacity: 1, duration: 0.7, ease: 'power2.out' }, 0);
}

/** Linhas de construção nascem do canto da folha (só desktop, onde existem). */
export function drawRules(timeline: gsap.core.Timeline, q: (selector: string) => Element[], at: number) {
  timeline
    .fromTo(q('.cover__rule--x'), { scaleX: 0, visibility: 'inherit' }, { scaleX: 1, duration: 1.3, ease: 'expo.out' }, at)
    .fromTo(q('.cover__rule--y'), { scaleY: 0, visibility: 'inherit' }, { scaleY: 1, duration: 1.1, ease: 'expo.out' }, at + 0.1);
}

/** Pausa loops fora da viewport e respeita a pausa do usuário. */
export function watchViewport(target: Element, loop: gsap.core.Timeline, userPaused: RefObject<boolean>) {
  let visible = true;
  let ready = false;
  const sync = () => (ready && visible && !userPaused.current ? loop.resume() : loop.pause());
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }, { threshold: 0.01 });
  observer.observe(target);
  /** O loop só começa depois da entrada. */
  const start = () => { ready = true; sync(); };
  return { disconnect: () => observer.disconnect(), sync, start };
}

export function Credit({ children }: { children?: React.ReactNode }) {
  return (
    <figcaption className="credit">
      <span className="credit__name">{cover.name}</span>
      <span className="credit__year">{cover.year}</span>
      <span className="credit__meta">{cover.type} · {cover.sector}</span>
      {children}
    </figcaption>
  );
}

export function PauseControl({ live, paused, onToggle }: { live: boolean; paused: boolean; onToggle: () => void }) {
  return (
    <button type="button" className="credit__control" hidden={!live} aria-pressed={paused} onClick={onToggle}>
      {paused ? 'Retomar movimento' : 'Pausar movimento'}
    </button>
  );
}

export function useLoopControl() {
  const loop = useRef<gsap.core.Timeline | null>(null);
  const sync = useRef<() => void>(() => {});
  const userPaused = useRef(false);
  const [paused, setPaused] = useState(false);
  const [live, setLive] = useState(false);
  const toggle = () => {
    userPaused.current = !userPaused.current;
    setPaused(userPaused.current);
    sync.current();
  };
  return { loop, sync, userPaused, paused, live, setLive, toggle };
}

/* ── C1 · Engineered Reveal ──────────────────────────────────────────────────────────────────── */

const steps = ['Estrutura', 'Wireframe', 'Interface'] as const;

/**
 * As três exportações reais do mesmo projeto (grid medido, wireframe e interface final), em registro,
 * dentro da folha inclinada. A estrutura é traçada a partir da aresta superior, o wireframe varre as
 * colunas da esquerda para a direita e a interface desce por cima, na ordem de leitura.
 * Cada varredura é uma máscara com contra-translação (só transform), com uma aresta de 1 px.
 */
export function RevealCover({ project }: { project: 'machado-plataformas' | 'zion-guinchos' }) {
  const root = useRef<HTMLElement>(null);
  const base = `/fixtures/${project}`;

  useMotion(root, (scope, { mobile }) => {
    const q = gsap.utils.selector(scope);
    const phone = !!mobile;
    const k = phone ? 0.8 : 1;
    const items = q('.credit__steps li');
    const mark = (index: number) => items.forEach((item, i) => {
      item.toggleAttribute('data-active', i === index);
      item.toggleAttribute('data-done', i < index);
    });

    const timeline = gsap.timeline({ defaults: { ease: 'power3.inOut' } });
    settle(timeline, q('.cover__sheet')[0], phone);
    if (!phone) drawRules(timeline, q, 0.2);

    const sweep = (layer: string, axis: 'x' | 'y', at: number, duration: number, ease = 'power3.inOut') => {
      const prop = axis === 'x' ? 'xPercent' : 'yPercent';
      const edge = q(`.reveal__mask--${layer} .reveal__edge`);
      timeline
        .fromTo(q(`.reveal__mask--${layer}`), { [prop]: -100, visibility: 'inherit' }, { [prop]: 0, duration: duration * k, ease }, at * k)
        .fromTo(q(`.reveal__mask--${layer} > .reveal__img`), { [prop]: 100 }, { [prop]: 0, duration: duration * k, ease }, at * k)
        .fromTo(edge, { opacity: 0 }, { opacity: 1, duration: 0.2, ease: 'none' }, at * k)
        .to(edge, { opacity: 0, duration: 0.45, ease: 'power1.out' }, (at + duration) * k - 0.1);
    };

    timeline.call(() => mark(0), [], 0.25 * k);
    sweep('grid', 'y', 0.25, 1.05);
    timeline.call(() => mark(1), [], 1.15 * k);
    sweep('wireframe', 'x', 1.15, 1.15);
    timeline.call(() => mark(2), [], 2.15 * k);
    sweep('final', 'y', 2.15, 1.35, 'power4.inOut');

    return () => mark(2);
  });

  const layer = (name: 'grid' | 'wireframe' | 'final') => (
    <span className={`reveal__mask reveal__mask--${name}`}>
      <picture className="reveal__img">
        <source
          media={PHONE_IMAGE}
          srcSet={`${base}/mobile/${name}-390.webp 390w, ${base}/mobile/${name}-650.webp 650w, ${base}/mobile/${name}-780.webp 780w`}
          sizes="80vw"
          width="390"
          height="844"
        />
        <img
          src={`${base}/desktop/${name}-720.webp`}
          srcSet={`${base}/desktop/${name}-720.webp 720w, ${base}/desktop/${name}-1440.webp 1440w`}
          sizes="(min-width: 1024px) 1000px, 90vw"
          width="1440"
          height="900"
          alt={name === 'final' ? `Interface do site ${project === 'machado-plataformas' ? 'Machado Plataformas' : 'Zion Guinchos'}, desenvolvido pela Coded by M` : ''}
          fetchPriority={name === 'final' ? 'high' : 'auto'}
          decoding="async"
        />
      </picture>
      <span className="reveal__edge" aria-hidden="true" />
    </span>
  );

  return (
    <figure ref={root} className="cover cover--refined cover--motion cover--reveal">
      <div className="cover__stage">
        <div className="cover__sheet">
          <div className="reveal__board">
            {layer('grid')}
            {layer('wireframe')}
            {layer('final')}
          </div>
          <span className="cover__shade" aria-hidden="true" />
          <span className="cover__rule cover__rule--x" aria-hidden="true" />
          <span className="cover__rule cover__rule--y" aria-hidden="true" />
        </div>
      </div>
      <Credit>
        <ol className="credit__steps" aria-hidden="true">
          {steps.map((step, i) => (
            <li key={step} data-active={i === 2 ? '' : undefined} data-done={i < 2 ? '' : undefined}>
              <span>{String(i + 1).padStart(2, '0')}</span> {step}
            </li>
          ))}
        </ol>
      </Credit>
    </figure>
  );
}

/* ── C2 · Living Website ─────────────────────────────────────────────────────────────────────── */

/** Paradas em pixels da captura (largura 1440 no desktop, 560 no celular), com o título real de cada seção. */
const route = {
  desktop: {
    height: 6260,
    stops: [[0, 'Início'], [900, 'Feito aqui'], [1880, 'Diferenciais'], [2868, 'Linha Leve'], [3880, 'Confiança']] as const,
    /** Câmera por parada: [rotateX, rotateZ, translateZ]. Amplitude baixa, só para a folha "respirar" entre seções. */
    camera: [[0, 0, 0], [-1.2, 0.9, 0], [0.9, -0.5, 24], [-0.7, 1.1, 56], [1.1, -0.4, 12]] as const,
  },
  phone: {
    height: 5900,
    stops: [[0, 'Início'], [1150, 'Feito aqui'], [4450, 'Linha Leve']] as const,
  },
};

/**
 * A home publicada inteira dentro da folha, como uma janela. O percurso para em cada seção (tempo de
 * leitura), viaja com aceleração e desaceleração longas e a câmera muda levemente de ângulo entre as
 * paradas. O título da seção atual aparece na etiqueta. No celular: três paradas, sem câmera.
 */
export function LivingCover() {
  const root = useRef<HTMLElement>(null);
  const control = useLoopControl();

  useMotion(root, (scope, { mobile }) => {
    const q = gsap.utils.selector(scope);
    const sheet = q('.cover__sheet')[0];
    const page = q('.living__page')[0];
    const label = q('.credit__chapter-text')[0];
    const progress = q('.credit__progress')[0];
    const phoneImage = window.matchMedia(PHONE_IMAGE).matches;
    const plan = phoneImage ? route.phone : route.desktop;
    const camera = !mobile && !phoneImage ? route.desktop.camera : null;
    const total = plan.stops.length;
    const pace = mobile ? 1.15 : 1;

    const chapter = (index: number) => {
      const text = `${String(index + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}  ${plan.stops[index][1]}`;
      gsap.timeline()
        .to(label, { yPercent: -110, duration: 0.32, ease: 'power2.in' })
        .call(() => { label.textContent = text; })
        .fromTo(label, { yPercent: 110 }, { yPercent: 0, duration: 0.55, ease: 'power3.out' });
    };

    const intro = gsap.timeline();
    settle(intro, sheet, !!mobile);
    if (!mobile) drawRules(intro, q, 0.2);
    label.textContent = `01 / ${String(total).padStart(2, '0')}  ${plan.stops[0][1]}`;
    intro.fromTo(label, { yPercent: 110 }, { yPercent: 0, duration: 0.6, ease: 'power3.out' }, 0.6);

    const loop = gsap.timeline({
      repeat: -1,
      paused: true,
      onUpdate: () => { gsap.set(progress, { scaleX: loop.progress() }); },
    });
    const dwell = 2.8 * pace;
    let previous = 0;
    loop.to({}, { duration: dwell });
    plan.stops.slice(1).forEach(([y], i) => {
      const index = i + 1;
      const travel = (1.5 + (Math.abs(y - previous) / 1000) * 0.55) * pace;
      loop.call(() => chapter(index));
      loop.to(page, { yPercent: (-y / plan.height) * 100, duration: travel, ease: 'power3.inOut' }, '<');
      if (camera) {
        const [rx, rz, z] = camera[index];
        loop.to(sheet, { '--m-rx': `${rx}deg`, '--m-rz': `${rz}deg`, '--m-z': `${z}px`, duration: travel * 1.15, ease: 'sine.inOut' }, '<');
      }
      loop.to({}, { duration: dwell });
      previous = y;
    });
    loop.call(() => chapter(0));
    loop.to(page, { yPercent: 0, duration: 2.4 * pace, ease: 'power4.inOut' }, '<');
    if (camera) loop.to(sheet, { '--m-rx': '0deg', '--m-rz': '0deg', '--m-z': '0px', duration: 2.6, ease: 'sine.inOut' }, '<');

    control.loop.current = loop;
    const viewport = watchViewport(scope, loop, control.userPaused);
    control.sync.current = viewport.sync;
    intro.eventCallback('onComplete', viewport.start);
    loop.pause();
    control.setLive(true);

    return () => {
      viewport.disconnect();
      control.loop.current = null;
      control.sync.current = () => {};
      control.setLive(false);
      label.textContent = '';
    };
  });

  return (
    <figure ref={root} className="cover cover--refined cover--motion cover--living">
      <div className="cover__stage">
        <div className="cover__sheet">
          <div className="living__window">
            <picture className="living__page">
              <source
                media={PHONE_IMAGE}
                srcSet={`${cover.base}/long-mobile-420.webp 420w, ${cover.base}/long-mobile-560.webp 560w`}
                sizes="80vw"
                width="560"
                height="5900"
              />
              <img
                src={`${cover.base}/long-960.webp`}
                srcSet={`${cover.base}/long-960.webp 960w, ${cover.base}/long-1440.webp 1440w`}
                sizes="(min-width: 1024px) 1100px, 90vw"
                width="1440"
                height="6260"
                alt={`Home do site ${cover.name}, desenvolvido pela Coded by M`}
                fetchPriority="high"
                decoding="async"
              />
            </picture>
          </div>
          <span className="cover__shade" aria-hidden="true" />
          <span className="cover__rule cover__rule--x" aria-hidden="true" />
          <span className="cover__rule cover__rule--y" aria-hidden="true" />
        </div>
      </div>
      <Credit>
        <span className="credit__progress" aria-hidden="true" />
        <span className="credit__chapter" aria-hidden="true"><span className="credit__chapter-text" /></span>
        <PauseControl live={control.live} paused={control.paused} onToggle={control.toggle} />
      </Credit>
    </figure>
  );
}

/* ── C3 · Layered Experience ─────────────────────────────────────────────────────────────────── */

/**
 * Profundidade com camadas que existem no site: o cabeçalho do Machado é fixo (uma camada real acima
 * do conteúdo), então ele se descola da página em registro, com a sombra que projeta. A folha flutua
 * sobre a própria sombra na mesa. Desktop: respiração lenta (períodos diferentes por eixo, sem ciclo
 * perceptível), parallax de ponteiro de baixa amplitude e separação ao rolar. Celular: só a separação
 * inicial e a rolagem, sem loop.
 */
export function LayeredCover() {
  const root = useRef<HTMLElement>(null);
  const control = useLoopControl();

  useMotion(root, (scope, { mobile }) => {
    const q = gsap.utils.selector(scope);
    const sheet = q('.cover__sheet')[0];
    const rig = q('.layers__rig')[0];
    const floor = q('.layers__floor')[0];
    const hero = scope.closest('.hero') ?? scope;

    const intro = gsap.timeline();
    settle(intro, sheet, !!mobile);
    if (!mobile) drawRules(intro, q, 0.2);
    intro
      .fromTo(sheet, { '--lift': '0px', '--lift-shadow': 0 }, { '--lift': mobile ? '18px' : '30px', '--lift-shadow': 1, duration: 1.6, ease: 'expo.out' }, mobile ? 0.6 : 0.9)
      .fromTo(floor, { opacity: 0, y: -12 }, { opacity: 1, y: 0, duration: 1.8, ease: 'expo.out' }, 0.3);

    // Rolagem: a folha sobe mais devagar que a página e as camadas se afastam um pouco mais.
    const scroll = gsap.timeline({
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 0.8 },
    });
    scroll
      .to(rig, { y: mobile ? -24 : -64, ease: 'none' }, 0)
      .to(floor, { y: mobile ? 12 : 28, opacity: 0.6, ease: 'none' }, 0)
      .to(sheet, { '--lift-scroll': mobile ? '10px' : '22px', ease: 'none' }, 0);

    if (mobile) return;

    // Respiração: três eixos com períodos primos entre si (7,3 s / 9,1 s / 6,1 s), seno, amplitude mínima.
    const ambient = gsap.timeline({ paused: true });
    ambient
      .to(sheet, { '--m-rx': '0.7deg', duration: 7.3, ease: 'sine.inOut', repeat: -1, yoyo: true }, 0)
      .to(sheet, { '--m-rz': '-0.45deg', duration: 9.1, ease: 'sine.inOut', repeat: -1, yoyo: true }, 0)
      .to(sheet, { '--m-y': '-7px', duration: 6.1, ease: 'sine.inOut', repeat: -1, yoyo: true }, 0)
      .to(floor, { opacity: 0.82, scaleX: 0.985, duration: 6.1, ease: 'sine.inOut', repeat: -1, yoyo: true }, 0);

    // Ponteiro: só com mouse/trackpad. A folha segue pouco; a sombra, ao contrário; o cabeçalho, um pouco mais.
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const to = {
      rigX: gsap.quickTo(rig, 'x', { duration: 1.4, ease: 'power3' }),
      rigY: gsap.quickTo(rig, 'yPercent', { duration: 1.4, ease: 'power3' }),
      liftX: gsap.quickTo(sheet, '--lift-x', { duration: 1.8, ease: 'power3', unit: 'px' }),
      floorX: gsap.quickTo(floor, 'x', { duration: 1.6, ease: 'power3' }),
    };
    const onMove = (event: PointerEvent) => {
      const nx = event.clientX / window.innerWidth - 0.5;
      const ny = event.clientY / window.innerHeight - 0.5;
      to.rigX(nx * 18);
      to.rigY(ny * 1.2);
      to.liftX(nx * 10);
      to.floorX(nx * -14);
    };
    if (fine) hero.addEventListener('pointermove', onMove as EventListener);

    control.loop.current = ambient;
    const viewport = watchViewport(scope, ambient, control.userPaused);
    control.sync.current = viewport.sync;
    intro.eventCallback('onComplete', viewport.start);
    control.setLive(true);

    return () => {
      if (fine) hero.removeEventListener('pointermove', onMove as EventListener);
      viewport.disconnect();
      control.loop.current = null;
      control.sync.current = () => {};
      control.setLive(false);
    };
  });

  return (
    <figure ref={root} className="cover cover--refined cover--motion cover--layers">
      <div className="cover__stage">
        <span className="layers__floor" aria-hidden="true" />
        <div className="layers__rig">
          <div className="cover__sheet">
            <picture className="cover__page">
              <source
                media={PHONE_IMAGE}
                srcSet={`${cover.base}/page-mobile-420.webp 420w, ${cover.base}/page-mobile-560.webp 560w`}
                sizes="80vw"
                width="560"
                height="2600"
              />
              <img
                src={`${cover.base}/page-960.webp`}
                srcSet={`${cover.base}/page-960.webp 960w, ${cover.base}/page-1440.webp 1440w`}
                sizes="(min-width: 1024px) 1100px, 90vw"
                width="1440"
                height="3240"
                alt={`Home do site ${cover.name}, desenvolvido pela Coded by M`}
                fetchPriority="high"
                decoding="async"
              />
            </picture>
            <span className="cover__shade" aria-hidden="true" />
            <span className="layers__slot" aria-hidden="true" />
            <span className="layers__cast" aria-hidden="true" />
            <span className="layers__lift" aria-hidden="true">
              <picture>
                <source media={PHONE_IMAGE} srcSet={`${cover.base}/page-mobile-420.webp 420w, ${cover.base}/page-mobile-560.webp 560w`} sizes="80vw" />
                <img src={`${cover.base}/page-960.webp`} srcSet={`${cover.base}/page-960.webp 960w, ${cover.base}/page-1440.webp 1440w`} sizes="(min-width: 1024px) 1100px, 90vw" alt="" decoding="async" />
              </picture>
            </span>
            <span className="cover__rule cover__rule--x" aria-hidden="true" />
            <span className="cover__rule cover__rule--y" aria-hidden="true" />
          </div>
        </div>
      </div>
      <Credit>
        <PauseControl live={control.live} paused={control.paused} onToggle={control.toggle} />
      </Credit>
    </figure>
  );
}
