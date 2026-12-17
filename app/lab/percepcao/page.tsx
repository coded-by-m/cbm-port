import type { Metadata } from "next";
import { PercepcaoLab, type Versao } from "@/components/lab/percepcao/PercepcaoLab";

export const metadata: Metadata = { title: "Laboratório · percepção de valor (playground)" };

/**
 * Creative Playground da seção 04 (Perception Shift). Herda o noindex de
 * `app/lab/layout.tsx`.
 *
 *   ?v=imersivo|a2|a1    direção aberta (padrão: imersivo)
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
  const v = um("v");
  const inicial: Versao = v === "a1" || v === "a2" ? v : "imersivo";

  return <PercepcaoLab inicial={inicial} estatico={um("static") === "1"} limpo={um("clean") === "1"} />;
}
