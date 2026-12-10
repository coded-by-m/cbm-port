import type { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * Gatilho de uma entrada por rolagem (dispara uma vez).
 *
 * As entradas escondem o conteúdo até o gatilho passar. Quando a página não
 * tem rolagem para chegar até ele — uma tela mais alta que a página, ou um
 * renderizador que não rola e estica a janela até o fim, como o do Google —,
 * o gatilho nunca passaria e o conteúdo ficaria invisível. Nesse caso a
 * entrada é dada por feita na hora. Medido em 2026-12-10: numa janela da
 * altura da página, as perguntas e o encerramento inteiros saíam em
 * `opacity: 0`.
 */
export function entrada(trigger: Element | null, start: string): ScrollTrigger.Vars {
  return {
    trigger,
    start,
    once: true,
    onRefresh: (self) => {
      const anim = self.animation;
      if (anim && anim.progress() === 0 && self.start > rolagemMaxima()) anim.progress(1);
    },
  };
}

/* O mesmo que `ScrollTrigger.maxScroll(window)`, sem trazer o ScrollTrigger
   para o pacote inicial (o import acima é só de tipo; lib/gsap-tardio.ts). */
function rolagemMaxima() {
  const doc = document.documentElement;
  return Math.max(0, doc.scrollHeight - window.innerHeight);
}
