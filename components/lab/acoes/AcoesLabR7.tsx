"use client";

import type { CSSProperties, ReactNode } from "react";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { Bloco, Opcao, nada } from "./AcoesLab";
import { TriSeta } from "./formas";
import s from "./acoes-lab.module.css";
import r from "./acoes-r7.module.css";

/**
 * /lab/acoes — rodada 7 (2026-12-11): o canto vira a seta.
 *
 * Da rodada 6 ele disse: "tá bem ruim, era só uma aresta, não o canto todo,
 * e tá muito pontudo", e mandou um desenho. No desenho o botão continua
 * retangular; só o canto de cima, à direita, é cortado a 45°, e o pedaço que
 * sai fica no lugar, como um triângulo separado por uma fresta. As medidas
 * saem da proporção do desenho num botão de 56px: triângulo de 22px de lado,
 * corte de 27px, fresta de 3,5px. A base continua a da rodada 5.
 *
 *   Salta   o triângulo sai 3px na diagonal (para cima e para a direita)
 *   Gira    o triângulo dá uma volta inteira no próprio centro
 *   Vira    o triângulo vira em torno da própria diagonal
 *   Varre   o vermelho escuro atravessa e para encaixado na fresta
 *
 * Depois ele pediu: "ou o triângulo sólido, entende? E aí ele gira em
 * animação". Lido como: corpo vazado (o traço duplo do desenho) e só o
 * triângulo cheio, que gira no hover. Vai no bloco 01, em duas versões:
 * só gira, ou gira e o corpo se enche.
 */

type Mov = "salta" | "gira" | "vira" | "varre";

const MOVS: { id: Mov; letra: string; nome: string; nota: string }[] = [
  {
    id: "salta",
    letra: "1",
    nome: "Salta",
    nota: "O triângulo sai 3px na diagonal, para cima e para a direita, e a fresta abre de 3,5 para 7,8px. É a direção do “abre em outro lugar”, e o botão abre o WhatsApp. Volta quando o cursor sai.",
  },
  {
    id: "gira",
    letra: "2",
    nome: "Gira",
    nota: "O triângulo dá uma volta inteira em torno do próprio centro e para onde estava. É o girar da sua ideia; no meio da volta as pontas passam uns 9px para fora do botão. Uma volta por entrada do cursor.",
  },
  {
    id: "vira",
    letra: "3",
    nome: "Vira",
    nota: "O triângulo vira em torno da própria diagonal, como uma aba dobrada e desdobrada, e cai igual, porque é simétrico. No meio da volta ele fica de perfil: uma linha do canto até a fresta.",
  },
  {
    id: "varre",
    letra: "4",
    nome: "Varre",
    nota: "A varredura da rodada 5 com o corte: o vermelho escuro atravessa o corpo com a frente a 45°, paralela à fresta, e para encaixado nela. O triângulo não escurece, então no fim ele é o único pedaço aceso.",
  },
];

/** O recomendado: é a própria seta que se mexe, para onde ela aponta. Vai
 *  também na comparação cheio × vazado. */
const RECOMENDADO: Mov = "salta";

/** Quadros congelados de cada movimento (fração do caminho). */
const QUADROS = [0, 0.25, 0.5, 0.75, 1];

