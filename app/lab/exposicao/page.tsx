import type { Metadata } from "next";
import { ExposicaoLab, type Versao } from "@/components/lab/exposicao/ExposicaoLab";

export const metadata: Metadata = { title: "Laboratório · exposição de projetos (playground)" };

/**
 * Creative Playground da seção de projetos: a versão atual e quatro alternativas
 * de direção de arte no mesmo endereço. Herda o noindex de `app/lab/layout.tsx`.
 *
 *   ?v=atual|a|b|c|d   versão aberta (padrão: a)
 *   ?static=1          sem motion e sem vídeo (screenshot)
 *   ?clean=1           sem a barra do laboratório
 */
export default function ExposicaoLabPage({
  searchParams,
}: {
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const um = (k: string) => {
    const v = searchParams[k];
    return Array.isArray(v) ? v[0] : v;
  };
  const bruto = um("v");
  const inicial: Versao =
    bruto === "atual" || bruto === "b" || bruto === "c" || bruto === "d" ? bruto : "a";

  return <ExposicaoLab inicial={inicial} estatico={um("static") === "1"} limpo={um("clean") === "1"} />;
}
