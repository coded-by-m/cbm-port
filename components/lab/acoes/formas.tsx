/**
 * As formas do laboratório de ações (/lab/acoes): setas, marcadores e sinais,
 * em todas as opções em discussão. Nada daqui está na landing ainda; quando
 * uma opção for escolhida, ela é promovida para `components/lp/acoes`.
 *
 * O TRIÂNGULO DA MARCA. O `TriangleMark` é um equilátero (polígono
 * 50,6 94,82 6,82: altura = 0,866 × lado). Toda forma triangular daqui usa a
 * mesma proporção, só que cheia ou em traço de 1,5–2px.
 */

export type Direcao = "e" | "s" | "n" | "ne";
export type Familia = "atual" | "aberta" | "triangular" | "triangulo" | "marca";

export const FAMILIAS: { id: Familia; letra: string; nome: string; nota: string }[] = [
  {
    id: "atual",
    letra: "Hoje",
    nome: "Como está",
    nota: "Quatro desenhos: ↗ de 2px, ↓ de 1,25px com 10px, → longa e fina, ↑ de 2px numa caixa.",
  },
  {
    id: "aberta",
    letra: "A",
    nome: "Ponta aberta, 2px",
    nota: "O ↗ de hoje vira o padrão das quatro direções. Seguro, neutro, sem marca.",
  },
  {
    id: "triangular",
    letra: "B",
    nome: "Ponta triangular",
    nota: "Haste de 2px e ponta cheia no equilátero da marca. A seta passa a ser da Coded by M.",
  },
  {
    id: "triangulo",
    letra: "C",
    nome: "Só o triângulo",
    nota: "O equilátero cheio apontando a direção. O mais gráfico, mas lê como “play” ou “abrir”.",
  },
  {
    id: "marca",
    letra: "D",
    nome: "Traço do M",
    nota: "Ponta aberta com pontas e quinas redondas, como os traços do logotipo.",
  },
];

const GIRO: Record<Direcao, number> = { e: 0, s: 90, n: -90, ne: -45 };

