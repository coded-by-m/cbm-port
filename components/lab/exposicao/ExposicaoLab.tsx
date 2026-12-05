"use client";

import { useState } from "react";
import { EngineeredExhibition } from "@/components/lab/engineered-exhibition/EngineeredExhibition";
import { Sangria } from "./sangria/Sangria";
import { Prancha } from "./prancha/Prancha";
import { Mosaico } from "./mosaico/Mosaico";
import { Ficha } from "./ficha/Ficha";
import { FALTA_CAPTURAR } from "./data";
import s from "./exposicao-lab.module.css";

/**
 * Creative Playground da seção de projetos.
 *
 * Três versões no mesmo endereço, para comparar sem trocar de aba:
 *
 *   atual   a seção que está commitada hoje, intacta (importada, não copiada:
 *           se ela mudar, a comparação acompanha)
 *   a       "Sangria" — escala e superfície por projeto
 *   b       "Prancha" — rigor editorial e vazio medido
 *   c       "Mosaico" — a grade de cinco colunas da Aino, peça = fragmento
 *   d       "Ficha" — a página de case da Aino: bloco por cliente, ficha
 *           técnica em mono e imagens coladas. A unidade é o bloco, não a
 *           fileira, e toda imagem de um bloco sai da MESMA captura.
 *
 * Parâmetros: `?v=atual|a|b|c|d`, `?static=1` (sem motion, para screenshot),
 * `?clean=1` (sem esta barra).
 */

export type Versao = "atual" | "a" | "b" | "c" | "d";

const VERSOES: { id: Versao; rotulo: string; nota: string }[] = [
  { id: "atual", rotulo: "Atual", nota: "o que está no ar hoje" },
  { id: "a", rotulo: "A · Sangria", nota: "escala, superfície por projeto" },
  { id: "b", rotulo: "B · Prancha", nota: "rigor editorial, vazio medido" },
  { id: "c", rotulo: "C · Mosaico", nota: "grade de 5 colunas, peça = fragmento" },
  { id: "d", rotulo: "D · Ficha", nota: "bloco por cliente, imagens coladas" },
];

export function ExposicaoLab({
  inicial = "a",
  estatico = false,
  limpo = false,
}: {
  inicial?: Versao;
  estatico?: boolean;
  limpo?: boolean;
}) {
  const [v, setV] = useState<Versao>(inicial);
  const [falta, setFalta] = useState(false);

  return (
    <main className={s.main}>
      {!limpo && (
        <div className={s.barra}>
          <div className={s.grupo} role="group" aria-label="Versão da seção">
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

          <button type="button" className={s.aviso} onClick={() => setFalta((x) => !x)}>
            {falta ? "Fechar" : `Falta capturar (${FALTA_CAPTURAR.length})`}
          </button>
        </div>
      )}

      {falta && !limpo && (
        <aside className={s.painelFalta}>
          <h2>O que precisa ser produzido</h2>
          <p className={s.painelIntro}>
            As alternativas usam só captura real. Onde a matéria-prima não dá conta, está
            listado aqui — com a proporção e a rotina que produz cada peça.
          </p>
          <ol>
            {FALTA_CAPTURAR.map((f) => (
              <li key={`${f.projeto}-${f.item}`}>
                <span className={s.faltaProjeto}>{f.projeto}</span>
                <strong>{f.item}</strong>
                <dl>
                  <div>
                    <dt>Proporção</dt>
                    <dd>{f.proporcao}</dd>
                  </div>
                  <div>
                    <dt>Como</dt>
                    <dd>{f.como}</dd>
                  </div>
                  <div>
                    <dt>Por quê</dt>
                    <dd>{f.porque}</dd>
                  </div>
                </dl>
              </li>
            ))}
          </ol>
        </aside>
      )}

      <div className={s.palco} data-versao={v}>
        {v === "atual" && <EngineeredExhibition motion={!estatico} />}
        {v === "a" && <Sangria estatico={estatico} />}
        {v === "b" && <Prancha estatico={estatico} />}
        {v === "c" && <Mosaico estatico={estatico} />}
        {v === "d" && <Ficha estatico={estatico} />}
      </div>
    </main>
  );
}
