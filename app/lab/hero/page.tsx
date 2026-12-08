import type { Metadata } from "next";
import { HeroMonumental } from "@/components/lab/hero/HeroMonumental";

export const metadata: Metadata = { title: "Laboratório · hero Monumental (seção 01)" };

/**
 * Seção 01 da landing nova (hero) na linguagem Monumental, isolada. Herda o
 * noindex de `app/lab/layout.tsx`. Não está montada em /criacao-de-sites.
 *
 *   ?static=1   sem motion (screenshot)
 */
export default function HeroLabPage({
  searchParams,
}: {
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const v = searchParams.static;
  const estatico = (Array.isArray(v) ? v[0] : v) === "1";
  return (
    <main style={{ background: "rgb(var(--cbm-base))", minHeight: "100vh" }}>
      <HeroMonumental estatico={estatico} />
    </main>
  );
}
