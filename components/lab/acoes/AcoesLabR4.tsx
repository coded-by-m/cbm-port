"use client";

import type { ReactNode } from "react";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { Bloco, Opcao, nada } from "./AcoesLab";
import { TriSeta } from "./formas";
import s from "./acoes-lab.module.css";
import r from "./acoes-r4.module.css";

/**
 * /lab/acoes — rodada 4 (2026-12-11): botões com matéria.
 *
 * Pedido: "tá muito simples ainda, pega refs do /refero". A rodada 3 tinha
 * superfícies chapadas; aqui cada botão é um objeto com luz, borda e peso,
 * tirados de referências do Refero (ver REFERENCIAS). Decisões que vêm da 3
 * e não voltam à mesa: Satoshi 700 a 16px em frase, e texto branco só sobre
 * o vermelho fundo (#D41F2C para baixo), medido no ponto mais claro do
 * gradiente, nunca no meio.
 *
 *   Tecla      tecla vermelha com luz própria; o triângulo é um LED que acende
 *   Feixe      vidro escuro; uma cunha de luz vermelha se abre a partir da ponta
 *   Porcelana  face off-white de metal claro; um brilho a 60° passa uma vez
 *   Varredura  a tecla vermelha; um ▸ com a frente em brasa acende a porcelana
 */

type Materia = "tecla" | "feixe" | "porcelana" | "varredura";
type Estado = "hover" | "press" | "foco";

const REFERENCIAS: { nome: string; veio: string; fora: string }[] = [
  {
    nome: "Raycast",
    veio: "A tecla iluminada: anel escuro em volta, um fio de luz na borda de cima, sombra no pé e o brilho colado na face. E o secundário de vidro, cujo anel acende no hover.",
    fora: "O primário cinza-claro e o canto de 8px.",
  },
  {
    nome: "Andercore",
    veio: "Vermelho só na ação principal e nos sinais; botão retangular de canto 4px; e a luz de abertura: um ponto vermelho quente com uma cunha triangular saindo dele.",
    fora: "O papel milimetrado e o vermelho deles (#e32735).",
  },
  {
    nome: "Planes",
    veio: "A ação de metal claro (gradiente, borda interna de luz, sombra colorida embaixo) e o brilho que passa uma vez, preso ao metal. A ação de vidro com desfoque.",
    fora: "O prateado frio e o brilho azulado: aqui viram off-white e vermelho.",
  },
  {
    nome: "Electronic Materials Office",
    veio: "O vermelho como LED indicador num objeto escuro: um ponto de luz, não uma área pintada.",
    fora: "A serifa fina e o mono em caixa alta.",
  },
];

/**
 * Contraste do rótulo, WCAG 2 e APCA: no pior ponto da face (o mais claro sob
 * texto branco, o mais escuro sob texto grafite) e no meio, onde o texto
 * fica. Na Varredura, os dois são os piores pontos do parado e do aceso.
 */
const MATERIAS: {
  id: Materia;
  letra: string;
  nome: string;
  contraste: [string, string];
  nota: string;
}[] = [
  {
    id: "tecla",
    letra: "1",
    nome: "Tecla",
    contraste: ["5,01:1 · Lc 78", "5,81:1 · Lc 82"],
    nota: "Tecla vermelha (#D8222F no alto, #B51522 no pé) com um fio de luz em cima, sombra embaixo e um anel escuro que a descola da foto. O triângulo mora numa janelinha funda e é um LED: em espera fica aceso de leve, no hover acende inteiro. Ao pressionar, a tecla desce 1px e a luz de cima vira sombra.",
  },
  {
    id: "feixe",
    letra: "2",
    nome: "Feixe",
    contraste: ["15,0:1 · Lc 104", "17,1:1 · Lc 106"],
    nota: "Vidro escuro com borda vermelha acesa. Dentro, uma cunha de luz vermelha (a luz de abertura) converge na ponta do triângulo; no hover ela se abre a partir da ponta, a base recuando até a borda do botão. O texto fica sobre o escuro, por isso é o contraste mais alto da prancha. Em troca, o vermelho fica menor.",
  },
  {
    id: "porcelana",
    letra: "3",
    nome: "Porcelana",
    contraste: ["12,6:1 · Lc 79", "16,7:1 · Lc 96"],
    nota: "Face off-white de metal claro, com uma luz vermelha que cai embaixo dela. No hover um brilho inclinado a 60° (o ângulo do equilátero) atravessa a face uma vez. No cartão claro ela vira obsidiana: a mesma peça, em grafite.",
  },
  {
    id: "varredura",
    letra: "4",
    nome: "Varredura",
    contraste: ["5,01:1 · Lc 78", "12,6:1 · Lc 79"],
    nota: "O Acende da rodada 3 com matéria: a base é a Tecla e a chapa que acende é a Porcelana. A frente do ▸ chega em brasa, um fio quente que vai na frente da chapa e some quando ela cobre tudo.",
  },
];

