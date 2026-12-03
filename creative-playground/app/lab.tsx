import type { ReactNode } from 'react';
import { Brand } from './hero';

export const captures = [
  { slug: 'desktop', label: 'Desktop', width: 1440, height: 900 },
  { slug: 'mobile', label: 'Mobile', width: 390, height: 844 },
] as const;

const links = [
  ['/tokens', 'Tokens'], ['/hero-seq-editorial', 'Sequência editorial'], ['/hero-seq-cinema', 'Sequência cinema'], ['/hero-c2-reveal', 'C1 Reveal'], ['/hero-c2-living', 'C2 Living'], ['/hero-c2-layers', 'C3 Layers'], ['/hero-c2', 'Hero C refinada'], ['/hero-c', 'Hero C'], ['/hero-d', 'Hero D'], ['/hero-a', 'Hero A'], ['/hero-b', 'Hero B'], ['/comparar', 'Comparar'], ['/qa', 'QA'],
] as const;

export function LabFrame({ title, active, children }: { title: string; active?: string; children: ReactNode }) {
  return (
    <div className="lab wrap">
      <header className="lab__header">
        <a className="lab__brand" href="/" aria-label="Coded by M · Creative Playground"><Brand /></a>
        <nav aria-label="Creative Playground">
          {links.map(([href, label]) => (
            <a key={href} href={href} aria-current={active === href ? 'page' : undefined}>{label}</a>
          ))}
        </nav>
      </header>
      <main className="lab__main">
        <h1>{title}</h1>
        {children}
      </main>
    </div>
  );
}
