"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { LogoMark } from "@/components/ui/LogoMark";
import { AcaoExplorar, AcaoWhatsApp } from "@/components/lp/acoes/Acoes";
import { HERO } from "@/data/criacaoDeSites";
import { CLIENT_PROOF } from "@/data/clientProof";
import { PECAS } from "../vitrine/data";
import { useDeriva, useMuro } from "../vitrine/monumental/muro";
import s from "./hero-monumental.module.css";

/**
 * Seção 01 — a hero da landing nova na linguagem MONUMENTAL (a mesma da
 * seção 03 e da página de case).
 *
 * Hierarquia, a mesma do briefing "referência 02": 1 rótulo → 2 headline →
 * 3 mídia → 4 apoio → 5 tipografia monumental. Aqui a headline é a promessa
 * da landing e a mídia é o Machado Plataformas (`HERO.figureSlug`)
 * — o único projeto com resultado medido, que entra como apoio embaixo
 * do conjunto, com período e procedência inteiros.
 *
 * A palavra de muro é a assinatura, CODED BY M: na seção 03 ela é o nome do
 * projeto; na abertura, o nome de quem faz. Mesmo carvão, mesmo corte nas
 * bordas, mesmo `aria-hidden` — a marca que se lê é a do cabeçalho.
 *
 * Primeira dobra (1440×900): mensagem, ação e o alto do conjunto. Nada é
 * escondido antes do JavaScript: o h1 e a imagem do computador pintam no
 * primeiro quadro (LCP). A entrada só mexe na opacidade da palavra, que é
 * decorativa, e na posição dos aparelhos.
 *
 * Texto: `data/criacaoDeSites.ts` (HERO), a direção aprovada em 2026-12-08.
 *
 * Ações (sistema de 2026-12-09, `components/lp/acoes`): a primária vermelha
 * abre o WhatsApp direto, no cabeçalho (`lp-header`) e na abertura (`lp-hero`);
 * a secundária leva ao portfólio; a terciária, ao investimento. As três
 * preservam a origem da campanha e os ids de medição `lp-hero*`.
 *
 * As ações ficam direto no grafite, na linha do apoio (2026-12-10: a ilha
 * clara do CTA saiu). O único bloco claro da dobra é o site na tela.
 */

/**
 * O Machado em movimento: gravado da versão LOCAL do site (a mesma das
 * telas paradas, f849551 + CSS, servida em 127.0.0.1:4317), com o roteiro
 * hero parado → uma rolagem contínua até a Linha Leve → parado. O fim funde
 * de volta no começo (0,8 s), então o loop de 10 s não tem corte. Pôster =
 * primeiro quadro do próprio loop: o que pinta antes do vídeo é o mesmo
 * quadro em que ele começa.
 */
const REEL = {
  computador: {
    poster: "/cases/machado/reel-hero-desktop.webp",
    webm: "/cases/machado/reel-hero-desktop.webm",
    mp4: "/cases/machado/reel-hero-desktop.mp4",
  },
  celular: {
    poster: "/cases/machado/reel-hero-mobile.webp",
    webm: "/cases/machado/reel-hero-mobile.webm",
    mp4: "/cases/machado/reel-hero-mobile.mp4",
  },
} as const;

/**
 * Toca os vídeos do palco só no cliente, e só se fizer sentido: nada em
 * `?static=1` nem com movimento reduzido (fica o pôster), pausa fora da tela
 * e respeita o botão de pausa (WCAG 2.2.2: movimento automático acima de
 * 5 s precisa de controle).
 */
function useReel(raiz: RefObject<HTMLElement>, estatico: boolean) {
  const [pausado, setPausado] = useState(true);
  const [permitido, setPermitido] = useState(false);
  const querPausa = useRef(false);

  useEffect(() => {
    const el = raiz.current;
    if (!el || estatico) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setPermitido(true);
    const videos = Array.from(el.querySelectorAll<HTMLVideoElement>("video[data-reel]"));
    const tocar = () => {
      if (querPausa.current) return;
      Promise.all(videos.map((v) => v.play().catch(() => {}))).then(() => setPausado(videos.every((v) => v.paused)));
    };
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) tocar();
      else videos.forEach((v) => v.pause());
    });
    io.observe(el.querySelector("[data-dispositivos]") ?? el);
    return () => io.disconnect();
  }, [raiz, estatico]);

  const alternar = () => {
    const el = raiz.current;
    if (!el) return;
    const videos = Array.from(el.querySelectorAll<HTMLVideoElement>("video[data-reel]"));
    if (pausado) {
      querPausa.current = false;
      videos.forEach((v) => v.play().catch(() => {}));
      setPausado(false);
    } else {
      querPausa.current = true;
      videos.forEach((v) => v.pause());
      setPausado(true);
    }
  };

  return { pausado, permitido, alternar };
}

