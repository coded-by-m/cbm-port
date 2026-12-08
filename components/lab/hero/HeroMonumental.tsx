"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { LogoMark } from "@/components/ui/LogoMark";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { useCampaignHref } from "@/components/lp/LpCta";
import { HERO, WA_MESSAGE } from "@/data/criacaoDeSites";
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
 * da landing e a mídia é o Machado Plataformas, o mesmo `figureSlug` da hero
 * atual — o único projeto com resultado medido, que entra como apoio embaixo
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
 * Texto: a direção aprovada (2026-12-08) vive em `TEXTO`, aqui, e não em
 * `data/criacaoDeSites.ts`: aquele arquivo alimenta a landing no ar, que só
 * muda quando a landing nova subir inteira. Rótulo, cidade, nota do CTA e a
 * mensagem do WhatsApp continuam vindo de lá. O CTA preserva os parâmetros
 * de campanha (useCampaignHref) e leva os mesmos ids de medição da hero
 * atual.
 *
 * O CTA mora numa ilha clara: é o único ponto off-white grande da dobra,
 * então a decisão é o que mais pesa depois do título.
 */

const TEXTO = {
  titulo: "Um site à altura do que você construiu.",
  sub: "Desenvolvo sites institucionais e landing pages sob medida para empresas que já fazem um bom trabalho no mundo real, mas ainda não mostram isso com a mesma força no digital.",
  cta: "Solicitar orçamento",
  ilha: "Fale direto comigo",
  links: [
    { href: "#projetos", label: "Ver projetos", id: "lp-hero-projetos" },
    { href: "#investimento", label: "Ver investimento", id: "lp-hero-investimento" },
  ],
} as const;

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
  const wa = useCampaignHref(WA_MESSAGE);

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
      <header className={s.topo}>
        <a className={s.marca} href="/" aria-label="Coded by M, página inicial">
          <LogoMark size={22} />
          <span aria-hidden>Coded by M</span>
        </a>
        {/* Em 390px a frase inteira quebrava em três linhas no cabeçalho: lá
            fica só a cidade, que é a parte que ancora. */}
        <p className={s.lugar}>
          <span className={s.lugarLongo}>{HERO.place}</span>
          <span className={s.lugarCurto}>{HERO.place.split(",")[0]}</span>
        </p>
      </header>

      <div className={s.abertura}>
        <div className={s.cabeca}>
          <p className={s.rotulo}>{HERO.kicker}</p>
          <h1 id="hero-titulo" className={s.titulo}>
            {TEXTO.titulo}
          </h1>
        </div>
        <p className={s.sub}>{TEXTO.sub}</p>

        <div className={s.ilha}>
          <p className={s.ilhaRotulo}>{TEXTO.ilha}</p>
          <a
            className={s.primario}
            href={wa}
            target="_blank"
            rel="noopener noreferrer"
            data-cm-role="whatsapp"
            data-cm-id="lp-hero"
            data-cm-cta="lp-hero"
          >
            <WhatsAppIcon size={16} />
            <span className={s.primarioTexto}>{TEXTO.cta}</span>
            <span className={s.leitor}> pelo WhatsApp (abre em nova aba)</span>
            <svg className={s.seta} viewBox="0 0 22 10" width="22" height="10" aria-hidden focusable="false">
              <path d="M0 5h20M16 1l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.25" />
            </svg>
          </a>
          <p className={s.nota}>{HERO.ctaNote}</p>
          <ul className={s.links}>
            {TEXTO.links.map((l) => (
              <li key={l.href}>
                <a href={l.href} data-cm-cta={l.id}>
                  {l.label}
                  <svg viewBox="0 0 10 10" width="10" height="10" aria-hidden focusable="false">
                    <path d="M5 0v9M1 5l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.25" />
                  </svg>
                </a>
              </li>
            ))}
          </ul>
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
