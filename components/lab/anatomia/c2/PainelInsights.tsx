"use client";

import { useRef, useState } from "react";
import { INSIGHTS_TELAS, INSIGHTS_TELA } from "../dados";
import s from "./painel-insights.module.css";

// Recorte das capturas de 06/12/2026. O funil conta sessões, não eventos.
const visitas = 3280;
const comClique = 304;
const canais = [
  ["Busca paga", 1960],
  ["Direto", 806],
  ["Busca orgânica", 327],
  ["Demais canais", visitas - 1960 - 806 - 327],
] as const;
const funil = [
  ["Chegaram ao site", visitas],
  ["Se interessaram", 1361],
  ["Clicaram no WhatsApp", comClique],
] as const;
const numero = new Intl.NumberFormat("pt-BR");
const percentual = new Intl.NumberFormat("pt-BR", { style: "percent", maximumFractionDigits: 1 });
const secoes = [
  { nome: "Visitas", valor: numero.format(visitas), titulo: "Visitas em 90 dias",
    texto: "Veja quantas visitas avançaram até o clique no WhatsApp. Uma pessoa pode visitar o site mais de uma vez." },
  { nome: "Origem", valor: percentual.format(canais[0][1] / visitas), titulo: "das visitas vieram da busca paga",
    texto: "A busca orgânica trouxe 327 visitas. Em 57 delas, houve um clique no WhatsApp." },
  { nome: "WhatsApp", valor: "341", titulo: "Cliques no WhatsApp",
    texto: "Houve cliques em 304 visitas. Como uma visita pode gerar mais de um clique, o total de cliques é maior." },
];

export function PainelInsights() {
  const [indice, selecionar] = useState(0);
  const [zoom, ampliar] = useState(false);
  const imagem = useRef<HTMLDivElement>(null);
  const dialogo = useRef<HTMLDialogElement>(null);
  const tela = INSIGHTS_TELAS[indice];
  const item = secoes[indice];
  const taxa = comClique / visitas;

  function alternarZoom() {
    ampliar(!zoom);
    requestAnimationFrame(() => {
      const quadro = imagem.current;
      if (!quadro) return;
      const escala = quadro.scrollWidth / INSIGHTS_TELA.width;
      quadro.scrollTo(zoom ? 0 : tela.foco.x * escala, zoom ? 0 : tela.foco.y * escala);
    });
  }

  return (
    <div className={s.bloco} data-nosnippet="">
      <div className={s.painel}>
        <div className={s.topo}>
          <div role="group" aria-label="Métrica do Coded Insights" className={s.opcoes}>
            {secoes.map(({ nome }, i) => (
              <button key={nome} type="button" aria-pressed={i === indice} onClick={() => selecionar(i)}>
                {nome}
              </button>
            ))}
          </div>
          <p>7 set. a 5 dez. de 2026</p>
        </div>

        <div className={s.corpo} aria-live="polite" aria-atomic="true">
          <div className={s.resumo}>
            <h4><strong>{item.valor}</strong> {item.titulo}</h4>
            <p>{item.texto}</p>
          </div>
          {indice === 2 ? (
            <div className={s.taxa}>
              <strong style={{ background: "conic-gradient(var(--sinal) " + taxa * 100 + "%, #454545 0)" }}>
                <span>{percentual.format(taxa)}</span>
              </strong>
              <p>Em <b>304 de 3.280 visitas</b>, alguém clicou no botão do WhatsApp.</p>
            </div>
          ) : (
            <dl className={s.barras}>
              {(indice === 0 ? funil : canais).map(([nome, n]) => (
                <div key={nome}>
                  <dt>{nome}</dt>
                  <dd>
                    <b>{numero.format(n)}</b> {percentual.format(n / visitas)}
                    <span aria-hidden><i style={{ width: (100 * n / visitas) + "%" }} /></span>
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </div>

        <div className={s.base}>
          <p>Dados reais de um cliente · 90 dias</p>
          <button type="button" onClick={() => dialogo.current?.showModal()}>
            Ver painel original
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
              <path d="M1 6V1h5m4 0h5v5m0 4v5h-5m-4 0H1v-5" />
            </svg>
          </button>
        </div>
      </div>
      <p className={s.nota}>Captura de 06/12/2026 com nome e domínio ocultos. O período inclui testes do lançamento. Cliques no WhatsApp indicam intenção de contato e não confirmam conversas, leads ou contratos.</p>

      <dialog ref={dialogo} className={s.dialogo} aria-label="Painel original do Coded Insights" onClose={() => ampliar(false)}>
        <header>
          <strong>{tela.rotulo}</strong>
          <button type="button" onClick={alternarZoom}>{zoom ? "Ajustar" : "Ampliar"}</button>
          <button type="button" onClick={() => dialogo.current?.close()}>Fechar</button>
        </header>
        <div ref={imagem} className={s.imagem} data-zoom={zoom} tabIndex={0} role="group" aria-label="Captura do painel">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={tela.src} alt={tela.alt} width={INSIGHTS_TELA.width} height={INSIGHTS_TELA.height} loading="lazy" />
        </div>
      </dialog>
    </div>
  );
}
