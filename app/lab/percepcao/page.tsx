import type { Metadata } from "next";
import { PercepcaoLab, type Versao } from "@/components/lab/percepcao/PercepcaoLab";

export const metadata: Metadata = { title: "Laboratório · percepção de valor (playground)" };

/**
 * Creative Playground da seção 04 (Perception Shift). Herda o noindex de
 * `app/lab/layout.tsx`.
 *
 *   ?v=a1|a2    direção aberta (padrão: a2, a direção definida)
 *   ?static=1   sem motion (screenshot)
 *   ?clean=1    sem a barra do laboratório
 */
export default function PercepcaoLabPage({
  searchParams,
}: {
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const um = (k: string) => {
    const v = searchParams[k];
    return Array.isArray(v) ? v[0] : v;
  };
  const inicial: Versao = um("v") === "a1" ? "a1" : "a2";

  return <PercepcaoLab inicial={inicial} estatico={um("static") === "1"} limpo={um("clean") === "1"} />;
}
