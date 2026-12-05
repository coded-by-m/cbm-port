import type { Metadata } from "next";
import { EngineeredExhibition } from "@/components/lab/engineered-exhibition/EngineeredExhibition";

export const metadata: Metadata = { title: "Laboratório · projetos selecionados (Engineered Exhibition)" };

/**
 * Seção 03 da landing, isolada. Herda o noindex de `app/lab/layout.tsx`.
 *
 *   ?static=1   sem entradas do GSAP e sem vídeos (screenshots)
 */
export default function ProjetosSelecionadosLabPage({
  searchParams,
}: {
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const v = searchParams.static;
  const still = (Array.isArray(v) ? v[0] : v) === "1";
  return (
    <div className="site-home" style={{ background: "rgb(var(--cbm-base))", minHeight: "100svh" }}>
      <main>
        <EngineeredExhibition motion={!still} />
      </main>
    </div>
  );
}
