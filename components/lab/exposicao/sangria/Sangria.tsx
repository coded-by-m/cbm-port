"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { COPY, MACHADO, NORD, PROJETOS, ZION, ZION_CLIPE, type Media, type Projeto } from "../data";
import s from "./sangria.module.css";

gsap.registerPlugin(ScrollTrigger);

/**
 * Alternativa A — "Sangria".
 *
 * A escala da Basement com a camada técnica da Studio Freight: cada projeto é
 * um ato que toma a largura inteira da janela e troca a superfície da página
 * pela superfície do próprio cliente. Não há cartão, não há moldura, não há
 * margem interna: a captura encosta nas quatro bordas e o texto se apoia nela.
 *
 * O que estrutura a página não é o contorno de um retângulo, é a régua: fios
 * de 1px com cruzes nos encontros, rótulos em caixa-alta estreita e a ficha
 * técnica lida nas próprias capturas. É o que segura a composição quando a
 * mídia sangra.
 *
 * Movimento: cada peça é revelada por uma máscara que sobe (`clip-path`) e a
 * imagem dentro dela parte de 1.08 e assenta em 1 — a mídia parece estar
 * sendo descoberta, não aparecendo. As faixas de largura total ganham um
 * deslocamento lento no scroll. Nada pisca, nada brilha, nada gira.
 */

/** Cruz nos encontros das réguas: a assinatura técnica da peça. */
function Cruz({ className }: { className?: string }) {
  return (
    <span className={`${s.cruz} ${className ?? ""}`} aria-hidden>
      +
    </span>
  );
}

function Rotulo({ children }: { children: React.ReactNode }) {
  return <span className={s.rotulo}>{children}</span>;
}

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

/** Mídia dentro de uma máscara que sobe. `data-peca` é o que o GSAP procura. */
function Peca({
  children,
  className,
  profundidade = 0,
}: {
  children: React.ReactNode;
  className?: string;
  /** px de deslocamento lento no scroll; 0 desliga. */
  profundidade?: number;
}) {
  return (
    <div className={`${s.peca} ${className ?? ""}`} data-peca data-profundidade={profundidade || undefined}>
      <div className={s.pecaInner} data-peca-inner>
        {children}
      </div>
    </div>
  );
}

/** Cabeçalho de cada ato: número, nome, categoria e a superfície declarada. */
function ReguaDoAto({ p }: { p: Projeto }) {
  return (
    <div className={s.reguaAto} data-linha>
      <Cruz className={s.cruzEsq} />
      <Cruz className={s.cruzDir} />
      <span className={s.atoIndex}>{p.index}</span>
      <h3 className={s.atoNome}>{p.nome}</h3>
      <Rotulo>{p.categoria}</Rotulo>
      <span className={s.atoSuperficie}>
        <i className={s.amostra} style={{ background: p.superficie.fundo, borderColor: p.superficie.fio }} aria-hidden />
        {p.superficie.nome} <b>{p.superficie.fundo}</b>
      </span>
    </div>
  );
}

