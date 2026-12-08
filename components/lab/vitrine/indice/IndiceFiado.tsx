"use client";

import { PECAS, COPY, procedencia, type Peca } from "../data";
import s from "./indice.module.css";

/**
 * Direção 1 — O ÍNDICE FIADO.
 *
 * A seção deixa de ser vitrine e vira índice técnico anotado. A premissa que
 * as quatro direções rejeitadas nunca trocaram ("como arrumo as imagens") sai
 * de cena: aqui a imagem é prova pendurada numa entrada de índice.
 *
 * Referência primária: V–A–C. O que foi preservado dela —
 *  · metadado ACIMA da imagem, nome ABAIXO, 5px de distância;
 *  · a seta ↗ abrindo o metadado;
 *  · intervalos largos entre fileiras e NENHUM separador;
 *  · display em peso regular com entrelinha ≤ 0,9;
 *  · ação como palavra nua, nunca cápsula;
 *  · mídia de canto reto, legenda fora da imagem;
 *  · três colunas, e a última entrada ímpar fica alinhada à esquerda;
 *  · a fiação (régua sólida + ramos tracejados + pontas abertas) como
 *    ESTRUTURA, não ornamento.
 *
 * Substituição declarada: o V–A–C é branco; a casa é preta. Herdei o esqueleto
 * dele e mantive a superfície da casa. A fiação, que lá é preta sobre branco,
 * aqui é cinza de régua sobre preto.
 *
 * Detalhe único emprestado do Sourcegraph: a sala em perspectiva desenhada só
 * com réguas de 1px, como entrada da seção — a seção anuncia espaço construído
 * antes do índice começar.
 *
 * O vermelho da casa NÃO entra nos nomes: ele continua sinal raro. Aqui ele
 * aparece só na ponta da seta da anotação de resultado.
 */

/** A sala: réguas de 1px convergindo para um plano de fundo deslocado à direita. */
function Sala() {
  // Abertura da frente: 0,0 → 1440,480. Plano de fundo: 860..1320 × 120..320.
  const F = { x0: 0, y0: 0, x1: 1440, y1: 480 };
  const T = { x0: 860, y0: 120, x1: 1320, y1: 320 };
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
  // Mapeia um x da abertura para o x correspondente no plano de fundo.
  const mapX = (x: number) => T.x0 + (x / F.x1) * (T.x1 - T.x0);

  const passos = [0, 160, 320, 480, 640, 800, 960, 1120, 1280, 1440];
  const profundidades = [0.32, 0.64];

  return (
    <svg
      className={s.sala}
      viewBox="0 0 1440 480"
      aria-hidden
      focusable="false"
    >
      {/* chão: réguas convergindo */}
      <g className={s.chao}>
        {passos.map((x) => (
          <line key={`c${x}`} x1={x} y1={F.y1} x2={mapX(x)} y2={T.y1} />
        ))}
      </g>
      {/* teto: as mesmas réguas, mais apagadas */}
      <g className={s.teto}>
        {passos.map((x) => (
          <line key={`t${x}`} x1={x} y1={F.y0} x2={mapX(x)} y2={T.y0} />
        ))}
      </g>
      {/* quinas: as quatro arestas da sala */}
      <g className={s.quinas}>
        <line x1={F.x0} y1={F.y0} x2={T.x0} y2={T.y0} />
        <line x1={F.x1} y1={F.y0} x2={T.x1} y2={T.y0} />
        <line x1={F.x0} y1={F.y1} x2={T.x0} y2={T.y1} />
        <line x1={F.x1} y1={F.y1} x2={T.x1} y2={T.y1} />
      </g>
      {/* anéis de profundidade */}
      <g className={s.aneis}>
        {profundidades.map((t) => (
          <rect
            key={t}
            x={lerp(F.x0, T.x0, t)}
            y={lerp(F.y0, T.y0, t)}
            width={lerp(F.x1, T.x1, t) - lerp(F.x0, T.x0, t)}
            height={lerp(F.y1, T.y1, t) - lerp(F.y0, T.y0, t)}
          />
        ))}
      </g>
      {/* plano de fundo */}
      <rect
        className={s.plano}
        x={T.x0}
        y={T.y0}
        width={T.x1 - T.x0}
        height={T.y1 - T.y0}
      />
    </svg>
  );
}

/** A fiação do cabeçalho: régua sólida com um ramo tracejado descendo ao índice. */
function Fiacao() {
  return (
    <svg
      className={s.fiacao}
      viewBox="0 0 1440 120"
      preserveAspectRatio="none"
      aria-hidden
      focusable="false"
    >
      <line className={s.fio} x1="0" y1="2" x2="1440" y2="2" />
      {/* ramo ortogonal: desce da régua, dobra e para antes do texto */}
      <path className={s.ramo} d="M 92 2 L 92 74 L 268 74" />
      <path className={s.ponta} d="M 258 68 L 268 74 L 258 80" />
    </svg>
  );
}

function Entrada({ p }: { p: Peca }) {
  return (
    <li className={s.entrada}>
      <a className={s.alvo} href={p.href}>
        <p className={s.meta}>
          <span className={s.seta} aria-hidden>
            ↗
          </span>
          <span className={s.num}>{p.index}</span>
          <span className={s.tipo}>{p.tipo}</span>
          <span className={s.ano}>{p.ano}</span>
        </p>

        <img
          className={s.quadro}
          src={p.quadro}
          srcSet={p.quadro2x ? `${p.quadro} 1440w, ${p.quadro2x} 2880w` : undefined}
          sizes="32vw"
          width={1440}
          height={900}
          alt={`Primeira tela do site ${p.nome}`}
          loading="lazy"
          decoding="async"
        />

        <h3 className={s.nome}>{p.nome}</h3>
        <p className={s.procedencia}>
          {procedencia(p)}
          <span className={s.setorSep} aria-hidden>
            ·
          </span>
          <span className={s.setor}>{p.setor}</span>
        </p>
      </a>

      {/* Anotação: só existe onde existe número real. Um em dez. */}
      {p.resultado && (
        <div className={s.anotacao}>
          <svg
            className={s.leader}
            viewBox="0 0 120 10"
            preserveAspectRatio="none"
            aria-hidden
            focusable="false"
          >
            <line className={s.ramo} x1="0" y1="5" x2="112" y2="5" />
            <path className={s.pontaVermelha} d="M 104 1 L 112 5 L 104 9" />
          </svg>
          <p className={s.anotacaoTexto}>
            <strong>{p.resultado.valor}</strong> {p.resultado.rotulo},{" "}
            {p.resultado.periodo}. Medido no Coded Insights.
          </p>
        </div>
      )}
    </li>
  );
}

export function IndiceFiado({ estatico = false }: { estatico?: boolean }) {
  return (
    <section className={s.secao} data-estatico={estatico || undefined}>
      <div className={s.entrance}>
        <Sala />
        <div className={s.abertura}>
          <p className={s.eyebrow}>{COPY.eyebrow}</p>
          <h2 className={s.headline}>{COPY.headline}</h2>
        </div>
      </div>

      <div className={s.corpo}>
        <Fiacao />
        <p className={s.rotuloIndice}>
          <span className={s.contagem}>{PECAS.length}</span> entradas ·
          2025—2026
        </p>

        <ol className={s.entradas}>
          {PECAS.map((p) => (
            <Entrada key={p.slug} p={p} />
          ))}
        </ol>

        <a className={s.saida} href="/projetos">
          {COPY.todos} <span aria-hidden>→</span>
        </a>
      </div>
    </section>
  );
}
