import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './tokens.css';
import './playground.css';

export const metadata: Metadata = {
  title: 'Creative Playground · Coded by M',
  icons: { icon: '/brand.svg' },
  robots: { index: false, follow: false, noarchive: true },
};

const MOTION_GATE = "(function(d){try{if(matchMedia('(prefers-reduced-motion: no-preference)').matches){d.classList.add('motion');setTimeout(function(){if(!window.__cbmMotion)d.classList.remove('motion')},4000);if(!/[?&](sequencia|ato)\\b/.test(location.search)){['editorial','cinema'].forEach(function(k){if(sessionStorage.getItem('cbm-seq-'+k))d.classList.add('seq-seen-'+k)})}}}catch(e){}})(document.documentElement)";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        {/* Antes da primeira pintura: liga o estado inicial do motion só se o usuário não pediu movimento reduzido.
            Se a hidratação não acontecer em 4 s, a classe sai e a composição estática aparece.
            A sequência em três atos já vista nesta sessão abre direto na composição final (seq-seen-*). */}
        <script dangerouslySetInnerHTML={{ __html: MOTION_GATE }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
