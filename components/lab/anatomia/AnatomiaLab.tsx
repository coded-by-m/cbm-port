"use client";

import { useState } from "react";
import { ArchitecturalCapability } from "./c1/ArchitecturalCapability";
import { EditorialTechnology } from "./c2/EditorialTechnology";
import { DEPENDENCIAS } from "./dados";
import s from "./anatomia-lab.module.css";

/**
 * Creative Playground da seção 05 — Anatomy of Excellence.
 *
 *   c2  "Editorial Technology"      mídia em primeiro plano, palco cortado
 *   a   C2 enxuta (2026-12-10)      um só plano grande: o Insights; a
 *                                   abordagem em texto, o atendimento numa linha
 *   c1  "Architectural Capability"  rigor de grade, chapa repartida, off-white
 *
 * A C2 é a direção DEFINIDA (aprovada em 06/12/2026) e por isso é a que
 * abre. A C1 fica como alternativa — uma segunda leitura da mesma copy e
 * das mesmas evidências é útil de ter à mão —, não porque a escolha ainda
 * esteja em aberto.
 *
 * As duas usam a mesma copy aprovada e as MESMAS evidências reais: o que
 * estava em teste era a composição.
 *
 * A barra lista as dependências de mídia em vez de escondê-las num
 * documento: elas fazem parte do que está sendo avaliado. A que bloqueava
 * a seção — as capturas do Coded Insights — foi resolvida em 06/12/2026;
 * o que sobrou não impede nenhuma das duas direções de ser julgada.
 *
 * Parâmetros: `?v=c1|c2|a`, `?static=1` (sem motion), `?clean=1` (sem a barra).
 */

export type Versao = "c1" | "c2" | "a";

const VERSOES: { id: Versao; rotulo: string; nota: string }[] = [
  { id: "c2", rotulo: "C2 · Editorial Technology", nota: "direção definida — mídia em primeiro plano, palco cortado" },
  { id: "a", rotulo: "A · C2 enxuta", nota: "candidata — 3,4 telas viram ~2,2: só o Insights como plano grande" },
  { id: "c1", rotulo: "C1 · Architectural Capability", nota: "alternativa — rigor de grade, chapa repartida, off-white" },
];

export function AnatomiaLab({
  inicial = "c2",
  estatico = false,
  limpo = false,
}: {
  inicial?: Versao;
  estatico?: boolean;
  limpo?: boolean;
}) {
  const [v, setV] = useState<Versao>(inicial);
  const bloqueando = DEPENDENCIAS.filter((d) => d.bloqueia).length;

  return (
    <main className={s.main}>
      {!limpo && (
        <div className={s.barra}>
          <div className={s.grupo} role="group" aria-label="Direção da seção">
            {VERSOES.map((item) => (
              <button
                key={item.id}
                type="button"
                className={s.botao}
                data-ativo={v === item.id || undefined}
                onClick={() => setV(item.id)}
                title={item.nota}
              >
                {item.rotulo}
              </button>
            ))}
          </div>
          <p className={s.pendencia}>
            <span className={s.pendenciaMarca} aria-hidden />
            {DEPENDENCIAS.length} pendências · {bloqueando === 0 ? "nenhuma bloqueia" : `${bloqueando} bloqueia a seção`}
          </p>
        </div>
      )}

      <div className={s.respiro} aria-hidden />

      {v === "c1" ? (
        <ArchitecturalCapability estatico={estatico} />
      ) : (
        <EditorialTechnology key={v} estatico={estatico} enxuta={v === "a"} />
      )}

      <div className={s.respiro} aria-hidden />

      {!limpo && (
        <section className={s.dossie}>
          <h2 className={s.dossieTitulo}>Mídias que faltam</h2>
          <p className={s.dossieIntro}>
            O briefing proíbe inventar interface, métrica ou funcionalidade. Nada aqui impede a
            seção de rodar: é o que ainda melhora a prova que ela apresenta.
          </p>
          <ul className={s.dossieLista}>
            {DEPENDENCIAS.map((d) => (
              <li key={d.id} className={s.dossieItem} data-bloqueia={d.bloqueia || undefined}>
                <span className={s.dossieBloco}>{d.bloco}</span>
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
