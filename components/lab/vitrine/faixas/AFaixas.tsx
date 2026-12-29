"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from "react";
import { AcaoExplorar, AcaoWhatsApp, SetaNavegacao } from "@/components/lp/acoes/Acoes";
import { COPY, PECAS, procedencia, type Peca } from "../data";
import { palavraDe } from "../monumental/muro";
import m from "../monumental/monumental.module.css";
import s from "./faixas.module.css";

/**
 * Direção 6 — FAIXAS (rascunho dele, 2026-12-10): a Monumental apertada.
 *
 * A seção tinha 4,2 telas no desktop (25% da página), um palco inteiro por
 * projeto. Aqui quatro projetos (ver `FAIXAS`) viram faixas empilhadas num bloco de altura
 * FIXA: nome em display de um lado, a janela do site do outro, alternando
 * como na Monumental. Uma faixa está sempre aberta (a primeira, a Machado, de início);
 * o mouse abre outra, e ela cresce enquanto as demais encolhem na mesma
 * medida — nada abaixo da seção se mexe.
 *
 * Fechada, a janela mostra uma fatia do alto do site, em P&B; aberta, o
 * computador inteiro, o celular e a legenda, em cor.
 *
 * Mouse: abre com 120 ms de atraso, para o caminho até a última faixa não
 * piscar a segunda. Sem laço: com as outras fechadas, a área da faixa aberta
 * sempre contém a área que ela tinha fechada, então ela não "foge" do mouse.
 * Toque e teclado: abrem no toque e no foco. Celular: acordeão em coluna,
 * altura livre. Movimento reduzido e `?static=1`: troca sem animação.
 */

const COM_LEVES = new Set(["nord-arch", "machado", "stige", "zion-guinchos", "valdete-costuras", "forgescan"]);

/**
 * Uma faixa pode apontar para fora: a Zion não tem case no site, então o
 * botão leva ao site no ar, em outra aba (a landing fica aberta atrás).
 */
type PecaFaixa = Peca & { externo?: boolean };

/**
 * A curadoria das faixas (decisão dele, 2026-12-10): cliente real primeiro,
 * quatro faixas, três clientes no ar e um estudo. A Machado abre aberta
 * porque muita gente só vê a faixa que já vem aberta.
 *
 * A Zion não está em `data/cases.ts` (não tem case): entra aqui, com as duas
 * telas da MESMA captura de 2026-12-04 (`landing-media/sites/zion-guinchos`).
 */
const ZION: PecaFaixa = {
  slug: "zion-guinchos",
  index: "",
  nome: "Zion Guinchos",
  tipo: "Landing Page",
  setor: "Guincho 24h",
  ano: "2026",
  site: "zionguinchos.com.br",
  conceito: false,
  quadro: "/cases/zion-guinchos/desktop-top.webp",
  quadro2x: "/cases/zion-guinchos/desktop-top@2x.webp",
  celular: "/cases/zion-guinchos/mobile-top@2x.webp",
  linha:
    "Guincho 24 horas em Palhoça, São José e Florianópolis. Uma landing page feita para quem precisa de atendimento agora.",
  href: "https://zionguinchos.com.br",
  externo: true,
};

const LINHAS: Record<string, string> = {
  "valdete-costuras":
    "Ateliê de costura em Palhoça: ajustes, consertos e uniformes, com a voz de quem atende pessoalmente, do recado no WhatsApp à peça pronta.",
};

const doSite = (slug: string): PecaFaixa | undefined => {
  const p = PECAS.find((x) => x.slug === slug);
  return p && { ...p, linha: p.linha ?? LINHAS[slug] };
};

const FAIXAS: PecaFaixa[] = [
  doSite("machado-plataformas"),
  doSite("nord-arch"),
  ZION,
  doSite("valdete-costuras"),
].filter((p): p is PecaFaixa => Boolean(p));

/** O resto do portfólio, sem repetir as faixas. */
const RESTO = PECAS.filter((p) => !FAIXAS.some((f) => f.slug === p.slug));
const GRUPOS = [
  { titulo: "Clientes", itens: RESTO.filter((p) => !p.conceito) },
  { titulo: "Estudos conceituais", itens: RESTO.filter((p) => p.conceito) },
].filter(({ itens }) => itens.length);
const pastaDe = (caminho: string) => caminho.split("/").slice(-2, -1)[0];

