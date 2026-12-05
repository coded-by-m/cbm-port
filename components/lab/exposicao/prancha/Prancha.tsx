"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { COPY, MACHADO, NORD, PROJETOS, ZION, ZION_CLIPE, type Media, type Projeto } from "../data";
import s from "./prancha.module.css";

gsap.registerPlugin(ScrollTrigger);

/**
 * Alternativa B — "Prancha".
 *
 * O rigor da Obys com a paleta declarada da Aino, e o contrário exato da
 * alternativa A: aqui a mídia nunca encosta na borda. Cada projeto é uma
 * prancha de papel mineral onde a captura ocupa uma coluna e o resto é vazio
 * medido — o vazio é o que dá escala à peça, não o tamanho da imagem.
 *
 * Três coisas se repetem em toda prancha e fazem o rigor:
 *
 * - o índice fantasma na margem esquerda, com os três projetos sempre à
 *   vista e só o atual em tinta cheia;
 * - os metadados jogados nas bordas (categoria à esquerda, praça e entrega à
 *   direita), nunca embaixo da imagem como legenda;
 * - a paleta do cliente declarada em amostras com o código, como ficha de
 *   catálogo.
 *
 * Movimento: a mídia é descoberta por uma cortina que corre na horizontal, e
 * os metadados chegam depois dela, em escada. O sentido da cortina alterna a
 * cada prancha, para a sequência não virar metrônomo.
 */