export function AcoesLabR7() {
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
              · rodada 7 ·{" "}
              {[6, 5, 4, 3, 2, 1].map((n, i) => (
                <span key={n}>
                  {i > 0 && " · "}
                  <a className={r.rodada} href={`/lab/acoes?rodada=${n}`}>
                    rodada {n}
                  </a>
                </span>
              ))}
            </p>
            <h1 className={s.titulo}>O canto vira a seta</h1>
          </div>
        </div>
      </header>

      <main className={s.main}>
        <section className={r.intro} aria-labelledby="intro-titulo">
          <h2 id="intro-titulo" className={r.introTitulo}>
            Do seu desenho
          </h2>
          <div className={r.introGrade}>
            <p>
              O botão continua retangular. Só o canto de cima, à direita, é cortado a 45°, e o pedaço que sai fica
              no lugar: um triângulo separado do corpo por uma fresta. A seta é esse canto.
            </p>
            <p>
              Medidas tiradas da proporção do desenho, num botão de 56px: triângulo de <b>22px</b> de lado, corte
              de <b>27px</b>, fresta de <b>3,5px</b>. Ângulo reto, nada pontudo. Vermelho fundo chapado (#D41F2C,
              branco a <b>5,21:1 · Lc 79</b>), que escurece no hover, como na rodada 5.
            </p>
            <p>
              A sua última ideia está no bloco 01: o corpo vazado, com fio de 2px, e só o triângulo sólido, que
              gira no hover. Os quatro movimentos com o botão cheio estão no 02, e o cheio ao lado do vazado
              no 03.
            </p>
          </div>
        </section>

        {/* ───────────── 01 Triângulo sólido que gira ───────────── */}
        <Bloco
          n="01"
          titulo="Vazado, com o triângulo sólido que gira"
          regra="O corpo é só o fio de 2px do desenho; o triângulo é cheio. No hover ele dá uma volta inteira em torno do próprio centro. A diferença entre as duas é o corpo.">
          <div className={s.grade2}>
            <Opcao
              letra="A"
              nome="Só gira"
              recomendada
              nota="No hover, só o triângulo responde: uma volta inteira, e para onde estava. O fio e o texto não mudam. É a sua ideia sem mais nada junto: a única coisa viva no botão é a seta.">
              <Sistema m="gira" vazado solida fica />
            </Opcao>
            <Opcao
              letra="B"
              nome="Gira e enche"
              nota="O mesmo giro, e o corpo se enche de vermelho enquanto o cursor está em cima, com o texto em branco. O hover fica mais evidente, mas são duas coisas acontecendo ao mesmo tempo.">
              <Sistema m="gira" vazado solida />
            </Opcao>
          </div>
        </Bloco>

        {/* ───────────── 02 Movimentos ───────────── */}
        <Bloco
          n="02"
          titulo="Quatro movimentos para o canto"
          regra="Passe o mouse no botão vermelho de cada cartão; no celular, a resposta vem no toque. Só o triângulo se mexe; o corpo escurece.">
          <div className={s.grade2}>
            {MOVS.map((m) => (
              <Opcao key={m.id} letra={m.letra} nome={m.nome} nota={m.nota} recomendada={m.id === RECOMENDADO}>
                <Sistema m={m.id} />
              </Opcao>
            ))}
          </div>
        </Bloco>

        {/* ───────────── 03 Cheio ou vazado ───────────── */}
        <Bloco
          n="03"
          titulo="Cheio ou vazado"
          regra="As duas leituras do traço duplo, com o mesmo canto e o mesmo movimento (Salta). O vazado se enche no hover.">
          <div className={s.grade2}>
            <Opcao
              letra="A"
              nome="Cheio"
              nota="O traço duplo como espessura: o botão é uma peça vermelha. É o que segue a hierarquia de toda a landing, com o principal mais forte que o secundário.">
              <Sistema m={RECOMENDADO} />
            </Opcao>
            <Opcao
              letra="B"
              nome="Vazado"
              nota="O traço duplo como borda: fio vermelho de 2px no corpo e no triângulo, que acompanha o corte e a fresta. No hover ele se enche. Perde força ao lado do secundário, que também não é cheio.">
              <Sistema m={RECOMENDADO} vazado />
            </Opcao>
          </div>
        </Bloco>

        {/* ───────────── 03 Quadros ───────────── */}
        <Bloco
          n="04"
          titulo="Quadro a quadro"
          regra="Cada movimento congelado em cinco pontos do caminho: o começo, um quarto, a metade, três quartos e o fim. Serve para ver no celular, onde não há hover.">
          <div className={r.quadros}>
            {MOVS.map((m) => (
              <div key={m.id} className={r.quadrosLinha}>
                <p className={r.quadrosNome}>
                  <span className={r.letra}>{m.letra}</span>
                  {m.nome}
                </p>
                <div className={r.quadrosTira}>
                  {QUADROS.map((p) => (
                    <figure key={p} className={r.quadro}>
                      <Botao m={m.id} p={p} inerte>
                        Solicitar orçamento
                      </Botao>
                      <figcaption>{p === 0 ? "parado" : p === 1 ? "fim" : `${p * 100}%`}</figcaption>
                    </figure>
                  ))}
                </div>
              </div>
            ))}
            <div className={r.quadrosLinha}>
              <p className={r.quadrosNome}>
                <span className={r.letra}>01 A</span>
                Sólido, gira
              </p>
              <div className={r.quadrosTira}>
                {QUADROS.map((p) => (
                  <figure key={p} className={r.quadro}>
                    <Botao m="gira" vazado solida fica p={p} inerte>
                      Solicitar orçamento
                    </Botao>
                    <figcaption>{p === 0 ? "parado" : p === 1 ? "fim" : `${p * 100}%`}</figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </div>
        </Bloco>
      </main>
    </div>
  );
}

/* ──────────────────────────── as peças ──────────────────────────── */

/** O botão nas duas situações da landing: na hero escura e no cartão claro. */
function Sistema({ m, vazado, solida, fica }: { m: Mov; vazado?: boolean; solida?: boolean; fica?: boolean }) {
  return (
    <div className={r.sistema}>
      <p className={r.onde}>Na hero</p>
      <div className={r.cena}>
        <Botao m={m} vazado={vazado} solida={solida} fica={fica}>
          Solicitar orçamento
        </Botao>
        <Secundario tri="s">Ver investimento</Secundario>
      </div>
      <p className={r.onde}>No cartão claro</p>
      <div className={r.papel}>
        <Botao m={m} vazado={vazado} solida={solida} fica={fica} sobre="claro">
          Quero um site institucional
        </Botao>
      </div>
    </div>
  );
}

function Botao({
  m,
  sobre = "escuro",
  vazado,
  solida,
  fica,
  p,
  inerte,
  children,
}: {
  m: Mov;
  sobre?: "escuro" | "claro";
  /** O traço duplo lido como borda: fio de 2px, enche no hover. */
  vazado?: boolean;
  /** No vazado: o triângulo cheio. */
  solida?: boolean;
  /** No vazado: o corpo não se enche nem escurece no hover. */
  fica?: boolean;
  /** Quadro congelado: fração do movimento (0 a 1). */
  p?: number;
  /** Cópia congelada: fora da ordem de tabulação. */
  inerte?: boolean;
  children: ReactNode;
}) {
  return (
    <a
      href="#"
      onClick={nada}
      tabIndex={inerte ? -1 : undefined}
      aria-hidden={inerte || undefined}
      className={[r.botao, r[m], vazado && r.vazado, solida && r.solida, fica && r.fica].filter(Boolean).join(" ")}
      data-sobre={sobre}
      data-quadro={p === undefined ? undefined : p > 0 ? "andando" : "parado"}
      style={p === undefined ? undefined : ({ "--p": p } as CSSProperties)}>
      <span className={r.corpo}>
        {m === "varre" && <span className={r.capa} aria-hidden />}
        <span className={r.conteudo}>
          <WhatsAppIcon size={18} />
          <span className={r.rot}>{children}</span>
        </span>
      </span>
      <span className={r.seta} aria-hidden />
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
