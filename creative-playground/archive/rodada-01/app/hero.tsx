import { heroCopy, projects, type Project, type Variant } from './content';

const layers = ['grid', 'wireframe', 'final'] as const;

export function Brand() {
  return (
    <span className="brand">
      {/* eslint-disable-next-line @next/next/no-img-element -- original 469-byte SVG */}
      <img src="/brand.svg" alt="" width="142" height="161" />
      <span>Coded <b>by</b> M</span>
    </span>
  );
}

function ProjectPicture({ project, variant, layer }: {
  project: Project;
  variant: Variant;
  layer: (typeof layers)[number];
}) {
  const base = `/fixtures/${project}`;
  const sizes = variant === 'a'
    ? '(min-width: 1640px) 878px, (min-width: 1024px) 52vw, 89vw'
    : '(min-width: 1640px) 824px, (min-width: 1024px) 59vw, 89vw';
  const mobileSizes = variant === 'a'
    ? '(min-width: 534px) 490px, calc(100vw - 44px)'
    : '(min-width: 550px) 440px, calc(100vw - 76px)';
  const isFinal = layer === 'final';

  return (
    <picture className={`project__layer project__layer--${layer}`}>
      <source
        media="(max-width: 699px)"
        srcSet={`${base}/mobile/${layer}-390.webp 390w, ${base}/mobile/${layer}-650.webp 650w, ${base}/mobile/${layer}-780.webp 780w`}
        sizes={mobileSizes}
        width="390"
        height="844"
      />
      <img
        src={`${base}/desktop/${layer}-720.webp`}
        srcSet={`${base}/desktop/${layer}-720.webp 720w, ${base}/desktop/${layer}-1440.webp 1440w`}
        sizes={sizes}
        width="1440"
        height="900"
        alt={isFinal ? `Captura do site ${projects[project].name}` : ''}
        fetchPriority={isFinal ? 'high' : 'low'}
        decoding="async"
      />
    </picture>
  );
}

function ProjectProof({ project, variant }: { project: Project; variant: Variant }) {
  const detail = projects[project];

  return (
    <figure className="project">
      <figcaption className="project__caption">
        <span className="project__name">{detail.name}</span>
        <span className="project__type">{detail.type}</span>
        {variant === 'b' && <span className="project__legend">Grid e wireframe</span>}
      </figcaption>
      <div className="project__plate">
        {(variant === 'b' ? layers : ['final'] as const).map((layer) => (
          <ProjectPicture key={layer} project={project} variant={variant} layer={layer} />
        ))}
      </div>
    </figure>
  );
}

export function Hero({ variant, project, typeface, background, returnTo }: {
  variant: Variant;
  project: Project;
  typeface: 'brand' | 'geist';
  background: 'brand' | 'graphite';
  returnTo: string;
}) {
  const quote = `/orcamento?voltar=${encodeURIComponent(returnTo)}`;

  return (
    <div className={`hero hero--${variant}`} data-type={typeface} data-bg={background}>
      <a className="skip" href="#conteudo">Pular para o conteúdo</a>
      <header className="hero__header wrap">
        <Brand />
        <a className="hero__header-action" href={quote}>{heroCopy.action}</a>
      </header>
      <main id="conteudo" className="hero__layout wrap" tabIndex={-1}>
        <div className="hero__heading">
          <p className="hero__eyebrow">{heroCopy.eyebrow}</p>
          <h1>{heroCopy.title[0]}{' '}<span className="hero__title-tail">{heroCopy.title[1]}</span></h1>
        </div>
        <div className="hero__details">
          <p className="hero__description">{heroCopy.description}</p>
          <a className="button button--primary" href={quote}>{heroCopy.action}</a>
          <p className="hero__note">{heroCopy.note}</p>
        </div>
        <ProjectProof project={project} variant={variant} />
      </main>
    </div>
  );
}
