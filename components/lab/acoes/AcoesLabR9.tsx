"use client";

import type { ReactNode } from "react";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { Bloco, Opcao, nada } from "./AcoesLab";
import s from "./acoes-lab.module.css";
import a from "@/components/lp/acoes/acoes.module.css";
import r from "./acoes-r9.module.css";

/**
 * /lab/acoes — rodada 9 (2026-12-11): o que incomoda.
 *
 * A primária da rodada 8 (canto que vira, fio do desenho, sem escurecer)
 * foi aplicada na landing para ver no contexto. Ele: "tem algo me
 * incomodando ainda; talvez trocar essa família de tipografia", e depois
 * "adicionar um neon talvez, e um liquid glass, não sei".
 *
 * No contexto ficou visível: o botão em frase, 16px, ao lado de tudo em caixa
 * alta espaçada (o secundário, o "Conhecer projetos", o sobretítulo). Duas
 * vozes. Esta prancha separa as variáveis: primeiro a letra, depois o neon,
 * depois o vidro, cada uma sozinha contra o botão limpo.
 *
 * Os botões aqui usam as classes de verdade da landing
 * (components/lp/acoes/acoes.module.css), sem os atributos de medição:
 * clicar aqui não conta como clique no WhatsApp.
 */

type Letra = "atual" | "caixa" | "panchang" | "frase";
type Efeito = "nenhum" | "neon-fio" | "neon-vazado" | "vidro-sec" | "vidro-prim";

const LETRAS: { id: Letra; letra: string; nome: string; nota: string }[] = [
  {
    id: "atual",
    letra: "1",
    nome: "Como está",
    nota: "Satoshi 700, 16px, em frase. Sozinho é o mais legível; ao lado do secundário em caixa alta espaçada, parece de outro site.",
  },
  {
    id: "caixa",
    letra: "2",
    nome: "Caixa alta, como o resto",
    nota: "Satoshi 700, 14px, caixa alta com 0,08em: a voz dos rótulos da landing, dois degraus acima do secundário (12px) para ler bem em branco sobre o vermelho.",
  },
  {
    id: "panchang",
    letra: "3",
    nome: "Panchang, a letra do título",
    nota: "A família larga do título, em caixa alta a 12px. Amarra a ação ao título da hero e fica com cara de marca; é larga, então o botão cresce.",
  },
  {
    id: "frase",
    letra: "4",
    nome: "Os dois em frase",
    nota: "O principal fica como está e o secundário passa para frase, 16px. As duas ações falam igual, mas destoam dos outros rótulos da página, que seguem em caixa alta.",
  },
];

const EFEITOS: { id: Efeito; letra: string; nome: string; nota: string }[] = [
  {
    id: "neon-fio",
    letra: "N1",
    nome: "Neon no fio",
    nota: "O fio do desenho vira um tubo aceso: miolo quase branco e halo vermelho. O corpo continua chapado. No hover o tubo acende mais.",
  },
  {
    id: "neon-vazado",
    letra: "N2",
    nome: "Neon vazado",
    nota: "O corpo vira grafite translúcido e o contorno inteiro é o neon, com o canto aceso. Texto branco sobre grafite (contraste alto), mas o vermelho deixa de ser uma chapa e vira luz.",
  },
  {
    id: "vidro-sec",
    letra: "V1",
    nome: "Vidro líquido no secundário",
    nota: "O secundário vira vidro sobre a cena: refrata e desfoca o que está atrás, com brilho na borda. O principal não muda. A refração só aparece no Chrome e no Edge; no Safari (iPhone) fica só o desfoque.",
  },
  {
    id: "vidro-prim",
    letra: "V2",
    nome: "Vidro líquido vermelho",
    nota: "O principal vira vidro vermelho: a cena aparece por trás, refratada. O contraste do texto passa a depender do que está atrás: sobre o preto, 10,3:1; sobre o cartão claro o vermelho vira rosa e o branco cai para 2,99:1, abaixo do mínimo.",
  },
];