export function AcoesLabR4() {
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
              ·{" "}
              <a className={r.rodada} href="/lab/acoes?rodada=5">
                rodada 5
              </a>{" "}
              · rodada 4 ·{" "}
              <a className={r.rodada} href="/lab/acoes?rodada=3">
                rodada 3
              </a>{" "}
              ·{" "}
              <a className={r.rodada} href="/lab/acoes?rodada=2">
                rodada 2
              </a>{" "}
              ·{" "}
              <a className={r.rodada} href="/lab/acoes?rodada=1">
                rodada 1
              </a>
            </p>
            <h1 className={s.titulo}>Botões com matéria</h1>
          </div>
        </div>
      </header>

      <main className={s.main}>
        <section className={r.refs} aria-labelledby="refs-titulo">
          <h2 id="refs-titulo" className={r.refsTitulo}>
            De onde vem
          </h2>
          <p className={r.refsLead}>
            Quatro estilos do Refero, de marcas que vendem objeto e luz no escuro. Nenhum foi copiado: de cada um
            saiu um traço, refeito com o grafite, o off-white, o vermelho e o triângulo da marca.
          </p>
          <dl className={r.refsLista}>
            {REFERENCIAS.map((ref) => (
              <div key={ref.nome} className={r.ref}>
                <dt>{ref.nome}</dt>
                <dd>{ref.veio}</dd>
                <dd className={r.refFora}>Ficou de fora: {ref.fora}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* ───────────── 01 Matérias ───────────── */}
        <Bloco
          n="01"
          titulo="Quatro matérias"
          regra="Cada uma resolve a primária e a secundária com a mesma matéria e tem um momento de movimento só. Passe o mouse; no celular a resposta vem no toque. Texto: Satoshi 700, 16px, em frase.">
          <div className={s.grade2}>
            {MATERIAS.map((m) => (
              <Opcao key={m.id} letra={m.letra} nome={m.nome} nota={m.nota} recomendada={m.id === "tecla"}>
                <div className={r.sistema}>
                  <p className={r.contraste}>
                    {m.id === "varredura" ? (
                      <>
                        Contraste do rótulo: <b>{m.contraste[0]}</b> parado · <b>{m.contraste[1]}</b> aceso, nos
                        piores pontos
                      </>
                    ) : (
                      <>
                        Contraste do rótulo: <b>{m.contraste[0]}</b> no pior ponto da face · <b>{m.contraste[1]}</b>{" "}
                        no meio, onde o texto fica
                      </>
                    )}
                  </p>
                  <p className={r.onde}>Na hero</p>
                  <div className={r.cena}>
                    <Botao m={m.id} nivel="pri">
                      Solicitar orçamento
                    </Botao>
                    <Botao m={m.id} nivel="sec" tri="s">
                      Ver investimento
                    </Botao>
                  </div>
                  <p className={r.onde}>No cartão claro</p>
                  <div className={r.papel}>
                    <Botao m={m.id} nivel="pri" sobre="claro">
                      Quero um site institucional
                    </Botao>
                  </div>
                  <p className={r.onde}>Secundária sozinha, no grafite</p>
                  <div className={r.escuro}>
                    <Botao m={m.id} nivel="sec">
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
          regra="Parado, hover, pressionado e foco pelo teclado, congelados para comparar a luz de cada um. O anel de foco é o da landing: 2px, a 3px do botão.">
          <div className={r.estados}>
            {MATERIAS.map((m) => (
              <div key={m.id} className={r.estadosLinha}>
                <p className={r.estadosNome}>
                  <span className={r.letra}>{m.letra}</span>
                  {m.nome}
                </p>
                <div className={r.estadosBotoes}>
                  {([undefined, "hover", "press", "foco"] as (Estado | undefined)[]).map((e) => (
                    <figure key={e ?? "parado"} className={r.estadoCasa}>
                      <Botao m={m.id} nivel="pri" estado={e} inerte>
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
  m,
  nivel,
  sobre = "escuro",
  tri = "e",
  estado,
  inerte,
  children,
}: {
  m: Materia;
  nivel: "pri" | "sec";
  sobre?: "escuro" | "claro";
  tri?: "e" | "s";
  estado?: Estado;
  /** Cópia congelada da tabela de estados: fora da ordem de tabulação. */
  inerte?: boolean;
  children: ReactNode;
}) {
  const pri = nivel === "pri";
  const seta = <TriSeta direcao={tri} lado={10} />;
  const miolo = (
    <>
      {pri && <WhatsAppIcon size={18} />}
      <span className={r.rot}>{children}</span>
      {/* Na Tecla primária o triângulo é um LED, numa janela funda. */}
      <span className={m === "tecla" && pri ? r.led : r.tri}>{seta}</span>
    </>
  );

  return (
    <a
      href="#"
      onClick={nada}
      tabIndex={inerte ? -1 : undefined}
      aria-hidden={inerte || undefined}
      className={`${r.b} ${r[m]}`}
      data-nivel={nivel}
      data-sobre={sobre}
      data-estado={estado}>
      {m === "feixe" && <span className={r.luz} aria-hidden />}
      {m === "varredura" ? (
        <>
          <span className={r.base}>{miolo}</span>
          {pri && <span className={r.brasa} aria-hidden />}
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
