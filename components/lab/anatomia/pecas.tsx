"use client";

import type React from "react";

import {
  DOCUMENTOS,
  INSIGHTS_CAPACIDADES,
  MACHADO,
  NORD,
  NORD_ESTRUTURA,
  INSIGHTS_TELA,
  INSIGHTS_TELAS,
  PROVA_TECNICA,
} from "./dados";
import s from "./pecas.module.css";

/*
 * As quatro evidências da seção 05.
 *
 * Moram aqui, e não dentro de C1 e C2, porque o briefing manda as duas
 * alternativas preservarem a MESMA arquitetura de informação: o que está em
 * teste é a composição, não o conteúdo. Cada peça é neutra por dentro e se
 * veste por fora, com variáveis CSS que a alternativa define:
 *
 *   --ev-tinta     cor do texto
 *   --ev-fraco     cor do texto secundário
 *   --ev-fio       cor dos fios e contornos
 *   --ev-superficie fundo das chapas
 *   --ev-sinal     o vermelho da marca, onde ele marca estado
 *
 * Nenhuma peça inventa conteúdo. A tela do painel é captura real do
 * produto em produção — ver `TelaInsights`.
 */

/* ---------------------------------------------------------------- *
 * 01 / ESTRATÉGIA — documentos reais, tratados editorialmente
 * ---------------------------------------------------------------- */

/**
 * Chapas de documento com os títulos reais do `docs/` do estúdio. O corpo é
 * abstraído em fios: o que prova o ponto é que o planejamento existe e tem
 * forma, não o texto dele — e nada de cliente aparece.
 *
 * As chapas ficam em alturas escalonadas, não alinhadas a uma linha de base
 * comum. É a lição do Wondermake: blocos que atravessam a grade em offsets
 * diferentes leem como material sobre uma mesa, e não como quatro cards.
 */
export function PlacaDocumentos({ className }: { className?: string }) {
  return (
    <div className={[s.documentos, className].filter(Boolean).join(" ")} aria-hidden>
      {DOCUMENTOS.map((d, i) => (
        <article className={s.doc} key={d.id} data-doc data-recuo={i % 2 === 1 || undefined}>
          <header className={s.docTopo}>
            <span className={s.docOrdem}>{d.ordem}</span>
            <h4 className={s.docTitulo}>{d.titulo}</h4>
          </header>
          <div className={s.docCorpo}>
            {Array.from({ length: d.linhas }, (_, k) => (
              <span key={k} className={s.docLinha} style={{ width: `${100 - ((k * 37) % 42)}%` }} />
            ))}
          </div>
        </article>
      ))}
    </div>
  );
}

/** A mesma informação dos documentos, para quem não enxerga as chapas. */
export function DocumentosTexto({ className }: { className?: string }) {
  return (
    <p className={[s.srLista, className].filter(Boolean).join(" ")}>
      Documentos de planejamento do estúdio: {DOCUMENTOS.map((d) => d.titulo).join(", ")}.
    </p>
  );
}

/* ---------------------------------------------------------------- *
 * 02 / DESIGN — a estrutura e o resultado, na mesma moldura
 * ---------------------------------------------------------------- */

/**
 * A interface final real da Nord Arch, com o esqueleto daquela mesma página
 * desenhado por cima. `--revela` (0 a 1) tira o esqueleto e entrega a
 * interface — é a "transformação entre estrutura e resultado" do briefing,
 * feita numa moldura só, sem antes/depois lado a lado.
 *
 * O rótulo diz ESTRUTURA, não "wireframe": as caixas foram medidas na
 * própria captura final. O wireframe original do projeto não está no
 * repositório, e chamá-las assim seria mentir sobre a origem.
 */
export function EstruturaNord({ className }: { className?: string }) {
  return (
    <figure className={[s.nord, className].filter(Boolean).join(" ")}>
      <div className={s.nordQuadro}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className={s.nordFoto}
          src={NORD.src}
          alt={NORD.alt}
          width={NORD.width}
          height={NORD.height}
          loading="lazy"
          decoding="async"
        />
        <div className={s.nordEsqueleto} data-esqueleto aria-hidden>
          {NORD_ESTRUTURA.map((c) => (
            <span
              key={c.id}
              className={s.nordCaixa}
              data-tipo={c.tipo}
              style={{
                left: `${c.x * 100}%`,
                top: `${c.y * 100}%`,
                width: `${c.w * 100}%`,
                height: `${c.h * 100}%`,
              }}
            />
          ))}
        </div>
      </div>
      <figcaption className={s.credito}>
        <span className={s.creditoEstado} data-estado="estrutura">
          Estrutura
        </span>
        <span className={s.creditoSeta} aria-hidden>
          →
        </span>
        <span className={s.creditoEstado} data-estado="interface">
          Interface
        </span>
        <span className={s.creditoFonte}>
          {NORD.projeto} · captura de {NORD.captura}
        </span>
      </figcaption>
    </figure>
  );
}

/* ---------------------------------------------------------------- *
 * 03 / TECNOLOGIA — números reais, com a fonte colada
 * ---------------------------------------------------------------- */

