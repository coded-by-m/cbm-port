"use client";

import { useState } from "react";
import { HERO } from "@/data/criacaoDeSites";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { SetaNavegacao } from "@/components/lp/acoes/Acoes";
import a from "@/components/lp/acoes/acoes.module.css";
import hero from "@/components/lab/hero/hero-cena.module.css";
import s from "./acoes-r13.module.css";

const secundarias = ["Fenda vazada", "Ponta sólida", "Linha"];

export function AcoesLabR13({ terciario = false }: { terciario?: boolean }) {
  const opcoes = terciario ? ["Diagonal", "Sublinhado", "Ponta aberta"] : secundarias;
  const [claro, trocar] = useState(false);
  const [rota, navegar] = useState(false);
  const sobre = claro ? "claro" : "escuro";

  return (
    <main className={s.lab} data-sobre={sobre}>
      <header>
        <a href={terciario ? "?rodada=13" : "?rodada=12"}>← Rodada {terciario ? 13 : 12}</a>
        <h1>{terciario ? "14 / Conhecer projetos" : "13 / Botão secundário"}</h1>
        <div>
          <button aria-pressed={claro} onClick={() => trocar(!claro)}>Fundo claro</button>
          {!terciario && <button aria-pressed={rota} onClick={() => navegar(!rota)}>Ver projetos</button>}
        </div>
      </header>
      {opcoes.map((nome, i) => (
        <section key={nome} data-opcao={terciario ? undefined : i} data-atalho={terciario ? i : undefined}>
          <h2>0{i + 1} / {nome}</h2>
          <div>
            <button className={a.acao + " " + a.bicolor} data-sobre={sobre}>
              <span className={a.simbolo}><WhatsAppIcon size={20} /></span>
              <span className={a.texto}>{HERO.cta}</span>
            </button>
            <button className={a.acao + " " + a.explorar} data-sobre={sobre}>
              <span className={a.rotulo}>{rota ? "Ver todos os projetos" : HERO.secundario.label}</span>
              <span className={a.ponta}><SetaNavegacao seta={rota ? "direita" : "baixo"} /></span>
            </button>
            {terciario && (
              <button className={hero.atalho}>
                <span>{HERO.terciario.label}</span>
                <SetaNavegacao seta="baixo" />
              </button>
            )}
          </div>
        </section>
      ))}
    </main>
  );
}
