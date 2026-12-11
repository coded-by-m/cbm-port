"use client";

import type { CSSProperties, ReactNode } from "react";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { Bloco, Opcao, nada } from "./AcoesLab";
import { TriSeta } from "./formas";
import s from "./acoes-lab.module.css";
import r from "./acoes-r6.module.css";

/**
 * /lab/acoes — rodada 6 (2026-12-11): a seta vira a ponta.
 *
 * Pedido dele sobre a rodada 5: "e se a seta que tá dentro virasse da ponta
 * e no hover a seta girar ou fazer uma animação". A seta sai de dentro do
 * botão e vira a ponta dele: o equilátero da marca, com a base da altura do
 * botão (56px) e 48,5px de profundidade. A base continua a da rodada 5
 * (chapado, vermelho fundo, hover escurece, nada de efeito); muda só o fim.
 *
 *   Gira       a ponta gira 120° e para no mesmo desenho (simetria)
 *   Vira       a ponta vira como uma aba em torno do eixo do meio
 *   Avança     a ponta estica 8px enquanto o cursor está em cima
 *   Atravessa  o fim do botão atravessa o botão e encaixa na ponta
 */

type Anim = "gira" | "vira" | "avanca" | "atravessa";

const ANIMS: { id: Anim; letra: string; nome: string; nota: string }[] = [
  {
    id: "gira",
    letra: "1",
    nome: "Gira",
    nota: "A ponta gira 120° em torno do centro e para no mesmo desenho: o equilátero é simétrico, então um terço de volta devolve a mesma ponta. No meio do giro os cantos passam 4px para fora do botão e voltam. Uma volta por entrada do cursor.",
  },
  {
    id: "vira",
    letra: "2",
    nome: "Vira",
    nota: "A ponta vira como uma aba, em torno do eixo do meio, e cai igual do outro lado, porque o triângulo é simétrico de cima para baixo. No meio da volta ela fica de perfil e o botão fica reto por um instante.",
  },
  {
    id: "avanca",
    letra: "3",
    nome: "Avança",
    nota: "A ponta estica 8px para frente enquanto o cursor está em cima, como quem aponta, e volta quando ele sai. O corpo do botão não se mexe.",
  },
  {
    id: "atravessa",
    letra: "4",
    nome: "Atravessa",
    nota: "A varredura da rodada 5 com a ponta: o fim do botão atravessa o próprio botão da esquerda para a direita, em vermelho escuro, e encaixa exatamente na ponta, porque os lados inclinados são paralelos o caminho todo.",
  },
];

/** Quadros congelados de cada movimento (fração do caminho). */
const QUADROS = [0, 0.25, 0.5, 0.75, 1];

