"use client";

import { useState, type ReactNode } from "react";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { Bloco, Opcao, nada } from "./AcoesLab";
import { TriSeta } from "./formas";
import s from "./acoes-lab.module.css";
import r from "./acoes-r3.module.css";

/**
 * /lab/acoes — rodada 3 (2026-12-11): os botões refeitos do zero.
 *
 * Pedido: "ta difícil ler os textos", explorar desenhos e animações que
 * batam com a marca e sejam premium. As rodadas 1 e 2 continuam em
 * ?rodada=1 e ?rodada=2.
 *
 * Diagnóstico medido: grafite sobre o vermelho dá 5,24:1 e off-white sobre
 * o vermelho dá 3,18:1. Trocar a cor do texto piora; o que falta é corpo de
 * letra e forma de palavra (12px em caixa alta espaçada). Toda direção daqui
 * usa o mesmo rótulo: Satoshi 700, 16px, em frase.
 *
 * Cada direção tem uma animação só, tirada do triângulo:
 *   Chapa     o triângulo gira 120° no hover e cai no mesmo desenho
 *             (a simetria do equilátero)
 *   Passagem  o triângulo sai pela direita e volta pela esquerda
 *   Ponta     a ponta do botão (um equilátero) avança 8px
 *   Acende    um triângulo atravessa o botão e acende uma chapa clara
 */

type Direcao = "chapa" | "passagem" | "ponta" | "acende";
type Estado = "hover" | "press" | "foco";

const DIRECOES: { id: Direcao; letra: string; nome: string; nota: string; repouso: string; hover: string }[] = [
  {
    id: "chapa",
    letra: "1",
    nome: "Chapa",
    nota: "Chapa off-white com texto grafite: o contraste mais alto possível. O vermelho fica no triângulo, que no hover gira 120° em torno do centro e cai no mesmo desenho, porque o equilátero é simétrico (no meio do giro ele passa um instante por ◂). No cartão claro a chapa inverte para grafite.",
    repouso: "16,7:1",
    hover: "16,7:1",
  },
  {
    id: "passagem",
    letra: "2",
    nome: "Passagem",
    nota: "O vermelho continua sendo o botão, com o texto grafite a 16px. No hover o triângulo sai pela direita e entra de novo pela esquerda: uma passagem, uma vez por hover. O rótulo não se mexe.",
    repouso: "5,24:1",
    hover: "5,87:1",
  },
  {
    id: "ponta",
    letra: "3",
    nome: "Ponta viva",
    nota: "A ponta do botão é o equilátero da marca. No hover ela avança 8px, como quem aponta, e o corpo fica parado embaixo do cursor. Sem seta: a forma é a seta.",
    repouso: "5,24:1",
    hover: "5,87:1",
  },
  {
    id: "acende",
    letra: "4",
    nome: "Acende",
    nota: "Parado, vermelho. No hover um triângulo atravessa o botão da esquerda para a direita, com a ponta na frente, e deixa uma chapa clara atrás. O texto troca de cor exatamente na borda inclinada, porque são duas camadas recortadas pelo mesmo equilátero.",
    repouso: "5,24:1",
    hover: "16,7:1",
  },
];

