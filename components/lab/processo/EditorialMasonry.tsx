"use client";

import { useLayoutEffect, useRef } from "react";
import { AcaoWhatsApp } from "@/components/lp/acoes/Acoes";
import { carregarGsap } from "@/lib/gsap-tardio";
import { entrada } from "@/lib/entrada";
import { BLOCO, ETAPAS, NOTA_FOTOGRAFIA, PRAZOS } from "./dados";
import s from "./processo.module.css";


/**
 * Seção 06 — "Editorial Masonry". Nosso Processo.
 *
 * A arquitetura vem do Design Process do VYNN (Behance): fundo off-white
 * contínuo, manchete grande no canto superior esquerdo, texto introdutório
 * miúdo alinhado à direita, e um muro de fotografias em preto e branco onde
 * cada peça tem o título logo abaixo, a numeração na ponta direita da mesma
 * linha e a descrição embaixo. Sem cartão, sem borda, sem sombra, sem
 * container: as fotos se tocam quase, e o que separa um bloco do outro é o
 * ritmo, não uma moldura.
 *
 * TRÊS DECISÕES QUE CARREGAM A COMPOSIÇÃO:
 *
 * 1. O MASONRY É GEOMETRIA, NÃO JAVASCRIPT. A referência tem três colunas e
 *    seis peças; aqui são duas colunas e quatro etapas. A alternância alta /
 *    larga dá, em cada coluna, exatamente uma de cada — então as duas colunas
 *    têm a mesma altura de imagem e começam e terminam juntas sozinhas. O
 *    único ajuste é uma margem negativa na etapa 04, de valor derivado das
 *    duas proporções (ver `processo.module.css`). Nada é medido em tempo de
 *    execução, nada depende de layout ter acontecido.
 * 2. A NUMERAÇÃO FICA NA LINHA DO TÍTULO, NA PONTA DIREITA — é o detalhe que
 *    amarra a composição da referência, porque cria uma segunda margem
 *    vertical dentro de cada coluna. O quadradinho vermelho é a marca da casa
 *    (a mesma das listas da landing), não um ícone.
 * 3. A FOTOGRAFIA É O ASSUNTO, E ELA É PROVISÓRIA. As quatro imagens são
 *    conceituais e a seção declara isso em letra miúda, embaixo do grid. A
 *    direção de arte, essa sim, está fechada: preto e branco, contraste alto,
 *    uma luz dura, sombra esmagada, assunto cortado pela borda.
 *
 * Parâmetro `estatico`: desliga o motion para screenshot. A composição
 * precisa valer parada — o motion é acabamento, não a seção.
 */
