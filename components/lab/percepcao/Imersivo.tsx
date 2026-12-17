"use client";

import { memo, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { AcaoWhatsApp } from "@/components/lp/acoes/Acoes";
import { COPY } from "./dados";
import { NexaConvencional } from "./nexa/NexaConvencional";
import { NexaEstrategico } from "./nexa/NexaEstrategico";
import s from "./imersivo.module.css";

const trechos = [
  ["Abertura", "O que a empresa faz?", "Na versão estratégica, a promessa ganha espaço próprio. A foto mostra a estrutura metálica sem disputar a leitura com o título."],
  ["Empresa", "Por que confiar?", "Os anos de experiência, a área da fábrica e as obras entregues aparecem junto da história da empresa. Os números dão contexto ao que você acabou de ler."],
  ["Serviços", "Onde encontrar o que preciso?", "Compare os cartões com a lista de serviços. Na lista, os nomes ficam alinhados e você pode percorrê-los antes de ler os detalhes."],
] as const;

const vistas = [[100, "Estratégica"], [50, "Comparar"], [0, "Convencional"]] as const;
const inerte = { inert: "" } as unknown as Record<string, never>;

const Telas = memo(function Telas({ trecho }: { trecho: number }) {
  const palco = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = palco.current;
    if (!el) return;
    const medir = () => {
      const largura = el.clientWidth < 600 ? 960 : 1280;
      const escala = el.clientWidth / largura;
      el.style.setProperty("--largura", largura + "px");
      el.style.setProperty("--escala", String(escala));
      // Alinha seções equivalentes mesmo quando os dois sites têm alturas diferentes.
      el.querySelectorAll<HTMLElement>("[data-tela]").forEach(tela => {
        const empresa = tela.querySelector<HTMLElement>('[data-marca="respiro"]');
        const inicio = trecho === 1 ? empresa : trecho === 2 ? empresa?.nextElementSibling : null;
        const limite = Math.max(0, tela.scrollHeight - el.clientHeight / escala);
        tela.style.top = -Math.min(inicio instanceof HTMLElement ? inicio.offsetTop : 0, limite) * escala + "px";
      });
    };
    medir();
    const observer = new ResizeObserver(medir);
    observer.observe(el);
    el.querySelectorAll("[data-tela]").forEach(tela => observer.observe(tela));
    return () => observer.disconnect();
  }, [trecho]);

  return (
    <div ref={palco} className={s.telas} aria-hidden {...inerte}>
      <div data-tela=""><NexaEstrategico /></div>
      <div className={s.recorte}><div data-tela=""><NexaConvencional /></div></div>
    </div>
  );
});

export function Imersivo() {
  const [pos, dividir] = useState(50);
  const [trecho, mostrar] = useState(0);
  return (
    <section className={s.secao} data-cm-ignore="">
      <header className={s.cabeca}>
        <div>
          <p className={s.rotulo}>{COPY.eyebrow}</p>
          <h1>Seu site transmite o valor que sua empresa entrega?</h1>
        </div>
        <p>A Nexa Engenharia é uma empresa fictícia. Mantivemos as fotos, os textos e a marca. Arraste a divisão para ver o que muda com o design.</p>
      </header>

      <div className={s.vistas} role="group" aria-label="Visualização">
        {vistas.map(([valor, nome]) => (
          <button key={nome} aria-pressed={pos === valor} onClick={() => dividir(valor)}>{nome}</button>
        ))}
      </div>
      <div className={s.palco} style={{ "--pos": pos + "%" } as CSSProperties} data-nosnippet="">
        <Telas trecho={trecho} />
        <input type="range" min="0" max="100" value={pos} onChange={e => dividir(e.target.valueAsNumber)}
          aria-label="Comparar sites. Estratégica à esquerda e convencional à direita"
          aria-valuetext={pos + "% estratégica e " + (100 - pos) + "% convencional"} />
        <span className={s.divisor} aria-hidden />
        <span className={s.alca} aria-hidden>
          <svg viewBox="0 0 26 14" width="26" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M8 1 2 7l6 6M18 1l6 6-6 6" />
          </svg>
        </span>
      </div>

      <div className={s.leitura}>
        <div className={s.trechos} role="group" aria-label="Trecho do site">
          {trechos.map(([nome], i) => (
            <button key={nome} aria-pressed={trecho === i} onClick={() => mostrar(i)}>{nome}</button>
          ))}
        </div>
        <div aria-live="polite">
          <h2>{trechos[trecho][1]}</h2>
          <p>{trechos[trecho][2]}</p>
        </div>
      </div>
      <footer className={s.pe}>
        <h2>O que seu cliente percebe ao entrar no seu site?</h2>
        <AcaoWhatsApp id="lab-percepcao-imersivo" mensagem="redesign" servico="redesign">{COPY.cta}</AcaoWhatsApp>
      </footer>
    </section>
  );
}
