import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './tokens.css';
import './playground.css';

export const metadata: Metadata = {
  title: 'Creative Playground · Coded by M',
  icons: { icon: '/brand.svg' },
  robots: { index: false, follow: false, noarchive: true },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
