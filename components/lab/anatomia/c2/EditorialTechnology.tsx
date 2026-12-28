"use client";

import { Fragment, useLayoutEffect, useRef } from "react";
import { carregarGsap } from "@/lib/gsap-tardio";
import { entrada } from "@/lib/entrada";
import {
  ATENDIMENTO,
  BLOCO_1,
  BLOCO_2,
  COMPETENCIAS,
  HEADLINE_2_LINHAS,
  INSIGHTS,
  INSIGHTS_TELAS,
  NOTA_PROCEDENCIA_INSIGHTS,
  SERVICOS,
} from "../dados";
import {
  CapacidadesInsights,
  DocumentosTexto,
  EstruturaNord,
  PlacaDocumentos,
  ProvaTecnica,
  TelaInsights,
  SiteMedido,
} from "../pecas";
import { PainelInsights } from "./PainelInsights";
import s from "./c2.module.css";

/**
 * Seção 05, alternativa C2 — "Editorial Technology".
 *
 * Mesma arquitetura de informação da C1, outra composição. Aqui a mídia
 * manda: as evidências são grandes, escalonadas, e o Coded Insights é
 * apresentado em plano cinematográfico — três chapas sobrepostas que
 * sangram pelas duas bordas e são cortadas embaixo.
 *
 * TRÊS DECISÕES QUE CARREGAM A DIREÇÃO:
 *
 * 1. AS PEÇAS ATRAVESSAM A GRADE EM ALTURAS DIFERENTES. Na C1 tudo pousa na
 *    mesma linha de base; aqui cada bloco tem o seu recuo. É o Wondermake:
 *    a grade técnica fica visível e os blocos a cruzam, o que dá leitura de
 *    montagem em vez de tabela. Nada de bento grid — o escalonamento tem
 *    causa (a altura da mídia), não é mosaico decorativo.
 * 2. O INSIGHTS SANGRA E É CORTADO. Na Linear a interface nunca aparece
 *    inteira e flutuando: ela entra por baixo, maior que a janela, cortada
 *    pela borda da seção. É o que diz "isto é um produto, não um
 *    screenshot". Aqui são três chapas porque são três capturas pedidas, e
 *    cada uma diz qual tela é.
 * 3. A PROFUNDIDADE É SÓ SOBREPOSIÇÃO E VALOR. Sem sombra, sem brilho, sem
 *    vidro. As chapas de trás são mais escuras e ficam atrás; é isso. O
 *    briefing veda glassmorphism, glow e partículas, e a Linear consegue o
 *    efeito sem nenhum dos três.
 *
 * `enxuta` (2026-12-10, opção A do wireframe): a seção tinha 3,4 telas no
 * desktop e 4,5 no celular. Um só plano grande:
 *   - "O que construímos" sai (2026-12-28): a seção Investimento já apresenta
 *     os dois formatos e o redesign, com preço e prazo;
 *   - a abordagem perde as peças (documentos, estrutura da Nord, prova
 *     técnica) e vira texto em três colunas, na mesma linha de base;
 *   - o Coded Insights apresenta os dados e dá acesso às capturas originais;
 *   - o atendimento deixa de ser a chapa off-white e vira uma linha no pé do
 *     Insights, etiqueta, título e texto lado a lado.
 */
