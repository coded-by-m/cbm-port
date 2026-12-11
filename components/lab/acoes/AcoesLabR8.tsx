"use client";

import type { CSSProperties, ReactNode } from "react";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { Bloco, Opcao, nada } from "./AcoesLab";
import { TriSeta } from "./formas";
import s from "./acoes-lab.module.css";
import r from "./acoes-r8.module.css";

/**
 * /lab/acoes — rodada 8 (2026-12-11): o Vira, com detalhe e contraste.
 *
 * Da rodada 7 ele escolheu o Vira (o triângulo do canto vira em torno da
 * própria diagonal) e disse: "faltou uns detalhes, tá meio pobre, e o
 * contraste também". O triângulo era do mesmo vermelho do corpo, então a
 * peça que se mexe quase não aparecia. Aqui:
 *
 *   canto claro   o triângulo em off-white no escuro, grafite no claro
 *                 (4,50:1 contra o vermelho, 16:1 contra o fundo)
 *   fio           o traço duplo do desenho dele: 1px a 4px da borda,
 *                 acompanhando o corte (a proporção do desenho)
 *   sem escurecer no escuro, o vermelho escurecido do hover cai para 3,0:1
 *                 contra o fundo; aqui o corpo fica e só o canto vira
 */

type Fio = "nenhum" | "suave" | "claro";

const OPCOES: { id: string; letra: string; nome: string; fio: Fio; fica?: boolean; nota: string }[] = [
  {
    id: "canto",
    letra: "1",
    nome: "Canto claro",
    fio: "nenhum",
    nota: "Só a cor do canto: off-white na hero, grafite no cartão claro. É o contraste que faltava na peça que vira; o resto é o Vira da rodada 7.",
  },
  {
    id: "fio",
    letra: "2",
    nome: "Canto claro e fio",
    fio: "suave",
    nota: "O traço duplo do seu desenho: um fio de 1px a 4px da borda, que acompanha o corte, e outro dentro do triângulo. O fio é branco a 40%, então aparece de perto e some de longe.",
  },
  {
    id: "fica",
    letra: "3",
    nome: "Canto claro e fio, sem escurecer",
    fio: "suave",
    fica: true,
    nota: "Igual à 2, mas o vermelho não escurece no hover: na hero, o vermelho escurecido cai para 3,0:1 contra o fundo preto e o botão afunda. Aqui o botão fica firme e quem responde é só o canto.",
  },
  {
    id: "claro",
    letra: "4",
    nome: "Fio claro",
    fio: "claro",
    nota: "O fio em off-white cheio, como o canto: o desenho inteiro aparece de longe. É o mais rico, e também o mais perto de virar etiqueta.",
  },
];

const RECOMENDADA = "fica";

/** Quadros congelados do Vira (fração do caminho). */
const QUADROS = [0, 0.25, 0.5, 0.75, 1];

export function AcoesLabR8() {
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
              · rodada 8 ·{" "}
              {[7, 6, 5, 4, 3, 2, 1].map((n, i) => (
                <span key={n}>
                  {i > 0 && " · "}
                  <a className={r.rodada} href={`/lab/acoes?rodada=${n}`}>
                    rodada {n}
                  </a>
                </span>
              ))}
            </p>
            <h1 className={s.titulo}>O Vira, com detalhe</h1>
          </div>
        </div>
      </header>

      <main className={s.main}>
        <section className={r.intro} aria-labelledby="intro-titulo">
          <h2 id="intro-titulo" className={r.introTitulo}>
            O que estava pobre
          </h2>
          <div className={r.introGrade}>
            <p>
              O triângulo era do mesmo vermelho do corpo, separado só por 3,5px de fresta. A peça que vira quase
              não aparecia. Agora o canto é <b>off-white</b> na hero e <b>grafite</b> no cartão claro:{" "}
              <b>4,50:1</b> contra o vermelho e <b>16:1</b> contra o fundo.
            </p>
            <p>
              O detalhe vem do seu desenho: o traço duplo vira um fio de 1px a 4px da borda, a mesma proporção do
              desenho, acompanhando o corte. O texto continua branco sobre #D41F2C, a <b>5,21:1 · Lc 79</b>.
            </p>
            <p>
              Na hero, o vermelho contra o preto dá só <b>3,8:1</b>, e escurecido no hover cai para <b>3,0:1</b>:
              o botão afunda justo quando o cursor chega. A opção 3 não escurece; quem responde é o canto.
            </p>
          </div>
        </section>

        <Bloco
          n="01"
          titulo="Quatro acabamentos para o Vira"
          regra="O movimento é o mesmo nos quatro: o triângulo vira em torno da própria diagonal e cai igual. Passe o mouse; no celular, a resposta vem no toque.">
          <div className={s.grade2}>
            {OPCOES.map((o) => (
              <Opcao key={o.id} letra={o.letra} nome={o.nome} nota={o.nota} recomendada={o.id === RECOMENDADA}>
                <div className={r.sistema}>
                  <p className={r.onde}>Na hero</p>
                  <div className={r.cena}>
                    <Botao fio={o.fio} fica={o.fica}>
                      Solicitar orçamento
                    </Botao>
                    <Secundario tri="s">Ver investimento</Secundario>
                  </div>
                  <p className={r.onde}>No cartão claro</p>
                  <div className={r.papel}>
                    <Botao fio={o.fio} fica={o.fica} sobre="claro">
                      Quero um site institucional
                    </Botao>
                  </div>
                </div>
              </Opcao>
            ))}
          </div>
        </Bloco>

        <Bloco
          n="02"
          titulo="De perto"
          regra="O botão recomendado em escala maior, para ver o fio e o canto: parado, virando e no fim.">
          <div className={r.perto}>
            {[0, 0.35, 1].map((p) => (
              <figure key={p} className={r.pertoQuadro}>
                <Botao fio="suave" fica p={p} inerte>
                  Solicitar orçamento
                </Botao>
                <figcaption>{p === 0 ? "parado" : p === 1 ? "fim" : "virando"}</figcaption>
              </figure>
            ))}
          </div>
        </Bloco>

        <Bloco
          n="03"
          titulo="Quadro a quadro"
          regra="A virada congelada em cinco pontos: o começo, um quarto, a metade, três quartos e o fim. Serve para ver no celular, onde não há hover.">
          <div className={r.quadros}>
            {OPCOES.map((o) => (
              <div key={o.id} className={r.quadrosLinha}>
                <p className={r.quadrosNome}>
                  <span className={r.letra}>{o.letra}</span>
                  {o.nome}
                </p>
                <div className={r.quadrosTira}>
                  {QUADROS.map((p) => (
                    <figure key={p} className={r.quadro}>
                      <Botao fio={o.fio} fica={o.fica} p={p} inerte>
                        Solicitar orçamento
                      </Botao>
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

function Botao({
  fio,
  fica,
  sobre = "escuro",
  p,
  inerte,
  children,
}: {
  fio: Fio;
  /** O corpo não escurece no hover. */
  fica?: boolean;
  sobre?: "escuro" | "claro";
  /** Quadro congelado: fração da virada (0 a 1). */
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
      className={[r.botao, fica && r.fica].filter(Boolean).join(" ")}
      data-fio={fio}
      data-sobre={sobre}
      data-quadro={p === undefined ? undefined : p > 0 ? "andando" : "parado"}
      style={p === undefined ? undefined : ({ "--p": p } as CSSProperties)}>
      <span className={r.corpo}>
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
