"use client";

import { useState } from "react";
import Link from "next/link";
import { AcaoWhatsApp } from "@/components/lp/acoes/Acoes";
import { PRAZO } from "@/components/lab/perguntas/dados";
import { PUBLIC_PRICE, PUBLIC_SCOPE } from "@/data/servicePages";
import { ofertas, type Oferta } from "./ofertas";
import s from "./exemplos.module.css";

export function SeletorProjeto({ lab, limpo, inicial = "institucional" }: { lab?: Oferta["id"]; limpo?: boolean; inicial?: Oferta["id"] }) {
  const [tipo, selecionar] = useState<Oferta["id"]>(inicial);
  const item = ofertas.find(o => o.id === (lab ?? tipo)) ?? ofertas[0];
  return <>
    <p className={s.instrucao}>Selecione um formato e veja um exemplo.</p>
    <div className={s.escolha} role="group" aria-label="Objetivo do projeto">
      {ofertas.map(o => {
        const rotulo = <>
          <b>{o.nome}</b>
          <span>{o.escolha}</span>
          <span className={s.escopo}>{PUBLIC_SCOPE[o.id]}</span>
          <span className={s.custo}>a partir de <strong>{PUBLIC_PRICE[o.id].display}</strong></span>
          <span>Cerca de {PRAZO[o.id]}</span>
        </>;
        return lab ? (
          <Link key={o.id} scroll={false} aria-current={o === item ? "page" : undefined}
            href={`?v=03&tipo=${o.id}${limpo ? "&clean=1" : ""}`}>{rotulo}</Link>
        ) : (
          <button key={o.id} type="button" id={`investimento-${o.id}`} aria-pressed={o === item}
            aria-controls="investimento-exemplo" onClick={() => selecionar(o.id)}>{rotulo}</button>
        );
      })}
    </div>
    <article className={s.exemplo} id="investimento-exemplo">
      <figure>
        {/* A de 1440px só em tela grande, onde a moldura passa de 720px. */}
        <picture>
        <source media="(min-width: 2000px)" srcSet={`/cases/${item.pasta}/desktop-top.webp`} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img loading="lazy" decoding="async" width="720" height="450" src={`/cases/${item.pasta}/desktop-top-720.webp`} alt={`Página inicial de ${item.cliente}`} />
        </picture>
        <figcaption>{item.cliente} · {item.nome}</figcaption>
      </figure>
      <div aria-live="polite">
        <h3>{item.caminho}</h3>
        <p>{item.caso}</p>
        <AcaoWhatsApp
          className={s.acao}
          id={`${lab ? "lab" : "lp"}-investimento-${item.id}`}
          lugar={lab ? "section" : item.id === "institucional" ? "investimento_institucional" : "investimento_lp"}
          mensagem={item.id}
          servico={item.id}
        >
          {item.id === "institucional" ? "Orçar meu site" : "Orçar landing page"}
        </AcaoWhatsApp>
      </div>
    </article>
  </>;
}
