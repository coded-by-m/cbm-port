"use client";

import { useEffect, useState, useRef } from "react";
import { AcaoWhatsApp } from "@/components/lp/acoes/Acoes";
import { CONSENT_EVENT, getConsent } from "@/lib/analytics";
import s from "./barra.module.css";

/** O mesmo nome que a seção 08 dispara ao abrir e fechar o formulário. */
const EVENTO_FORMULARIO = "cbm:formulario";

/**
 * Barra de conversão do celular (2026-12-09). Só existe até 760px de largura:
 * no desktop não há barra nem botão flutuante.
 *
 * Base grafite, um único CTA vermelho de largura inteira, canto reto — a
 * primária do sistema de ações, não o círculo verde de sempre.
 *
 * QUANDO APARECE. Cinco condições, todas precisam ser verdadeiras:
 *   1. o CTA da hero já saiu da tela por cima (enquanto ele está visível, a
 *      barra seria a mesma ação duas vezes);
 *   2. o encerramento (`#orcamento`, que inclui o rodapé) não está na tela —
 *      lá a conversão é o bloco grande, e o rodapé fica livre;
 *   3. o formulário secundário está fechado;
 *   4. nenhum campo de texto tem foco (teclado virtual aberto);
 *   5. a decisão de cookies já foi tomada — a faixa de consentimento ocupa o
 *      mesmo canto, e as duas não se empilham.
 *
 * Dois IntersectionObserver e nenhum listener de rolagem. `position: fixed`,
 * então não empurra nada (CLS zero). Escondida, sai da tabulação e do leitor
 * de tela (`visibility: hidden`). Entra e sai deslizando 280ms; com movimento
 * reduzido, troca sem deslizar. Nada pulsa.
 */
export function BarraMobile({
  heroCta = '[data-cm-cta="lp-hero"]',
  fim = "#orcamento",
  children = "Solicitar orçamento",
  id = "lp-barra-mobile",
  busca,
}: {
  heroCta?: string;
  fim?: string;
  children?: string;
  /** `data-cm-cta` do botão: muda fora da landing (o case usa o próprio). */
  id?: string;
  /** Query de onde a campanha veio, se não for a desta página. */
  busca?: string | null;
}) {
  const [passouHero, setPassouHero] = useState(false);
  const [fimVisivel, setFimVisivel] = useState(false);
  const [formAberto, setFormAberto] = useState(false);
  const [digitando, setDigitando] = useState(false);
  const [semDecisao, setSemDecisao] = useState(true);

  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const alvoHero = document.querySelector(heroCta);
    const alvoFim = document.querySelector(fim);
    const observadores: IntersectionObserver[] = [];

    if (alvoHero) {
      const io = new IntersectionObserver((lote) => {
        // O estado que vale é o do registro mais recente do lote.
        const e = lote[lote.length - 1];
        // Fora da tela POR CIMA: a pessoa passou por ele. Fora por baixo
        // (ainda não chegou) não conta.
        setPassouHero(!e.isIntersecting && e.boundingClientRect.bottom <= 0);
      });
      io.observe(alvoHero);
      observadores.push(io);
    }
    if (alvoFim) {
      const io = new IntersectionObserver((lote) => setFimVisivel(lote[lote.length - 1].isIntersecting));
      io.observe(alvoFim);
      observadores.push(io);
    }
    return () => observadores.forEach((io) => io.disconnect());
  }, [heroCta, fim]);

  useEffect(() => {
    const aoFormulario = (e: Event) =>
      setFormAberto(Boolean((e as CustomEvent<{ aberto: boolean }>).detail?.aberto));
    const ehCampo = (el: EventTarget | null) =>
      el instanceof HTMLElement &&
      (el.matches("textarea, select, [contenteditable='true']") ||
        (el instanceof HTMLInputElement && !["radio", "checkbox", "button", "submit"].includes(el.type)));
    const aoFocar = (e: FocusEvent) => ehCampo(e.target) && setDigitando(true);
    const aoSair = () => setDigitando(false);
    const aoConsentir = () => setSemDecisao(false);

    setSemDecisao(getConsent() === null);
    window.addEventListener(EVENTO_FORMULARIO, aoFormulario);
    window.addEventListener(CONSENT_EVENT, aoConsentir);
    document.addEventListener("focusin", aoFocar);
    document.addEventListener("focusout", aoSair);
    return () => {
      window.removeEventListener(EVENTO_FORMULARIO, aoFormulario);
      window.removeEventListener(CONSENT_EVENT, aoConsentir);
      document.removeEventListener("focusin", aoFocar);
      document.removeEventListener("focusout", aoSair);
    };
  }, []);

  const visivel = passouHero && !fimVisivel && !formAberto && !digitando && !semDecisao;
  const barra = useRef<HTMLDivElement>(null);

  /* Enquanto a barra está na tela, a rolagem reserva a altura dela: um
     elemento que recebe foco pelo teclado para ACIMA da barra, nunca atrás
     (WCAG 2.4.11). Só no celular — no desktop a barra não existe. */
  useEffect(() => {
    const raiz = document.documentElement;
    const altura = barra.current?.offsetHeight ?? 0;
    if (visivel && altura > 0) raiz.style.scrollPaddingBottom = `${altura + 12}px`;
    else raiz.style.removeProperty("scroll-padding-bottom");
    return () => {
      raiz.style.removeProperty("scroll-padding-bottom");
    };
  }, [visivel]);

  return (
    <div ref={barra} className={s.barra} data-visivel={visivel || undefined} aria-hidden={!visivel} data-barra-mobile="">
      <AcaoWhatsApp id={id} lugar="sticky_mobile" canal busca={busca} className={s.botao}>
        {children}
      </AcaoWhatsApp>
    </div>
  );
}
