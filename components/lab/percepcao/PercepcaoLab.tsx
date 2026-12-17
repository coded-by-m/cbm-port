"use client";

import { useState } from "react";
import Link from "next/link";
import { EditorialContrast } from "./a1/EditorialContrast";
import { ArchitecturalContrast } from "./a2/ArchitecturalContrast";
import { Imersivo } from "./Imersivo";
import s from "./percepcao-lab.module.css";

export type Versao = "a1" | "a2" | "imersivo";

const VERSOES: { id: Versao; rotulo: string; nota: string }[] = [
  { id: "imersivo", rotulo: "Imersivo", nota: "Comparador de arrastar" },
  { id: "a2", rotulo: "A2 · Atual", nota: "Versão da landing com painel off-white" },
  { id: "a1", rotulo: "A1 · Editorial", nota: "alternativa — grafite contínuo, plintos cromáticos" },
];

export function PercepcaoLab({
  inicial = "imersivo",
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
                aria-pressed={v === item.id}
                data-ativo={v === item.id || undefined}
                onClick={() => {
                  setV(item.id);
                  const url = new URL(window.location.href);
                  url.searchParams.set("v", item.id);
                  window.history.replaceState(window.history.state, "", url);
                  window.scrollTo(0, 0);
                }}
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

      {v !== "imersivo" && <div className={s.respiro} aria-hidden />}

      {v === "imersivo" ? (
        <Imersivo />
      ) : v === "a1" ? (
        <EditorialContrast estatico={estatico} />
      ) : (
        <ArchitecturalContrast estatico={estatico} />
      )}

      {v !== "imersivo" && <div className={s.respiro} aria-hidden />}
    </main>
  );
}
