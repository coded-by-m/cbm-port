'use client';

/**
 * Hero em três atos: Digital Exhibition → Digital Collection → Final Composition.
 *
 * Arquitetura
 * - Três peças reais, nunca mais que isso: Machado Plataformas (protagonista), a versão do Machado em outro
 *   dispositivo e MJ Engenharia (segundo projeto publicado). Nenhum mockup de device: cada peça é a própria
 *   tela, com fio de 1 px e sombra.
 * - Cada peça tem uma pose por ato: posição e largura em cqw (unidade do palco, então a composição escala
 *   com a largura), profundidade em px e opacidade. O HTML do servidor já sai na pose do ato 3, a composição
 *   final. Sem JS, com movimento reduzido ou numa segunda visita na mesma sessão, a hero é essa composição estática.
 * - O GSAP só desloca variáveis CSS (--x, --y, --w, --z, --o e a câmera --m-*), com transform e opacity.
 * - A sequência roda uma vez por sessão (sessionStorage). ?sequencia força a repetição; ?ato=1|2|3 congela
 *   um ato (para revisão e capturas).
 */

import { useRef, type CSSProperties } from 'react';
import gsap from 'gsap';
import { cover } from './content';
import { Credit, PauseControl, PHONE_IMAGE, useLoopControl, useMotion, watchViewport } from './motion';

type PieceId = 'main' | 'device' | 'second';
type Pose = { x: number; y: number; w: number; z?: number; o?: number };
type Camera = { z?: number; rx?: number; rz?: number; y?: number };
type Act = { pieces: Record<PieceId, Pose>; camera?: Camera };
type Choreography = { desktop: [Act, Act, Act]; mobile: [Act, Act, Act] };
export type SequenceKind = 'editorial' | 'cinema';

const ORDER: PieceId[] = ['second', 'main', 'device'];

/* ── Coreografias (unidades: cqw do palco; z em px) ──────────────────────────────────────────── */

/**
 * Editorial: planos chapados alinhados à grade, como uma página de revista que se rediagrama.
 * Ato 1: a primeira dobra do Machado, grande, sangrando à direita. Ato 2: a página vira uma coleção de
 * três peças com legendas numeradas (celular alto à esquerda, duas telas escalonadas à direita).
 * Ato 3: o Machado volta a protagonista e o celular se apoia no canto inferior esquerdo; MJ sai.
 */
const editorial: Choreography = {
  desktop: [
    { pieces: {
      main: { x: 37, y: 3, w: 63 },
      device: { x: 36, y: 4, w: 12, o: 0 },
      second: { x: 79, y: 4, w: 18, o: 0 },
    } },
    // Coleção numa linha de topo comum (y 4), escalas diferentes: celular alto, protagonista, segundo projeto.
    { pieces: {
      main: { x: 50, y: 4, w: 27 },
      device: { x: 36, y: 4, w: 12 },
      second: { x: 79, y: 4, w: 18 },
    } },
    { pieces: {
      main: { x: 41, y: 3, w: 59 },
      device: { x: 32.5, y: 14, w: 10.5 },
      second: { x: 79, y: 4, w: 18, o: 0 },
    } },
  ],
  mobile: [
    { pieces: {
      main: { x: 6, y: 2, w: 88 },
      device: { x: 6, y: 2, w: 26, o: 0 },
      second: { x: 40, y: 42, w: 54, o: 0 },
    } },
    { pieces: {
      main: { x: 40, y: 2, w: 54 },
      device: { x: 6, y: 2, w: 26 },
      second: { x: 40, y: 42, w: 54 },
    } },
    { pieces: {
      main: { x: 6, y: 2, w: 84 },
      device: { x: 72, y: 22, w: 22 },
      second: { x: 40, y: 42, w: 54, o: 0 },
    } },
  ],
};

/**
 * Cinematográfica: as peças estão deitadas na mesma mesa inclinada da C2 (um plano único, então a
 * perspectiva é coerente). Ato 1 é a C2. Ato 2: a câmera recua e gira levemente; o Machado desliza para
 * trás e à direita, o celular e o MJ sobem da profundidade. Ato 3: a câmera volta, o Machado retoma o
 * lugar, o celular pousa sobre a borda dele e o MJ afunda na mesa e some. As linhas de construção fecham.
 */
