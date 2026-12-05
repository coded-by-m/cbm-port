"use client";

import {
  DOCUMENTOS,
  INSIGHTS_CAPACIDADES,
  MACHADO,
  NORD,
  NORD_ESTRUTURA,
  NOTA_DEPENDENCIA_INSIGHTS,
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
 * Nenhuma peça inventa conteúdo. Onde não há mídia real, há reserva
 * declarada — ver `ReservaInsights`.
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
 * O espaço do Coded Insights, reservado e declarado.
 *
 * O briefing é explícito: "Caso as capturas reais da plataforma ainda não
 * estejam disponíveis, sinalize a dependência e prepare o espaço
 * correspondente. Não invente funcionalidades, interfaces ou dados
 * analíticos." Não existe nenhuma captura do painel no repositório, então
 * aqui não há painel desenhado — nem um gráfico decorativo, nem um número
 * de exemplo, nem uma barra lateral plausível. Haveria a tentação: é o
 * destaque visual da seção e uma reserva parece inacabada. Mas um painel
 * inventado viraria a única parte mentirosa de uma seção que existe para
 * provar competência.
 *
 * A reserva tem a proporção exata da captura pedida (1600×1000), marcas de
 * registro nos cantos e a medida escrita, para a direção poder ser julgada
 * agora e a imagem entrar depois sem redesenhar nada.
 *
 * O que aparece de verdade são as três capacidades reais do painel, que
 * vêm da descrição pública já aprovada em `data/servicePages.ts`.
 *
 * `legenda` nomeia QUAL das três capturas pedidas vai naquela reserva, para
 * a composição que mostra as três em sequência. `semNota` tira o parágrafo
 * quando a nota já aparece uma vez para o conjunto — repetida três vezes
 * ela vira ruído e para de ser lida.
 */
export function ReservaInsights({
  className,
  legenda = "Espaço reservado",
  semNota = false,
  ancora = "centro",
}: {
  className?: string;
  legenda?: string;
  semNota?: boolean;
  /** Para onde o miolo encosta. Numa chapa cortada pela borda da tela, o
   *  miolo centrado cai fora do quadro e a legenda sai partida no meio da
   *  palavra — o que lê como bloco quebrado, não como corte deliberado.
   *  `esquerda`/`direita` encostam o miolo na aresta que continua à vista. */
  ancora?: "centro" | "esquerda" | "direita";
}) {
  return (
    <div className={[s.reserva, className].filter(Boolean).join(" ")} data-reserva>
      <div
        className={s.reservaQuadro}
        role="img"
        aria-label={`${legenda}. ${NOTA_DEPENDENCIA_INSIGHTS}`}
      >
        {["tl", "tr", "bl", "br"].map((c) => (
          <span key={c} className={s.marca} data-canto={c} aria-hidden />
        ))}
        <div className={s.reservaMiolo} aria-hidden data-ancora={ancora}>
          <span className={s.reservaSelo}>{legenda}</span>
          <span className={s.reservaMedida}>1600 × 1000</span>
        </div>
      </div>
      {!semNota && <p className={s.reservaNota}>{NOTA_DEPENDENCIA_INSIGHTS}</p>}
    </div>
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
