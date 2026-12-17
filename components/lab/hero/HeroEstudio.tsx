"use client";

import { useState } from "react";
import { LogoMark } from "@/components/ui/LogoMark";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { SetaDiagonal, useWhatsAppHref } from "@/components/lp/acoes/Acoes";
import { HERO, LANDING_PATH } from "@/data/criacaoDeSites";
import { CURADOS, procedencia, type Peca } from "../vitrine/data";
import s from "./hero-estudio.module.css";

type Versao = "sinal" | "editorial" | "fachada";
const titulos = {
  sinal: <>Seu site em<br />outro nível<span>.</span></>,
  editorial: <>Um site à altura <em>da sua empresa.</em></>,
  fachada: <>Sites que<br />ficam na<br />memória.</>,
};

/* No laboratório as âncoras ficam na landing, fora desta página. */
const destino = (hash: string) => LANDING_PATH + hash;
const subtitulo = HERO.sub.replace(/(\d+) dias úteis/, "$1\u00a0dias\u00a0úteis").replace("R$ ", "R$\u00a0");

function Contato({ topo = false }: { topo?: boolean }) {
  const href = useWhatsAppHref();
  const id = topo ? "lp-header" : "lp-hero";
  const label = topo ? "Falar no WhatsApp" : HERO.cta;
  return (
    <a
      className={topo ? s.contato : s.orcamento}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      data-cm-role="whatsapp"
      data-cm-id={id}
      data-cm-cta={id}
      data-cm-place={topo ? "header" : "hero"}
      data-cm-label={label}
    >
      {!topo && <WhatsAppIcon size={20} />}
      {label}
      {topo && <SetaDiagonal className={s.diagonal} />}
      <span className="sr-only">{!topo && " pelo WhatsApp"} (abre em nova aba)</span>
    </a>
  );
}

function Topo({ claro }: { claro: boolean }) {
  return (
    <header className={s.topo} role="banner">
      <a href="/" className={s.marca} aria-label="Coded by M, página inicial">
        <LogoMark size={28} ink={claro ? "currentColor" : undefined} /> Coded by M
      </a>
      <nav aria-label="Criação de sites">
        <a href={destino(HERO.terciario.href)} data-cm-cta={HERO.terciario.id}>Projetos</a>
        <a href={destino("#processo")}>Processo</a>
        <a href={destino("#perguntas")}>Perguntas</a>
      </nav>
      <Contato topo />
    </header>
  );
}

function Quadro({ p }: { p: Peca }) {
  return (
    // As três capturas já têm versões em WebP na pasta de cada projeto.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className={s.quadro}
      src={p.quadro}
      srcSet={p.quadro2x ? `${p.quadro} 1440w, ${p.quadro2x} 2880w` : undefined}
      sizes="(max-width: 800px) 92vw, 48vw"
      width={1440}
      height={900}
      alt=""
      draggable={false}
    />
  );
}

function Galeria() {
  return (
    <div className={s.galeria}>
      {CURADOS.map((p) => (
        <a key={p.slug} href={p.href} className={s.folha}>
          <div className={s.ficha}>
            <strong>{p.nome}</strong>
            <span>{procedencia(p)}</span>
            <SetaDiagonal className={s.diagonal} />
          </div>
          <Quadro p={p} />
        </a>
      ))}
    </div>
  );
}

function Cena({ tv }: { tv: boolean }) {
  const [indice, selecionar] = useState(0);
  const p = CURADOS[indice];
  const trocar = (passo: number) => selecionar((atual) => (atual + passo + CURADOS.length) % CURADOS.length);

  return (
    <>
      <div className={s.palco}>
        {/* A moldura faz parte da fotografia. A tela é um link independente. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className={s.foto}
          src={tv ? "/lab/hero/sinal.webp" : "/lab/hero/fachada.webp"}
          width={tv ? 1254 : 1672}
          height={tv ? 1254 : 941}
          fetchPriority="high"
          alt=""
        />
        <a className={s.tela} href={p.href} aria-label={`Ver projeto ${p.nome}, ${procedencia(p)}`}>
          <Quadro key={p.slug} p={p} />
        </a>
      </div>
      <div className={s.rodape}>
        <div className={s.local}>
          <svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="1.4" aria-hidden>
            <circle cx="12" cy="12" r="10" />
            <ellipse cx="12" cy="12" rx="4.6" ry="10" />
            <path d="M2 12h20M4 6.5q8 3 16 0M4 17.5q8-3 16 0" />
          </svg>
          {HERO.place}
        </div>
        <div className={s.seletor} role="group" aria-label="Projetos em exibição">
          <div className={s.projeto} aria-live="polite" aria-atomic="true">
            <strong>{p.nome}</strong>
            <span>{procedencia(p)}</span>
          </div>
          {[-1, 1].map((passo) => (
            <button
              type="button"
              key={passo}
              onClick={() => trocar(passo)}
              aria-label={passo === 1 ? "Próximo projeto" : "Projeto anterior"}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
                <path d="M3 12h18m-8-8 8 8-8 8" />
              </svg>
            </button>
          ))}
        </div>
      </div>
    </>
  );
}

export function HeroEstudio({ versao, estatico }: { versao: Versao; estatico: boolean }) {
  const editorial = versao === "editorial";
  return (
    <section
      className={`${s.hero} ${s[versao]}`}
      aria-labelledby="hero-titulo"
      data-cm-section="hero"
      data-estatico={estatico || undefined}
    >
      <Topo claro={editorial} />
      <div className={s.chamada}>
        <h1 id="hero-titulo">{titulos[versao]}</h1>
        <p>{subtitulo}</p>
        <div className={s.acoes}>
          <Contato />
          <a className={s.preco} href={destino(HERO.secundario.href)} data-cm-cta={HERO.secundario.id}>
            {HERO.secundario.label}
            <svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" fill="none" aria-hidden>
              <path d="M12 3v17m-7-7 7 7 7-7" />
            </svg>
          </a>
        </div>
      </div>
      {editorial ? <Galeria /> : <Cena tv={versao === "sinal"} />}
    </section>
  );
}