const cinema: Choreography = {
  desktop: [
    { pieces: {
      main: { x: 0, y: 0, w: 68 },
      device: { x: 0, y: 24, w: 14, z: -260, o: 0 },
      second: { x: 30, y: -30, w: 38, z: -260, o: 0 },
    }, camera: { z: 0, rz: 0 } },
    { pieces: {
      main: { x: 16, y: 4, w: 58 },
      device: { x: 0, y: 24, w: 14, z: 24 },
      second: { x: 30, y: -30, w: 38 },
    }, camera: { z: -260, rz: 2.5, rx: -2 } },
    { pieces: {
      main: { x: 0, y: 0, w: 68 },
      device: { x: -10, y: 22, w: 11, z: 40 },
      second: { x: 40, y: -36, w: 38, z: -320, o: 0 },
    }, camera: { z: 0, rz: 0, rx: 0 } },
  ],
  mobile: [
    { pieces: {
      main: { x: 0, y: 0, w: 80 },
      device: { x: -12, y: 50, w: 50, z: -160, o: 0 },
      second: { x: 26, y: -30, w: 50, z: -160, o: 0 },
    }, camera: { z: 0, rz: 0 } },
    { pieces: {
      main: { x: 30, y: 6, w: 60 },
      device: { x: -12, y: 50, w: 50, z: 16 },
      second: { x: 26, y: -30, w: 50 },
    }, camera: { z: -140, rz: 2 } },
    { pieces: {
      main: { x: 0, y: 0, w: 80 },
      device: { x: -16, y: 60, w: 46, z: 24 },
      second: { x: 34, y: -36, w: 50, z: -200, o: 0 },
    }, camera: { z: 0, rz: 0 } },
  ],
};

const choreographies: Record<SequenceKind, Choreography> = { editorial, cinema };

/** Largura-base de cada peça por breakpoint: a maior largura que ela assume. As poses só escalam a partir dela. */
function baseWidths(acts: [Act, Act, Act]) {
  return Object.fromEntries(ORDER.map((id) => [id, Math.max(...acts.map((a) => a.pieces[id].w))])) as Record<PieceId, number>;
}
const bases: Record<SequenceKind, { desktop: Record<PieceId, number>; mobile: Record<PieceId, number> }> = {
  editorial: { desktop: baseWidths(editorial.desktop), mobile: baseWidths(editorial.mobile) },
  cinema: { desktop: baseWidths(cinema.desktop), mobile: baseWidths(cinema.mobile) },
};

const round = (n: number) => Math.round(n * 10000) / 10000;
const poseVars = (p: Pose, base: number) => ({
  '--x': `${p.x}cqw`, '--y': `${p.y}cqw`, '--z': `${p.z ?? 0}px`, '--s': round(p.w / base), '--o': p.o ?? 1,
});
const cameraVars = (c: Camera = {}) => ({ '--m-z': `${c.z ?? 0}px`, '--m-rx': `${c.rx ?? 0}deg`, '--m-rz': `${c.rz ?? 0}deg`, '--m-y': `${c.y ?? 0}px` });

/** Estilo do servidor: a pose final dos dois breakpoints, lida pelo CSS conforme a largura. */
function finalStyle(kind: SequenceKind, id: PieceId) {
  const v = (suffix: 'd' | 'm', bp: 'desktop' | 'mobile') => {
    const base = bases[kind][bp][id];
    const p = choreographies[kind][bp][2].pieces[id];
    return {
      [`--x-${suffix}`]: `${p.x}cqw`, [`--y-${suffix}`]: `${p.y}cqw`, [`--z-${suffix}`]: `${p.z ?? 0}px`,
      [`--s-${suffix}`]: round(p.w / base), [`--o-${suffix}`]: p.o ?? 1, [`--wb-${suffix}`]: `${base}cqw`,
    };
  };
  return { ...v('d', 'desktop'), ...v('m', 'mobile') } as CSSProperties;
}

const STORAGE = (kind: SequenceKind) => `cbm-seq-${kind}`;

/* ── Peças ───────────────────────────────────────────────────────────────────────────────────── */

const base = '/fixtures/colecao';
/** Legendas da coleção (só no ato 2 da editorial): número, nome, detalhe (o detalhe sai no celular). */
const captions: Record<PieceId, [string, string, string]> = {
  main: ['01', cover.name, cover.type],
  device: ['02', 'Celular', cover.name],
  second: ['03', 'MJ Engenharia', 'Landing page'],
};

