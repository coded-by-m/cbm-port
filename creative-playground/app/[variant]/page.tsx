import { notFound } from 'next/navigation';
import { variants } from '../content';
import { Hero } from '../hero';

type RouteProps = {
  params: { variant: string };
  searchParams: Record<string, string | string[] | undefined>;
};

export function generateMetadata({ params }: RouteProps) {
  const key = params.variant.replace('hero-', '') as keyof typeof variants;
  return { title: `${variants[key]?.name ?? 'Hero'} · Coded by M` };
}

export default function HeroPage({ params, searchParams }: RouteProps) {
  const key = params.variant.replace('hero-', '');
  if (!/^hero-(a|b|c|c2|d|c2-reveal|c2-living|c2-layers|seq-editorial|seq-cinema)$/.test(params.variant)) notFound();

  const options = new URLSearchParams();
  // As variações de motion partem da capa Machado; ?projeto=zion troca as camadas da C1 pelo projeto publicado.
  const motion = key.startsWith('c2-') || key.startsWith('seq-');
  // Sequência em três atos: ?ato=1|2|3 congela um ato (revisão), ?sequencia repete a entrada na mesma sessão.
  const act = Number(searchParams.ato);
  const freeze = act === 1 || act === 2 || act === 3 ? act : undefined;
  const replay = searchParams.sequencia !== undefined;
  const project = searchParams.projeto === 'machado' || (motion && searchParams.projeto !== 'zion') ? 'machado-plataformas' : 'zion-guinchos';
  const typeface = searchParams.tipo === 'marca' ? 'brand' : 'geist';
  const background = searchParams.fundo === 'marca' ? 'brand' : 'graphite';
  if (project === 'machado-plataformas' && !motion) options.set('projeto', 'machado');
  if (project === 'zion-guinchos' && motion) options.set('projeto', 'zion');
  if (typeface === 'brand') options.set('tipo', 'marca');
  if (background === 'brand') options.set('fundo', 'marca');

  const route = `/${params.variant}`;
  return <Hero
    variant={key as keyof typeof variants}
    project={project}
    typeface={typeface}
    background={background}
    returnTo={options.size ? `${route}?${options}` : route}
    freeze={freeze}
    replay={replay}
  />;
}
