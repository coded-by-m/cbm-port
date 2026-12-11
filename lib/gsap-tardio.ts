/**
 * O GSAP da landing, carregado depois da primeira pintura.
 *
 * Por quê (Final Production Pass, 2026-12-10, medido): no celular, o LCP
 * simulado do Lighthouse é puxado pelo JavaScript baixado antes da primeira
 * pintura — com os scripts bloqueados ele cai de 4,1 s para 2,9 s. O GSAP +
 * ScrollTrigger eram ~55 KB comprimidos desse pacote, e só servem às
 * entradas das seções de baixo, que nunca estão na primeira tela.
 *
 * Como: cada seção pede `carregarGsap()` no efeito e monta as mesmas
 * animações quando ele chega (depois da carga; ver `quandoLivre`). O conteúdo já vem visível do servidor; as
 * entradas só escondem e animam o que ainda não passou do gatilho — a
 * mesma coisa que acontecia antes, uma viagem de rede depois.
 *
 * Um pedido só para a página inteira; o plugin é registrado uma vez.
 */
type Gsap = typeof import("gsap").gsap;
type ScrollTriggerT = typeof import("gsap/ScrollTrigger").ScrollTrigger;

let pedido: Promise<{ gsap: Gsap; ScrollTrigger: ScrollTriggerT }> | null = null;

/** Folga depois da carga, sem interação (ver `quandoLivre`). */
const ESPERA_MS = 2500;

/**
 * Quando pedir: depois da carga da página, num momento ocioso — ou antes, na
 * primeira rolagem, toque ou tecla (quem já está descendo precisa das
 * entradas). Pedir logo na hidratação não serve: medido, o pedido entrava na
 * fila da primeira pintura como último elo de uma cadeia e o LCP simulado
 * piorava (4,5 s → 5,2 s).
 */
function quandoLivre(): Promise<void> {
  return new Promise((pronto) => {
    const gatilhos = ["scroll", "pointerdown", "keydown", "touchstart"] as const;
    let foi = false;
    const ir = () => {
      if (foi) return;
      foi = true;
      gatilhos.forEach((g) => window.removeEventListener(g, ir));
      pronto();
    };
    gatilhos.forEach((g) => window.addEventListener(g, ir, { once: true, passive: true }));
    /* 2026-12-11: mais uma folga de 2,5 s depois da carga. Num aparelho
       rápido a carga termina em ~0,2 s e o pedido caía dentro da janela do
       LCP simulado (os 55 KB disputavam banda com a imagem da hero). Quem
       rola antes disso recebe as entradas na hora, pelos gatilhos acima. */
    const depoisDaCarga = () =>
      setTimeout(() => {
        if ("requestIdleCallback" in window) window.requestIdleCallback(ir, { timeout: 1500 });
        else ir();
      }, ESPERA_MS);
    if (document.readyState === "complete") depoisDaCarga();
    else window.addEventListener("load", depoisDaCarga, { once: true });
  });
}

export function carregarGsap() {
  pedido ??= quandoLivre().then(() => Promise.all([import("gsap"), import("gsap/ScrollTrigger")])).then(([g, st]) => {
    g.gsap.registerPlugin(st.ScrollTrigger);
    return { gsap: g.gsap, ScrollTrigger: st.ScrollTrigger };
  });
  return pedido;
}
