"use client";

import { useCallback, useRef, useState } from "react";
import { PECAS, COPY, procedencia, type Peca } from "../data";
import s from "./chamada.module.css";

/**
 * Direção 4 — A CHAMADA.
 *
 * Referência primária: Daniel Spatzek, Portfolio IV, seção WORK
 * (danielspatzek.com/homev2). Medido no navegador, não lembrado.
 *
 * O que foi preservado dela — este é o mecanismo, não o enfeite:
 *  · a seção é uma LISTA de nomes em escala de display, alinhada à esquerda,
 *    empilhada apertada (lá: nome de 60px em linha de 58px);
 *  · a mídia do projeto ativo ocupa a tela inteira ATRÁS da lista — a lista é
 *    a peça, a imagem é o fundo;
 *  · ao apontar uma linha ela ABRE: um filete de 1px nasce em cima e outro
 *    embaixo, e a linha ganha altura, afastando as vizinhas;
 *  · o nome TROCA DE VOZ rolando dentro de uma máscara: a grotesca sai por
 *    cima e a de display entra por baixo. Lá é suisse-book → sang-bleu;
 *  · um teaser "ano / disciplina" entra à direita, dentro da linha aberta;
 *  · rótulo miúdo no alto à esquerda ("Selected Works 2016 — 2022").
 *
 * A troca de voz cai exata nos dois tipos da casa: Satoshi é a grotesca do
 * repouso e Panchang, que a DESIGN-LANGUAGE descreve como serifa angular, é a
 * voz da troca. Não é aproximação — é o mesmo movimento com as vozes daqui.
 *
 * SUBSTITUIÇÃO DECLARADA — o fundo. O dele é fotografia de cena montada (uma
 * estátua, uma estrada, uma TV de tubo) mais um canvas. A casa não tem esse
 * acervo e fabricá-lo em CSS seria pior que não tê-lo. O fundo aqui é a
 * primeira tela do próprio site do projeto, que é o que um cliente quer ver de
 * qualquer forma. São as mesmas dez imagens que as outras duas direções usam.
 *
 * DESVIO DECLARADO — sem pin. Lá a seção prende por 2.665px de rolagem. Numa
 * landing de conversão, prender o meio da página é sequestrar a rolagem de
 * quem está decidindo. Aqui a seção rola normal. Voltar a prender é mudar uma
 * regra de CSS, se um dia for o que se quiser.
 *
 * DESVIO DECLARADO — o teaser tem três campos, não dois. A regra da casa é que
 * o site nunca apresenta estudo conceitual como entrega; a procedência não é
 * opcional. Ela entra na legenda do fundo, que acompanha o projeto ativo.
 *
 * CARGA: as dez imagens só entram quando a lista é tocada pela primeira vez.
 * Em repouso a seção carrega UMA. As outras direções carregam as dez sempre.
 */

/** Nome em duas vozes dentro de uma máscara de uma linha. */
function NomeQueRola({ nome }: { nome: string }) {
  return (
    <span className={s.mascara}>
      <span className={s.rolo}>
        <span className={s.vozRepouso}>{nome}</span>
        <span className={s.vozTroca} aria-hidden>
          {nome}
        </span>
      </span>
    </span>
  );
}

function Linha({
  p,
  i,
  ativo,
  ativar,
}: {
  p: Peca;
  i: number;
  ativo: boolean;
  ativar: (i: number) => void;
}) {
  return (
    <li className={s.linha} data-ativo={ativo || undefined}>
      <a
        className={s.alvo}
        href={p.href}
        onMouseEnter={() => ativar(i)}
        onFocus={() => ativar(i)}
      >
        <span className={s.filete} aria-hidden />

        <span className={s.corpo}>
          <NomeQueRola nome={p.nome} />
          <span className={s.teaser} aria-hidden>
            <span className={s.teaserAno}>{p.ano}</span>
            <span className={s.teaserBarra}>/</span>
            <span className={s.teaserTipo}>{p.tipo}</span>
          </span>
        </span>

        <span className={s.filete} aria-hidden />

        {/* Só para leitor de tela: o que o teaser e a legenda mostram no olho. */}
        <span className={s.apenasLeitor}>
          {" — "}
          {p.tipo}, {p.setor}, {p.ano}. {procedencia(p)}.
        </span>
      </a>
    </li>
  );
}

export function AChamada({ estatico = false }: { estatico?: boolean }) {
  const [ativo, setAtivo] = useState(0);
  /**
   * Quais imagens já podem existir no DOM. Começa só com a primeira: o fundo
   * em repouso. A lista inteira entra no primeiro toque, e aí a troca entre os
   * projetos já é instantânea.
   */
  const [carregarTodas, setCarregarTodas] = useState(false);
  const jaPediu = useRef(false);

  const pedirTodas = useCallback(() => {
    if (jaPediu.current) return;
    jaPediu.current = true;
    setCarregarTodas(true);
  }, []);

  const ativar = useCallback(
    (i: number) => {
      pedirTodas();
      setAtivo(i);
    },
    [pedirTodas],
  );

  const peca = PECAS[ativo];

  return (
    <section className={s.secao} data-estatico={estatico || undefined}>
      <div className={s.abertura}>
        <p className={s.eyebrow}>{COPY.eyebrow}</p>
        <h2 className={s.headline}>{COPY.headline}</h2>
      </div>

      <div className={s.quadro} onPointerEnter={pedirTodas}>
        {/* ── o fundo: a primeira tela do projeto ativo ────────────────── */}
        <div className={s.fundo} aria-hidden>
          {PECAS.map((p, i) =>
            i === 0 || carregarTodas ? (
              <img
                key={p.slug}
                className={s.chapa}
                data-ativo={i === ativo || undefined}
                src={p.quadro}
                srcSet={p.quadro2x ? `${p.quadro} 1440w, ${p.quadro2x} 2880w` : undefined}
                sizes="100vw"
                width={1440}
                height={900}
                alt=""
                decoding="async"
                fetchPriority={i === ativo ? "high" : "low"}
              />
            ) : null,
          )}
          {/* A garantia de contraste: sem esta cortina o nome branco cai em
              cima de um site claro e some. Medida, não estimada. */}
          <div className={s.cortina} />
        </div>

        {/* ── o rótulo miúdo, como o dele no alto à esquerda ───────────── */}
        <p className={s.rotulo}>
          <span className={s.rotuloForte}>{PECAS.length} projetos</span>
          <span className={s.rotuloSep} aria-hidden>
            ·
          </span>
          2025—2026
        </p>

        {/* ── a lista ──────────────────────────────────────────────────── */}
        <ol className={s.lista}>
          {PECAS.map((p, i) => (
            <Linha key={p.slug} p={p} i={i} ativo={i === ativo} ativar={ativar} />
          ))}
        </ol>

        {/* ── legenda do projeto ativo: procedência, setor e o fato medido ─ */}
        <p className={s.legenda} aria-live="polite">
          <span className={s.legendaProc}>{procedencia(peca)}</span>
          <span className={s.legendaSep} aria-hidden>
            ·
          </span>
          <span>{peca.setor}</span>
          {peca.resultado && (
            <>
              <span className={s.legendaSep} aria-hidden>
                ·
              </span>
              <span className={s.legendaFato}>
                {peca.resultado.valor} {peca.resultado.rotulo},{" "}
                {peca.resultado.periodo}. Medido no Coded Insights.
              </span>
            </>
          )}
        </p>
      </div>

      <a className={s.saida} href="/projetos">
        {COPY.todos} <span aria-hidden>→</span>
      </a>
    </section>
  );
}
