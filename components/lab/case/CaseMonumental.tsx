"use client";

import { useRef } from "react";
import type { CaseProject } from "@/types/case";
import { palavraDe, useDeriva, useMuro } from "@/components/lab/vitrine/monumental/muro";
import s from "./case-monumental.module.css";

/**
 * Página de case na linguagem da landing nova (decisão de 2026-12-08).
 *
 * Quem clica em "Ver projeto" na seção 03 (Monumental) cai aqui: a mesma
 * língua — nome em escala de muro atrás de computador + celular, carvão,
 * CTAs da família nova, sem vermelho decorativo. O case antigo falava a
 * língua do site anterior (rótulos e cantoneiras vermelhas, moldura de
 * navegador com três pontos).
 *
 * Template único para os dez: só usa o que TODOS têm (primeira tela 1x/2x,
 * primeira tela do celular, página mobile inteira, telas, visão geral). Vídeo
 * e reel entram quando existem. A copy é a que já está publicada no case; os
 * `data-cm-*` repetem os IDs do case no ar para o Coded Insights não perder a
 * série quando este template subir.
 */

const seta = (
  <svg className={s.seta} viewBox="0 0 22 10" width="22" height="10" aria-hidden focusable="false">
    <path d="M0 5h20M16 1l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.25" />
  </svg>
);

const enderecoDe = (url: string) => (url.startsWith("http") ? url : `https://${url}`);

