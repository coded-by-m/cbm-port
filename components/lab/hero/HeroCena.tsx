"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { LogoMark } from "@/components/ui/LogoMark";
import { AcaoExplorar, AcaoWhatsApp, SetaNavegacao } from "@/components/lp/acoes/Acoes";
import { HERO, HERO_LANDING } from "@/data/criacaoDeSites";
import { CURADOS, procedencia, type Peca } from "../vitrine/data";
import s from "./hero-cena.module.css";

/**
 * Seção 01 — a hero em cena (direção do Matheus, 2026-12-10: a imagem que
 * ele gerou e mandou como "queria algo melhor tipo assim").
 *
 * Grafite, feixes de luz, planos de metal escovado, um bloco vermelho aceso
 * e, na frente dele, um monitor e um celular com o mesmo projeto na tela. À
 * esquerda o título largo em duas linhas e as ações; no alto, o subtítulo;
 * na frente do piso, o nome do projeto; à direita, o
 * lugar em pé.
 *
 * A CENA é uma imagem só (`public/lab/hero/cena-*`, ver `CENA` abaixo): a referência dele,
 * limpa de todo o texto que vinha desenhado por cima e da marca do monitor,
 * com o celular renderizado à parte e pousado no piso. Tudo o que se lê aqui
 * é HTML. O passo a passo está em `scripts/hero-cena/`.
 *
 * AS TELAS. Passam só os três projetos principais. Cada um tem, para o
 * monitor (`hero-tela`) e para o celular (`hero-cel`), dois recortes já
 * deformados na perspectiva do aparelho (`public/cases/<pasta>/`), pousados
 * por cima da cena na caixa de cada tela:
 *   · sem sufixo   o site em preto e branco, deixando passar só o vermelho —
 *                  a cor da hero. É o estado de repouso.
 *   · `-cor`       o site como ele é. Entra com o ponteiro em cima de
 *                  qualquer um dos dois aparelhos e só é baixado nessa hora.
 * Na seção de projetos, mais abaixo, os sites aparecem nas cores deles.
 *
 * A TROCA. A cada `TROCA_MS` o projeto seguinte sobe por cima do anterior,
 * numa cortina, nas duas telas (a do celular um instante depois). Para com o
 * ponteiro em cima, fora da tela, com a aba escondida, com movimento
 * reduzido e em `estatico`. E para quando a pessoa pede: o botão de pausa no
 * piso da cena (WCAG 2.2.2 — o que se move sozinho por mais de cinco segundos
 * precisa de um jeito de parar que sirva a teclado e a toque).
 *
 * Texto e ações: `data/criacaoDeSites.ts` (HERO), com os ids de medição
 * `lp-header` e `lp-hero*` de sempre. A hero anterior (`HeroMonumental`)
 * continua no repositório.
 */

const TROCA_MS = 5200;
/**
 * Só os três projetos principais passam na tela (pedido do Matheus,
 * 2026-12-10): os curados de `data/projetos.ts` (BOBINA), com o cliente real
 * na frente dos estudos conceituais (2026-12-28). O primeiro é o que já vem
 * pintado na imagem da cena — se a lista ou a ordem mudar, rodar
 * `scripts/hero-cena/telas.py` de novo.
 */
const NA_TELA = [...CURADOS].sort((a, b) => Number(a.conceito) - Number(b.conceito));

/**
 * O título em três partes que não se partem por dentro: "Site profissional
 * que coloca · sua empresa um nível acima · da concorrência." O corpo é
 * calculado no CSS: no computador e no tablet, uma parte por linha (três
 * linhas). No celular, usamos a versão curta de HERO.headlineMobile.
 * Se a frase mudar em `HERO`, vira uma parte só e o título quebra sozinho.
 */
const PARTES: readonly string[] =
  HERO.headline.match(/^(Site profissional que coloca) (sua empresa um nível acima) (da concorrência\.)$/)?.slice(1) ?? [
    HERO.headline,
  ];

const CENA = "/lab/hero/cena";
/*
 * A cena em <picture> (2026-12-11, preparação do tráfego pago), gerada por
 * `scripts/hero-cena/variantes.py`:
 *
 *   · abaixo de 600px, o RECORTE do celular (`cena-m-*`): só o trecho que
 *     aparece ali (45% da largura, 85% da altura). Antes o celular baixava a
 *     cena inteira para mostrar menos da metade dela. O CSS pousa o recorte
 *     exatamente nesse trecho do palco, então as telas continuam no lugar;
 *   · do tablet para cima, a cena inteira em 828/1280/1920/2720.
 *
 * AVIF primeiro (cerca de 35% menor), WebP para quem não lê AVIF.
 */
