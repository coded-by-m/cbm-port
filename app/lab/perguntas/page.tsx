import type { Metadata } from "next";
import { EssentialClarity } from "@/components/lab/perguntas/EssentialClarity";
import { DEPENDENCIAS, PERGUNTAS } from "@/components/lab/perguntas/dados";
import s from "./page.module.css";

export const metadata: Metadata = { title: "Laboratório · perguntas frequentes (playground)" };

/**
 * Creative Playground da seção 07 (Essential Clarity). Herda o noindex de
 * `app/lab/layout.tsx`.
 *
 * Uma implementação só, como no da seção 06: o briefing pediu alta
 * fidelidade a uma direção já aprovada, não alternativas.
 *
 *   ?static=1   sem a revelação de entrada (screenshot)
 *   ?clean=1    sem o dossiê
 */
export default function PerguntasLabPage({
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
      <EssentialClarity estatico={um("static") === "1"} />

      {!limpo && (
        <section className={s.dossie}>
          <h2 className={s.dossieTitulo}>Procedência das respostas</h2>
          <p className={s.dossieIntro}>
            As {PERGUNTAS.length} respostas são a copy aprovada em 09/12/2026 (Final Refinement
            V3), ao pé da letra. As outras rotas do site ainda publicam condições diferentes
            (prazo, ajustes, entrega do código): a lista está em{" "}
            <code>docs/lp/pendencias-comerciais.md</code>. Esta área existe só aqui e na
            documentação: a seção publicada não exibe procedência.
          </p>
          <ul className={s.dossieLista}>
            {PERGUNTAS.map((p) => (
              <li key={p.id} className={s.dossieItem} data-fonte={p.fonte}>
                <span className={s.dossieIndex}>{p.index}</span>
                <strong className={s.dossieOQue}>{p.assunto}</strong>
                <span className={s.dossieFonte}>{p.fonte}</span>
                <span className={s.dossiePorQue}>{p.origem}</span>
              </li>
            ))}
          </ul>

          <h2 className={`${s.dossieTitulo} ${s.dossieTituloDois}`}>O que falta</h2>
          <ul className={s.dossieLista}>
            {DEPENDENCIAS.map((d) => (
              <li key={d.id} className={s.dossieItem}>
                <span className={s.dossieIndex}>—</span>
                <strong className={s.dossieOQue}>{d.o_que}</strong>
                <span className={s.dossieFonte}>{d.medida}</span>
                <span className={s.dossiePorQue}>{d.por_que}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
