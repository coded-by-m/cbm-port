"use client";

import { useCallback, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { NexaConvencional } from "./NexaConvencional";
import { NexaEstrategico } from "./NexaEstrategico";
import s from "./comparador.module.css";

/**
 * O antes/depois da Nexa no celular (2026-12-11, preparação do tráfego pago).
 *
 * Abaixo de 768px as duas telas inteiras, empilhadas, viravam duas páginas
 * minúsculas de quase 600px cada. Aqui é uma janela só, com o HERO das duas
 * versões sobreposto. A estratégica abre inteira. No modo de comparação,
 * a convencional fica à esquerda, na mesma ordem dos resumos.
 *
 * MESMA REDUÇÃO NAS DUAS, como nas molduras do computador: o argumento da
 * seção depende disso. A diferença é a largura de projeto: 960px em vez de
 * 1280px. As duas páginas são as mesmas (mesmo componente, mesma copy) num
 * viewport mais estreito, e a redução cai de 0,28 para 0,41 a 390px: o
 * título das duas fica legível.
 *
 * A janela mostra o topo e o hero da estratégica inteiros (64 + 700px de
 * projeto); da convencional, que tem hero mais baixo, entra também a faixa
 * de números logo abaixo, como no site dela.
 *
 * ARRASTAR: ponteiro em qualquer ponto da janela (o rolar vertical continua
 * livre: `touch-action: pan-y`). TECLADO E LEITOR DE TELA: um `input range`
 * de verdade, escondido à vista e espelhado na alça.
 */
const LARGURA = 960;
const ALTURA = 764;
/* `inert` como atributo vazio (ver NexaQuadro). */
const INERTE = { inert: "" } as unknown as Record<string, never>;

export function NexaComparador({ rotulos }: { rotulos: { convencional: string; estrategico: string } }) {
  const janela = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState(0);
  const comparando = pos > 0 && pos < 100;
  const inicio = useRef<{ x: number; y: number; id: number } | null>(null);

  useLayoutEffect(() => {
    const j = janela.current;
    if (!j) return;
    const medir = () => j.style.setProperty("--escala", String(j.clientWidth / LARGURA));
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(j);
    return () => ro.disconnect();
  }, []);

  const mover = useCallback((x: number) => {
    const j = janela.current;
    if (!j) return;
    const r = j.getBoundingClientRect();
    setPos(Math.round(Math.min(100, Math.max(0, ((x - r.left) / r.width) * 100))));
  }, []);

  const descer = (e: PointerEvent<HTMLDivElement>) => {
    if (!e.isPrimary || e.button !== 0) return;
    inicio.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const moverOuSoltar = (e: PointerEvent<HTMLDivElement>) => {
    const p = inicio.current;
    if (!p || p.id !== e.pointerId) return;
    if (e.type !== "pointermove") inicio.current = null;
    if (e.type === "pointercancel") return;
    const dx = Math.abs(e.clientX - p.x);
    const dy = Math.abs(e.clientY - p.y);
    const toque = e.type === "pointerup" && comparando && dx < 5 && dy < 5;
    if (toque || (dx >= 5 && dx > dy)) mover(e.clientX);
  };

  return (
    <div className={s.comparador} data-nosnippet="" data-cm-ignore="">
      <div className={s.legendas} role="group" aria-label="Exibição da Nexa Engenharia">
        <button type="button" aria-pressed={pos === 100} onClick={() => setPos(100)}>Convencional</button>
        <button type="button" aria-pressed={comparando} onClick={() => setPos(50)}>Comparar</button>
        <button type="button" aria-pressed={pos === 0} onClick={() => setPos(0)}>Estratégica</button>
      </div>

      <div
        ref={janela}
        className={s.janela}
        style={{ "--pos": `${pos}%`, aspectRatio: `${LARGURA} / ${ALTURA}` } as CSSProperties}
        onPointerDown={descer}
        onPointerMove={moverOuSoltar}
        onPointerUp={moverOuSoltar}
        onPointerCancel={moverOuSoltar}>
        <div className={s.camada} role="img" aria-hidden={pos === 0} aria-label={`Tela da Nexa Engenharia — ${rotulos.convencional.toLowerCase()}`}>
          <div className={s.pagina} aria-hidden {...INERTE}>
            <NexaConvencional />
          </div>
        </div>
        <div
          className={`${s.camada} ${s.direita}`}
          role="img"
          aria-hidden={pos === 100}
          aria-label={`Tela da Nexa Engenharia — ${rotulos.estrategico.toLowerCase()}`}>
          <div className={s.pagina} aria-hidden {...INERTE}>
            <NexaEstrategico />
          </div>
        </div>
        {comparando && <div className={s.divisor} aria-hidden>
          <span className={s.alca}>
            <svg viewBox="0 0 20 12" aria-hidden>
              <path d="M6 1 1 6l5 5M14 1l5 5-5 5" />
            </svg>
          </span>
        </div>}
      </div>

      <input
        className={s.controle}
        type="range"
        min={0}
        max={100}
        step={1}
        value={Math.round(pos)}
        onChange={(e) => setPos(Number(e.target.value))}
        aria-label="Comparar versões. Convencional à esquerda e estratégica à direita"
        aria-valuetext={`${pos}% da versão convencional à vista`}
      />
    </div>
  );
}
