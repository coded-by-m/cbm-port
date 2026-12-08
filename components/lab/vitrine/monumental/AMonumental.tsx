"use client";

import { useEffect, useRef } from "react";
import { COPY, CURADOS, RESTANTES, procedencia, type Peca } from "../data";
import s from "./monumental.module.css";

/**
 * Direção 5 — MONUMENTAL (briefing "referência 02", 2026-12-07).
 *
 * Um palco por projeto curado. O nome do projeto vira camada gráfica: caixa
 * alta, Panchang no peso mais forte, em escala de muro, em carvão quase da
 * cor do fundo, atrás de tudo e cortado nas bordas. Na frente, o computador
 * em destaque e o celular encaixado no canto dele, dividindo a mesma linha
 * de base — um conjunto, não dois mockups soltos.
 *
 * Hierarquia pedida: 1 rótulo → 2 headline → 3 mídia → 4 texto de apoio →
 * 5 tipografia monumental. A palavra de fundo é `aria-hidden`: o nome que
 * se lê (e que o leitor de tela anuncia) é o h3 da legenda.
 *
 * Escala da palavra: medida, não chutada. Cada palavra é ajustada para até
 * 122% da largura do palco (cerca de meia letra cortada em cada borda), com teto pela
 * altura dos aparelhos para as palavras curtas não virarem uma parede. Ela
 * fica no alto do palco e o computador cobre a metade de baixo: a parte que
 * aparece é o bastante para ser o nome, a que some dá a profundidade.
 * Recalcula quando a fonte carrega e quando o palco muda de tamanho.
 */

/** A palavra do muro: o nome inteiro se couber em 10 letras; senão, a primeira. */
const palavraDe = (nome: string) => {
  const n = nome.toUpperCase();
  return n.length <= 10 ? n : n.split(" ")[0];
};

function Palco({ p, i }: { p: Peca; i: number }) {
  const id = `monumental-${p.slug}`;
  return (
    <article className={s.palco} data-lado={i % 2 ? "esquerda" : "direita"} aria-labelledby={id}>
      <p className={s.palavra} aria-hidden data-palavra>
        {palavraDe(p.nome)}
      </p>

      <div className={s.dispositivos} data-dispositivos>
        <figure className={s.computador}>
          <img
            src={p.quadro}
            srcSet={p.quadro2x ? `${p.quadro} 1440w, ${p.quadro2x} 2880w` : undefined}
            sizes="(max-width: 900px) 84vw, 58vw"
            width={1440}
            height={900}
            alt={`Primeira tela do site ${p.nome} no computador`}
            loading={i === 0 ? "eager" : "lazy"}
            decoding="async"
          />
        </figure>
        {p.celular && (
          <figure className={s.celular}>
            <img
              src={p.celular}
              width={780}
              height={1688}
              alt={`Primeira tela do site ${p.nome} no celular`}
              loading="lazy"
              decoding="async"
            />
          </figure>
        )}
      </div>

      <div className={s.legenda}>
        <div className={s.identidade}>
          <p className={s.rotulo}>
            <span className={s.indice}>{String(i + 1).padStart(2, "0")}</span>
            {p.tipo} · {p.ano}
          </p>
          <h3 id={id} className={s.nome}>
            {p.nome}
          </h3>
        </div>
        <div className={s.apoio}>
          {p.linha && <p className={s.linha}>{p.linha}</p>}
          <p className={s.procedencia}>{procedencia(p)}</p>
        </div>
        <a className={s.ver} href={p.href} data-cm-cta={`vitrine-ver-${p.slug}`}>
          <span className={s.verTexto}>Ver projeto</span>
          <span className={s.leitor}> {p.nome}</span>
          <svg className={s.seta} viewBox="0 0 22 10" width="22" height="10" aria-hidden focusable="false">
            <path d="M0 5h20M16 1l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.25" />
          </svg>
        </a>
      </div>
    </article>
  );
}

export function AMonumental({ estatico = false }: { estatico?: boolean }) {
  const raiz = useRef<HTMLElement>(null);

  // Escala da palavra: até 122% da largura do palco, teto pela altura dos aparelhos.
  useEffect(() => {
    const el = raiz.current;
    if (!el) return;
    const palavras = Array.from(el.querySelectorAll<HTMLElement>("[data-palavra]"));
    const ajustar = () => {
      for (const w of palavras) {
        const palco = w.parentElement;
        const conjunto = palco?.querySelector<HTMLElement>("[data-dispositivos]");
        if (!palco || !conjunto) continue;
        // O tamanho mora no palco: a palavra usa, e o respiro do topo também.
        palco.style.setProperty("--tam", "100px");
        const largura = w.scrollWidth;
        if (!largura) continue;
        const porLargura = ((palco.clientWidth * 1.22) / largura) * 100;
        // Teto pela altura do conjunto (que não depende do tamanho da palavra,
        // então não há laço): caixa alta até 60% da altura dos aparelhos.
        const porAltura = (conjunto.clientHeight * 0.6) / 0.74; // 0,74 = caixa alta do Panchang
        palco.style.setProperty("--tam", `${Math.min(porLargura, porAltura).toFixed(1)}px`);
      }
    };
    ajustar();
    document.fonts?.ready.then(ajustar).catch(() => {});
    const ro = new ResizeObserver(ajustar);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Deriva lenta: a palavra anda na horizontal e o conjunto sobe um pouco
  // conforme o palco atravessa a tela. Desligada em ?static=1 e em
  // movimento reduzido.
  useEffect(() => {
    const el = raiz.current;
    if (!el || estatico) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const palcos = Array.from(el.querySelectorAll<HTMLElement>(`.${s.palco}`));
    let quadro = 0;
    const medir = () => {
      quadro = 0;
      const vh = window.innerHeight;
      for (const palco of palcos) {
        const r = palco.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) continue;
        const p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
        palco.style.setProperty("--p", p.toFixed(4));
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
  }, [estatico]);

  return (
    <section ref={raiz} className={s.secao} aria-labelledby="monumental-titulo" data-estatico={estatico || undefined}>
      <header className={s.abertura}>
        <p className={s.eyebrow}>{COPY.eyebrow}</p>
        <h2 id="monumental-titulo" className={s.headline}>
          {COPY.headline}
        </h2>
      </header>

      {CURADOS.map((p, i) => (
        <Palco key={p.slug} p={p} i={i} />
      ))}

      <footer className={s.saida}>
        <p className={s.tambem}>Também no portfólio</p>
        <ul className={s.restantes}>
          {RESTANTES.map((p) => (
            <li key={p.slug}>
              <a href={p.href}>{p.nome}</a>
            </li>
          ))}
        </ul>
        <a className={s.todos} href="/projetos">
          {COPY.todos} <span aria-hidden>→</span>
        </a>
      </footer>
    </section>
  );
}