export function AcoesLabR6() {
  return (
    <div className={`${s.pagina} ${r.raiz}`}>
      <header className={s.topo}>
        <div className={s.topoInner}>
          <div>
            <p className={s.sobre}>
              Laboratório · sistema de ações ·{" "}
              <a className={r.rodada} href="/lab/acoes">
                rodada 9
              </a>{" "}
              ·{" "}
              <a className={r.rodada} href="/lab/acoes?rodada=8">
                rodada 8
              </a>{" "}
              ·{" "}
              <a className={r.rodada} href="/lab/acoes?rodada=7">
                rodada 7
              </a>{" "}
              · rodada 6 ·{" "}
              {[5, 4, 3, 2, 1].map((n, i) => (
                <span key={n}>
                  {i > 0 && " · "}
                  <a className={r.rodada} href={`/lab/acoes?rodada=${n}`}>
                    rodada {n}
                  </a>
                </span>
              ))}
            </p>
            <h1 className={s.titulo}>A seta vira a ponta</h1>
          </div>
        </div>
      </header>

      <main className={s.main}>
        <section className={r.intro} aria-labelledby="intro-titulo">
          <h2 id="intro-titulo" className={r.introTitulo}>
            O que mudou da rodada 5
          </h2>
          <div className={r.introGrade}>
            <p>
              A seta saiu de dentro e virou a ponta do botão: o equilátero da marca, com a base da altura do botão
              (56px) e 48,5px de profundidade. Sem ícone de seta, a forma aponta sozinha.
            </p>
            <p>
              O resto é a rodada 5: vermelho fundo chapado (#D41F2C, branco a <b>5,21:1 · Lc 79</b>), que escurece
              no hover, sem brilho, sem sombra. O secundário continua o mesmo; a ponta é só da ação principal.
            </p>
            <p>
              Duas consequências: o anel de foco continua retangular, em volta do botão e da ponta; e, quando o
              rótulo quebra em duas linhas no celular, a ponta fica do tamanho de uma linha, no meio da borda.
            </p>
          </div>
        </section>

        {/* ───────────── 01 Movimentos ───────────── */}
        <Bloco
          n="01"
          titulo="Quatro movimentos para a ponta"
          regra="Passe o mouse no botão vermelho de cada cartão; no celular, a resposta vem no toque. Um movimento por entrada do cursor.">
          <div className={s.grade2}>
            {ANIMS.map((a) => (
              <Opcao key={a.id} letra={a.letra} nome={a.nome} nota={a.nota} recomendada={a.id === "atravessa"}>
                <div className={r.sistema}>
                  <p className={r.onde}>Na hero</p>
                  <div className={r.cena}>
                    <Ponta a={a.id}>Solicitar orçamento</Ponta>
                    <Secundario tri="s">Ver investimento</Secundario>
                  </div>
                  <p className={r.onde}>No cartão claro</p>
                  <div className={r.papel}>
                    <Ponta a={a.id} sobre="claro">
                      Quero um site institucional
                    </Ponta>
                  </div>
                </div>
              </Opcao>
            ))}
          </div>
        </Bloco>

        {/* ───────────── 02 Quadros ───────────── */}
        <Bloco
          n="02"
          titulo="Quadro a quadro"
          regra="Cada movimento congelado em cinco pontos do caminho: o começo, um quarto, a metade, três quartos e o fim. Serve para ver no celular, onde não há hover.">
          <div className={r.quadros}>
            {ANIMS.map((a) => (
              <div key={a.id} className={r.quadrosLinha}>
                <p className={r.quadrosNome}>
                  <span className={r.letra}>{a.letra}</span>
                  {a.nome}
                </p>
                <div className={r.quadrosTira}>
                  {QUADROS.map((p) => (
                    <figure key={p} className={r.quadro}>
                      <Ponta a={a.id} p={p} inerte>
                        Solicitar orçamento
                      </Ponta>
                      <figcaption>{p === 0 ? "parado" : p === 1 ? "fim" : `${p * 100}%`}</figcaption>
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

/* ──────────────────────────── as peças ──────────────────────────── */

/** O triângulo da ponta: base vertical à esquerda, ponta à direita. */
function Bico() {
  return (
    <svg viewBox="0 0 86.6 100" preserveAspectRatio="none" aria-hidden focusable="false">
      <polygon points="0,0 86.6,50 0,100" />
    </svg>
  );
}

function Ponta({
  a,
  sobre = "escuro",
  p,
  inerte,
  children,
}: {
  a: Anim;
  sobre?: "escuro" | "claro";
  /** Quadro congelado: fração do movimento (0 a 1). */
  p?: number;
  /** Cópia congelada: fora da ordem de tabulação. */
  inerte?: boolean;
  children: ReactNode;
}) {
  const conteudo = (
    <>
      <WhatsAppIcon size={18} />
      <span className={r.rot}>{children}</span>
    </>
  );

  return (
    <a
      href="#"
      onClick={nada}
      tabIndex={inerte ? -1 : undefined}
      aria-hidden={inerte || undefined}
      className={`${r.ponta} ${r[a]}`}
      data-sobre={sobre}
      data-quadro={p === undefined ? undefined : p > 0 ? "andando" : "parado"}
      style={p === undefined ? undefined : ({ "--p": p } as CSSProperties)}>
      {a === "atravessa" ? (
        // Uma forma só (corpo + ponta, recortada), com a capa escura dentro.
        <span className={r.forma}>
          <span className={r.base}>{conteudo}</span>
          <span className={r.capa} aria-hidden>
            {conteudo}
          </span>
        </span>
      ) : (
        <>
          <span className={r.corpo}>{conteudo}</span>
          <span className={r.bico}>
            <Bico />
          </span>
        </>
      )}
    </a>
  );
}

/** O secundário da rodada 5, sem mudança: fumaça branca a 20%, triângulo de 10px. */
function Secundario({ tri = "e", children }: { tri?: "e" | "s"; children: ReactNode }) {
  return (
    <a href="#" onClick={nada} className={r.sec}>
      <span className={r.rot}>{children}</span>
      <span className={r.tri}>
        <TriSeta direcao={tri} lado={10} />
      </span>
    </a>
  );
}
