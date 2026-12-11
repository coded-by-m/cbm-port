"use client";

import type { ReactNode } from "react";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { Bloco, Opcao, nada } from "./AcoesLab";
import { TriSeta } from "./formas";
import s from "./acoes-lab.module.css";
import r from "./acoes-r5.module.css";

/**
 * /lab/acoes — rodada 5 (2026-12-11): a rodada 4 sem o slop.
 *
 * Retorno dele à 4: "melhor, porém tá IA slopado". O diagnóstico: os efeitos
 * da 4 saíram do papel que tinham nas referências (luz de cena virou brilho
 * de botão, o secundário ganhou o desfoque que a Andercore proíbe) e vieram
 * os efeitos de catálogo (gradiente, brilho que passa, borda neon). Aqui
 * cada referência entra só com a regra dela:
 *
 *   Andercore  dona do sistema: vermelho só na ação, botão chapado sem
 *              sombra, hover escurece o vermelho, secundário em fumaça branca
 *              a 20% sem desfoque (15% no hover), transição de 0,2s
 *   Raycast    um detalhe: a borda da tecla (fio de luz em cima, lábio no pé,
 *              a luz apaga ao pressionar) e a face clara como primário
 *   marca      reto, Satoshi 700 em frase, triângulo de 10px; o único
 *              movimento autoral é dele
 */

type Peca = "tecla" | "varredura" | "porcelana";
type Estado = "hover" | "press" | "foco";

const SAIU: { o: string; porque: string }[] = [
  {
    o: "O brilho vermelho embaixo dos botões",
    porque:
      "Nenhuma referência põe luz colorida num botão: na Raycast a luz vermelha é da cena, na Andercore é do painel de encerramento. Eu levei a luz para o lugar errado.",
  },
  {
    o: "O vidro com desfoque",
    porque:
      "A Andercore pede o contrário: fumaça branca a 20%, sem desfoque. E sobre o grafite liso o desfoque não tem o que desfocar.",
  },
  {
    o: "O gradiente nas faces",
    porque: "Face chapada. A espessura fica só na borda, como na tecla da Raycast.",
  },
  {
    o: "O brilho que atravessa",
    porque: "É o hover mais repetido que existe.",
  },
  {
    o: "O Feixe inteiro",
    porque: "Borda acesa com brilho desfocado é o neon de template. Sem o brilho, não sobra ideia.",
  },
  {
    o: "O LED",
    porque: "Triângulo numa caixinha escura é o desenho do botão de play: promete um vídeo, não uma conversa.",
  },
  {
    o: "A brasa",
    porque: "Era efeito em cima de efeito. A varredura sozinha já é o momento.",
  },
  {
    o: "O canto de 4px",
    porque: "A landing é toda reta. Com a face chapada, o canto arredondado puxa o botão para kit de interface.",
  },
];

const PECAS: {
  id: Peca;
  letra: string;
  nome: string;
  contraste: string;
  nota: string;
}[] = [
  {
    id: "tecla",
    letra: "1",
    nome: "Tecla",
    contraste: "5,21:1 · Lc 79 parado · 6,65:1 · Lc 86 no hover",
    nota: "Face vermelha chapada (#D41F2C) com a borda da tecla: um fio de luz em cima e um lábio escuro de 2px embaixo. No hover o vermelho escurece, como na Andercore, e o triângulo anda 3px. Ao pressionar, a tecla desce 1px, o lábio some e o fio de luz apaga.",
  },
  {
    id: "varredura",
    letra: "2",
    nome: "Varredura",
    contraste: "5,21:1 · Lc 79 parado · 8,23:1 · Lc 91 aceso",
    nota: "A mesma tecla. O vermelho escurece no hover, mas não de uma vez: um ▸ do vermelho escuro atravessa o botão da esquerda para a direita, com a ponta na frente. O texto não troca de cor; só o fundo escurece por baixo dele, então o contraste só sobe.",
  },
  {
    id: "porcelana",
    letra: "3",
    nome: "Porcelana",
    contraste: "16,7:1 · Lc 96 parado · 19,3:1 · Lc 106 no hover",
    nota: "A face clara da Raycast, no off-white da marca, chapada e com a mesma borda. Texto grafite, triângulo vermelho. No hover a face vai a branco e o triângulo anda 3px. No cartão claro ela vira grafite. O vermelho fica só no triângulo.",
  },
];

