import type { Metadata } from "next";
import { EditorialVoices } from "@/components/lab/editorial-voices/EditorialVoices";
import { EditorialVoicesV1 } from "@/components/lab/editorial-voices/EditorialVoicesV1";
import { EditorialVoicesV2 } from "@/components/lab/editorial-voices/EditorialVoicesV2";
import { EditorialVoicesV3 } from "@/components/lab/editorial-voices/EditorialVoicesV3";

export const metadata: Metadata = { title: "Laboratório · depoimentos (Editorial Voices)" };

/**
 * Seção 02 da landing, isolada. Herda o noindex de `app/lab/layout.tsx`.
 *
 *   padrão         V5 aprovada: coluna do título numa lâmina off-white
 *   ?v=cena        a que está na landing: a 02 no mundo da hero escura
 *   ?v=4           V5 sem a lâmina (título no escuro)
 *   ?v=1 | 2 | 3   versões anteriores, para comparação
 *   ?static=1   sem as entradas do GSAP (screenshots)
 */
export default function DepoimentosLabPage({
  searchParams,
}: {
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const one = (k: string) => {
    const v = searchParams[k];
    return Array.isArray(v) ? v[0] : v;
  };
  const motion = one("static") !== "1";
  const v = one("v");
  const Section = v === "1" ? EditorialVoicesV1 : v === "2" ? EditorialVoicesV2 : v === "3" ? EditorialVoicesV3 : EditorialVoices;
  return (
    <div className="site-home" style={{ background: "rgb(var(--cbm-base))", minHeight: "100svh" }}>
      <main>
        {v === "1" || v === "2" || v === "3" ? (
          <Section motion={motion} />
        ) : (
          <EditorialVoices motion={motion} lightHead={v !== "4"} cena={v === "cena"} />
        )}
      </main>
    </div>
  );
}
