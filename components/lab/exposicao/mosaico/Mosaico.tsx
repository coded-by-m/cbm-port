"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { COPY, PROJETOS } from "../data";
import { FILEIRAS, PECAS, type Peca } from "./pecas";
import s from "./mosaico.module.css";

gsap.registerPlugin(ScrollTrigger);

/**
 * Alternativa C — "Mosaico".
 *
 * O sistema de grade da Aino, descrito em `pecas.ts`: cinco colunas, peça de
 * uma ou duas, altura vinda do aspecto da mídia, fileira alinhada pelo topo.
 *
 * O que essa escolha resolve, em relação a A e B: a seção deixa de ter uma
 * forma por projeto e passa a ter uma forma só, dentro da qual cada projeto
 * aparece em vários tamanhos. A variedade vem do enquadramento dos
 * fragmentos, não de três composições diferentes — e é por isso que ela não
 * cai na fórmula "desktop + celular centralizados num retângulo" que o
 * briefing recusou: nenhuma peça repete o formato da anterior.
 *
 * A hierarquia é contada em colunas (Machado 50%, Nord 30%, Zion 20%), não em
 * destaque gráfico: não há peça maior "em evidência", há um cliente que
 * simplesmente ocupa metade da parede.
 *
 * Nada de moldura, sombra ou brilho. O que separa uma peça da outra é o vão e
 * a faixa de legenda — projeto à esquerda, fragmento à direita, na mesma
 * régua de uma etiqueta de exposição.
 *
 * Movimento: a peça é descoberta por uma máscara que sobe, escalonada dentro
 * da fileira (a ordem de leitura, da esquerda para a direita), e a mídia
 * assenta de 1.05 para 1. Algumas peças correm um pouco mais devagar que a
 * página. Nada pisca, nada gira.
 */

function Quadro({ peca, prioridade }: { peca: Peca; prioridade?: boolean }) {
  const razao = `${peca.width} / ${peca.height}`;

  const midia = peca.video ? (
    <video
      className={s.shot}
      src={peca.video}
      poster={peca.src}
      width={peca.width}
      height={peca.height}
      muted
      loop
      playsInline
      preload="none"
      aria-label={peca.alt}
    />
  ) : (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className={s.shot}
      src={peca.src}
      width={peca.width}
      height={peca.height}
      alt={peca.alt}
      loading={prioridade ? "eager" : "lazy"}
      fetchPriority={prioridade ? "high" : undefined}
      decoding="async"
      draggable={false}
    />
  );

  const corpo = (
    <>
      <span
        className={s.moldura}
        data-peca
        data-profundidade={peca.profundidade ?? undefined}
        style={{ aspectRatio: razao }}
      >
        <span className={s.inner} data-peca-inner>
          {midia}
        </span>
      </span>
      <span className={s.legenda}>
        <span className={s.legendaNome}>{peca.projeto.nome}</span>
        <span className={s.legendaFragmento}>{peca.fragmento}</span>
      </span>
    </>
  );

  const comum = {
    className: s.peca,
    "data-span": peca.span,
    "data-projeto": peca.projeto.id,
  } as const;

  /* A Machado ainda não publicou a versão capturada no domínio, então a peça
     dela não leva a lugar nenhum: melhor não ter link do que ter um link que
     mostra um site diferente do que está na parede. */
  if (!peca.projeto.site) {
    return <figure {...comum}>{corpo}</figure>;
  }

  return (
    <a
      {...comum}
      href={`https://${peca.projeto.site}`}
      target="_blank"
      rel="noopener noreferrer"
      data-cm-project={peca.projeto.slug}
      data-cm-id={`exp-c-${peca.id}`}
      aria-label={`Abrir ${peca.projeto.nome} em ${peca.projeto.site}`}
    >
      {corpo}
    </a>
  );
}