/** Rodapé de cada ato: a descrição comercial, a ficha técnica e o endereço. */
function FichaDoAto({ p }: { p: Projeto }) {
  return (
    <div className={s.ficha} data-linha>
      <p className={s.descricao}>{p.descricao}</p>
      <dl className={s.fichaLista}>
        {p.ficha.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <div className={s.endereco}>
        {p.site ? (
          <a
            href={`https://${p.site}`}
            target="_blank"
            rel="noopener noreferrer"
            className={s.link}
            data-cm-project={p.slug}
            data-cm-id={`exp-a-${p.slug}`}
          >
            {p.site}
            <span aria-hidden>↗</span>
          </a>
        ) : (
          <span className={s.semLink}>Nova versão em produção</span>
        )}
      </div>
    </div>
  );
}

export function Sangria({ estatico = false }: { estatico?: boolean }) {
  const raiz = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const el = raiz.current;
    if (!el) return;
    if (estatico || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let rede: number | undefined;

    const ctx = gsap.context(() => {
      /* Revelação: a máscara sobe e a imagem assenta. Uma coisa só.
       *
       * Só esconde o que ainda não está à vista. Esconder tudo e esperar o
       * ScrollTrigger devolver deixaria a seção inteira dependente de a
       * animação rodar: qualquer falha dela e o visitante vê uma página
       * vazia. O que já está na tela quando a seção monta nasce composto,
       * como o SSR entregou. */
      el.querySelectorAll<HTMLElement>("[data-peca]").forEach((peca) => {
        const inner = peca.querySelector<HTMLElement>("[data-peca-inner]");

        /* Profundidade: a mídia corre um pouco mais devagar que a página.
           Vale para toda peça, revelada ou não. */
        const d = Number(peca.dataset.profundidade ?? 0);
        if (d) {
          gsap.fromTo(
            inner,
            { yPercent: -d },
            {
              yPercent: d,
              ease: "none",
              scrollTrigger: { trigger: peca, start: "top bottom", end: "bottom top", scrub: 0.6 },
            },
          );
        }

        if (peca.getBoundingClientRect().top < window.innerHeight * 0.88) return;

        gsap.set(peca, { clipPath: "inset(100% 0% 0% 0%)" });
        gsap.set(inner, { scale: 1.08, transformOrigin: "50% 60%" });

        const tl = gsap.timeline({
          scrollTrigger: { trigger: peca, start: "top 88%", once: true },
        });
        tl.to(peca, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.1, ease: "power3.inOut" }, 0);
        tl.to(inner, { scale: 1, duration: 1.5, ease: "power3.out" }, 0);
      });

      /* Réguas e fichas: entram por um fio que se abre e o texto subindo. */
      el.querySelectorAll<HTMLElement>("[data-linha]").forEach((linha) => {
        gsap.from(linha, {
          opacity: 0,
          y: 18,
          duration: 0.8,
          ease: "power2.out",
          scrollTrigger: { trigger: linha, start: "top 92%", once: true },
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
        const alvos = Array.from(el.querySelectorAll<HTMLElement>("[data-peca]"));
        let restam = 0;
        for (const alvo of alvos) {
          if (!coberta(alvo)) continue;
          const r = alvo.getBoundingClientRect();
          if (r.top < window.innerHeight && r.bottom > 0) {
            /* Matar a tween antes de abrir: se ela ainda estiver correndo,
               reescreve o clipPath no tick seguinte e desfaz a rede. */
            const dentro = alvo.querySelector<HTMLElement>("[data-peca-inner]");
            gsap.killTweensOf(alvo);
            if (dentro) gsap.killTweensOf(dentro);
            gsap.set(alvo, { clipPath: "inset(0% 0% 0% 0%)" });
            if (dentro) gsap.set(dentro, { scale: 1 });
          } else restam++;
        }
        if (restam === 0) window.clearInterval(rede);
      }, 3000);

      /* O título de abertura: cada linha sobe por trás da sua própria máscara. */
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

  const titulo = COPY.headline.split(" Projetos");

  return (
    <section className={s.secao} ref={raiz} data-cm-section="exposicao-sangria">
      {/* ---------------- Abertura ---------------- */}
      <header className={s.abertura}>
        <div className={s.reguaTopo} data-linha>
          <Cruz className={s.cruzEsq} />
          <Cruz className={s.cruzDir} />
          <Rotulo>{COPY.eyebrow}</Rotulo>
          <Rotulo>
            {PROJETOS.length} atos · Florianópolis
          </Rotulo>
        </div>

        <h2 className={s.titulo}>
          <span className={s.h2Linha} data-h2-linha>
            <span>Diferentes empresas.</span>
          </span>
          <span className={s.h2Linha} data-h2-linha>
            <span>Projetos{titulo[1]}</span>
          </span>
        </h2>

        <ol className={s.indice} data-linha>
          {PROJETOS.map((p) => (
            <li key={p.id}>
              <a href={`#ato-${p.id}`}>
                <span className={s.indiceNum}>{p.index}</span>
                <span className={s.indiceNome}>{p.nome}</span>
                <span className={s.indiceCat}>{p.categoria}</span>
              </a>
            </li>
          ))}
        </ol>
      </header>

      {/* ---------------- 01 Machado: a fábrica em preto ---------------- */}
      <article id="ato-machado" className={`${s.ato} ${s.atoMachado}`}>
        <ReguaDoAto p={MACHADO} />

        {/* A faixa cinematográfica: a linha leve, de ponta a ponta. */}
        <Peca className={s.faixaAlta} profundidade={5}>
          <Img media={MACHADO.midias.leve} priority />
        </Peca>

        {/* O nome encosta na faixa: o display é parte da composição, não legenda. */}
        <div className={s.assinatura} data-linha>
          <span className={s.assinaturaNum}>{MACHADO.index}</span>
          <span className={s.assinaturaNome}>Machado</span>
        </div>

        {/* Tríptico das três linhas, sem respiro entre elas. */}
        <div className={s.triptico}>
          <Peca>
            <Img media={MACHADO.midias.painelLeve} />
          </Peca>
          <Peca>
            <Img media={MACHADO.midias.painelMedia} />
          </Peca>
          <Peca>
            <Img media={MACHADO.midias.painelPesada} />
          </Peca>
        </div>

        {/* Segundo tempo: a prova (números e avaliações) em duas larguras. */}
        <div className={s.duasFaixas}>
          <Peca className={s.faixa7} profundidade={3}>
            <Img media={MACHADO.midias.feito} />
          </Peca>
          <Peca className={s.faixa5} profundidade={3}>
            <Img media={MACHADO.midias.confianca} />
          </Peca>
        </div>

        <FichaDoAto p={MACHADO} />
      </article>

      {/* ---------------- 02 Nord: a prancha mineral ---------------- */}
      <article id="ato-nord" className={`${s.ato} ${s.atoNord}`}>
        <ReguaDoAto p={NORD} />

        <Peca className={s.faixaAlta} profundidade={5}>
          <Img media={NORD.midias.home} />
        </Peca>

        <div className={s.assinatura} data-linha>
          <span className={s.assinaturaNum}>{NORD.index}</span>
          <span className={s.assinaturaNome}>Nord</span>
        </div>

        {/* A tira de fotografia: baixa e larguíssima, como um friso. */}
        <Peca className={s.friso} profundidade={4}>
          <Img media={NORD.midias.fotografia} />
        </Peca>

        {/* O índice de lugares ao lado do aparelho: editorial, não vitrine. */}
        <div className={s.colunas}>
          <Peca className={s.coluna8}>
            <Img media={NORD.midias.doze} />
          </Peca>
          <Peca className={s.coluna4}>
            <Img media={NORD.midias.celular} />
          </Peca>
        </div>

        <FichaDoAto p={NORD} />
      </article>

      {/* ---------------- 03 Zion: contraluz ---------------- */}
      <article id="ato-zion" className={`${s.ato} ${s.atoZion}`}>
        <ReguaDoAto p={ZION} />

        {/* A fotografia do próprio site, no tamanho que ela merece. */}
        <Peca className={s.faixaAlta} profundidade={6}>
          <Img media={ZION.midias.foto} />
        </Peca>

        <div className={s.assinatura} data-linha>
          <span className={s.assinaturaNum}>{ZION.index}</span>
          <span className={s.assinaturaNome}>Zion</span>
        </div>

        {/* A tipografia da landing e o celular rolando, lado a lado. */}
        <div className={s.colunas}>
          <Peca className={s.coluna7}>
            <Img media={ZION.midias.tipo} />
          </Peca>
          <Peca className={s.coluna5}>
            <Clipe />
          </Peca>
        </div>

        {/* A régua de atendimento é do próprio site: vira a régua do ato. */}
        <Peca className={s.reguaDoSite}>
          <Img media={ZION.midias.regua} />
        </Peca>

        <FichaDoAto p={ZION} />
      </article>

      {/* ---------------- Saída ---------------- */}
      <footer className={s.saida} data-linha>
        <Cruz className={s.cruzEsq} />
        <Cruz className={s.cruzDir} />
        <a className={s.ctaPrimario} href="#orcamento" data-cm-cta="exp-a-orcamento">
          {COPY.ctaPrimary}
        </a>
        <a className={s.ctaSecundario} href="/projetos" data-cm-cta="exp-a-todos">
          {COPY.ctaSecondary} <span aria-hidden>↗</span>
        </a>
      </footer>
    </section>
  );
}

/** O celular da Zion é vídeo: o poster é o primeiro quadro, a troca é um corte limpo. */
function Clipe() {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const box = ref.current;
    const video = box?.querySelector("video");
    if (!box || !video) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          void video.play().then(() => box.setAttribute("data-playing", "")).catch(() => {});
        } else {
          video.pause();
          box.removeAttribute("data-playing");
        }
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