export function EditorialMasonry({
  estatico = false,
  /* O nome da seção na medição. No laboratório ela convive com a seção de
     processo que já está no ar; na landing passa a ser "processo". */
  secao = "processo-06",
}: {
  estatico?: boolean;
  secao?: string;
}) {
  const raiz = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const el = raiz.current;
    if (!el) return;
    if (estatico || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    /* O GSAP chega depois da primeira pintura (lib/gsap-tardio.ts). */
    let ctx: { revert(): void } | undefined;
    let vivo = true;
    carregarGsap().then(({ gsap }) => {
      if (!vivo) return;
      ctx = gsap.context(() => {
        /* Entrada coordenada do cabeçalho: sobe junto, com um atraso curto
           entre as três peças. Nada de letra por letra. */
        gsap.from(el.querySelectorAll("[data-entra]"), {
          y: 18,
          opacity: 0,
          duration: 0.9,
          ease: "power3.out",
          stagger: 0.08,
          scrollTrigger: entrada(el, "top 78%"),
        });

        el.querySelectorAll<HTMLElement>("[data-peca]").forEach((peca) => {
          const quadro = peca.querySelector("[data-quadro]");
          const foto = peca.querySelector("[data-foto]");
          const texto = peca.querySelector("[data-texto]");

          /* A imagem é revelada por máscara, de baixo para cima. É o gesto da
             referência: a foto não aparece, ela é descoberta. */
          if (quadro) {
            gsap.from(quadro, {
              clipPath: "inset(0% 0% 100% 0%)",
              duration: 1.15,
              ease: "power3.inOut",
              scrollTrigger: entrada(peca, "top 85%"),
            });
          }

          /* Parallax de baixa intensidade. A foto é renderizada 8% maior que o
             quadro justamente para ter essa folga: o deslocamento acontece
             dentro da própria moldura, e nunca descobre a borda. */
          if (foto) {
            gsap.fromTo(
              foto,
              { yPercent: -3.2 },
              {
                yPercent: 3.2,
                ease: "none",
                scrollTrigger: {
                  trigger: peca,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: 0.6,
                },
              },
            );
          }

          if (texto) {
            gsap.from(texto, {
              y: 14,
              opacity: 0,
              duration: 0.8,
              ease: "power3.out",
              delay: 0.12,
              scrollTrigger: entrada(peca, "top 82%"),
            });
          }
        });

        gsap.from(el.querySelectorAll("[data-prazo]"), {
          y: 12,
          opacity: 0,
          duration: 0.7,
          ease: "power3.out",
          stagger: 0.07,
          scrollTrigger: entrada(el.querySelector("[data-faixa]"), "top 90%"),
        });
      }, el);
    });

    return () => {
      vivo = false;
      ctx?.revert();
    };
  }, [estatico]);

  return (
    <section className={s.secao} ref={raiz} data-cm-section={secao} aria-labelledby="processo-06-titulo">
      <div className={s.wrap}>
        {/* ---------------- Cabeçalho ----------------
            Manchete à esquerda, introdução miúda à direita, as duas na mesma
            faixa. A direita termina na margem direita do grid, não antes:
            é esse alinhamento que faz o cabeçalho pertencer ao muro. */}
        <header className={s.cabeca}>
          <div className={s.cabecaEsq}>
            <p className={s.eyebrow} data-entra>
              {BLOCO.eyebrow}
            </p>
            <h2 id="processo-06-titulo" className={s.headline} data-entra>
              {BLOCO.headline}
            </h2>
          </div>
          <p className={s.intro} data-entra>
            {BLOCO.intro}
          </p>
        </header>

        {/* ---------------- O muro ----------------
            Ordem no DOM: 01, 02, 03, 04, sempre. A coluna de cada etapa é
            decidida no CSS, não aqui, justamente para que a leitura por
            teclado e por leitor de tela continue sendo a ordem do processo. */}
        <ol className={s.grade} role="list">
          {ETAPAS.map((etapa, i) => (
            <li key={etapa.id} className={s.peca} data-peca data-forma={etapa.forma}>
              <figure className={s.quadro} data-quadro>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  className={s.foto}
                  data-foto
                  src={etapa.src}
                  width={etapa.width}
                  height={etapa.height}
                  alt={etapa.alt}
                  /* Todas tardias, inclusive a primeira: na landing a seção
                     fica muito abaixo da primeira tela e não deve disputar a
                     rede com o hero. O navegador busca antes de entrar na tela. */
                  loading="lazy"
                  decoding="async"
                />
              </figure>

              <div className={s.texto} data-texto>
                <div className={s.linha}>
                  <h3 className={s.titulo}>{etapa.titulo}</h3>
                  {/* A ordem já está no <ol>; aqui a numeração é desenho. */}
                  <span className={s.marca} aria-hidden>
                    <span className={s.colchete}>[</span>
                    <i className={s.ponto} />
                    <span className={s.colchete}>]</span>
                    <span className={s.numero}>{etapa.index}</span>
                  </span>
                </div>
                <p className={s.desc}>{etapa.texto}</p>
              </div>
            </li>
          ))}
        </ol>

        {/* ---------------- Prazos ----------------
            Faixa, não subseção: um fio em cima, uma altura de duas linhas e
            as ressalvas do lado, no mesmo corpo da letra miúda. */}
        <aside className={s.faixa} data-faixa aria-label="Prazos médios">
          <dl className={s.prazos}>
            {PRAZOS.linhas.map((linha) => (
              /* O prazo é o termo e o tipo de projeto é a definição dele:
                 assim o número vem primeiro, como no briefing, sem precisar
                 reordenar nada no CSS. */
              <div key={linha.id} className={s.prazo} data-prazo>
                <dt className={s.prazoValor}>{linha.prazo}</dt>
                <dd className={s.prazoTipo}>{linha.tipo}</dd>
              </div>
            ))}
          </dl>
          <div className={s.ressalvas} data-prazo>
            {PRAZOS.ressalvas.map((r) => (
              <p key={r} className={s.ressalva}>
                {r}
              </p>
            ))}
          </div>
          <AcaoWhatsApp id="lp-processo" lugar="processo" sobre="claro" className={s.comecar}>
            Começar meu projeto
          </AcaoWhatsApp>
        </aside>

        <p className={s.notaFoto}>{NOTA_FOTOGRAFIA}</p>
      </div>
    </section>
  );
}