const PECA = PECAS.find((p) => p.slug === HERO.figureSlug)!;
const PROVA = CLIENT_PROOF.find((p) => p.slug === HERO.figureSlug)?.metric;

export function HeroMonumental({ estatico = false }: { estatico?: boolean }) {
  const raiz = useRef<HTMLElement>(null);
  useMuro(raiz);
  useDeriva(raiz, estatico);
  const reel = useReel(raiz, estatico);

  return (
    <section
      ref={raiz}
      className={s.hero}
      aria-labelledby="hero-titulo"
      data-cm-section="hero"
      data-estatico={estatico || undefined}
    >
      {/* `role` explícito: dentro de <main>/<section> o <header> perde o
          papel de cabeçalho da página para leitor de tela. */}
      <header className={s.topo} role="banner">
        <a className={s.marca} href="/" aria-label="Coded by M, página inicial">
          <LogoMark size={22} />
          <span className={s.marcaNome} aria-hidden>Coded by M</span>
        </a>
        {/* Em 390px a frase inteira quebrava em três linhas no cabeçalho: lá
            fica só a cidade, que é a parte que ancora. */}
        <p className={s.lugar}>
          <span className={s.lugarLongo}>{HERO.place}</span>
          <span className={s.lugarCurto}>{HERO.place.split(",")[0]}</span>
        </p>
        <AcaoWhatsApp id="lp-header" lugar="header" tamanho="sm" className={s.topoAcao}>
          {HERO.cta}
        </AcaoWhatsApp>
      </header>

      <div className={s.abertura}>
        <div className={s.cabeca}>
          <p className={s.rotulo}>{HERO.kicker}</p>
          <h1 id="hero-titulo" className={s.titulo}>
            {HERO.headline}
          </h1>
        </div>
        <p className={s.sub}>{HERO.sub}</p>

        {/* As ações pousam direto no grafite, na linha do apoio: primária e
            secundária lado a lado, a nota e o atalho do investimento embaixo.
            Sem caixa: o único bloco claro da dobra é o site na tela. */}
        <div className={s.acoes}>
          <div className={s.botoes}>
            <AcaoWhatsApp id="lp-hero" lugar="hero" className={s.primario}>
              {HERO.cta}
            </AcaoWhatsApp>
            <AcaoExplorar id={HERO.secundario.id} href={HERO.secundario.href} seta="baixo" className={s.secundario}>
              {HERO.secundario.label}
            </AcaoExplorar>
          </div>
          <div className={s.apoio}>
            <p className={s.nota}>{HERO.ctaNote}</p>
            <a className={s.atalho} href={HERO.terciario.href} data-cm-cta={HERO.terciario.id}>
              {HERO.terciario.label}
            </a>
          </div>
        </div>
      </div>

      <div className={s.palco} data-muro="">
        <p className={s.palavra} aria-hidden data-palavra>
          Coded by M
        </p>

        <div className={s.dispositivos} data-dispositivos>
          <figure className={s.computador}>
            <video
              data-reel
              muted
              loop
              playsInline
              preload="none"
              poster={REEL.computador.poster}
              width={1440}
              height={900}
              aria-label={`O site ${PECA.nome} no computador, da primeira tela à linha de produtos`}
            >
              <source src={REEL.computador.webm} type="video/webm" />
              <source src={REEL.computador.mp4} type="video/mp4" />
            </video>
          </figure>
          <figure className={s.celular}>
            <video
              data-reel
              muted
              loop
              playsInline
              preload="none"
              poster={REEL.celular.poster}
              width={520}
              height={1126}
              aria-label={`O site ${PECA.nome} no celular`}
            >
              <source src={REEL.celular.webm} type="video/webm" />
              <source src={REEL.celular.mp4} type="video/mp4" />
            </video>
          </figure>
        </div>

        <div className={s.legenda}>
          <div>
            <p className={s.legRotulo}>Na tela</p>
            <p className={s.legNome}>{PECA.nome}</p>
            <p className={s.legMeta}>
              {PECA.tipo} · {PECA.ano}
            </p>
            {reel.permitido && (
              <button type="button" className={s.pausa} onClick={reel.alternar}>
                <svg viewBox="0 0 10 10" width="10" height="10" aria-hidden focusable="false">
                  {reel.pausado ? (
                    <path d="M2 1l7 4-7 4z" fill="currentColor" />
                  ) : (
                    <path d="M2 1h2v8H2zM6 1h2v8H6z" fill="currentColor" />
                  )}
                </svg>
                {reel.pausado ? "Tocar vídeo" : "Pausar vídeo"}
              </button>
            )}
          </div>
          {PROVA && (
            <div className={s.prova}>
              <p className={s.numero}>{PROVA.value}</p>
              <div>
                <p className={s.provaRotulo}>
                  {PROVA.label} {PROVA.period}
                </p>
                <p className={s.fonte}>{PROVA.source}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
