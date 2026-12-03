import type { CSSProperties } from 'react';
import { cover, heroCopy, projects, type Project, type Variant } from './content';
import { LayeredCover, LivingCover, RevealCover } from './motion';
import { SequenceCover } from './sequence';

const W = 1440;
const H = 900;

/** Lockup do manual: símbolo oficial + CODED BY M em Panchang 700, BY em vermelho. */
export function Brand() {
  return (
    <span className="brand" role="img" aria-label="Coded by M">
      {/* eslint-disable-next-line @next/next/no-img-element -- SVG oficial de 469 bytes */}
      <img src="/brand.svg" alt="" width="142" height="161" />
      <span className="brand__word" aria-hidden="true">Coded <span>by</span> M</span>
    </span>
  );
}

/** Retângulo [x, y, w, h] da captura 1440×900 → clip-path inset(). */
function inset(rect: readonly number[] | null) {
  if (!rect) return 'inset(100%)';
  const [x, y, w, h] = rect;
  const pct = (value: number, total: number) => `${((value / total) * 100).toFixed(3)}%`;
  return `inset(${pct(y, H)} ${pct(W - x - w, W)} ${pct(H - y - h, H)} ${pct(x, W)})`;
}

function Caption({ project, legend }: { project: Project; legend?: string }) {
  const detail = projects[project];
  return (
    <figcaption className="caption">
      <span className="caption__name">{detail.name}</span>
      <span className="caption__kind">{detail.kind}</span>
      {legend && <span className="caption__legend">{legend}</span>}
    </figcaption>
  );
}

/** A · a primeira dobra do site, inteira. Mobile recebe a captura de celular, não a de desktop reduzida. */
function Exhibit({ project }: { project: Project }) {
  const base = `/fixtures/${project}`;
  return (
    <figure className="exhibit">
      <Caption project={project} />
      <picture className="exhibit__frame">
        <source
          media="(max-width: 699px)"
          srcSet={`${base}/mobile/final-390.webp 390w, ${base}/mobile/final-650.webp 650w, ${base}/mobile/final-780.webp 780w`}
          sizes="calc(100vw - 2.75rem)"
          width="390"
          height="844"
        />
        <img
          src={`${base}/desktop/final-720.webp`}
          srcSet={`${base}/desktop/final-720.webp 720w, ${base}/desktop/final-1440.webp 1440w`}
          sizes="(min-width: 1640px) 1056px, (min-width: 1024px) 62vw, 92vw"
          width={W}
          height={H}
          alt={`Primeira dobra do site ${projects[project].name}`}
          fetchPriority="high"
          decoding="async"
        />
      </picture>
    </figure>
  );
}

/**
 * B · as três exportações compartilham viewport, origem e escala. A interface final é a base;
 * as outras camadas aparecem apenas dentro de limites reais do DOM (coluna de texto e faixa inferior).
 * Desktop: coluna em grid medido (rótulos legíveis nessa escala), faixa em wireframe.
 * Celular: coluna em wireframe (o grid fica ilegível reduzido), faixa em grid.
 * Quando o projeto informa o container, a placa é dimensionada para que a grade de 12 colunas
 * do site coincida com a grade da página.
 */
function Registration({ project }: { project: Project }) {
  const detail = projects[project];
  const base = `/fixtures/${project}/desktop`;
  const style = {
    '--clip-panel': inset(detail.panel),
    '--clip-rail': inset(detail.rail),
    ...(detail.container && {
      '--plate-scale': `${W / detail.container.width}`,
      '--plate-offset': `${detail.container.left / detail.container.width}`,
    }),
  } as CSSProperties;

  return (
    <figure className="registration" data-registered={detail.container ? '' : undefined} style={style}>
      <Caption project={project} legend="Interface e estrutura de layout do mesmo projeto, em registro." />
      <div className="registration__plate">
        {(['final', 'wireframe', 'grid'] as const).map((layer) => (
          // eslint-disable-next-line @next/next/no-img-element -- camadas registradas, mesmas dimensões
          <img
            key={layer}
            className={`registration__layer registration__layer--${layer}`}
            src={`${base}/${layer}-720.webp`}
            srcSet={`${base}/${layer}-720.webp 720w, ${base}/${layer}-1440.webp 1440w`}
            sizes="(min-width: 1640px) 1756px, 98vw"
            width={W}
            height={H}
            alt={layer === 'final'
              ? `Site ${detail.name}: interface publicada, com a coluna de texto substituída por sua estrutura de layout`
              : ''}
            fetchPriority={layer === 'final' ? 'high' : 'low'}
            decoding="async"
          />
        ))}
      </div>
    </figure>
  );
}

/** Etiqueta do projeto: identificação factual, sem link concorrente com o CTA. */
function CoverLabel() {
  return (
    <figcaption className="label">
      <span className="label__name">{cover.name}</span>
      <span className="label__year">{cover.year}</span>
      <span className="label__type">{cover.type}</span>
      <span className="label__sector">{cover.sector}</span>
    </figcaption>
  );
}