function Img({ media, className, priority }: { media: Media; className?: string; priority?: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={media.src}
      width={media.width}
      height={media.height}
      alt={media.alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      draggable={false}
      className={`${s.shot} ${className ?? ""}`}
    />
  );
}

/** Mídia atrás de uma cortina horizontal. `sentido` 1 = abre da esquerda. */
function Quadro({
  children,
  className,
  sentido = 1,
}: {
  children: React.ReactNode;
  className?: string;
  sentido?: 1 | -1;
}) {
  return (
    <figure className={`${s.quadro} ${className ?? ""}`} data-quadro data-sentido={sentido}>
      {children}
    </figure>
  );
}

/** O índice que acompanha todas as pranchas: só o atual em tinta cheia. */
function IndiceFantasma({ atual }: { atual: string }) {
  return (
    <nav className={s.fantasma} aria-label="Projetos desta seção">
      <ol>
        {PROJETOS.map((p) => (
          <li key={p.id} data-atual={p.id === atual || undefined}>
            <a href={`#prancha-${p.id}`}>
              <span className={s.fantasmaNum}>{p.index}</span>
              {p.nome}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Ficha de catálogo: a superfície do cliente, declarada. */
function Paleta({ p }: { p: Projeto }) {
  const tons: [string, string][] = [
    ["Superfície", p.superficie.fundo],
    ["Tinta", p.superficie.tinta],
    ["Fio", p.superficie.fio],
  ];
  return (
    <div className={s.paleta} data-sobe>
      <span className={s.paletaTitulo}>{p.superficie.nome}</span>
      <ul>
        {tons.map(([nome, hex]) => (
          <li key={nome}>
            <i style={{ background: hex }} aria-hidden />
            <span className={s.paletaNome}>{nome}</span>
            <span className={s.paletaHex}>{hex}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** A cabeça de toda prancha: nome, número, categoria e os dados nas bordas. */
function CabecaDaPrancha({ p }: { p: Projeto }) {
  return (
    <header className={s.cabeca}>
      <h3 className={s.nome} data-sobe>
        {p.nome}
      </h3>
      <p className={s.categoria} data-sobe>
        {p.categoria}
      </p>
      <dl className={s.dados} data-sobe>
        {p.ficha.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
    </header>
  );
}

function PeDaPrancha({ p }: { p: Projeto }) {
  return (
    <footer className={s.pe}>
      <p className={s.descricao} data-sobe>
        {p.descricao}
      </p>
      <div className={s.enderecoBox} data-sobe>
        {p.site ? (
          <a
            href={`https://${p.site}`}
            target="_blank"
            rel="noopener noreferrer"
            className={s.link}
            data-cm-project={p.slug}
            data-cm-id={`exp-b-${p.slug}`}
          >
            {p.site}
            <span aria-hidden>↗</span>
          </a>
        ) : (
          <span className={s.semLink}>Nova versão em produção</span>
        )}
      </div>
    </footer>
  );
}

export function Prancha({ estatico = false }: { estatico?: boolean }) {
  const raiz = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const el = raiz.current;
    if (!el) return;
    if (estatico || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let rede: number | undefined;

    const ctx = gsap.context(() => {
      /* A cortina: a mídia é descoberta na horizontal, no sentido da prancha.
       *
       * Só o que ainda não está à vista é coberto. Cobrir tudo e esperar o
       * ScrollTrigger descobrir deixaria a prancha dependente de a animação
       * rodar — e uma falha dela mostraria papel em branco. */
      el.querySelectorAll<HTMLElement>("[data-quadro]").forEach((q) => {
        if (q.getBoundingClientRect().top < window.innerHeight * 0.86) return;
        const dir = Number(q.dataset.sentido ?? 1);
        const de = dir > 0 ? "inset(0% 100% 0% 0%)" : "inset(0% 0% 0% 100%)";
        gsap.fromTo(
          q,
          { clipPath: de },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 1.2,
            ease: "power3.inOut",
            scrollTrigger: { trigger: q, start: "top 86%", once: true },
          },
        );
      });

      /* Os metadados chegam depois da mídia, em escada. */
      el.querySelectorAll<HTMLElement>("[data-prancha]").forEach((p) => {
        gsap.from(p.querySelectorAll<HTMLElement>("[data-sobe]"), {
          opacity: 0,
          y: 16,
          duration: 0.7,
          ease: "power2.out",
          stagger: 0.07,
          scrollTrigger: { trigger: p, start: "top 72%", once: true },
        });
      });


      /* Rede de segurança.
       *
       * A entrada é bonita, mas uma seção invisível é pior que uma seção sem
       * entrada. A cada 3s, toda peça que já está na janela e continua
       * coberta é descoberta na marra — a animação dura 1,1s, então se
       * passou disso com a peça à vista, alguma coisa falhou. A verificação
       * para sozinha quando não sobra nada coberto. */
      /* Coberta = qualquer lado do `inset` passando de 50%. Olhar só o
         primeiro número não serve: a cortina da prancha é horizontal
         (`inset(0% 100% 0% 0%)`) e passaria despercebida. */
      const coberta = (e: HTMLElement) => {
        const cp = getComputedStyle(e).clipPath;
        if (!cp || cp === "none") return false;
        return (cp.match(/[\d.]+(?=%)/g) ?? []).some((n) => Number(n) >= 50);
      };
      rede = window.setInterval(() => {
        const alvos = Array.from(el.querySelectorAll<HTMLElement>("[data-quadro]"));
        let restam = 0;
        for (const alvo of alvos) {
          if (!coberta(alvo)) continue;
          const r = alvo.getBoundingClientRect();
          if (r.top < window.innerHeight && r.bottom > 0) {
            /* Matar a tween antes de abrir: se ela ainda estiver correndo,
               reescreve o clipPath no tick seguinte e desfaz a rede. */
            gsap.killTweensOf(alvo);
            gsap.set(alvo, { clipPath: "inset(0% 0% 0% 0%)" });
          } else restam++;
        }
        if (restam === 0) window.clearInterval(rede);
      }, 3000);

      /* Abertura: o título sobe por trás da própria linha. */
      gsap.from(el.querySelectorAll<HTMLElement>("[data-h2] > span"), {
        yPercent: 110,
        duration: 1.1,
        ease: "power3.out",
        stagger: 0.08,
        scrollTrigger: { trigger: el, start: "top 80%", once: true },
      });
    }, el);

    return () => {
      if (rede !== undefined) window.clearInterval(rede);
      ctx.revert();
    };
  }, [estatico]);

  return (
    <section className={s.secao} ref={raiz} data-cm-section="exposicao-prancha">
      {/* ---------------- Abertura ---------------- */}
      <header className={s.abertura}>
        <span className={s.eyebrow}>{COPY.eyebrow}</span>
        <h2 className={s.titulo}>
          <span className={s.linha} data-h2>
            <span>Diferentes empresas.</span>
          </span>
          <span className={s.linha} data-h2>
            <span>Projetos à altura</span>
          </span>
          <span className={s.linha} data-h2>
            <span>de cada uma.</span>
          </span>
        </h2>
        <span className={s.contagem}>
          {PROJETOS.length.toString().padStart(2, "0")} pranchas
        </span>
      </header>

      {/* ---------------- 01 Machado ----------------
          Produto: a coluna é estreita e alta, as três linhas empilhadas como
          um catálogo de fábrica, e a home aberta logo acima. */}
      <article id="prancha-machado" className={`${s.prancha} ${s.pMachado}`} data-prancha>
        <IndiceFantasma atual="machado" />
        <span className={s.numeroGrande} aria-hidden>{MACHADO.index}</span>
        <CabecaDaPrancha p={MACHADO} />

        <div className={s.corpo}>
          <Quadro className={s.largo} sentido={1}>
            <Img media={MACHADO.midias.home} priority />
          </Quadro>

          <div className={s.catalogo}>
            <Quadro className={s.vertical} sentido={1}>
              <Img media={MACHADO.midias.painelLeve} />
            </Quadro>
            <Quadro className={s.vertical} sentido={-1}>
              <Img media={MACHADO.midias.painelMedia} />
            </Quadro>
            <Quadro className={s.vertical} sentido={1}>
              <Img media={MACHADO.midias.painelPesada} />
            </Quadro>
          </div>

          <Quadro className={s.recuado} sentido={-1}>
            <Img media={MACHADO.midias.feito} />
          </Quadro>
        </div>

        <Paleta p={MACHADO} />
        <PeDaPrancha p={MACHADO} />
      </article>

      {/* ---------------- 02 Nord ----------------
          Arquitetura: a fotografia é a peça, e o que a cerca é vazio. */}
      <article id="prancha-nord" className={`${s.prancha} ${s.pNord}`} data-prancha>
        <IndiceFantasma atual="nord" />
        <span className={s.numeroGrande} aria-hidden>{NORD.index}</span>
        <CabecaDaPrancha p={NORD} />

        <div className={s.corpo}>
          <Quadro className={s.escala} sentido={-1}>
            <Img media={NORD.midias.home} />
          </Quadro>

          <div className={s.parEditorial}>
            <Quadro className={s.estreito} sentido={1}>
              <Img media={NORD.midias.celular} />
            </Quadro>
            <Quadro className={s.medio} sentido={1}>
              <Img media={NORD.midias.lugar} />
            </Quadro>
          </div>

          <Quadro className={s.recuado} sentido={-1}>
            <Img media={NORD.midias.doze} />
          </Quadro>
        </div>

        <Paleta p={NORD} />
        <PeDaPrancha p={NORD} />
      </article>

      {/* ---------------- 03 Zion ----------------
          Contraluz: a fotografia e a tipografia separadas, como numa prova de
          impressão — é o que dá para fazer com uma captura só. */}
      <article id="prancha-zion" className={`${s.prancha} ${s.pZion}`} data-prancha>
        <IndiceFantasma atual="zion" />
        <span className={s.numeroGrande} aria-hidden>{ZION.index}</span>
        <CabecaDaPrancha p={ZION} />

        <div className={s.corpo}>
          <div className={s.prova}>
            <Quadro className={s.provaTipo} sentido={1}>
              <Img media={ZION.midias.tipo} />
            </Quadro>
            <Quadro className={s.provaFoto} sentido={-1}>
              <Img media={ZION.midias.foto} />
            </Quadro>
          </div>

          <Quadro className={s.reguaSite} sentido={1}>
            <Img media={ZION.midias.regua} />
          </Quadro>

          <div className={s.parEditorial}>
            <Quadro className={s.estreito} sentido={1}>
              <Clipe />
            </Quadro>
            <Quadro className={s.medio} sentido={-1}>
              <Img media={ZION.midias.home} />
            </Quadro>
          </div>
        </div>

        <Paleta p={ZION} />
        <PeDaPrancha p={ZION} />
      </article>

      {/* ---------------- Saída ---------------- */}
      <footer className={s.saida}>
        <a className={s.ctaPrimario} href="#orcamento" data-cm-cta="exp-b-orcamento">
          {COPY.ctaPrimary}
        </a>
        <a className={s.ctaSecundario} href="/projetos" data-cm-cta="exp-b-todos">
          {COPY.ctaSecondary} <span aria-hidden>↗</span>
        </a>
      </footer>
    </section>
  );
}

function Clipe() {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const box = ref.current;
    const video = box?.querySelector("video");
    if (!box || !video) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) void video.play().catch(() => {});
        else video.pause();
      },
      { threshold: 0.55 },
    );
    io.observe(box);
    return () => io.disconnect();
  }, []);

  return (
    <div className={s.clipe} ref={ref}>
      <video
        className={s.shot}
        src={ZION_CLIPE.video}
        poster={ZION_CLIPE.poster.src}
        width={ZION_CLIPE.poster.width}
        height={ZION_CLIPE.poster.height}
        muted
        loop
        playsInline
        preload="none"
        aria-label={ZION_CLIPE.poster.alt}
      />
    </div>
  );
}