const CENA_SM = "(max-width: 599px)";
const cenaSet = (prefixo: string, larguras: number[], ext: "avif" | "webp") =>
  larguras.map((w) => `${CENA}${prefixo}-${w}.${ext} ${w}w`).join(", ");
const CENA_M = [828, 1233];
const CENA_TODA = [828, 1280, 1920, 2720];
/* No tablet a cena é desenhada com 159vw; no computador, no máximo a largura da janela. */
const CENA_SIZES = "(max-width: 1099px) 159vw, 100vw";

/**
 * Espera a página terminar de carregar, mais 2,5 s, e o navegador folgar. A
 * primeira troca é aos 5,2 s: sobra tempo, e as telas do segundo projeto não
 * disputam banda com a primeira dobra nem num aparelho que carrega rápido.
 */
const depoisDaCarga = (fn: () => void) => {
  const folga = () =>
    setTimeout(() => {
      if (typeof window.requestIdleCallback === "function") window.requestIdleCallback(fn, { timeout: 2000 });
      else fn();
    }, 2500);
  if (document.readyState === "complete") folga();
  else window.addEventListener("load", folga, { once: true });
};

/**
 * As duas telas da cena. Larguras e proporções: as que `telas.py` imprime.
 * `degraus`: [largura do arquivo, sufixo]. O monitor tem o degrau do meio
 * (1031 px, Final Production Pass): sem ele o celular de densidade 3, que
 * precisa de 800 a 960 px, baixava o de 1375 px (115 KB em vez de 74).
 */
type Aparelho = { nome: string; degraus: [number, string][]; w: number; h: number; sizes: string };
const MONITOR: Aparelho = {
  nome: "hero-tela",
  degraus: [
    [687, ""],
    [1031, "@1.5x"],
    [1375, "@2x"],
  ],
  w: 1375,
  h: 900,
  /* No computador a cena para de crescer com a altura (1600px): acima
     disso a tela não passa de ~960px, mesmo numa janela de 3840. */
  sizes: "(max-width: 599px) 75vw, (max-width: 1099px) 54vw, min(34vw, 960px)",
};
const CELULAR: Aparelho = {
  nome: "hero-cel",
  degraus: [
    [208, ""],
    [416, "@2x"],
  ],
  w: 416,
  h: 896,
  sizes: "(max-width: 599px) 17vw, (max-width: 1099px) 13vw, min(8vw, 220px)",
};

/** `/cases/<pasta>/desktop-top.webp` → `/cases/<pasta>/<nome>…webp`. */
const arquivo = (p: Peca, nome: string, sufixo = "") => p.quadro.replace(/[^/]+$/, `${nome}${sufixo}.webp`);
const srcSet = (p: Peca, a: Aparelho, cor = "") =>
  a.degraus.map(([largura, sufixo]) => `${arquivo(p, a.nome + cor, sufixo)} ${largura}w`).join(", ");

/** Uma tela: o projeto da vez, o anterior parado embaixo e a cor no hover. */
function Tela({
  aparelho,
  classe,
  atual,
  anterior,
  sobre,
  aoEntrar,
  aoSair,
}: {
  aparelho: Aparelho;
  classe: string;
  atual: Peca;
  anterior: Peca | null;
  sobre: boolean;
  aoEntrar: (e: React.PointerEvent) => void;
  aoSair: () => void;
}) {
  /* O projeto cuja versão em cor já chegou (só então ela aparece). */
  const [corPronta, setCorPronta] = useState<string | null>(null);
  const querCor = sobre || corPronta === atual.slug;

  const site = (q: Peca, fase: "parado" | "entra" | "fundo") => (
    <img
      key={`${fase === "fundo" ? "fundo" : "vez"}-${q.slug}`}
      className={s.site}
      data-fase={fase}
      src={arquivo(q, aparelho.nome)}
      srcSet={srcSet(q, aparelho)}
      sizes={aparelho.sizes}
      width={aparelho.w}
      height={aparelho.h}
      alt=""
      decoding="async"
      draggable={false}
    />
  );

  return (
    <div className={`${s.tela} ${classe}`} onPointerEnter={aoEntrar} onPointerLeave={aoSair}>
      {anterior && site(anterior, "fundo")}
      {site(atual, anterior ? "entra" : "parado")}
      {querCor && (
        <img
          key={`cor-${atual.slug}`}
          className={s.cor}
          data-on={(sobre && corPronta === atual.slug) || undefined}
          src={arquivo(atual, `${aparelho.nome}-cor`)}
          srcSet={srcSet(atual, aparelho, "-cor")}
          sizes={aparelho.sizes}
          width={aparelho.w}
          height={aparelho.h}
          alt=""
          decoding="async"
          draggable={false}
          onLoad={() => setCorPronta(atual.slug)}
        />
      )}
    </div>
  );
}

