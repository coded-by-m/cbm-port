import type { Metadata } from "next";
import { AnatomiaLab, type Versao } from "@/components/lab/anatomia/AnatomiaLab";

export const metadata: Metadata = { title: "Laboratório · anatomia da excelência (playground)" };

/**
 * Creative Playground da seção 05 (Anatomy of Excellence). Herda o noindex
 * de `app/lab/layout.tsx`.
 *
 *   ?v=c1|c2|a  direção aberta (padrão: c2, a direção definida; a = C2 enxuta)
 *   ?static=1   sem motion (screenshot)
 *   ?clean=1    sem a barra e sem o dossiê de pendências
 */
export default function AnatomiaLabPage({
  searchParams,
}: {
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const um = (k: string) => {
    const v = searchParams[k];
    return Array.isArray(v) ? v[0] : v;
  };
  const inicial: Versao = um("v") === "c1" ? "c1" : um("v") === "a" ? "a" : "c2";

  return <AnatomiaLab inicial={inicial} estatico={um("static") === "1"} limpo={um("clean") === "1"} />;
}
