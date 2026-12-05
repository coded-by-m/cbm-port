"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { COPY } from "../data";
import { BLOCOS, type Bloco } from "./dados";

/**
 * Superfície escura o bastante se funde com a página em vez de virar caixa.
 *
 * Na referência só o bloco claro ganha fundo; o escuro é o próprio preto da
 * página, e é isso que impede a seção de virar uma fileira de cartões. Aqui
 * a decisão é tomada pela cor declarada do cliente, não pelo id dele.
 */
function clara(hex: string): boolean {
  const n = hex.replace("#", "");
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(n.slice(i, i + 2), 16));
  return (r * 299 + g * 587 + b * 114) / 1000 > 60;
}
import s from "./ficha.module.css";

gsap.registerPlugin(ScrollTrigger);

/**
 * Alternativa D — "Ficha".
 *
 * O layout de página de case da Aino: coluna estreita, ficha técnica em mono
 * acima, imagens empilhadas e coladas embaixo, um bloco por cliente, e o
 * bloco sobre a superfície do próprio cliente.
 *
 * Por que esta direção resolve o problema que derrubou a C: ali a unidade era
 * a FILEIRA, então dois sites diferentes dividiam a mesma linha e o olho
 * comparava um com o outro. Aqui a unidade é o BLOCO — as imagens de um
 * cliente se tocam, sem vão, e lêem como um case só. Nenhuma peça de um
 * projeto encosta em peça de outro.
 *
 * As imagens de um bloco têm a mesma largura e se tocam de propósito: é a
 * colagem que faz o conjunto ler como uma peça única em vez de duas figuras
 * soltas. O que separa um bloco do outro é a superfície, não a moldura.
 *
 * Movimento: a pilha de imagens é descoberta por uma máscara que sobe e a
 * ficha entra por cima dela, atrasada. Nada pisca, nada gira.
 */

function FichaTecnica({ bloco }: { bloco: Bloco }) {
  const { projeto } = bloco;
  return (
    <dl className={s.ficha} data-linha>
      {bloco.linhas.map(([rotulo, a, b]) => (
        <div className={s.linha} key={rotulo}>
          <dt className={s.rotulo}>{rotulo}</dt>
          <dd className={s.valor}>{a}</dd>
          <dd className={s.valorB}>{b ?? ""}</dd>
        </div>
      ))}
      <div className={s.linha}>
        <dt className={s.rotulo} aria-hidden />
        <dd className={s.valor}>
          {projeto.site ? (
            <a
              className={s.verSite}
              href={`https://${projeto.site}`}
              target="_blank"
              rel="noopener noreferrer"
              data-cm-project={projeto.slug}
              data-cm-id={`exp-d-${projeto.id}`}
            >
              Ver site
            </a>
          ) : (
            /* A Machado ainda não publicou a versão capturada no domínio.
               Dizer isso é melhor que um link que abre um site diferente do
               que está na página. */
            <span className={s.semSite}>Em publicação</span>
          )}
        </dd>
        <dd className={s.valorB} />
      </div>
    </dl>
  );
}

export function Ficha({ estatico = false }: { estatico?: boolean }) {
  const raiz = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const el = raiz.current;
    if (!el) return;
    if (estatico || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let rede: number | undefined;

    const ctx = gsap.context(() => {
      /* Só esconde o que ainda não está à vista: o que já está na tela quando
         a seção monta nasce composto, como o SSR entregou. */
      el.querySelectorAll<HTMLElement>("[data-pilha]").forEach((pilha) => {
        if (pilha.getBoundingClientRect().top < window.innerHeight * 0.9) return;
        gsap.set(pilha, { clipPath: "inset(0% 0% 100% 0%)" });
        gsap.to(pilha, {
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 1.1,
          ease: "power3.inOut",
          scrollTrigger: { trigger: pilha, start: "top 90%", once: true },
        });
      });

      el.querySelectorAll<HTMLElement>("[data-linha]").forEach((linha) => {
        gsap.from(linha, {
          opacity: 0,
          y: 16,
          duration: 0.8,
          ease: "power2.out",
          scrollTrigger: { trigger: linha, start: "top 93%", once: true },
        });
      });

      /* Rede de segurança: pilha visível e ainda coberta depois de 3s é
         descoberta na marra. A entrada dura 1,1s. */
      const coberta = (e: HTMLElement) => {
        const cp = getComputedStyle(e).clipPath;
        if (!cp || cp === "none") return false;
        return (cp.match(/[\d.]+(?=%)/g) ?? []).some((n) => Number(n) >= 50);
      };
      rede = window.setInterval(() => {
        let restam = 0;
        for (const alvo of Array.from(el.querySelectorAll<HTMLElement>("[data-pilha]"))) {
          if (!coberta(alvo)) continue;
          const r = alvo.getBoundingClientRect();
          if (r.top < window.innerHeight && r.bottom > 0) {
            gsap.killTweensOf(alvo);
            gsap.set(alvo, { clipPath: "inset(0% 0% 0% 0%)" });
          } else restam++;
        }
        if (restam === 0 && rede !== undefined) window.clearInterval(rede);
      }, 3000);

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
    <section className={s.secao} ref={raiz} data-cm-section="exposicao-ficha">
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
      </header>

      <div className={s.colunas}>
        {([1, 2] as const).map((col) => (
          <div className={s.coluna} key={col} data-coluna={col}>
            {BLOCOS.filter((b) => b.coluna === col).map((bloco, i) => (
              <article
                className={s.bloco}
                key={bloco.projeto.id}
                data-projeto={bloco.projeto.id}
                data-superficie={clara(bloco.projeto.superficie.fundo) ? "clara" : "escura"}
                style={
                  {
                    "--fundo-bloco": bloco.projeto.superficie.fundo,
                    "--tinta-bloco": bloco.projeto.superficie.tinta,
                    "--fio-bloco": bloco.projeto.superficie.fio,
                  } as React.CSSProperties
                }
              >
                <FichaTecnica bloco={bloco} />

                {/* As chapas se tocam: é a colagem que faz o bloco ler como
                    uma peça só. Nada de vão, borda ou sombra entre elas. */}
                <div className={s.pilha} data-pilha>
                  {bloco.chapas.map((c, j) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      key={c.src}
                      className={s.chapa}
                      src={c.src}
                      width={c.width}
                      height={c.height}
                      alt={c.alt}
                      loading={col === 2 && i === 0 && j === 0 ? "eager" : "lazy"}
                      decoding="async"
                      draggable={false}
                    />
                  ))}
                </div>

                <p className={s.origem} data-linha>
                  {bloco.origem}
                </p>
              </article>
            ))}
          </div>
        ))}
      </div>

      <footer className={s.pe}>
        <p className={s.peTexto}>
          Cada bloco sai de uma captura só, do mesmo dia — nenhuma imagem foi
          redesenhada, recolorida ou recomposta.
        </p>
        <div className={s.acoes}>
          <a className={s.ctaPrimario} href="#orcamento" data-cm-cta="exp-d-orcamento">
            {COPY.ctaPrimary}
          </a>
          <a className={s.ctaSecundario} href="/projetos" data-cm-cta="exp-d-todos">
            {COPY.ctaSecondary}
          </a>
        </div>
      </footer>
    </section>
  );
}