export function AcoesLabR9() {
  return (
    <div className={`${s.pagina} ${r.raiz}`}>
      {/* A refração do vidro: deslocamento por ruído suave. Só o Chromium usa
          filtro SVG em backdrop-filter; os outros ficam com o desfoque. */}
      <svg className={r.defs} width="0" height="0" aria-hidden focusable="false">
        <filter id="vidro-liquido" x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.012 0.022" numOctaves="2" seed="11" result="ruido" />
          <feGaussianBlur in="ruido" stdDeviation="1.5" result="suave" />
          <feDisplacementMap in="SourceGraphic" in2="suave" scale="26" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>

      <header className={s.topo}>
        <div className={s.topoInner}>
          <div>
            <p className={s.sobre}>
              Laboratório · sistema de ações · rodada 9 ·{" "}
              {[8, 7, 6, 5, 4, 3, 2, 1].map((n, i) => (
                <span key={n}>
                  {i > 0 && " · "}
                  <a className={r.rodada} href={`/lab/acoes?rodada=${n}`}>
                    rodada {n}
                  </a>
                </span>
              ))}
            </p>
            <h1 className={s.titulo}>O que incomoda</h1>
          </div>
        </div>
      </header>

      <main className={s.main}>
        <section className={r.intro} aria-labelledby="intro-titulo">
          <h2 id="intro-titulo" className={r.introTitulo}>
            O que apareceu na landing
          </h2>
          <div className={r.introGrade}>
            <p>
              O botão da rodada 8 já está na <b>/criacao-de-sites</b> (local, sem commit). No contexto, ele é o
              único texto em frase e 16px: o secundário, o “Conhecer projetos” e o sobretítulo estão em caixa
              alta espaçada. São duas vozes lado a lado.
            </p>
            <p>
              Por isso a letra vem primeiro (bloco 01). Neon e vidro vêm depois, cada um sozinho, sempre com a
              letra como está, para dar para comparar com o botão limpo.
            </p>
            <p>
              Um aviso: na rodada 4 havia neon e vidro, e você achou “IA slopado”. Aqui eles aparecem isolados, um
              efeito por cartão, para você ver qual deles incomoda e qual ajuda.
            </p>
          </div>
        </section>

        <Bloco
          n="01"
          titulo="A letra do botão"
          regra="O mesmo botão, só a letra muda. Ao lado, o secundário de verdade da landing. Passe o mouse para ver o canto virar.">
          <div className={s.grade2}>
            {LETRAS.map((l) => (
              <Opcao key={l.id} letra={l.letra} nome={l.nome} nota={l.nota} recomendada={l.id === "caixa"}>
                <Cenas letra={l.id} efeito="nenhum" />
              </Opcao>
            ))}
          </div>
        </Bloco>

        <Bloco
          n="02"
          titulo="Neon"
          regra="Com a letra como está. O neon é feito do fio e do canto que já existem; não entra brilho novo fora deles.">
          <div className={s.grade2}>
            {EFEITOS.slice(0, 2).map((e) => (
              <Opcao key={e.id} letra={e.letra} nome={e.nome} nota={e.nota}>
                <Cenas letra="atual" efeito={e.id} />
              </Opcao>
            ))}
          </div>
        </Bloco>

        <Bloco
          n="03"
          titulo="Vidro líquido"
          regra="Com a letra como está. O vidro só faz sentido sobre a imagem da hero; no cartão claro ele quase some, e aparece aqui para mostrar isso.">
          <div className={s.grade2}>
            {EFEITOS.slice(2).map((e) => (
              <Opcao key={e.id} letra={e.letra} nome={e.nome} nota={e.nota}>
                <Cenas letra="atual" efeito={e.id} />
              </Opcao>
            ))}
          </div>
        </Bloco>
      </main>
    </div>
  );
}

/* ──────────────────────────── as peças ──────────────────────────── */

function Cenas({ letra, efeito }: { letra: Letra; efeito: Efeito }) {
  return (
    <div className={r.sistema}>
      <p className={r.onde}>Na hero</p>
      <div className={r.cena}>
        <Principal letra={letra} efeito={efeito}>
          Solicitar orçamento
        </Principal>
        <Secundario letra={letra} efeito={efeito}>
          Ver investimento
        </Secundario>
      </div>
      <p className={r.onde}>No cartão claro</p>
      <div className={r.papel}>
        <Principal letra={letra} efeito={efeito} sobre="claro">
          Quero um site institucional
        </Principal>
      </div>
    </div>
  );
}

/** A primária da landing (mesmas classes), sem medição. */
function Principal({
  letra,
  efeito,
  sobre = "escuro",
  children,
}: {
  letra: Letra;
  efeito: Efeito;
  sobre?: "escuro" | "claro";
  children: ReactNode;
}) {
  const neon = efeito === "neon-fio" || efeito === "neon-vazado";
  return (
    <a
      href="#"
      onClick={nada}
      className={`${a.acao} ${a.primaria} ${r.v}`}
      data-sobre={sobre}
      data-letra={letra}
      data-efeito={efeito}>
      <WhatsAppIcon size={18} />
      <span className={a.texto}>{children}</span>
      {neon ? (
        <>
          <span className={r.tubo} aria-hidden>
            <span className={r.tuboAnel} />
          </span>
          <span className={r.halo} aria-hidden>
            <span className={a.canto} />
          </span>
        </>
      ) : (
        <span className={a.canto} aria-hidden />
      )}
    </a>
  );
}

/** A secundária da landing (mesmas classes), sem medição. */
function Secundario({ letra, efeito, children }: { letra: Letra; efeito: Efeito; children: ReactNode }) {
  return (
    <a href="#" onClick={nada} className={`${a.acao} ${a.secundaria} ${r.v}`} data-letra={letra} data-efeito={efeito}>
      <span className={a.texto}>{children}</span>
      <svg className={a.seta} data-seta="baixo" viewBox="0 0 10 10" width="10" height="10" aria-hidden focusable="false">
        <path d="M5 0v9M1 5l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.25" />
      </svg>
    </a>
  );
}