function Media({ kind, id }: { kind: SequenceKind; id: PieceId }) {
  /* eslint-disable @next/next/no-img-element -- capturas reais com srcset próprio */
  if (id === 'main' && kind === 'cinema') {
    return (
      <picture>
        <source media={PHONE_IMAGE} srcSet={`${cover.base}/page-mobile-420.webp 420w, ${cover.base}/page-mobile-560.webp 560w`} sizes="80vw" width="560" height="2600" />
        <img src={`${cover.base}/page-960.webp`} srcSet={`${cover.base}/page-960.webp 960w, ${cover.base}/page-1440.webp 1440w`} sizes="(min-width: 1024px) 1100px, 90vw"
          width="1440" height="3240" alt={`Home do site ${cover.name}, desenvolvido pela Coded by M`} fetchPriority="high" decoding="async" />
      </picture>
    );
  }
  if (id === 'main') {
    return (
      <img src={`${base}/machado-fold-1080.webp`} srcSet={`${base}/machado-fold-720.webp 720w, ${base}/machado-fold-1080.webp 1080w, ${base}/machado-fold-1440.webp 1440w`}
        sizes="(min-width: 1024px) 62vw, 88vw" width="1440" height="900" alt={`Primeira dobra do site ${cover.name}, desenvolvido pela Coded by M`} fetchPriority="high" decoding="async" />
    );
  }
  // As peças de apoio são parte da coreografia; a descrição fica na protagonista.
  if (id === 'device') {
    // Na cinematográfica abaixo de 1024 px a mesa é menor e a protagonista já é a home de celular (< 700 px):
    // a peça de apoio vira a primeira dobra desktop, mais baixa, para caber na pose do celular.
    return (
      <picture>
        {kind === 'cinema' && <source media="(max-width: 1023px)" srcSet={`${base}/machado-fold-720.webp 720w`} sizes="50vw" width="1440" height="900" />}
        <img src={`${base}/machado-screen-420.webp`} srcSet={`${base}/machado-screen-280.webp 280w, ${base}/machado-screen-420.webp 420w`} sizes="(min-width: 1024px) 15vw, 50vw"
        width="560" height="1212" alt="" decoding="async" />
      </picture>
    );
  }
  return (
    <img src={`${base}/mj-fold-1080.webp`} srcSet={`${base}/mj-fold-720.webp 720w, ${base}/mj-fold-1080.webp 1080w`} sizes="(min-width: 1024px) 40vw, 56vw"
      width="1416" height="885" alt="" decoding="async" />
  );
  /* eslint-enable @next/next/no-img-element */
}

function Piece({ kind, id }: { kind: SequenceKind; id: PieceId }) {
  return (
    <div className={`seq__piece seq__piece--${id}`} style={finalStyle(kind, id)}>
      <div className="seq__frame">
        <div className="seq__wipe"><div className="seq__media"><Media kind={kind} id={id} />{kind === 'cinema' && id === 'main' && <span className="cover__shade" aria-hidden="true" />}</div></div>
      </div>
      {kind === 'editorial' && (
        <p className="seq__caption" aria-hidden="true">
          <span className="seq__caption-line"><span className="seq__caption-number">{captions[id][0]}</span> {captions[id][1]}<span className="seq__caption-detail"> · {captions[id][2]}</span></span>
        </p>
      )}
    </div>
  );
}

/* ── Sequência ───────────────────────────────────────────────────────────────────────────────── */