export function EditorialTechnology({
  estatico = false,
  /* O nome da seção na medição: "anatomia-c2" no laboratório, o nome curto na landing. */
  secao = "anatomia-c2",
  enxuta = false,
}: {
  estatico?: boolean;
  secao?: string;
  /** Opção A: um só plano grande (ver acima). */
  enxuta?: boolean;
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
        const quando = (alvo: Element | null, start = "top 80%") => entrada(alvo ?? el, start);

        gsap.from(el.querySelectorAll("[data-linha] > span"), {
          yPercent: 110,
          duration: 1,
          ease: "power3.out",
          stagger: 0.08,
          scrollTrigger: quando(el, "top 78%"),
        });

        gsap.from(el.querySelectorAll("[data-sobe]"), {
          opacity: 0,
          y: 16,
          duration: 0.75,
          ease: "power2.out",
          stagger: 0.07,
          scrollTrigger: quando(el, "top 74%"),
        });

        /* Serviços: sobem escalonados, cada um do seu recuo. */
        gsap.from(el.querySelectorAll("[data-servico]"), {
          opacity: 0,
          y: 28,
          duration: 0.85,
          ease: "power3.out",
          stagger: 0.1,
          scrollTrigger: quando(el.querySelector("[data-servicos]"), "top 84%"),
        });

        /* Enxuta: as três competências são só texto e sobem juntas. */
        gsap.from(el.querySelectorAll("[data-competencia-texto]"), {
          opacity: 0,
          y: 22,
          duration: 0.8,
          ease: "power3.out",
          stagger: 0.1,
          scrollTrigger: quando(el.querySelector("[data-competencias]"), "top 84%"),
        });

        gsap.from(el.querySelectorAll("[data-doc]"), {
          opacity: 0,
          y: 26,
          duration: 0.7,
          ease: "power2.out",
          stagger: 0.09,
          scrollTrigger: quando(el.querySelector("[data-docs]"), "top 86%"),
        });

        const nord = el.querySelector<HTMLElement>("[data-nord]");
        if (nord) {
          gsap.fromTo(
            nord,
            { "--revela": 0 },
            {
              "--revela": 1,
              ease: "none",
              scrollTrigger: { trigger: nord, start: "top 80%", end: "bottom 58%", scrub: 0.5 },
            },
          );
        }

        gsap.from(el.querySelectorAll("[data-indicador]"), {
          opacity: 0,
          y: 18,
          duration: 0.7,
          ease: "power2.out",
          stagger: 0.12,
          scrollTrigger: quando(el.querySelector("[data-prova]"), "top 88%"),
        });

        if (!enxuta) {

          /* Insights: as três chapas sobem em sequência, a da frente por
             último. A exploração é controlada — um deslocamento curto com
             scrub, não um carrossel nem um vídeo em loop. */
          const palco = el.querySelector<HTMLElement>("[data-palco]");
          gsap.from(el.querySelectorAll("[data-chapa]"), {
            opacity: 0,
            y: 54,
            duration: 1.1,
            ease: "power3.out",
            stagger: 0.13,
            scrollTrigger: quando(palco, "top 86%"),
          });
          if (palco) {
            gsap.fromTo(
              palco,
              { "--explora": 0 },
              {
                "--explora": 1,
                ease: "none",
                scrollTrigger: { trigger: palco, start: "top 70%", end: "bottom 40%", scrub: 0.7 },
              },
            );
          }
          gsap.from(el.querySelectorAll("[data-capacidade]"), {
            opacity: 0,
            y: 12,
            duration: 0.6,
            ease: "power2.out",
            stagger: 0.08,
            scrollTrigger: quando(el.querySelector("[data-capacidades]"), "top 92%"),
          });
        }

        gsap.from(el.querySelectorAll("[data-humano]"), {
          opacity: 0,
          y: 20,
          duration: 0.85,
          ease: "power2.out",
          stagger: 0.1,
          scrollTrigger: quando(el.querySelector("[data-atendimento]"), "top 82%"),
        });
      }, el);
    });

    return () => {
      vivo = false;
      ctx?.revert();
    };
  }, [estatico, enxuta]);

  return (
    <section
      className={s.secao}
      ref={raiz}
      data-cm-section={secao}
      data-enxuta={enxuta || undefined}
    >
      {!enxuta && (
        <div className={s.grade} aria-hidden>
          {Array.from({ length: 11 }, (_, i) => (
            <span key={i} className={s.gradeFio} data-eixo={i === 5 || undefined} />
          ))}
        </div>
      )}

      {/* ---------------- Bloco 1 — O que construímos (fora da enxuta) ---------------- */}
      {!enxuta && (
        <div className={s.inner}>
          <header className={s.cabeca}>
            <p className={s.eyebrow} data-sobe>
              <span className={s.losango} aria-hidden />
              {BLOCO_1.eyebrow}
            </p>
            <h2 className={s.h2}>
              <span className={s.linha} data-linha>
                <span>{BLOCO_1.headline.replace("A solução", "A solução")}</span>
              </span>
            </h2>
          </header>

          <div className={s.servicos} data-servicos>
            {SERVICOS.map((v, i) => (
              <article
                className={s.servico}
                key={v.id}
                data-servico
                data-destaque={v.destaque || undefined}
                data-recuo={i}
              >
                <header className={s.servicoTopo}>
                  <span className={s.servicoIndex}>{v.index}</span>
                  <span className={s.servicoFio} aria-hidden />
                </header>
                <h3 className={s.servicoNome}>{v.nome}</h3>
                <p className={s.servicoTexto}>{v.texto}</p>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* ---------------- Bloco 2 — Nossa abordagem ---------------- */}
      <div className={s.inner}>
        <header className={s.cabeca2}>
          <p className={s.eyebrow} data-sobe>
            <span className={s.losango} aria-hidden />
            {BLOCO_2.eyebrow}
          </p>
          <h2 className={s.h2Grande}>
            {/* O espaço entre as linhas não aparece (cada linha é um bloco),
                mas existe no texto: sem ele o título chega ao leitor de tela
                e ao buscador com as palavras coladas. */}
            {(enxuta ? [BLOCO_2.headline] : HEADLINE_2_LINHAS).map((l, i) => (
              <Fragment key={l}>
                {i > 0 && " "}
                <span className={s.linha} data-linha>
                  <span>{l}</span>
                </span>
              </Fragment>
            ))}
          </h2>
          <p className={s.subheadline} data-sobe>
            {BLOCO_2.subheadline}
          </p>
        </header>

        {/* NÍVEL 01 — a mídia na frente, o texto embaixo dela. */}
        <div className={s.competencias} data-competencias>
          {COMPETENCIAS.map((c, i) => (
            <article
              className={s.competencia}
              key={c.id}
              data-competencia={c.id}
              data-competencia-texto={enxuta || undefined}
              data-recuo={enxuta ? undefined : i}
            >
              {!enxuta && (
                <div className={s.compMidia}>
                  {c.id === "estrategia" && (
                    <div data-docs>
                      <PlacaDocumentos className={s.docsC2} />
                      <DocumentosTexto />
                    </div>
                  )}
                  {c.id === "design" && (
                    <div data-nord>
                      <EstruturaNord />
                    </div>
                  )}
                  {c.id === "tecnologia" && (
                    <div data-prova className={s.provaC2}>
                      <SiteMedido />
                      <ProvaTecnica />
                    </div>
                  )}
                </div>
              )}

              <header className={s.compCabeca}>
                <span className={s.compIndex}>{c.index}</span>
                <span className={s.compFio} aria-hidden />
                <span className={s.compRotulo}>{c.rotulo}</span>
              </header>
              <h3 className={s.compTitulo}>{c.titulo}</h3>
              <p className={s.compTexto}>{c.texto}</p>
            </article>
          ))}
        </div>
      </div>

      {/* NÍVEL 02 — Coded Insights, em plano cinematográfico. */}
      <div className={s.insights} id={enxuta ? "coded-insights" : undefined}>
        <div className={s.inner}>
          {/* Headline à esquerda, descrição à direita na mesma base: é o
              arranjo que a Linear usa antes de toda demonstração. */}
          <div className={s.insightsCabeca}>
            <div className={s.insightsEsq}>
              <header className={s.compCabeca} data-sobe>
                <span className={s.compIndex}>{INSIGHTS.index}</span>
                <span className={s.compFio} aria-hidden />
                <span className={s.compRotulo}>{enxuta ? INSIGHTS.nome : INSIGHTS.rotulo}</span>
              </header>
              <h3 className={s.insightsTitulo}>
                <span className={s.linha} data-linha>
                  <span>{INSIGHTS.titulo}</span>
                </span>
              </h3>
            </div>
            <div className={s.insightsDir} data-sobe>
              <p className={s.insightsDesc}>{INSIGHTS.texto}</p>
              <p className={s.microcopy}>{INSIGHTS.microcopy}</p>
            </div>
          </div>
        </div>

        {enxuta ? (
          <div className={s.inner}>
            <PainelInsights />
          </div>
        ) : (
          <>
            {/* O palco: sangra pelas duas bordas e é cortado embaixo. */}
            <div className={s.palco} data-palco>
              {/* A tela de conversões vai ao centro, na frente. É ela que
                  responde à manchete ("seus resultados à vista") NA PARTE QUE
                  SOBREVIVE AO CORTE: 304 conversões, 9,3%, 341 eventos e a
                  meta em 95% do alvo ficam todos no terço de cima da captura.
                  A visão geral, que seria a escolha óbvia, guarda os números
                  embaixo e perderia para a própria moldura. As outras duas
                  entram como vislumbres cortados pelas bordas — é o que diz
                  que o painel continua para fora do quadro. */}
              <div className={s.chapas}>
                {[INSIGHTS_TELAS[0], INSIGHTS_TELAS[2], INSIGHTS_TELAS[1]].map((tela, i) => (
                  <div className={s.chapa} key={tela.id} data-chapa data-plano={i}>
                    {/* Sem `prioritaria`: na landing esta seção fica a milhares de
                        pixels da primeira tela. O carregamento tardio do navegador
                        busca a imagem antes de ela entrar na tela. */}
                    <TelaInsights tela={tela} />
                  </div>
                ))}
              </div>
            </div>
            <div className={s.inner}>
              <p className={s.reservaNotaC2}>{NOTA_PROCEDENCIA_INSIGHTS}</p>
              <div className={s.capacidadesFaixa} data-capacidades>
                <CapacidadesInsights />
              </div>
            </div>
          </>
        )}

        {enxuta && (
          <div className={s.inner}>
            <div className={s.atendimentoLinha} data-atendimento>
              <div className={s.atendimentoEtiqueta} data-humano>
                <span className={s.compIndex}>{ATENDIMENTO.index}</span>
                <span className={s.compRotulo}>{ATENDIMENTO.rotulo}</span>
              </div>
              <h3 className={s.atendimentoLinhaTitulo} data-humano>
                {ATENDIMENTO.titulo}
              </h3>
              <p className={s.atendimentoLinhaTexto} data-humano>
                {ATENDIMENTO.texto}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* NÍVEL 03 — o contraponto humano. */}
      {!enxuta && (
        <div className={s.atendimento} data-atendimento>
          <div className={s.atendimentoInner}>
            {/* Etiqueta pendurada numa coluna estreita à esquerda e o texto
              na coluna larga: o arranjo do VYNN. Na C1 o mesmo bloco é uma
              pilha centrada na margem — mesma informação, outra voz. */}
            <div className={s.atendimentoEtiqueta} data-humano>
              <span className={s.compIndex}>{ATENDIMENTO.index}</span>
              <span className={s.compRotulo}>{ATENDIMENTO.rotulo}</span>
            </div>
            <div className={s.atendimentoCorpo}>
              <h3 className={s.atendimentoTitulo} data-humano>
                {ATENDIMENTO.titulo}
              </h3>
              <p className={s.atendimentoTexto} data-humano>
                {ATENDIMENTO.texto}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
