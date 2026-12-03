import { notFound } from 'next/navigation';
import { variants } from '../content';
import { Hero } from '../hero';

type RouteProps = {
  params: { variant: string };
  searchParams: Record<string, string | string[] | undefined>;
};

export function generateMetadata({ params }: RouteProps) {
  const variant = params.variant === 'hero-b' ? 'b' : 'a';
  return { title: `${variants[variant].name} · Coded by M` };
}

export default function HeroPage({ params, searchParams }: RouteProps) {
  if (params.variant !== 'hero-a' && params.variant !== 'hero-b') notFound();

  const options = new URLSearchParams();
  const project = searchParams.projeto === 'machado' ? 'machado-plataformas' : 'zion-guinchos';
  const typeface = searchParams.tipo === 'marca' ? 'brand' : 'geist';
  const background = searchParams.fundo === 'marca' ? 'brand' : 'graphite';
  if (project === 'machado-plataformas') options.set('projeto', 'machado');
  if (typeface === 'brand') options.set('tipo', 'marca');
  if (background === 'brand') options.set('fundo', 'marca');

  const route = `/${params.variant}`;
  return <Hero
    variant={params.variant === 'hero-a' ? 'a' : 'b'}
    project={project}
    typeface={typeface}
    background={background}
    returnTo={options.size ? `${route}?${options}` : route}
  />;
}
