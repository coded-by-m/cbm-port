"use client";

import { useState } from "react";
import { IndiceFiado } from "./indice/IndiceFiado";
import { TeatroPreto } from "./teatro/TeatroPreto";
import { AChamada } from "./chamada/AChamada";
import { AMonumental } from "./monumental/AMonumental";
import { AFaixas } from "./faixas/AFaixas";
import { PECAS } from "./data";
import s from "./vitrine-lab.module.css";

/**
 * Creative Playground da seção de projetos — segunda geração.
 *
 * As quatro primeiras alternativas (/lab/exposicao) eram a mesma pergunta
 * quatro vezes: como arrumar as imagens numa grade. Estas duas trocam a
 * premissa, cada uma por um caminho diferente, e vêm de pesquisa em
 * referência real:
 *
 *   indice   O ÍNDICE FIADO — V–A–C: a seção é índice técnico anotado, com
 *            fiação de réguas e ramos. Entrada: a sala em perspectiva do
 *            Sourcegraph.
 *   teatro   O TEATRO PRETO — Channel Studio: um projeto por vez em escala de
 *            monumento (os 3 curados) e índice compacto para os outros 7.
 *   chamada  A CHAMADA — Spatzek Portfolio IV: lista de nomes em display sobre
 *            a mídia do projeto ativo; a linha abre e o nome troca de voz.
 *   monumental  MONUMENTAL — referência 02: o nome do projeto em escala de
 *            muro, carvão, atrás do computador e do celular.
 *   faixas   FAIXAS — rascunho dele (2026-12-10): a Monumental apertada em
 *            três faixas de altura fixa; o mouse abre uma, as outras encolhem.
 *
 * Parâmetros: `?v=indice|teatro|chamada|monumental|faixas`, `?static=1`, `?clean=1`.
 */

export type Versao = "indice" | "teatro" | "chamada" | "monumental" | "faixas";

const VERSOES: { id: Versao; rotulo: string; nota: string }[] = [
  {
    id: "indice",
    rotulo: "1 · Índice Fiado",
    nota: "V–A–C: índice anotado, fiação de réguas",
  },
  {
    id: "teatro",
    rotulo: "3 · Teatro Preto",
    nota: "Channel Studio: palco monumental 3 + índice 7",
  },
  {
    id: "chamada",
    rotulo: "4 · A Chamada",
    nota: "Spatzek IV: lista em display, troca de voz na linha aberta",
  },
  {
    id: "monumental",
    rotulo: "5 · Monumental",
    nota: "Referência 02: nome em escala de muro atrás de computador + celular",
  },
  {
    id: "faixas",
    rotulo: "6 · Faixas",
    nota: "Monumental apertada: três faixas de altura fixa, o mouse abre uma",
  },
];

export function VitrineLab({
  inicial = "indice",
  estatico = false,
  limpo = false,
}: {
  inicial?: Versao;
  estatico?: boolean;
  limpo?: boolean;
}) {
  const [v, setV] = useState<Versao>(inicial);
  const [nota, setNota] = useState(false);

  return (
    <main className={s.main}>
      {!limpo && (
        <div className={s.barra}>
          <div className={s.grupo} role="group" aria-label="Direção da seção">
            {VERSOES.map((item) => (
              <button
                key={item.id}
                type="button"
                className={s.botao}
                data-ativo={v === item.id || undefined}
                onClick={() => setV(item.id)}
                title={item.nota}
              >
                {item.rotulo}
              </button>
            ))}
          </div>

          <button
            type="button"
            className={s.aviso}
            onClick={() => setNota((x) => !x)}
          >
            {nota ? "Fechar" : "Sobre a prova"}
          </button>
        </div>
      )}

      {nota && !limpo && (
        <aside className={s.painel}>
          <h2>Por que não existe chapa de número por projeto</h2>
          <p>
            Os {PECAS.length} projetos vêm de <code>data/cases.ts</code> e a
            curadoria dos três primeiros de <code>BOBINA</code>. Nenhuma lista
            foi digitada à mão.
          </p>
          <p>
            <code>data/clientProof.ts</code> tem resultado medido de{" "}
            <strong>um</strong> projeto: Machado Plataformas, 181 cliques no
            WhatsApp entre 6 de agosto e 3 de novembro de 2026, medidos no Coded
            Insights. MJ Engenharia e Valdete Costuras estão lá sem número e sem
            depoimento.
          </p>
          <p>
            Era isso que sustentaria a <strong>chapa de prova</strong> da
            direção 2 (A Sala Construída), em que cada tela larga ganha um
            numeral grande ao lado. Um número em dez viraria ornamento nos
            outros nove, ou invenção. Por isso a direção 2 não foi construída:
            ela depende de medição que ainda não existe, não de desenho.
          </p>
          <p>
            Nas duas direções aqui, o fato do Machado aparece uma vez, como
            anotação factual, e em lugar nenhum mais.
          </p>
        </aside>
      )}

      <div className={s.palco}>
        {v === "indice" && <IndiceFiado estatico={estatico} />}
        {v === "teatro" && <TeatroPreto estatico={estatico} />}
        {v === "chamada" && <AChamada estatico={estatico} />}
        {v === "monumental" && <AMonumental estatico={estatico} />}
        {v === "faixas" && <AFaixas estatico={estatico} />}
      </div>
    </main>
  );
}
