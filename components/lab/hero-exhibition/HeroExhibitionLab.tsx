"use client";

import { useState } from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/site/SiteHeader";
import { HeroExhibition } from "./HeroExhibition";
import type { Variant } from "./choreography";
import { HeroDevice } from "./device/HeroDevice";

export type LabVariant = Variant | "aparelho";

const VARIANTS: [LabVariant, string][] = [
  ["aparelho", "Aparelho"],
  ["editorial", "Editorial"],
  ["cinematica", "Cinematográfica"],
];

/**
 * Bancada do laboratório: a hero com o header real do site e uma barra para
 * trocar a variante, congelar cada ato e repetir a sequência.
 * `?clean=1` esconde a barra (screenshots e gravação).
 */
export function HeroExhibitionLab({
  variant,
  freeze,
  clean,
  session,
  at,
}: {
  variant: LabVariant;
  freeze?: 1 | 2 | 3;
  clean: boolean;
  session: boolean;
  at?: number;
}) {
  const [run, setRun] = useState(0);
  const q = (patch: Record<string, string | undefined>) => {
    const p = new URLSearchParams();
    const next = { v: variant, estado: freeze ? String(freeze) : undefined, sessao: session ? "1" : undefined, ...patch };
    for (const [k, v] of Object.entries(next)) if (v) p.set(k, v);
    return `?${p.toString()}`;
  };

  return (
    <div className="site-home" style={{ background: "rgb(var(--cbm-base))", minHeight: "100svh" }}>
      <SiteHeader />
      <main>
        {variant === "aparelho" ? (
          <HeroDevice key={`${freeze ?? "play"}-${at ?? ""}-${run}`} freeze={freeze} at={at} respectSession={session} />
        ) : (
          <HeroExhibition key={`${variant}-${freeze ?? "play"}-${run}`} variant={variant} freeze={freeze} respectSession={session} />
        )}
      </main>

      {!clean && (
        <nav
          aria-label="Controles do laboratório"
          style={{
            position: "fixed",
            left: 16,
            bottom: 16,
            zIndex: 70,
            display: "flex",
            flexWrap: "wrap",
            gap: 6,
            alignItems: "center",
            maxWidth: "calc(100vw - 32px)",
            padding: 8,
            background: "rgb(var(--cbm-drawer) / 0.92)",
            border: "1px solid rgb(245 242 237 / 0.1)",
            backdropFilter: "blur(12px)",
            fontFamily: '"Satoshi", sans-serif',
            fontSize: 10,
            letterSpacing: "0.18em",
            textTransform: "uppercase",
          }}
        >
          <Link href="/lab" style={chip(false)}>
            Lab
          </Link>
          {VARIANTS.map(([id, label]) => (
            <Link key={id} href={q({ v: id })} style={chip(variant === id)} aria-current={variant === id}>
              {label}
            </Link>
          ))}
          <span style={{ width: 1, height: 18, background: "rgb(245 242 237 / 0.14)", margin: "0 4px" }} />
          <Link href={q({ estado: undefined })} style={chip(!freeze)}>
            Sequência
          </Link>
          {([1, 2, 3] as const).map((n) => (
            <Link key={n} href={q({ estado: String(n) })} style={chip(freeze === n)}>
              Ato {n}
            </Link>
          ))}
          <button type="button" onClick={() => setRun((r) => r + 1)} style={{ ...chip(false), cursor: "pointer" }}>
            Repetir
          </button>
        </nav>
      )}
    </div>
  );
}

function chip(active: boolean): React.CSSProperties {
  return {
    padding: "7px 10px",
    border: `1px solid ${active ? "rgb(245 242 237 / 0.5)" : "rgb(245 242 237 / 0.1)"}`,
    color: active ? "#F5F2ED" : "rgb(var(--cbm-gray-400))",
    background: "transparent",
    textDecoration: "none",
    font: "inherit",
    letterSpacing: "inherit",
    textTransform: "inherit",
  };
}
