import type { Metadata } from "next";
import { HeroCena } from "@/components/lab/hero/HeroCena";
import { HeroMonumental } from "@/components/lab/hero/HeroMonumental";

export const metadata: Metadata = { title: "Laboratório · hero (seção 01)" };

/**
 * Seção 01 da landing (hero), isolada. Herda o noindex de
 * `app/lab/layout.tsx`.
 *
 *   (padrão)        a hero em cena, a que está em /criacao-de-sites
 *   ?v=monumental   a hero anterior, para comparar
 *   ?static=1       sem motion (screenshot)
 */
export default function HeroLabPage({
  searchParams,
}: {
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const um = (x: string | string[] | undefined) => (Array.isArray(x) ? x[0] : x);
  const estatico = um(searchParams.static) === "1";
  const Hero = um(searchParams.v) === "monumental" ? HeroMonumental : HeroCena;
  return (
    <main style={{ background: "rgb(var(--cbm-base))", minHeight: "100vh" }}>
      <Hero estatico={estatico} />
    </main>
  );
}
