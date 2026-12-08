"use client";

import {
  CURADOS,
  RESTANTES,
  PECAS,
  COPY,
  procedencia,
  type Peca,
} from "../data";
import s from "./teatro.module.css";

/**
 * Direção 3 — O TEATRO PRETO.
 *
 * Um projeto por vez, em escala de monumento: o trabalho ganha presença de
 * exposição em vez de catálogo. A premissa também troca — a imagem não é
 * item numa grade, é palco.
 *
 * Referência primária: Channel Studio. O que foi preservado dela —
 *  · nome em escala de display à esquerda e ação de seta nua na MESMA linha de
 *    base, à direita;
 *  · 10px do nome ao palco;
 *  · palco de largura quase cheia dentro de 19px de margem, canto reto, sem
 *    moldura, sem borda, sem sombra, sem cartão;
 *  · o preto entre os capítulos como ÚNICO separador;
 *  · tipo que não é branco puro (#C9C9C9 da casa ≈ #cacaca da referência);
 *  · nome do projeto no acento — o coral dela, o vermelho da casa;
 *  · saída monumental em tamanho de display, nunca botão;
 *  · metadado compacto de 3 linhas no registro de índice;
 *  · a última peça ímpar fica alinhada à esquerda.
 *
 * Os DOIS registros são da própria Channel, usados para o que ela os destina:
 * "immersive gallery chapter" para os três curados e "index project tile" para
 * os sete restantes. Isso não é média de referências — é a estrutura dela, e
 * ela cai exatamente na curadoria 3 + 7 que o site já pratica hoje.
 *
 * Desvio declarado: a referência pede 16:9; a captura real da casa é 16:10.
 * Mantive 16:10 — recortar pixel real para imitar a proporção da referência
 * seria perder site de verdade para ganhar semelhança.
 *
 * Sem campo ambiente inventado na abertura: a seção não é dona da primeira
 * tela, e falsificar a matéria computacional dela em CSS fraco seria pior que
 * não tê-la.
 */

/** Registro 1: capítulo imersivo. Nome gigante, ação nua, palco. */
function Capitulo({ p }: { p: Peca }) {
  return (
    <article className={s.capitulo}>
      <div className={s.linhaTitulo}>
        <h3 className={s.nomeGrande}>
          <a className={s.alvoNome} href={p.href}>
            {p.nome}
          </a>
        </h3>
        <a className={s.acao} href={p.href}>
          Ver projeto <span aria-hidden>→</span>
        </a>
      </div>

      <a className={s.alvoPalco} href={p.href} tabIndex={-1} aria-hidden>
        <img
          className={s.palco}
          src={p.quadro}
          srcSet={p.quadro2x ? `${p.quadro} 1440w, ${p.quadro2x} 2880w` : undefined}
          sizes="98vw"
          width={1440}
          height={900}
          alt=""
          loading="lazy"
          decoding="async"
        />
      </a>

      <div className={s.disciplinas}>
        <p className={s.disciplinaLinha}>
          {p.tipo}
          <span className={s.sep} aria-hidden>
            ,
          </span>{" "}
          {p.setor}
          <span className={s.sep} aria-hidden>
            ,
          </span>{" "}
          {p.ano}
        </p>
        <p className={s.disciplinaMuda}>
          {procedencia(p)}
          {p.site && (
            <>
              <span className={s.sep} aria-hidden>
                ,
              </span>{" "}
              {p.site}
            </>
          )}
        </p>
        {/* Fato medido: existe em um projeto só. Nunca por simetria. */}
        {p.resultado && (
          <p className={s.fato}>
            {p.resultado.valor} {p.resultado.rotulo}, {p.resultado.periodo}.
            Medido no Coded Insights.
          </p>
        )}
      </div>
    </article>
  );
}

/** Registro 2: peça de índice. Imagem, 10px, três linhas compactas. */
function Peca2({ p }: { p: Peca }) {
  return (
    <li className={s.peca}>
      <a className={s.alvoPeca} href={p.href}>
        <img
          className={s.miniatura}
          src={p.quadro}
          srcSet={p.quadro2x ? `${p.quadro} 1440w, ${p.quadro2x} 2880w` : undefined}
          sizes="49vw"
          width={1440}
          height={900}
          alt={`Primeira tela do site ${p.nome}`}
          loading="lazy"
          decoding="async"
        />
        <p className={s.pecaNome}>{p.nome}</p>
        <p className={s.pecaDisciplinas}>
          {p.tipo}
          <span className={s.sep} aria-hidden>
            ,
          </span>{" "}
          {p.setor}
          <span className={s.sep} aria-hidden>
            ,
          </span>{" "}
          {p.ano}
        </p>
        <p className={s.pecaAcao}>
          Ver projeto <span aria-hidden>→</span>
        </p>
      </a>
    </li>
  );
}

export function TeatroPreto({ estatico = false }: { estatico?: boolean }) {
  return (
    <section className={s.secao} data-estatico={estatico || undefined}>
      <div className={s.abertura}>
        <p className={s.eyebrow}>{COPY.eyebrow}</p>
        <h2 className={s.enunciado}>{COPY.headline}</h2>
        <p className={s.contagem}>
          {PECAS.length} projetos entre 2025 e 2026. Três no palco, os outros no
          índice.
        </p>
      </div>

      <div className={s.capitulos}>
        {CURADOS.map((p) => (
          <Capitulo key={p.slug} p={p} />
        ))}
      </div>

      <ol className={s.indice}>
        {RESTANTES.map((p) => (
          <Peca2 key={p.slug} p={p} />
        ))}
      </ol>

      <a className={s.saidaMonumental} href="/projetos">
        {COPY.todos} <span aria-hidden>→</span>
      </a>
    </section>
  );
}