/* `inert` como atributo vazio: o React 18 só serializa a forma em string. */
const INERTE = { inert: "" } as unknown as Record<string, never>;

const ATRASO = 120;

function Faixa({
  p,
  i,
  aberta,
  abrir,
  aoEntrar,
  aoSair,
  guardar,
}: {
  p: PecaFaixa;
  i: number;
  aberta: boolean;
  abrir: (i: number) => void;
  guardar: (i: number, el: HTMLElement | null) => void;
  aoEntrar: (i: number, e: PointerEvent) => void;
  aoSair: (i: number) => void;
}) {
  const titulo = `faixa-${p.slug}`;
  const painel = `faixa-${p.slug}-detalhe`;
  const leve = COM_LEVES.has(pastaDe(p.quadro));
  const quadros = [
    leve && `${p.quadro.replace(/\.webp$/, "-720.webp")} 720w`,
    (leve || p.quadro2x) && `${p.quadro} 1440w`,
    p.quadro2x && `${p.quadro2x} 2880w`,
  ].filter(Boolean);

  return (
    <article
      ref={(el) => guardar(i, el)}
      className={s.faixa}
      data-aberta={aberta || undefined}
      data-lado={i % 2 ? "midia-esquerda" : "midia-direita"}
      aria-labelledby={titulo}
      onPointerEnter={(e) => aoEntrar(i, e)}
      onPointerLeave={() => aoSair(i)}
      /* Toque ou clique em qualquer ponto de uma faixa fechada a abre. */
      onClick={() => abrir(i)}
    >
      <div className={s.texto}>
        <h3 id={titulo} className={s.titulo}>
          <button
            type="button"
            className={s.gatilho}
            aria-expanded={aberta}
            aria-disabled={aberta}
            aria-controls={painel}
            onFocus={() => abrir(i)}
          >
            <span className={s.numero} aria-hidden>{String(i + 1).padStart(2, "0")}</span>
            <span className={s.nome} aria-hidden>
              {palavraDe(p.nome)}
            </span>
            <span className={m.leitor}>{p.nome}</span>
          </button>
        </h3>

        <div id={painel} className={s.detalhe} {...(aberta ? {} : INERTE)}>
          <div className={s.detalheDentro}>
            <p className={`${m.rotulo} ${s.ficha}`}>
              <span className={`${m.indice} ${s.indice}`}>{String(i + 1).padStart(2, "0")}</span>
              {p.tipo} · {p.ano}
            </p>
            {p.linha && <p className={`${m.linha} ${s.descricao}`}>{p.linha}</p>}
            <p className={`${m.procedencia} ${s.origem}`}>{procedencia(p)}</p>
            <a
              className={`${m.ver} ${s.ver}`}
              href={p.href}
              data-cm-cta={`vitrine-ver-${p.slug}`}
              data-cm-portfolio={p.slug}
              {...(p.externo ? { target: "_blank", rel: "noopener" } : {})}
              onClick={(e) => e.stopPropagation()}
            >
              {p.externo ? "Ver site no ar" : "Ver projeto"}
              <SetaNavegacao seta="direita" className={s.seta} />
              <span className={m.leitor}>
                {" "}
                {p.nome}
                {p.externo && " (abre em outra aba)"}
              </span>
            </a>
          </div>
        </div>
      </div>

      <div className={s.midia}>
        <figure className={s.computador}>
          <img
            src={p.quadro}
            srcSet={quadros.length ? quadros.join(", ") : undefined}
            sizes="(max-width: 900px) 92vw, (min-width: 2000px) 920px, min(54vw, 700px)"
            width={1440}
            height={900}
            alt={`Primeira tela do site ${p.nome} no computador`}
            loading="lazy"
            decoding="async"
          />
        </figure>
        {p.celular && (
          <figure className={s.celular} aria-hidden={!aberta || undefined}>
            <img
              src={p.celular}
              srcSet={leve ? `${p.celular.replace("@2x", "")} 390w, ${p.celular} 780w` : undefined}
              sizes={leve ? "(max-width: 900px) 25vw, 120px" : undefined}
              width={780}
              height={1688}
              alt={`Primeira tela do site ${p.nome} no celular`}
              loading="lazy"
              decoding="async"
            />
          </figure>
        )}
        {!aberta && <span className={s.previa}>{procedencia(p)}</span>}
      </div>
    </article>
  );
}

