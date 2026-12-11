import type { Metadata } from "next";
import { VitrineLab, type Versao } from "@/components/lab/vitrine/VitrineLab";

export const metadata: Metadata = {
  title: "Laboratório · vitrine de projetos, segunda geração (playground)",
};

/**
 * Creative Playground da seção 03 — as duas direções novas, vindas de pesquisa
 * em referência real. Herda o noindex de `app/lab/layout.tsx`.
 *
 *   ?v=indice|teatro|chamada|monumental|faixas   direção aberta (padrão: indice)
 *   ?static=1                  sem motion (screenshot)
 *   ?clean=1                   sem a barra do laboratório
 */
export default function VitrineLabPage({
  searchParams,
}: {
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const um = (k: string) => {
    const v = searchParams[k];
    return Array.isArray(v) ? v[0] : v;
  };
  const pedido = um("v");
  const inicial: Versao =
    pedido === "teatro" || pedido === "chamada" || pedido === "monumental" || pedido === "faixas"
      ? pedido
      : "indice";

  return (
    <VitrineLab
      inicial={inicial}
      estatico={um("static") === "1"}
      limpo={um("clean") === "1"}
    />
  );
}