export function CaseMonumental({
  project,
  next,
  estatico = false,
}: {
  project: CaseProject;
  next: CaseProject;
  estatico?: boolean;
}) {
  const raiz = useRef<HTMLElement>(null);
  useMuro(raiz);
  useDeriva(raiz, estatico);

  const pv = project.preview;
  // `heroImages[0]` é a primeira dobra do site nos dez (medido: distância
  // 0,1–2,7 contra `preview.top`). O hero já mostra essa tela no computador,
  // então ela não se repete em "As telas".
  const telas = [
    ...(pv?.top ? project.heroImages.slice(1) : project.heroImages),
    ...(project.sections ?? []),
  ];
  const procedencia = project.concept ? "Estudo conceitual" : "Cliente · no ar";
  const ficha: [string, string][] = [
    [project.concept ? "Marca" : "Cliente", project.meta.cliente],
    ["Setor", project.meta.setor],
    ["Tipo", project.meta.tipo],
    ["Ano", project.meta.ano],
  ];
  const site = project.siteUrl ? enderecoDe(project.siteUrl) : null;
  // A primeira tela abre larga e o resto vai em pares. Se sobrar uma, a
  // segunda também abre larga: as telas do alto da página são as mais fortes
  // (no fim ficam depoimento e rodapé), então o destaque extra vai para cima,
  // e a grade nunca termina com um buraco.
  const largas = (telas.length - 1) % 2 === 1 ? 2 : 1;

  return (
    <main
      ref={raiz}
      className={s.pagina}
      data-cm-section="case-study"
      data-cm-id={project.slug}
      data-estatico={estatico || undefined}
    >
      <nav className={s.topo} aria-label="Navegação do case">
        <a className={s.voltar} href="/projetos" data-cm-role="secondary-cta" data-cm-id="case-back">
          <span aria-hidden>←</span> Projetos
        </a>
      </nav>

      {/* ── hero ─────────────────────────────────────────────────────── */}
      <header className={s.hero}>
        <div className={s.heroTexto}>
          <p className={s.rotulo}>
            {project.meta.tipo} · {project.meta.ano} · {procedencia}
          </p>
          <h1 className={s.titulo}>{project.title}</h1>
          <div className={s.heroLado}>
            <p className={s.resumo}>{project.description}</p>
            {site && (
              <a
                className={s.primario}
                href={site}
                target="_blank"
                rel="noopener noreferrer"
                data-cm-role="secondary-cta"
                data-cm-id="case-hero-live-site"
              >
                <span>Ver o site no ar</span>
                {seta}
              </a>
            )}
          </div>
        </div>

        <div className={s.muro} data-muro="">
          <p className={s.palavra} aria-hidden data-palavra>
            {palavraDe(project.title)}
          </p>
          <div className={s.dispositivos} data-dispositivos>
            {pv?.top && (
              <figure className={s.computador}>
                <img
                  src={pv.top}
                  srcSet={pv.top2x ? `${pv.top} 1440w, ${pv.top2x} 2880w` : undefined}
                  sizes="(max-width: 900px) 84vw, min(992px, 74vw)"
                  width={1440}
                  height={900}
                  alt={`Primeira tela do site ${project.title} no computador`}
                  fetchPriority="high"
                  decoding="async"
                />
              </figure>
            )}
            {pv?.mobileTop2x && (
              <figure className={s.celular}>
                <img
                  src={pv.mobileTop2x}
                  width={780}
                  height={1688}
                  alt={`Primeira tela do site ${project.title} no celular`}
                  decoding="async"
                />
              </figure>
            )}
          </div>
        </div>

        <dl className={s.ficha}>
          {ficha.map(([k, v]) => (
            <div key={k} className={s.fichaItem}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </header>

      {/* ── visão geral ──────────────────────────────────────────────── */}
      <section className={s.bloco} aria-labelledby="case-visao">
        <p className={s.secaoRotulo}>Visão geral</p>
        <h2 id="case-visao" className={s.h2}>
          {project.overview.heading}
        </h2>
        <div className={s.visao}>
          <div className={s.desafio}>
            <p className={s.miniRotulo}>Desafio</p>
            <p className={s.desafioTexto}>{project.overview.challenge}</p>
          </div>
          <div className={s.texto}>
            {project.overview.body.map((par, i) => (
              <p key={i}>{par}</p>
            ))}
          </div>
        </div>
        {project.overview.result && (
          <div className={s.resultado}>
            <p className={s.miniRotulo}>Resultado</p>
            <p className={s.resultadoTexto}>{project.overview.result}</p>
          </div>
        )}
      </section>

      {/* ── as telas ─────────────────────────────────────────────────── */}
      {telas.length > 0 && (
        <section className={s.bloco} aria-labelledby="case-telas">
          <div className={s.secaoTopo}>
            <h2 id="case-telas" className={s.secaoRotulo}>
              As telas
            </h2>
            <p className={s.contagem}>{String(telas.length).padStart(2, "0")}</p>
          </div>
          <ul className={s.grade}>
            {telas.map((src, i) => {
              const larga = i < largas;
              return (
                <li key={src} className={s.telaItem} data-larga={larga || undefined}>
                  <figure className={s.tela}>
                    <img
                      src={src}
                      width={2880}
                      height={1800}
                      sizes={larga ? "(max-width: 900px) 92vw, min(1240px, 92vw)" : "(max-width: 900px) 92vw, 610px"}
                      alt={`${project.title}: tela ${i + 1} de ${telas.length}`}
                      loading="lazy"
                      decoding="async"
                    />
                  </figure>
                  <span className={s.telaIndice} aria-hidden>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* ── responsivo ───────────────────────────────────────────────── */}
      {(pv?.mobile || project.reel) && (
        <section className={`${s.bloco} ${s.responsivo}`} aria-labelledby="case-responsivo">
          <div className={s.respTexto}>
            <p className={s.secaoRotulo}>Responsivo</p>
            <h2 id="case-responsivo" className={s.h2}>
              Pensado pra qualquer tela.
            </h2>
            <p className={s.corpo}>
              A mesma precisão no mobile: layout, hierarquia e performance adaptados, sem perder a
              identidade.
            </p>
          </div>
          <figure className={s.celularGrande}>
            <div className={s.janela}>
              {project.reel && !estatico ? (
                <video
                  className={s.reel}
                  src={project.reel}
                  poster={pv?.mobileTop2x}
                  muted
                  loop
                  playsInline
                  autoPlay
                  aria-label={`Rolagem do site ${project.title} no celular`}
                />
              ) : (
                pv?.mobile && (
                  <img
                    className={s.rolo}
                    src={pv.mobile}
                    alt={`Página inteira do site ${project.title} no celular`}
                    loading="lazy"
                    decoding="async"
                  />
                )
              )}
            </div>
          </figure>
        </section>
      )}

      {/* ── vídeo (só quem tem) ──────────────────────────────────────── */}
      {project.video && (
        <section className={s.bloco} aria-labelledby="case-video">
          <h2 id="case-video" className={s.secaoRotulo}>
            Em movimento
          </h2>
          <figure className={`${s.tela} ${s.video}`}>
            <video
              src={project.video}
              poster={pv?.top2x ?? pv?.top}
              muted
              loop
              playsInline
              autoPlay={!estatico}
              controls
              preload="metadata"
            />
          </figure>
        </section>
      )}

      {/* ── fechamento ───────────────────────────────────────────────── */}
      <footer className={s.fim}>
        {site && (
          <div className={s.aoVivo}>
            <p className={s.secaoRotulo}>Veja ao vivo</p>
            <h2 className={s.h2}>Nada substitui ver funcionando.</h2>
            <p className={s.corpo}>Abra o projeto no ar e navegue pelo resultado final.</p>
            <a
              className={s.primario}
              href={site}
              target="_blank"
              rel="noopener noreferrer"
              data-cm-role="secondary-cta"
              data-cm-id="case-footer-live-site"
            >
              <span>Ver o site no ar</span>
              {seta}
            </a>
          </div>
        )}

        <a
          className={s.proximo}
          href={`/lab/case/${next.slug}`}
          data-muro="0.94"
          data-cm-role="secondary-cta"
          data-cm-id="case-next-project"
        >
          <span className={s.proximoTopo}>
            <span className={s.miniRotulo}>Próximo projeto</span>
            <span className={s.proximoNome}>
              {next.title} {seta}
            </span>
          </span>
          <span className={s.proximoPalavra} aria-hidden data-palavra>
            {palavraDe(next.title)}
          </span>
        </a>

        <a className={s.todos} href="/projetos" data-cm-role="secondary-cta" data-cm-id="case-more-projects">
          <span aria-hidden>←</span> Todos os projetos
        </a>
      </footer>
    </main>
  );
}
