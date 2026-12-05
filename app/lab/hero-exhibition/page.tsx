import type { Metadata } from "next";
import { HeroExhibitionLab } from "@/components/lab/hero-exhibition/HeroExhibitionLab";
import type { LabVariant } from "@/components/lab/hero-exhibition/HeroExhibitionLab";

export const metadata: Metadata = { title: "Laboratório · hero digital exhibition" };

/**
 * Protótipo da hero da home em 3 atos (exibição, coleção, composição final),
 * em duas variantes. Herda o noindex de `app/lab/layout.tsx`.
 *
 *   ?v=aparelho | editorial | cinematica   variante (padrão: aparelho)
 *   ?estado=1 | 2 | 3           congela no fim do ato
 *   ?t=2.4                      congela num instante da sequência (aparelho)
 *   ?sessao=1                   respeita a sessão, como faria na home
 *   ?clean=1                    sem a barra do laboratório
 */
export default function HeroExhibitionPage({
  searchParams,
}: {
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const one = (k: string) => {
    const v = searchParams[k];
    return Array.isArray(v) ? v[0] : v;
  };
  const v = one("v");
  const variant: LabVariant = v === "cinematica" || v === "editorial" ? v : "aparelho";
  const e = Number(one("estado"));
  const freeze = e === 1 || e === 2 || e === 3 ? e : undefined;
  return (
    <HeroExhibitionLab variant={variant} freeze={freeze} clean={one("clean") === "1"} session={one("sessao") === "1"} at={one("t") ? Number(one("t")) : undefined} />
  );
}
