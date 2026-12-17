import type { Metadata } from "next";
import { HeroEstudio } from "@/components/lab/hero/HeroEstudio";
import { HeroCena } from "@/components/lab/hero/HeroCena";
import { HeroMonumental } from "@/components/lab/hero/HeroMonumental";

export const metadata: Metadata = { title: "Laboratório · hero (seção 01)" };

/**
 * Seção 01 da landing (hero), isolada. Herda o noindex de
 * `app/lab/layout.tsx`.
 *
 *   (padrão)        a hero em cena, a que está em /criacao-de-sites
 *   ?v=monumental   a hero anterior, para comparar
 *   ?v=sinal, ?v=editorial e ?v=fachada   estudos da nova hero
 *   ?static=1       sem motion (screenshot)
 */
export default function HeroLabPage({
  searchParams,
}: {
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const um = (x: string | string[] | undefined) => (Array.isArray(x) ? x[0] : x);
  const estatico = um(searchParams.static) === "1";
  const versao = um(searchParams.v);
  const Hero = versao === "monumental" ? HeroMonumental : HeroCena;
  return (
    <main style={{ background: "rgb(var(--cbm-base))", minHeight: "100vh" }}>
      {versao === "sinal" || versao === "editorial" || versao === "fachada" ? (
        <HeroEstudio versao={versao} estatico={estatico} />
      ) : (
        <Hero estatico={estatico} />
      )}
      {!estatico && (
        <nav aria-label="Comparar versões da hero" className="flex flex-wrap justify-center gap-x-6 px-5 py-6">
          {["sinal", "editorial", "fachada", "atual", "monumental"].map((v) => (
            <a
              key={v}
              className="inline-flex min-h-11 items-center capitalize hover:underline aria-[current=page]:underline"
              href={v === "atual" ? "/lab/hero" : `?v=${v}`}
              aria-current={(versao ?? "atual") === v ? "page" : undefined}
            >
              {v}
            </a>
          ))}
        </nav>
      )}
    </main>
  );
}
