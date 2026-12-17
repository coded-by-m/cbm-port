"use client";

import { useState } from "react";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import a from "@/components/lp/acoes/acoes.module.css";
import s from "./acoes-r10.module.css";

const estudos = [
  ["dobra", "Dobra", "O canto de papel se abre e revela o verso vermelho."],
  ["tecla", "Tecla", "A base escura dá altura à tecla e desaparece ao pressionar."],
  ["orbita", "Órbita", "O ícone desliza para fora da cápsula, ainda ligado ao texto."],
  ["trilho", "Trilho", "A linha avança até a seta e deixa o fundo livre."],
  ["chapa", "Chapa", "A luz corre pela superfície de alumínio escovado."],
  ["fenda", "Fenda", "O corte diagonal se alarga entre o símbolo e o texto."],
] as const;

export function AcoesLabR10() {
  const [ativo, selecionar] = useState(0);
  const [claro, trocar] = useState(false);
  const [longo, mudar] = useState(false);
  const texto = longo ? "Quero um site institucional" : "Solicitar orçamento";

  return (
    <main className={s.lab} data-claro={claro}>
      <div className={s.wrap}>
        <header>
          <span>CBM / Laboratório / 10</span>
          <a href="?rodada=9">Rodada anterior ↗</a>
        </header>
        <div className={s.barra}>
          <h1>Botões<span>.</span></h1>
          <div className={s.controles}>
            <button aria-pressed={longo} onClick={() => mudar(!longo)}>Texto longo</button>
            <button aria-pressed={claro} onClick={() => trocar(!claro)}>Fundo claro</button>
          </div>
        </div>
        <p>Escolha um botão para comparar com o atual. Os cliques ficam no laboratório.</p>
        <div className={s.grade}>
          {estudos.map(([id, nome], i) => (
            <div key={id} className={s.amostra} data-ativo={ativo === i}>
              <span id={id}>0{i + 1} / {nome}</span>
              <button className={s.botao} data-tipo={id} aria-describedby={id}
                aria-pressed={ativo === i} onClick={() => selecionar(i)}>
                <i><WhatsAppIcon size={19} /></i>
                <span>{texto}</span>
              </button>
            </div>
          ))}
        </div>
        <section className={s.comparar} aria-label="Comparação">
          <div aria-live="polite">
            <h2>0{ativo + 1} / {estudos[ativo][1]}</h2>
            <p>{estudos[ativo][2]}</p>
          </div>
          <div className={s.par}>
            <div><span>Atual</span>
              <button className={a.acao + " " + a.bicolor} data-sobre={claro ? "claro" : "escuro"}>
                <span className={a.simbolo}><WhatsAppIcon size={20} /></span>
                <span className={a.texto}>{texto}</span>
              </button>
            </div>
            <div><span>{estudos[ativo][1]}</span>
              <button className={s.botao} data-tipo={estudos[ativo][0]}>
                <i><WhatsAppIcon size={19} /></i>
                <span>{texto}</span>
              </button>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