/** Uma seta de qualquer família, em qualquer direção. */
export function Seta({
  familia,
  direcao,
  tamanho = 16,
  className,
}: {
  familia: Familia;
  direcao: Direcao;
  tamanho?: number;
  className?: string;
}) {
  if (familia === "atual") return <SetaAtual direcao={direcao} className={className} />;
  const g = `rotate(${GIRO[direcao]} 12 12)`;
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      width={tamanho}
      height={tamanho}
      fill="none"
      aria-hidden
      focusable="false"
      data-seta={direcao}>
      <g transform={g}>
        {familia === "aberta" && (
          <path d="M4 12h15M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="square" />
        )}
        {familia === "marca" && (
          <path
            d="M4 12h15M13 6l6 6-6 6"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
        {familia === "triangular" && (
          <>
            <path d="M3 12h11" stroke="currentColor" strokeWidth="2" />
            {/* Lado 9,2, altura 7,97: o equilátero da marca. */}
            <polygon points="21,12 13.03,7.4 13.03,16.6" fill="currentColor" />
          </>
        )}
        {familia === "triangulo" && <polygon points="18.5,12 8.45,6.2 8.45,17.8" fill="currentColor" />}
      </g>
    </svg>
  );
}

/** As setas de hoje, cada uma com o desenho que tem na landing. */
function SetaAtual({ direcao, className }: { direcao: Direcao; className?: string }) {
  const d = { "data-seta": direcao };
  if (direcao === "ne")
    return (
      <svg className={className} {...d} viewBox="0 0 24 24" width="14" height="14" fill="none" aria-hidden focusable="false">
        <path d="M6 18 18 6M18 6H9M18 6v9" stroke="currentColor" strokeWidth="2" strokeLinecap="square" />
      </svg>
    );
  if (direcao === "s")
    return (
      <svg className={className} {...d} viewBox="0 0 10 10" width="10" height="10" aria-hidden focusable="false">
        <path d="M5 0v9M1 5l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.25" />
      </svg>
    );
  if (direcao === "e")
    return (
      <svg className={className} {...d} viewBox="0 0 22 10" width="22" height="10" aria-hidden focusable="false">
        <path d="M0 5h20M16 1l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.25" />
      </svg>
    );
  return (
    <svg className={className} {...d} viewBox="0 0 24 24" width="14" height="14" fill="none" aria-hidden focusable="false">
      <path d="M12 19V5M12 5l-6 6M12 5l6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="square" />
    </svg>
  );
}

/** O triângulo da marca, cheio ou em traço, apontando para cima por padrão. */
export function Triangulo({
  tamanho = 10,
  cheio = true,
  giro = 0,
  traco = 1.5,
  className,
}: {
  tamanho?: number;
  cheio?: boolean;
  giro?: number;
  traco?: number;
  className?: string;
}) {
  return (
    <svg
      className={className}
      viewBox="0 0 100 88"
      width={tamanho}
      height={tamanho * 0.88}
      fill="none"
      aria-hidden
      focusable="false"
      style={{ transform: giro ? `rotate(${giro}deg)` : undefined }}>
      <polygon
        points="50,6 94,82 6,82"
        fill={cheio ? "currentColor" : "none"}
        stroke={cheio ? "none" : "currentColor"}
        strokeWidth={cheio ? 0 : (traco * 100) / tamanho}
        strokeLinejoin="round"
      />
    </svg>
  );
}

export type Marcador = "losango" | "triCheio" | "triVazado" | "diagonal";

/** O marcador vermelho que abre o rótulo de cada seção. */
export function MarcadorRotulo({ tipo, className }: { tipo: Marcador; className?: string }) {
  if (tipo === "losango") return <span className={className} data-marcador="losango" aria-hidden />;
  if (tipo === "diagonal")
    return (
      <svg className={className} viewBox="0 0 12 12" width="11" height="11" aria-hidden focusable="false">
        {/* A diagonal vermelha do M: desce da esquerda para a direita. */}
        <path d="M2 1.5 10 10.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  return <Triangulo className={className} tamanho={10} cheio={tipo === "triCheio"} />;
}

/* ──────────────────────── rodada 2 (2026-12-11) ──────────────────────── */

export type DirecaoTri = "e" | "s" | "n" | "w" | "ne";

/**
 * O triângulo como seta, medido. Lado de 10 unidades (altura 8,66: o
 * equilátero da marca), caixa justa ao desenho, para o alinhamento em linha
 * não depender de giro por CSS.
 *
 * Correção óptica: ▾ e ▴ têm a massa num dos lados, e centrados pela caixa
 * parecem altos (▾) ou baixos (▴). A caixa ganha metade da distância entre o
 * meio dela e o centroide, do lado leve.
 *
 * `canto` troca o ↗ girado pelo triângulo de canto (◥), que diz "sai daqui"
 * sem parecer um play torto.
 */
const TRI: Record<DirecaoTri | "canto", { vb: string; pts: string; w: number; h: number }> = {
  e: { vb: "0 0 8.66 10", pts: "0,0 8.66,5 0,10", w: 8.66, h: 10 },
  w: { vb: "0 0 8.66 10", pts: "8.66,0 0,5 8.66,10", w: 8.66, h: 10 },
  s: { vb: "0 -1.44 10 10.1", pts: "0,0 10,0 5,8.66", w: 10, h: 10.1 },
  n: { vb: "0 0 10 10.1", pts: "0,8.66 10,8.66 5,0", w: 10, h: 10.1 },
  ne: { vb: "0 0 9.66 9.66", pts: "9.66,0 0,2.589 7.071,9.66", w: 9.66, h: 9.66 },
  canto: { vb: "0 0 9 9", pts: "0,0 9,0 9,9", w: 9, h: 9 },
};

export function TriSeta({
  direcao,
  canto,
  lado = 8.5,
  className,
}: {
  direcao: DirecaoTri;
  canto?: boolean;
  /** Lado do triângulo em px. 8,5 = altura da maiúscula do Satoshi a 12px. */
  lado?: number;
  className?: string;
}) {
  const t = TRI[direcao === "ne" && canto ? "canto" : direcao];
  const k = lado / 10;
  return (
    <svg
      className={className}
      viewBox={t.vb}
      width={+(t.w * k).toFixed(2)}
      height={+(t.h * k).toFixed(2)}
      aria-hidden
      focusable="false"
      data-tri={direcao}>
      <polygon points={t.pts} fill="currentColor" />
    </svg>
  );
}