export function Mosaico({ estatico = false }: { estatico?: boolean }) {
  const raiz = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const el = raiz.current;
    if (!el) return;
    if (estatico || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let rede: number | undefined;

    const ctx = gsap.context(() => {
      /* Revelação, fileira por fileira.
       *
       * Só esconde o que ainda não está à vista: esconder tudo deixaria a
       * seção inteira refém de a animação rodar, e uma parede vazia é pior
       * que uma parede sem entrada. O que já está na tela quando a seção
       * monta nasce composto, como o SSR entregou. */
      el.querySelectorAll<HTMLElement>("[data-fileira]").forEach((fileira) => {
        const pecas = Array.from(fileira.querySelectorAll<HTMLElement>("[data-peca]")).filter(
          (p) => p.getBoundingClientRect().top >= window.innerHeight * 0.9,
        );
        if (!pecas.length) return;

        pecas.forEach((p) => {
          gsap.set(p, { clipPath: "inset(0% 0% 100% 0%)" });
          gsap.set(p.querySelector("[data-peca-inner]"), { scale: 1.05, transformOrigin: "50% 50%" });
        });

        const tl = gsap.timeline({
          scrollTrigger: { trigger: fileira, start: "top 90%", once: true },
        });
        tl.to(pecas, {
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 1,
          ease: "power3.inOut",
          stagger: 0.08,
        });
        tl.to(
          pecas.map((p) => p.querySelector("[data-peca-inner]")),
          { scale: 1, duration: 1.4, ease: "power3.out", stagger: 0.08 },
          0,
        );
      });

      /* Profundidade: algumas peças correm mais devagar que a página. */
      el.querySelectorAll<HTMLElement>("[data-profundidade]").forEach((peca) => {
        const d = Number(peca.dataset.profundidade ?? 0);
        if (!d) return;
        gsap.fromTo(
          peca.querySelector("[data-peca-inner]"),
          { yPercent: -d },
          {
            yPercent: d,
            ease: "none",
            scrollTrigger: { trigger: peca, start: "top bottom", end: "bottom top", scrub: 0.6 },
          },
        );
      });

      /* Rede de segurança: a cada 3s, peça que já está na janela e continua
         coberta é descoberta na marra. A entrada dura 1s — se passou disso
         com a peça à vista, alguma coisa falhou. Para sozinha quando não
         sobra nada coberto. */
      const coberta = (e: HTMLElement) => {
        const cp = getComputedStyle(e).clipPath;
        if (!cp || cp === "none") return false;
        return (cp.match(/[\d.]+(?=%)/g) ?? []).some((n) => Number(n) >= 50);
      };
      rede = window.setInterval(() => {
        let restam = 0;
        for (const alvo of Array.from(el.querySelectorAll<HTMLElement>("[data-peca]"))) {
          if (!coberta(alvo)) continue;
          const r = alvo.getBoundingClientRect();
          if (r.top < window.innerHeight && r.bottom > 0) {
            const dentro = alvo.querySelector<HTMLElement>("[data-peca-inner]");
            gsap.killTweensOf(alvo);
            if (dentro) gsap.killTweensOf(dentro);
            gsap.set(alvo, { clipPath: "inset(0% 0% 0% 0%)" });
            if (dentro) gsap.set(dentro, { scale: 1 });
          } else restam++;
        }
        if (restam === 0 && rede !== undefined) window.clearInterval(rede);
      }, 3000);

      /* Abertura: cada linha do título sobe por trás da sua própria máscara. */
      gsap.from(el.querySelectorAll<HTMLElement>("[data-h2-linha] > span"), {
        yPercent: 110,
        duration: 1.1,
        ease: "power3.out",
        stagger: 0.09,
        scrollTrigger: { trigger: el, start: "top 80%", once: true },
      });
    }, el);

    return () => {
      if (rede !== undefined) window.clearInterval(rede);
      ctx.revert();
    };
  }, [estatico]);

  /* Vídeo só toca quando está à vista. Com `?static=1` ele nem começa: o
     parâmetro existe para a captura ser sempre o mesmo quadro. */
  useLayoutEffect(() => {
    const el = raiz.current;
    if (!el) return;
    if (estatico) return;
    const videos = Array.from(el.querySelectorAll("video"));
    if (!videos.length) return;

    const obs = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) {
          const v = e.target as HTMLVideoElement;
          if (e.isIntersecting) void v.play().catch(() => {});
          else v.pause();
        }
      },
      { threshold: 0.35 },
    );
    videos.forEach((v) => obs.observe(v));
    return () => obs.disconnect();
  }, [estatico]);

  const titulo = COPY.headline.split(" Projetos");

  return (
    <section className={s.secao} ref={raiz} data-cm-section="exposicao-mosaico">
      <header className={s.cabeca}>
        <p className={s.eyebrow}>{COPY.eyebrow}</p>
        <h2 className={s.h2}>
          <span className={s.h2Linha} data-h2-linha>
            <span>{titulo[0]}</span>
          </span>
          <span className={s.h2Linha} data-h2-linha>
            <span>Projetos{titulo[1]}</span>
          </span>
        </h2>

        {/* O índice substitui as três descrições soltas: diz quem está na
            parede e quanto cada um ocupa dela, que é o que a grade comunica. */}
        <ol className={s.indice}>
          {PROJETOS.map((p) => {
            const n = PECAS.filter((x) => x.projeto.id === p.id).length;
            return (
              <li key={p.id} className={s.indiceItem}>
                <span className={s.indiceNum}>{p.index}</span>
                <span className={s.indiceNome}>{p.nome}</span>
                <span className={s.indiceCat}>{p.categoria}</span>
                <span className={s.indicePecas}>
                  {n} {n === 1 ? "peça" : "peças"}
                </span>
              </li>
            );
          })}
        </ol>
      </header>

      <div className={s.parede}>
        {FILEIRAS.map((fileira, i) => (
          <div className={s.fileira} key={fileira.map((p) => p.id).join("-")} data-fileira>
            {fileira.map((peca) => (
              <Quadro key={peca.id} peca={peca} prioridade={i === 0} />
            ))}
          </div>
        ))}
      </div>

      <footer className={s.pe}>
        <p className={s.peTexto}>
          Cada peça é captura real do site entregue, recortada para enquadrar — nenhuma
          foi redesenhada.
        </p>
        <div className={s.acoes}>
          <a className={s.ctaPrimario} href="#orcamento" data-cm-cta="exp-c-orcamento">
            {COPY.ctaPrimary}
          </a>
          <a className={s.ctaSecundario} href="/projetos" data-cm-cta="exp-c-todos">
            {COPY.ctaSecondary}
          </a>
        </div>
      </footer>
    </section>
  );
}