export function AcoesLabR3() {
  const [caixa, setCaixa] = useState<"frase" | "alta">("frase");

  return (
    <div className={`${s.pagina} ${r.raiz}`} data-caixa={caixa}>
      <header className={s.topo}>
        <div className={s.topoInner}>
          <div>
            <p className={s.sobre}>
              Laboratório · sistema de ações · rodada 3 ·{" "}
              <a className={r.rodada} href="/lab/acoes?rodada=2">
                rodada 2
              </a>{" "}
              ·{" "}
              <a className={r.rodada} href="/lab/acoes?rodada=1">
                rodada 1
              </a>
            </p>
            <h1 className={s.titulo}>Botões, do zero</h1>
          </div>
          <div className={s.escolha} role="radiogroup" aria-label="Caixa do texto dos botões">
            <span className={s.escolhaRotulo}>Rótulo</span>
            {(
              [
                ["frase", "Frase 16px"],
                ["alta", "Caixa alta 12px"],
              ] as const
            ).map(([id, nome]) => (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={caixa === id}
                className={s.escolhaBotao}
                onClick={() => setCaixa(id)}>
                {nome}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className={s.main}>
        <section className={r.diagnostico}>
          <h2 className={r.diagTitulo}>Por que é difícil ler hoje</h2>
          <div className={r.diagGrade}>
            <p>
              <b>O tamanho e a caixa, não a cor.</b> Em 12px, caixa alta e 0,14em de espaçamento, a palavra vira
              uma fileira de letras da mesma altura. O olho reconhece palavra pela silhueta das minúsculas (o que
              sobe e o que desce), e a caixa alta tira isso.
            </p>
            <p>
              <b>Trocar a cor do texto piora.</b> Grafite sobre o vermelho dá <b>5,24:1</b> (passa no AA, mas o
              vermelho saturado vibra contra o preto em letra miúda). Off-white sobre o vermelho dá <b>3,18:1</b>:
              reprova para texto desse tamanho.
            </p>
            <p>
              <b>O que muda em todas as direções:</b> rótulo em Satoshi 700, 16px, em frase. A barra do topo
              volta para os 12px em caixa alta, para comparar.
            </p>
          </div>
        </section>

        {/* ───────────── 01 Leitura ───────────── */}
        <Bloco
          n="01"
          titulo="O rótulo"
          regra="O mesmo botão em quatro especificações de texto, nas três chapas possíveis. A diferença de leitura aparece de longe: afaste-se da tela ou veja no celular.">
          <div className={r.leitura}>
            {(
              [
                ["hoje", "Hoje", "12px · 700 · caixa alta · 0,14em"],
                ["a", "A", "14px · 700 · caixa alta · 0,06em"],
                ["b", "B", "16px · 700 · frase"],
                ["c", "C", "17px · 500 · frase"],
              ] as const
            ).map(([id, letra, spec]) => (
              <div key={id} className={r.leituraLinha} data-spec={id}>
                <p className={r.leituraSpec}>
                  <span className={r.leituraLetra}>{letra}</span>
                  {spec}
                  {id === "b" && <span className={s.selo}>Recomendada</span>}
                </p>
                <div className={r.leituraChapas}>
                  <span className={r.amostra} data-chapa="vermelha">
                    <WhatsAppIcon size={id === "hoje" ? 14 : 18} />
                    <span>Solicitar orçamento</span>
                  </span>
                  <span className={r.amostra} data-chapa="clara">
                    <WhatsAppIcon size={id === "hoje" ? 14 : 18} />
                    <span>Solicitar orçamento</span>
                  </span>
                  <span className={r.amostra} data-chapa="grafite">
                    <span>Ver investimento</span>
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Bloco>

        {/* ───────────── 02 Direções ───────────── */}
        <Bloco
          n="02"
          titulo="Quatro direções"
          regra="Cada uma resolve primária e secundária do mesmo jeito, com uma animação só, tirada do triângulo. Passe o mouse nos botões; no celular, a mesma resposta acontece no toque.">
          <div className={s.grade2}>
            {DIRECOES.map((d) => (
              <Opcao key={d.id} letra={d.letra} nome={d.nome} nota={d.nota} recomendada={d.id === "acende"}>
                <div className={r.sistema}>
                  <p className={r.contraste}>
                    Contraste do rótulo: <b>{d.repouso}</b> parado · <b>{d.hover}</b> no hover
                  </p>
                  <p className={r.onde}>Na hero</p>
                  <div className={r.cena}>
                    <Botao d={d.id} nivel="pri">
                      Solicitar orçamento
                    </Botao>
                    <Botao d={d.id} nivel="sec" tri="s">
                      Ver investimento
                    </Botao>
                  </div>
                  <p className={r.onde}>No cartão claro</p>
                  <div className={r.papel}>
                    <Botao d={d.id} nivel="pri" sobre="claro">
                      Quero um site institucional
                    </Botao>
                  </div>
                  <p className={r.onde}>Secundária sozinha</p>
                  <div className={r.escuro}>
                    <Botao d={d.id} nivel="sec">
                      Ver todos os projetos
                    </Botao>
                  </div>
                </div>
              </Opcao>
            ))}
          </div>
        </Bloco>

        {/* ───────────── 03 Estados ───────────── */}
        <Bloco
          n="03"
          titulo="Estados, lado a lado"
          regra="Parado, hover, pressionado e foco pelo teclado, congelados para comparar. O anel de foco é o da landing: 2px, a 3px do botão.">
          <div className={r.estados}>
            {DIRECOES.map((d) => (
              <div key={d.id} className={r.estadosLinha}>
                <p className={r.estadosNome}>
                  <span className={r.leituraLetra}>{d.letra}</span>
                  {d.nome}
                </p>
                <div className={r.estadosBotoes}>
                  {([undefined, "hover", "press", "foco"] as (Estado | undefined)[]).map((e) => (
                    <figure key={e ?? "parado"} className={r.estadoCasa}>
                      <Botao d={d.id} nivel="pri" estado={e} inerte>
                        Solicitar orçamento
                      </Botao>
                      <figcaption>
                        {e === "hover" ? "Hover" : e === "press" ? "Pressionado" : e === "foco" ? "Foco" : "Parado"}
                      </figcaption>
                    </figure>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Bloco>
      </main>
    </div>
  );
}

/* ──────────────────────────── o botão ──────────────────────────── */

function Botao({
  d,
  nivel,
  sobre = "escuro",
  tri = "e",
  estado,
  inerte,
  children,
}: {
  d: Direcao;
  nivel: "pri" | "sec";
  sobre?: "escuro" | "claro";
  tri?: "e" | "s";
  estado?: Estado;
  /** Cópia congelada da tabela de estados: fora da ordem de tabulação. */
  inerte?: boolean;
  children: ReactNode;
}) {
  const pri = nivel === "pri";
  // A ponta já aponta: não leva triângulo. As outras levam um, sempre o último.
  const comTri = d !== "ponta";
  const miolo = (
    <>
      {pri && <WhatsAppIcon size={18} />}
      <span className={r.rot}>{children}</span>
      {comTri && (
        <span className={r.tri}>
          <TriSeta direcao={tri} lado={10} />
        </span>
      )}
    </>
  );

  return (
    <a
      href="#"
      onClick={nada}
      tabIndex={inerte ? -1 : undefined}
      aria-hidden={inerte || undefined}
      className={`${r.b} ${r[d]}`}
      data-nivel={nivel}
      data-sobre={sobre}
      data-estado={estado}>
      {d === "acende" ? (
        <>
          <span className={r.base}>{miolo}</span>
          <span className={r.capa} aria-hidden>
            {miolo}
          </span>
        </>
      ) : (
        miolo
      )}
      {d === "ponta" && !pri && (
        <svg className={r.pontaTraco} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden focusable="false">
          <polyline points="0,0 100,50 0,100" fill="none" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        </svg>
      )}
    </a>
  );
}