/** C · a home publicada do Machado como plano inclinado. Celular recebe a home de celular. */
function Perspective() {
  return (
    <figure className="cover cover--perspective">
      <CoverLabel />
      <div className="cover__stage">
        <picture className="cover__plane">
          <source
            media="(max-width: 699px)"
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
      </div>
    </figure>
  );
}

/**
 * C refinada · mesma composição da C. A folha recebe queda atmosférica no fundo (mais longe, mais escuro),
 * aresta clara de espessura e duas linhas de construção da própria perspectiva, que saem do canto superior
 * esquerdo da folha: uma segue a aresta superior em direção ao texto, outra a aresta lateral, para o fundo.
 */
function RefinedPerspective() {
  return (
    <figure className="cover cover--refined">
      <div className="cover__stage">
        <div className="cover__sheet">
          <picture className="cover__page">
            <source
              media="(max-width: 699px)"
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
          <span className="cover__rule cover__rule--x" aria-hidden="true" />
          <span className="cover__rule cover__rule--y" aria-hidden="true" />
        </div>
      </div>
      <figcaption className="credit">
        <span className="credit__name">{cover.name}</span>
        <span className="credit__year">{cover.year}</span>
        <span className="credit__meta">{cover.type} · {cover.sector}</span>
      </figcaption>
    </figure>
  );
}

function Arrow() {
  return (
    <svg className="button__arrow" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
      <path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
    </svg>
  );
}

/** D · peça central de frente: primeira dobra ampla, outra seção do mesmo site ao fundo. */
function Exposed() {
  return (
    <figure className="cover cover--exposed">
      <div className="cover__stage">
        {/* eslint-disable-next-line @next/next/no-img-element -- segunda seção do mesmo site, plano de fundo */}
        <img
          className="cover__back"
          src={`${cover.base}/section-720.webp`}
          srcSet={`${cover.base}/section-720.webp 720w, ${cover.base}/section-1440.webp 1440w`}
          sizes="(min-width: 1024px) 34vw, 60vw"
          width="1440"
          height="698"
          alt=""
          decoding="async"
        />
        {/* eslint-disable-next-line @next/next/no-img-element -- primeira dobra do site, peça central */}
        <img
          className="cover__front"
          src={`${cover.base}/fold-960.webp`}
          srcSet={`${cover.base}/fold-960.webp 960w, ${cover.base}/fold-1440.webp 1440w, ${cover.base}/fold-2160.webp 2160w`}
          sizes="(min-width: 1024px) 66vw, 100vw"
          width="1440"
          height="900"
          alt={`Primeira dobra do site ${cover.name}, desenvolvido pela Coded by M`}
          fetchPriority="high"
          decoding="async"
        />
      </div>
      <CoverLabel />
    </figure>
  );
}

export function Hero({ variant, project, typeface, background, returnTo, freeze, replay }: {
  variant: Variant;
  project: Project;
  typeface: 'brand' | 'geist';
  background: 'brand' | 'graphite';
  returnTo: string;
  freeze?: 1 | 2 | 3;
  replay?: boolean;
}) {
  const quote = `/orcamento?voltar=${encodeURIComponent(returnTo)}`;
  /** C2, as variações de motion e a sequência em três atos compartilham a composição refinada. */
  const refined = variant === 'c2' || variant.startsWith('c2-') || variant.startsWith('seq-');

  return (
    <div className={`hero hero--${variant}${refined && variant !== 'c2' ? ' hero--c2' : ''}`} data-type={typeface} data-bg={background}>
      <a className="skip" href="#conteudo">Pular para o conteúdo</a>
      <header className="hero__header wrap">
        <Brand />
        <a className="hero__header-action" href={quote}>{heroCopy.action}</a>
      </header>
      <main id="conteudo" className="hero__grid wrap" tabIndex={-1}>
        <div className="hero__heading">
          <p className="hero__eyebrow">{heroCopy.eyebrow}</p>
          <h1>
            <span className="hero__line">{heroCopy.title[0]}</span>{' '}
            <span className="hero__line">{heroCopy.title[1]}</span>
          </h1>
        </div>
        <div className="hero__offer">
          <p className="hero__description">{heroCopy.description}</p>
          <a className="button button--primary hero__action" href={quote}>
            <span>{heroCopy.action}</span>
            {refined && <Arrow />}
          </a>
          <p className="hero__note">
            {heroCopy.noteParts.map((part, index) => (
              <span key={part}>{index > 0 && ' '}<span className="nowrap">{part}</span></span>
            ))}
          </p>
        </div>
        {variant === 'a' && <Exhibit project={project} />}
        {variant === 'b' && <Registration project={project} />}
        {variant === 'c' && <Perspective />}
        {variant === 'c2' && <RefinedPerspective />}
        {variant === 'c2-reveal' && <RevealCover project={project === 'zion-guinchos' ? 'zion-guinchos' : 'machado-plataformas'} />}
        {variant === 'c2-living' && <LivingCover />}
        {variant === 'c2-layers' && <LayeredCover />}
        {variant === 'seq-editorial' && <SequenceCover kind="editorial" freeze={freeze} replay={replay} />}
        {variant === 'seq-cinema' && <SequenceCover kind="cinema" freeze={freeze} replay={replay} />}
        {variant === 'd' && <Exposed />}
      </main>
    </div>
  );
}
