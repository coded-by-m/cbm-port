"use client";

import { useEffect, type RefObject } from "react";

/**
 * A palavra de muro da linguagem Monumental, compartilhada entre a seção de
 * projetos da landing e a página de case.
 *
 * Marcação: um hospedeiro `[data-muro]` com uma `[data-palavra]` dentro. O
 * valor de `data-muro` é a fração da largura do hospedeiro que a palavra
 * ocupa (vazio = 1,22, cerca de meia letra cortada em cada borda). Se houver
 * `[data-dispositivos]` no hospedeiro, a altura deles põe o teto: caixa alta
 * até 60% dela, para palavra curta não virar parede. O tamanho vai para
 * `--tam` no hospedeiro, que o usa também no respiro do topo.
 */
export function useMuro(raiz: RefObject<HTMLElement>) {
  useEffect(() => {
    const el = raiz.current;
    if (!el) return;
    const hosts = Array.from(el.querySelectorAll<HTMLElement>("[data-muro]"));
    const ajustar = () => {
      for (const host of hosts) {
        const palavra = host.querySelector<HTMLElement>("[data-palavra]");
        if (!palavra) continue;
        const fator = Number(host.dataset.muro) || 1.22;
        const conjunto = host.querySelector<HTMLElement>("[data-dispositivos]");
        host.style.setProperty("--tam", "100px");
        const largura = palavra.scrollWidth;
        if (!largura) continue;
        const porLargura = ((host.clientWidth * fator) / largura) * 100;
        // 0,74 = altura da caixa alta do Panchang. A altura do conjunto não
        // depende de --tam, então não há laço.
        const porAltura = conjunto ? (conjunto.clientHeight * 0.6) / 0.74 : Infinity;
        host.style.setProperty("--tam", `${Math.min(porLargura, porAltura).toFixed(1)}px`);
      }
    };
    ajustar();
    document.fonts?.ready.then(ajustar).catch(() => {});
    const ro = new ResizeObserver(ajustar);
    ro.observe(el);
    return () => ro.disconnect();
  }, [raiz]);
}

/**
 * Deriva lenta: `--p` (0→1) em cada `[data-muro]` conforme ele atravessa a
 * tela; a palavra anda na horizontal e o conjunto sobe um pouco. Desligada
 * em `?static=1` e com movimento reduzido.
 */
export function useDeriva(raiz: RefObject<HTMLElement>, estatico: boolean) {
  useEffect(() => {
    const el = raiz.current;
    if (!el || estatico) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const hosts = Array.from(el.querySelectorAll<HTMLElement>("[data-muro]"));
    let quadro = 0;
    const medir = () => {
      quadro = 0;
      const vh = window.innerHeight;
      for (const host of hosts) {
        const r = host.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) continue;
        const p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
        host.style.setProperty("--p", p.toFixed(4));
      }
    };
    const pedir = () => {
      if (!quadro) quadro = requestAnimationFrame(medir);
    };
    medir();
    window.addEventListener("scroll", pedir, { passive: true });
    window.addEventListener("resize", pedir);
    return () => {
      window.removeEventListener("scroll", pedir);
      window.removeEventListener("resize", pedir);
      if (quadro) cancelAnimationFrame(quadro);
    };
  }, [raiz, estatico]);
}

/** A palavra do muro: o nome inteiro se couber em 10 letras; senão, a primeira. */
export const palavraDe = (nome: string) => {
  const n = nome.toUpperCase();
  return n.length <= 10 ? n : n.split(" ")[0];
};