export function HeroCena({ estatico = false, abertura = "site" }: { estatico?: boolean; abertura?: "site" | "landing" }) {
  const texto = abertura === "landing" ? HERO_LANDING : { ...HERO, partes: PARTES };
  const raiz = useRef<HTMLElement>(null);
  const [vez, setVez] = useState<{ atual: number; anterior: number | null }>({ atual: 0, anterior: null });
  /* O ponteiro em cima de um dos aparelhos: segura a troca e pede a cor. */
  const [sobre, setSobre] = useState(false);
  const sobreRef = useRef(false);
  /* A troca existe nesta visita (não é `estatico` nem movimento reduzido):
     só então há o que pausar, e o botão aparece. */
  const [gira, setGira] = useState(false);
  const [pausado, setPausado] = useState(false);
  const pausadoRef = useRef(false);

  useEffect(() => {
    const el = raiz.current;
    if (!el || estatico) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setGira(true);
    let visivel = true;
    const io = new IntersectionObserver(([e]) => {
      visivel = e.isIntersecting;
    });
    io.observe(el);
    const id = window.setInterval(() => {
      if (pausadoRef.current || sobreRef.current || !visivel || document.hidden) return;
      setVez((v) => ({ atual: (v.atual + 1) % NA_TELA.length, anterior: v.atual }));
    }, TROCA_MS);
    return () => {
      io.disconnect();
      window.clearInterval(id);
      setGira(false);
    };
  }, [estatico]);

  const alternarPausa = () => {
    pausadoRef.current = !pausadoRef.current;
    setPausado(pausadoRef.current);
  };

  /* As telas seguintes já vêm a caminho: a cortina não espera a rede. As do
     segundo projeto só depois da carga da página — a primeira troca é aos
     5,2 s, e antes disso elas disputariam a banda com a primeira dobra. */
  useEffect(() => {
    if (estatico) return;
    const prox = NA_TELA[(vez.atual + 1) % NA_TELA.length];
    const buscar = () => {
      for (const a of [MONITOR, CELULAR]) {
        const img = new Image();
        img.sizes = a.sizes;
        img.srcset = srcSet(prox, a);
        img.src = arquivo(prox, a.nome);
      }
    };
    if (vez.anterior === null) depoisDaCarga(buscar);
    else buscar();
  }, [vez.atual, vez.anterior, estatico]);

  const p = NA_TELA[vez.atual];
  const antes = vez.anterior === null ? null : NA_TELA[vez.anterior];

  /* Só ponteiro de verdade: o toque dispararia entrar e sair no mesmo gesto. */
  const entrar = (e: React.PointerEvent) => {
    if (e.pointerType === "touch") return;
    sobreRef.current = true;
    setSobre(true);
  };
  const sair = () => {
    sobreRef.current = false;
    setSobre(false);
  };

  return (
    <section
      ref={raiz}
      className={s.hero}
      aria-labelledby="hero-titulo"
      data-cm-section="hero"
      data-estatico={estatico || undefined}
    >
      {/* `role` explícito: dentro de <main>/<section> o <header> perde o
          papel de cabeçalho da página para leitor de tela. */}
      <header className={s.topo} role="banner">
        <a className={s.marca} href="/" aria-label="Coded by M, página inicial">
          <LogoMark size={26} />
          <span className={s.marcaNome} aria-hidden>
            Coded by M
          </span>
        </a>
        <AcaoWhatsApp id="lp-header" lugar="header" tamanho="sm" className={s.topoAcao}>
          {HERO.cta}
        </AcaoWhatsApp>
        <a className={`${s.atalho} ${s.projetosMobile}`} href={HERO.terciario.href}
          data-cm-cta={HERO.terciario.id} aria-label={HERO.terciario.label}>
          <span>Projetos</span>
          <SetaNavegacao seta="baixo" />
        </a>
      </header>

      {/* No computador esta caixa some (`display: contents`) e cada peça se
          posiciona na hero, pelas medidas da cena; no celular é o bloco de
          texto, em fluxo, acima da cena. */}
      <div className={s.texto}>
        {/* O eyebrow e o título andam juntos: no computador a caixa é que é
            posicionada pela cena, e o eyebrow pousa sempre logo acima do
            título, qualquer que seja o corpo dele. */}
        <div className={s.chamada}>
          <p className={s.rotulo}>{texto.eyebrow}</p>
          <h1 id="hero-titulo" className={s.titulo} data-abertura={abertura}>
            <span className={s.tituloMobile}>{texto.headlineMobile.map((linha, i) => (
              <Fragment key={linha}>
                {i > 0 && " "}
                <span>{linha}</span>
              </Fragment>
            ))}</span>
            {texto.partes.map((parte, i) => (
              <Fragment key={parte}>
                {i > 0 && " "}
                <span className={s.parte}>{parte}</span>
              </Fragment>
            ))}
          </h1>
        </div>
        <p className={s.sub}>{texto.sub}</p>

        <div className={s.acoes}>
          <AcaoWhatsApp id="lp-hero" lugar="hero" className={s.primario}>
            {HERO.cta}
          </AcaoWhatsApp>
          <AcaoExplorar id={HERO.secundario.id} href={HERO.secundario.href} seta="baixo" className={s.secundario}>
            {HERO.secundario.label}
          </AcaoExplorar>
          <p className={s.nota}>
            {HERO.ctaNote} <span className={s.avaliacao}>{HERO.avaliacao}</span>
          </p>
          <a className={s.atalho} href={HERO.terciario.href} data-cm-cta={HERO.terciario.id}>
            <span>{HERO.terciario.label}</span>
            <SetaNavegacao seta="baixo" />
          </a>
        </div>
      </div>

      <div className={s.cena}>
        {/* O palco tem sempre a proporção da cena (16:9): o que está dentro
            dele é posicionado em porcentagens da imagem. */}
        <div className={s.palco}>
          <picture>
            <source media={CENA_SM} type="image/avif" srcSet={cenaSet("-m", CENA_M, "avif")} sizes="100vw" />
            <source media={CENA_SM} type="image/webp" srcSet={cenaSet("-m", CENA_M, "webp")} sizes="100vw" />
            <source type="image/avif" srcSet={cenaSet("", CENA_TODA, "avif")} sizes={CENA_SIZES} />
            <img
              className={s.fundo}
              src={`${CENA}-1920.webp`}
              srcSet={cenaSet("", CENA_TODA, "webp")}
              sizes={CENA_SIZES}
              width={2720}
              height={1530}
              alt=""
              decoding="async"
              fetchPriority="high"
              draggable={false}
            />
          </picture>

          {/* O celular vem depois no HTML: ele passa na frente da quina do
              monitor (o recorte do monitor já vem furado ali). */}
          <Tela aparelho={MONITOR} classe={s.monitor} atual={p} anterior={antes} sobre={sobre} aoEntrar={entrar} aoSair={sair} />
          <Tela aparelho={CELULAR} classe={s.celular} atual={p} anterior={antes} sobre={sobre} aoEntrar={entrar} aoSair={sair} />

          <div className={s.etiqueta}>
            <p key={p.slug} className={s.troca}>
              <span className={s.etiquetaNome}>{p.nome}</span>
              <span className={s.etiquetaMeta}>
                <span className={s.tipoProjeto}>{p.tipo} · </span>{procedencia(p)}
              </span>
            </p>
          </div>

          {gira && (
            <button
              type="button"
              className={s.pausa}
              aria-pressed={pausado}
              aria-label="Pausar a troca automática de projetos"
              onClick={alternarPausa}
            >
              <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden focusable="false">
                {pausado ? <path d="M2.5 1.2v9.6L10.6 6z" /> : <path d="M2 1.5h2.8v9H2zM7.2 1.5H10v9H7.2z" />}
              </svg>
            </button>
          )}
        </div>
      </div>

      <p className={s.vertical}>{HERO.place}</p>
    </section>
  );
}
