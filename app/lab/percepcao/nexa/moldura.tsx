import type { ReactNode } from "react";
import { NOTA_CONCEITUAL } from "@/components/lab/percepcao/dados";

/**
 * Página de apoio: uma das telas da Nexa em tamanho real.
 *
 * Elas existem como página de verdade porque dentro da seção aparecem
 * reduzidas, e uma comparação que só pode ser vista de longe não se
 * sustenta — aqui dá para conferir hierarquia, enquadramento e tipografia
 * de perto. A largura de projeto é fixa em 1280px: a página centraliza e
 * deixa rolar na horizontal se não couber, em vez de esticar e mentir
 * sobre o desenho.
 *
 * A faixa do topo diz que a Nexa não existe antes de qualquer outra coisa.
 * Herda o noindex de `app/lab/layout.tsx`.
 */
export function MolduraNexa({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <main style={{ minHeight: "100svh", background: "#070707" }}>
      <p
        style={{
          margin: 0,
          padding: "12px 16px",
          borderBottom: "1px solid #262626",
          color: "#8a8a8a",
          font: '500 11px/1.6 "Satoshi", system-ui, sans-serif',
          letterSpacing: "0.08em",
        }}
      >
        {titulo} — {NOTA_CONCEITUAL}
      </p>
      <div style={{ display: "flex", justifyContent: "center", overflowX: "auto" }}>{children}</div>
    </main>
  );
}