export function AFaixas({
  estatico = false,
  secao = "vitrine-faixas",
}: {
  estatico?: boolean;
  /** O nome da seção na medição. */
  secao?: string;
}) {
  const [ativa, setAtiva] = useState(0);
  const sobre = useRef<number | null>(null);
  const relogio = useRef<number | undefined>(undefined);

  const faixas = useRef<(HTMLElement | null)[]>([]);
  const ancora = useRef<{ i: number; top: number } | null>(null);
  const guardar = useCallback((i: number, el: HTMLElement | null) => {
    faixas.current[i] = el;
  }, []);

  /* No celular (acordeão em coluna) a faixa aberta acima fecha na hora e
     empurraria a tocada para cima: guarda onde ela estava... */
  const abrir = useCallback((i: number) => {
    const el = faixas.current[i];
    if (el && window.matchMedia("(max-width: 900px)").matches) {
      ancora.current = { i, top: el.getBoundingClientRect().top };
    }
    setAtiva(i);
  }, []);

  /* ...e devolve a rolagem antes da pintura. No desktop a altura do bloco é
     fixa e não há o que compensar. */
  useLayoutEffect(() => {
    const a = ancora.current;
    ancora.current = null;
    const el = a && faixas.current[a.i];
    if (!a || !el) return;
    const delta = el.getBoundingClientRect().top - a.top;
    if (Math.abs(delta) > 1) window.scrollBy(0, delta);
  }, [ativa]);

  const aoEntrar = useCallback((i: number, e: PointerEvent) => {
    if (e.pointerType !== "mouse" || window.matchMedia("(max-width: 900px)").matches) return;
    sobre.current = i;
    window.clearTimeout(relogio.current);
    relogio.current = window.setTimeout(() => {
      if (sobre.current === i) setAtiva(i);
    }, ATRASO);
  }, []);

  const aoSair = useCallback((i: number) => {
    if (sobre.current === i) sobre.current = null;
  }, []);

  useEffect(() => () => window.clearTimeout(relogio.current), []);

  return (
    <section
      className={`${m.secao} ${s.projetos}`}
      aria-labelledby="faixas-titulo"
      data-cm-section={secao}
      data-estatico={estatico || undefined}
    >
      <header className={m.abertura}>
        <p className={m.eyebrow}>{COPY.eyebrow}</p>
        <h2 id="faixas-titulo" className={m.headline}>
          {COPY.headline}
        </h2>
      </header>

      <div className={s.faixas} data-estatico={estatico || undefined}>
        {FAIXAS.map((p, i) => (
          <Faixa
            key={p.slug}
            p={p}
            i={i}
            aberta={ativa === i}
            abrir={abrir}
            aoEntrar={aoEntrar}
            aoSair={aoSair}
            guardar={guardar}
          />
        ))}
      </div>

      <footer className={`${m.saida} ${s.saida}`}>
        <div className={`${m.restantes} ${s.grupos}`}>
          {GRUPOS.map(({ titulo, itens }) => (
            <div className={s.grupo} key={titulo}>
              <p className={m.tambem}>{titulo}</p>
              <ul aria-label={titulo}>
                {itens.map((p) => (
                  <li key={p.slug}>
                    <a href={p.href} data-cm-portfolio={p.slug}>
                      {p.nome}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className={s.acoes}>
          {/* No celular a barra fixa já oferece o WhatsApp: aqui só acima dela. */}
          <AcaoWhatsApp id="lp-projetos" lugar="projetos" className={s.orcar}>
            Solicitar orçamento
          </AcaoWhatsApp>
          <AcaoExplorar id="lp-projetos-todos" href="/projetos" className={m.todos}>
            {COPY.todos}
          </AcaoExplorar>
        </div>
      </footer>
    </section>
  );
}