export function AcoesLabR5() {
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
              ·{" "}
              <a className={r.rodada} href="/lab/acoes?rodada=6">
                rodada 6
              </a>{" "}
              · rodada 5 ·{" "}
              {[4, 3, 2, 1].map((n, i) => (
                <span key={n}>
                  {i > 0 && " · "}
                  <a className={r.rodada} href={`/lab/acoes?rodada=${n}`}>
                    rodada {n}
                  </a>
                </span>
              ))}
            </p>
            <h1 className={s.titulo}>Botões, sem efeito</h1>
          </div>
        </div>
      </header>

      <main className={s.main}>
        <div className={r.abertura}>
          <section className={r.saiu} aria-labelledby="saiu-titulo">
            <h2 id="saiu-titulo" className={r.secTitulo}>
              O que saiu da rodada 4
            </h2>
            <ul className={r.saiuLista}>
              {SAIU.map((item) => (
                <li key={item.o}>
                  <b>{item.o}.</b> {item.porque}
                </li>
              ))}
            </ul>
          </section>

          <section className={r.regras} aria-labelledby="regras-titulo">
            <h2 id="regras-titulo" className={r.secTitulo}>
              O que ficou, e de quem
            </h2>
            <dl className={r.regrasLista}>
              <div>
                <dt>Andercore, dona do sistema</dt>
                <dd>
                  Vermelho só na ação principal. Botão chapado, sem sombra. O hover escurece o vermelho. O secundário
                  é fumaça branca a 20% com borda a 10%, sem desfoque, e baixa para 15% no hover. Transição de 0,2s.
                </dd>
              </div>
              <div>
                <dt>Raycast, um detalhe</dt>
                <dd>
                  A borda da tecla: um fio de luz de 1px em cima e um lábio no pé, e a luz apaga quando a tecla é
                  pressionada. E a face clara como primário, que é a Porcelana.
                </dd>
              </div>
              <div>
                <dt>Da marca</dt>
                <dd>
                  Reto como o resto da landing, Satoshi 700 a 16px em frase e o triângulo de 10px. O único movimento
                  que não vem de referência é o dele.
                </dd>
              </div>
            </dl>
          </section>
        </div>

        {/* ───────────── 01 Peças ───────────── */}
        <Bloco
          n="01"
          titulo="Três peças"
          regra="Mesmos números da rodada 4 para quem quiser comparar, menos o Feixe. O secundário é o mesmo nas três. Passe o mouse; no celular a resposta vem no toque.">
          <div className={r.grade}>
            {PECAS.map((p) => (
              <Opcao key={p.id} letra={p.letra} nome={p.nome} nota={p.nota} recomendada={p.id === "varredura"}>
                <div className={r.sistema}>
                  <p className={r.contraste}>
                    Contraste do rótulo: <b>{p.contraste}</b>
                  </p>
                  <p className={r.onde}>Na hero</p>
                  <div className={r.cena}>
                    <Botao p={p.id} nivel="pri">
                      Solicitar orçamento
                    </Botao>
                    <Botao p={p.id} nivel="sec" tri="s">
                      Ver investimento
                    </Botao>
                  </div>
                  <p className={r.onde}>No cartão claro</p>
                  <div className={r.papel}>
                    <Botao p={p.id} nivel="pri" sobre="claro">
                      Quero um site institucional
                    </Botao>
                  </div>
                  <p className={r.onde}>Secundária sozinha, no grafite</p>
                  <div className={r.escuro}>
                    <Botao p={p.id} nivel="sec">
                      Ver todos os projetos
                    </Botao>
                  </div>
                </div>
              </Opcao>
            ))}
          </div>
        </Bloco>

        {/* ───────────── 02 Estados ───────────── */}
        <Bloco
          n="02"
          titulo="Estados, lado a lado"
          regra="Parado, hover, pressionado e foco pelo teclado, congelados. O anel de foco é o da landing: 2px, a 3px do botão.">
          <div className={r.estados}>
            {PECAS.map((p) => (
              <div key={p.id} className={r.estadosLinha}>
                <p className={r.estadosNome}>
                  <span className={r.letra}>{p.letra}</span>
                  {p.nome}
                </p>
                <div className={r.estadosBotoes}>
                  {([undefined, "hover", "press", "foco"] as (Estado | undefined)[]).map((e) => (
                    <figure key={e ?? "parado"} className={r.estadoCasa}>
                      <Botao p={p.id} nivel="pri" estado={e} inerte>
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
  p,
  nivel,
  sobre = "escuro",
  tri = "e",
  estado,
  inerte,
  children,
}: {
  p: Peca;
  nivel: "pri" | "sec";
  sobre?: "escuro" | "claro";
  tri?: "e" | "s";
  estado?: Estado;
  /** Cópia congelada da tabela de estados: fora da ordem de tabulação. */
  inerte?: boolean;
  children: ReactNode;
}) {
  const pri = nivel === "pri";
  const miolo = (
    <>
      {pri && <WhatsAppIcon size={18} />}
      <span className={r.rot}>{children}</span>
      <span className={r.tri}>
        <TriSeta direcao={tri} lado={10} />
      </span>
    </>
  );
  // O secundário é um só nas três peças; a varredura é só da primária.
  const varre = p === "varredura" && pri;

  return (
    <a
      href="#"
      onClick={nada}
      tabIndex={inerte ? -1 : undefined}
      aria-hidden={inerte || undefined}
      className={`${r.b} ${pri ? r[p] : ""}`}
      data-nivel={nivel}
      data-sobre={sobre}
      data-estado={estado}>
      {varre ? (
        <>
          <span className={r.base}>{miolo}</span>
          <span className={r.capa} aria-hidden>
            {miolo}
          </span>
        </>
      ) : (
        miolo
      )}
    </a>
  );
}