/**
 * Os dois indicadores são os que já estão publicados no site, do mesmo
 * projeto, com a fonte declarada. Não há nenhum terceiro número aqui porque
 * não há um terceiro número medido — o briefing proíbe inventar nota de
 * Lighthouse ou métrica, e encher a composição seria exatamente isso.
 */
export function ProvaTecnica({ className }: { className?: string }) {
  return (
    <div className={[s.prova, className].filter(Boolean).join(" ")}>
      <dl className={s.indicadores}>
        {PROVA_TECNICA.indicadores.map((n) => (
          <div className={s.indicador} key={n.id} data-indicador>
            <dt className={s.indicadorRotulo}>{n.rotulo}</dt>
            <dd className={s.indicadorValor}>{n.valor}</dd>
            <dd className={s.indicadorNota}>{n.nota}</dd>
          </div>
        ))}
      </dl>
      <p className={s.provaFonte}>
        {PROVA_TECNICA.projeto}. {PROVA_TECNICA.fonte}
      </p>
    </div>
  );
}

/** O site que os números acima medem. Separado, para a alternativa decidir
 *  onde ele entra sem arrastar os números junto. */
export function SiteMedido({ className }: { className?: string }) {
  return (
    <figure className={[s.medido, className].filter(Boolean).join(" ")}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className={s.medidoFoto}
        src={MACHADO.src}
        alt={MACHADO.alt}
        width={MACHADO.width}
        height={MACHADO.height}
        loading="lazy"
        decoding="async"
      />
      <figcaption className={s.credito}>
        <span className={s.creditoFonte}>
          {MACHADO.projeto} · captura de {MACHADO.captura}
        </span>
      </figcaption>
    </figure>
  );
}

/* ---------------------------------------------------------------- *
 * 04 / CODED INSIGHTS — a reserva
 * ---------------------------------------------------------------- */

/**
 * Uma tela real do Coded Insights.
 *
 * Até 06/12/2026 este lugar era uma reserva declarada: o briefing manda
 * sinalizar a dependência em vez de inventar interface, e não havia
 * captura nenhuma no repositório. Agora há três, tiradas do painel em
 * produção. O que mudou foi a mídia; a regra não mudou — nenhum número
 * aqui foi retocado, nenhuma funcionalidade foi acrescentada à imagem.
 *
 * A única edição é tarja: o nome e o domínio do cliente foram trocados por
 * "Cliente" e "site-do-cliente.com.br" ANTES da captura, porque publicar a
 * performance de um terceiro exige o sim dele. A procedência disso fica
 * escrita na seção, não escondida neste comentário.
 *
 * A moldura é a da própria captura (1568×744). A peça não impõe proporção:
 * a composição se ajusta à mídia, e não o contrário.
 */
export function TelaInsights({
  className,
  tela,
  prioritaria = false,
}: {
  className?: string;
  tela: (typeof INSIGHTS_TELAS)[number];
  /** A tela que abre o bloco carrega sem lazy: é o destaque visual da
   *  seção e aparecer meio segundo depois do texto estraga a entrada. */
  prioritaria?: boolean;
}) {
  return (
    <figure
      className={[s.tela, className].filter(Boolean).join(" ")}
      data-tela={tela.id}
      style={
        { "--foco-x": `${tela.foco.x}px`, "--foco-y": `${tela.foco.y}px` } as React.CSSProperties
      }
    >
      {/* No celular este quadro rola para o lado e o navegador o põe na
          ordem do teclado: sem papel e nome, o leitor de tela parava num
          elemento mudo. */}
      {/* `tabIndex={0}` (2026-12-11): no celular a moldura rola para o lado;
          quem navega pelo teclado precisa poder focá-la para rolar com as
          setas (WCAG 2.1.1). No computador não há rolagem, e o foco só passa. */}
      <div
        className={s.telaQuadro}
        role="group"
        tabIndex={0}
        aria-label="Captura do painel Coded Insights. No celular, rola para o lado.">
        {["tl", "tr", "bl", "br"].map((c) => (
          <span key={c} className={s.marca} data-canto={c} aria-hidden />
        ))}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className={s.telaFoto}
          src={tela.src}
          width={INSIGHTS_TELA.width}
          height={INSIGHTS_TELA.height}
          alt={tela.alt}
          loading={prioritaria ? "eager" : "lazy"}
          decoding="async"
        />
      </div>
      <figcaption className={s.telaDica}>Arraste o painel para o lado para ver o resto.</figcaption>
    </figure>
  );
}

/** As três coisas que o painel realmente mostra. Índice discreto, no modo
 *  da Linear: a lista de capacidades embaixo da demonstração. */
export function CapacidadesInsights({ className }: { className?: string }) {
  return (
    <ul className={[s.capacidades, className].filter(Boolean).join(" ")}>
      {INSIGHTS_CAPACIDADES.map((c) => (
        <li key={c.id} className={s.capacidade} data-capacidade>
          <span className={s.capacidadeMarca} aria-hidden />
          {c.rotulo}
        </li>
      ))}
    </ul>
  );
}
