"use client";

import { useState } from "react";
import Link from "next/link";
import { EditorialContrast } from "./a1/EditorialContrast";
import { ArchitecturalContrast } from "./a2/ArchitecturalContrast";
import s from "./percepcao-lab.module.css";

/**
 * Creative Playground da seção 04 — Perception Shift.
 *
 * Duas direções no mesmo endereço, para comparar sem trocar de aba:
 *
 *   a1  "Editorial Contrast"      grafite do começo ao fim, dois plintos
 *   a2  "Architectural Contrast"  intervenção off-white, grade aparente
 *
 * A A2 é a direção DEFINIDA (aprovada em 05/12/2026) e por isso é a que
 * abre. A A1 fica porque o usuário gostou dela também e porque uma segunda
 * leitura da mesma copy é útil de ter à mão — não porque a escolha esteja
 * em aberto.
 *
 * As duas usam a mesma copy aprovada e as MESMAS duas interfaces da Nexa —
 * o que está em teste é a direção de arte da seção, não a demonstração.
 *
 * Parâmetros: `?v=a1|a2`, `?static=1` (sem motion, para screenshot),
 * `?clean=1` (sem esta barra).
 */

export type Versao = "a1" | "a2";

const VERSOES: { id: Versao; rotulo: string; nota: string }[] = [
  { id: "a2", rotulo: "A2 · Architectural Contrast", nota: "direção definida — intervenção off-white, grade aparente" },
  { id: "a1", rotulo: "A1 · Editorial Contrast", nota: "alternativa — grafite contínuo, plintos cromáticos" },
];

export function PercepcaoLab({
  inicial = "a2",
  estatico = false,
  limpo = false,
}: {
  inicial?: Versao;
  estatico?: boolean;
  limpo?: boolean;
}) {
  const [v, setV] = useState<Versao>(inicial);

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

          {/* As interfaces da Nexa são páginas de verdade, não imagens: dá
              para abrir cada uma em tamanho real e conferir de perto. */}
          <div className={s.atalhos}>
            <span className={s.atalhoRotulo}>Abrir a tela:</span>
            <Link className={s.atalho} href="/lab/percepcao/nexa/convencional">
              01 convencional
            </Link>
            <Link className={s.atalho} href="/lab/percepcao/nexa/estrategico">
              02 estratégica
            </Link>
          </div>
        </div>
      )}

      <div className={s.respiro} aria-hidden />

      {v === "a1" ? (
        <EditorialContrast estatico={estatico} />
      ) : (
        <ArchitecturalContrast estatico={estatico} />
      )}

      <div className={s.respiro} aria-hidden />
    </main>
  );
}
