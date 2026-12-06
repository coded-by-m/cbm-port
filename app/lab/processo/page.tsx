import type { Metadata } from "next";
import { EditorialMasonry } from "@/components/lab/processo/EditorialMasonry";
import { DEPENDENCIAS } from "@/components/lab/processo/dados";
import s from "./page.module.css";

export const metadata: Metadata = { title: "Laboratório · nosso processo (playground)" };

/**
 * Creative Playground da seção 06 (Editorial Masonry). Herda o noindex de
 * `app/lab/layout.tsx`.
 *
 * Uma implementação só: o briefing pediu alta fidelidade a uma referência
 * aprovada, não um leque de variantes. Por isso aqui não há barra de
 * direções — só a seção e o que ainda falta para ela subir.
 *
 *   ?static=1   sem motion (screenshot)
 *   ?clean=1    sem o dossiê de pendências
 */
export default function ProcessoLabPage({
  searchParams,
}: {
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const um = (k: string) => {
    const v = searchParams[k];
    return Array.isArray(v) ? v[0] : v;
  };
  const limpo = um("clean") === "1";

  return (
    <main className={s.main}>
      <EditorialMasonry estatico={um("static") === "1"} />

      {!limpo && (
        <section className={s.dossie}>
          <h2 className={s.dossieTitulo}>O que falta</h2>
          <p className={s.dossieIntro}>
            A composição está pronta e vale parada. O que falta não é layout: é matéria-prima
            e uma decisão comercial.
          </p>
          <ul className={s.dossieLista}>
            {DEPENDENCIAS.map((d) => (
              <li key={d.id} className={s.dossieItem}>
                <strong className={s.dossieOQue}>{d.o_que}</strong>
                <span className={s.dossieMedida}>{d.medida}</span>
                <span className={s.dossiePorQue}>{d.por_que}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
