"use client";

import { useState } from "react";
import { HERO } from "@/data/criacaoDeSites";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import a from "@/components/lp/acoes/acoes.module.css";
import s from "./acoes-r11.module.css";

const formas = ["Inteira", "Bicolor", "Contorno"];
const letras = ["Satoshi original", "Satoshi em caixa alta", "Panchang em caixa alta"];

function Fenda({ tipo, tipografia }: { tipo: number; tipografia: boolean }) {
  return (
    <span className={s.fenda} data-tipo={tipografia ? 1 : tipo} data-letra={tipografia ? tipo : undefined}>
      <span><WhatsAppIcon size={20} /></span>
      <span>{HERO.cta}</span>
    </span>
  );
}

export function AcoesLabR11({ tipografia = false }: { tipografia?: boolean }) {
  const versoes = tipografia ? letras : formas;
  const [tipo, escolher] = useState(tipografia ? 2 : 1);
  const [atual, comparar] = useState(false);
  const [alta, alternar] = useState(false);

  return (
    <main className={s.lab} data-alta={alta}>
      <header>
        <a href={tipografia ? "?rodada=11" : "?rodada=10"}>← Rodada {tipografia ? 11 : 10}</a>
        <h1>{tipografia ? "12 / Bicolor" : "11 / Fenda"}</h1>
        {!tipografia && <button aria-pressed={alta} onClick={() => alternar(!alta)}>Caixa alta</button>}
      </header>
      <section className={s.cena} aria-label="Prévia da abertura">
        <p>{HERO.eyebrow}</p>
        <h2>{HERO.headline}</h2>
        <div className={s.par}>
          {atual ? (
            <button className={a.acao + " " + a.bicolor} data-sobre="escuro">
              <span className={a.simbolo}><WhatsAppIcon size={20} /></span>
              <span className={a.texto}>{HERO.cta}</span>
            </button>
          ) : (
            <button><Fenda tipo={tipo} tipografia={tipografia} /></button>
          )}
          <button className={a.acao + " " + a.secundaria}>
            <span className={a.texto}>Ver investimento</span>
            <svg className={a.seta} data-seta="baixo" viewBox="0 0 10 9" width="9" height="8" aria-hidden>
              <path d="M0 0h10L5 8.66z" fill="currentColor" />
            </svg>
          </button>
        </div>
      </section>
      <div className={s.barra}>
        <p aria-live="polite">{atual ? "Botão da landing" : tipografia ? versoes[tipo] : "Fenda / " + versoes[tipo]}</p>
        <button onClick={() => comparar(!atual)}>{atual ? "Voltar à Fenda" : "Ver botão atual"}</button>
      </div>
      <div className={s.grade}>
        {versoes.map((nome, i) => (
          <button key={nome} aria-label={nome} aria-pressed={!atual && tipo === i}
            onClick={() => { escolher(i); comparar(false); }}>
            <span>0{i+1} / {nome}</span>
            <Fenda tipo={i} tipografia={tipografia} />
          </button>
        ))}
      </div>
    </main>
  );
}