export function SequenceCover({ kind, freeze, replay }: { kind: SequenceKind; freeze?: 1 | 2 | 3; replay?: boolean }) {
  const root = useRef<HTMLElement>(null);
  const control = useLoopControl();

  useMotion(root, (scope, { mobile }) => {
    const q = gsap.utils.selector(scope);
    const phone = !!mobile;
    const bp = phone ? 'mobile' : 'desktop';
    const acts = choreographies[kind][bp];
    const widths = bases[kind][bp];
    const piece = Object.fromEntries(ORDER.map((id) => [id, q(`.seq__piece--${id}`)[0]])) as Record<PieceId, HTMLElement>;
    const wipe = (id: PieceId) => q(`.seq__piece--${id} .seq__wipe`)[0];
    const media = (id: PieceId) => q(`.seq__piece--${id} .seq__media`)[0];
    const vars = (act: Act, id: PieceId) => poseVars(act.pieces[id], widths[id]);
    const table = q('.seq__table')[0];
    const lines = q('.seq__caption-line');
    const rules = q('.cover__rule');
    const all = ORDER.map((id) => piece[id]);

    const set = (targets: Element[], v: gsap.TweenVars) => { if (targets.length) gsap.set(targets, v); };
    const show = () => set([...all, ...rules], { visibility: 'inherit' });
    const pose = (act: Act) => {
      ORDER.forEach((id) => gsap.set(piece[id], vars(act, id)));
      if (table) gsap.set(table, cameraVars(act.camera));
    };

    // Ato congelado para revisão (?ato=1|2|3).
    if (freeze) {
      show();
      pose(acts[freeze - 1]);
      if (freeze === 2) set(lines, { '--cap': '0%' });
      if (freeze < 3) set(rules, { visibility: 'hidden' });
      return;
    }

    let viewport: ReturnType<typeof watchViewport> | null = null;
    const startAmbient = () => {
      if (kind !== 'cinema' || phone || !table) return;
      // Respiração da mesa: três eixos com períodos sem múltiplo comum, amplitude abaixo de 1°.
      const ambient = gsap.timeline({ paused: true });
      ambient
        .to(table, { '--m-rx': '0.6deg', duration: 7.3, ease: 'sine.inOut', repeat: -1, yoyo: true }, 0)
        .to(table, { '--m-rz': '-0.4deg', duration: 9.1, ease: 'sine.inOut', repeat: -1, yoyo: true }, 0)
        .to(table, { '--m-y': '-6px', duration: 6.1, ease: 'sine.inOut', repeat: -1, yoyo: true }, 0);
      control.loop.current = ambient;
      viewport = watchViewport(scope, ambient, control.userPaused);
      control.sync.current = viewport.sync;
      viewport.start();
      control.setLive(true);
    };
    const cleanup = () => {
      viewport?.disconnect();
      control.loop.current = null;
      control.sync.current = () => {};
      control.setLive(false);
    };

    let seen = false;
    try { seen = !replay && !!sessionStorage.getItem(STORAGE(kind)); } catch { /* sem armazenamento: a sequência roda */ }
    if (seen) {
      show();
      startAmbient();
      return cleanup;
    }
    // Grava "já vista" só quando a timeline de fato toca (no StrictMode o efeito monta, desmonta e monta de novo).
    const remember = () => { try { sessionStorage.setItem(STORAGE(kind), '1'); } catch { /* sem armazenamento: só não é lembrada */ } };

    const k = phone ? 0.85 : 1;
    const t = (s: number) => s * k;
    const [a1, a2, a3] = acts;
    const tl = gsap.timeline({ defaults: { ease: 'power3.inOut' }, onComplete: startAmbient });

    show();
    pose(a1);
    tl.call(remember, [], 0.05);

    if (kind === 'editorial') {
      // Ato 1 · a primeira dobra é revelada de baixo para cima, como uma prova saindo da impressão.
      tl.fromTo(wipe('main'), { yPercent: 100 }, { yPercent: 0, duration: t(1.3), ease: 'power4.inOut' }, 0.05)
        .fromTo(media('main'), { yPercent: -100 }, { yPercent: 0, duration: t(1.3), ease: 'power4.inOut' }, 0.05)
        .fromTo(piece.main, { '--y': `${a1.pieces.main.y + 3}cqw` }, { '--y': `${a1.pieces.main.y}cqw`, duration: t(1.7), ease: 'expo.out' }, 0.1);

      // Ato 2 · a página se rediagrama: o Machado recua para a coluna central, as outras peças entram por máscara.
      const act2 = t(2.0);
      tl.to(piece.main, { ...vars(a2, 'main'), duration: t(1.1), ease: 'expo.inOut' }, act2);
      (['device', 'second'] as const).forEach((id, i) => {
        const at = act2 + t(0.5 + i * 0.12);
        tl.set(piece[id], vars(a2, id), at)
          .fromTo(wipe(id), { yPercent: 100 }, { yPercent: 0, duration: t(0.95), ease: 'expo.out' }, at)
          .fromTo(media(id), { yPercent: -100 }, { yPercent: 0, duration: t(0.95), ease: 'expo.out' }, at);
      });
      tl.fromTo(lines, { '--cap': '110%' }, { '--cap': '0%', duration: t(0.55), ease: 'power3.out', stagger: 0.07 }, act2 + t(0.95));

      // Ato 3 · composição final: legendas saem, o MJ é recolhido pela máscara, o Machado volta a protagonista.
      const act3 = t(3.85);
      tl.to(lines, { '--cap': '-110%', duration: t(0.3), ease: 'power2.in', stagger: 0.04 }, act3)
        .to(wipe('second'), { yPercent: -100, duration: t(0.6), ease: 'power3.in' }, act3)
        .to(media('second'), { yPercent: 100, duration: t(0.6), ease: 'power3.in' }, act3)
        .set(piece.second, { '--o': 0 }, act3 + t(0.6))
        .to(piece.main, { ...vars(a3, 'main'), duration: t(1.25), ease: 'expo.inOut' }, act3 + t(0.2))
        .to(piece.device, { ...vars(a3, 'device'), duration: t(1.25), ease: 'expo.inOut' }, act3 + t(0.32));
    } else {
      // Ato 1 · a C2: a folha pousa na mesa.
      tl.fromTo(piece.main, { '--o': 0 }, { '--o': 1, duration: 0.7, ease: 'power2.out' }, 0)
        .fromTo(table, { '--m-rx': phone ? '5deg' : '8deg', '--m-y': phone ? '24px' : '56px' },
          { '--m-rx': '0deg', '--m-y': '0px', duration: t(1.8), ease: 'expo.out' }, 0);

      // Ato 2 · a câmera recua; as peças sobem da profundidade da mesa.
      const act2 = t(2.0);
      tl.to(table, { ...cameraVars(a2.camera), duration: t(1.5), ease: 'power3.inOut' }, act2)
        .to(piece.main, { ...vars(a2, 'main'), duration: t(1.5), ease: 'power3.inOut' }, act2)
        .to(piece.second, { ...vars(a2, 'second'), duration: t(1.3), ease: 'expo.out' }, act2 + t(0.35))
        .to(piece.device, { ...vars(a2, 'device'), duration: t(1.3), ease: 'expo.out' }, act2 + t(0.5));

      // Ato 3 · a câmera volta, o MJ afunda e some, o celular pousa sobre a borda do Machado. As linhas fecham.
      const act3 = t(3.85);
      tl.to(piece.second, { ...vars(a3, 'second'), duration: t(0.9), ease: 'power2.in' }, act3)
        .to(table, { ...cameraVars(a3.camera), duration: t(1.5), ease: 'power3.inOut' }, act3 + t(0.1))
        .to(piece.main, { ...vars(a3, 'main'), duration: t(1.5), ease: 'power3.inOut' }, act3 + t(0.1))
        .to(piece.device, { ...vars(a3, 'device'), duration: t(1.5), ease: 'power3.inOut' }, act3 + t(0.2));
      if (!phone) {
        tl.fromTo(q('.cover__rule--x'), { scaleX: 0 }, { scaleX: 1, duration: 1.2, ease: 'expo.out' }, act3 + t(1.2))
          .fromTo(q('.cover__rule--y'), { scaleY: 0 }, { scaleY: 1, duration: 1.0, ease: 'expo.out' }, act3 + t(1.3));
      }
    }

    return () => { tl.kill(); cleanup(); };
  });

  return (
    <figure ref={root} className={`cover seq seq--${kind}`}>
      <div className="cover__stage seq__stage">
        {kind === 'cinema' ? (
          <div className="cover__sheet seq__table">
            {ORDER.map((id) => <Piece key={id} kind={kind} id={id} />)}
            <span className="cover__rule cover__rule--x" aria-hidden="true" />
            <span className="cover__rule cover__rule--y" aria-hidden="true" />
          </div>
        ) : (
          ORDER.map((id) => <Piece key={id} kind={kind} id={id} />)
        )}
      </div>
      <Credit>
        {kind === 'cinema' && <PauseControl live={control.live} paused={control.paused} onToggle={control.toggle} />}
      </Credit>
    </figure>
  );
}
