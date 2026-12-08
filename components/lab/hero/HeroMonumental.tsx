"use client";

import { useRef } from "react";
import { LogoMark } from "@/components/ui/LogoMark";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { useCampaignHref } from "@/components/lp/LpCta";
import { HERO, WA_MESSAGE } from "@/data/criacaoDeSites";
import { CLIENT_PROOF } from "@/data/clientProof";
import { PECAS } from "../vitrine/data";
import { useDeriva, useMuro } from "../vitrine/monumental/muro";
import s from "./hero-monumental.module.css";

/**
 * Seção 01 — a hero da landing nova na linguagem MONUMENTAL (a mesma da
 * seção 03 e da página de case).
 *
 * Hierarquia, a mesma do briefing "referência 02": 1 rótulo → 2 headline →
 * 3 mídia → 4 apoio → 5 tipografia monumental. Aqui a headline é a promessa
 * da landing e a mídia é o Machado Plataformas, o mesmo `figureSlug` da hero
 * atual — o único projeto com resultado medido, que entra como apoio embaixo
 * do conjunto, com período e procedência inteiros.
 *
 * A palavra de muro é a assinatura, CODED BY M: na seção 03 ela é o nome do
 * projeto; na abertura, o nome de quem faz. Mesmo carvão, mesmo corte nas
 * bordas, mesmo `aria-hidden` — a marca que se lê é a do cabeçalho.
 *
 * Primeira dobra (1440×900): mensagem, ação e o alto do conjunto. Nada é
 * escondido antes do JavaScript: o h1 e a imagem do computador pintam no
 * primeiro quadro (LCP). A entrada só mexe na opacidade da palavra, que é
 * decorativa, e na posição dos aparelhos.
 *
 * Texto: a direção aprovada (2026-12-08) vive em `TEXTO`, aqui, e não em
 * `data/criacaoDeSites.ts`: aquele arquivo alimenta a landing no ar, que só
 * muda quando a landing nova subir inteira. Rótulo, cidade, nota do CTA e a
 * mensagem do WhatsApp continuam vindo de lá. O CTA preserva os parâmetros
 * de campanha (useCampaignHref) e leva os mesmos ids de medição da hero
 * atual.
 *
 * O CTA mora numa ilha clara: é o único ponto off-white grande da dobra,
 * então a decisão é o que mais pesa depois do título.
 */

const TEXTO = {
  titulo: "Um site à altura do que você construiu.",
  sub: "Desenvolvo sites institucionais e landing pages sob medida para empresas que já fazem um bom trabalho no mundo real, mas ainda não mostram isso com a mesma força no digital.",
  cta: "Solicitar orçamento",
  ilha: "Fale direto comigo",
  links: [
    { href: "#projetos", label: "Ver projetos", id: "lp-hero-projetos" },
    { href: "#investimento", label: "Ver investimento", id: "lp-hero-investimento" },
  ],
} as const;

const PECA = PECAS.find((p) => p.slug === HERO.figureSlug)!;
const PROVA = CLIENT_PROOF.find((p) => p.slug === HERO.figureSlug)?.metric;

export function HeroMonumental({ estatico = false }: { estatico?: boolean }) {
  const raiz = useRef<HTMLElement>(null);
  const wa = useCampaignHref(WA_MESSAGE);

  useMuro(raiz);
  useDeriva(raiz, estatico);

  return (
    <section
      ref={raiz}
      className={s.hero}
      aria-labelledby="hero-titulo"
      data-cm-section="hero"
      data-estatico={estatico || undefined}
    >
      <header className={s.topo}>
        <a className={s.marca} href="/" aria-label="Coded by M, página inicial">
          <LogoMark size={22} />
          <span aria-hidden>Coded by M</span>
        </a>
        {/* Em 390px a frase inteira quebrava em três linhas no cabeçalho: lá
            fica só a cidade, que é a parte que ancora. */}
        <p className={s.lugar}>
          <span className={s.lugarLongo}>{HERO.place}</span>
          <span className={s.lugarCurto}>{HERO.place.split(",")[0]}</span>
        </p>
      </header>

      <div className={s.abertura}>
        <div className={s.cabeca}>
          <p className={s.rotulo}>{HERO.kicker}</p>
          <h1 id="hero-titulo" className={s.titulo}>
            {TEXTO.titulo}
          </h1>
        </div>
        <p className={s.sub}>{TEXTO.sub}</p>

        <div className={s.ilha}>
          <p className={s.ilhaRotulo}>{TEXTO.ilha}</p>
          <a
            className={s.primario}
            href={wa}
            target="_blank"
            rel="noopener noreferrer"
            data-cm-role="whatsapp"
            data-cm-id="lp-hero"
            data-cm-cta="lp-hero"
          >
            <WhatsAppIcon size={16} />
            <span className={s.primarioTexto}>{TEXTO.cta}</span>
            <span className={s.leitor}> pelo WhatsApp (abre em nova aba)</span>
            <svg className={s.seta} viewBox="0 0 22 10" width="22" height="10" aria-hidden focusable="false">
              <path d="M0 5h20M16 1l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.25" />
            </svg>
          </a>
          <p className={s.nota}>{HERO.ctaNote}</p>
          <ul className={s.links}>
            {TEXTO.links.map((l) => (
              <li key={l.href}>
                <a href={l.href} data-cm-cta={l.id}>
                  {l.label}
                  <svg viewBox="0 0 10 10" width="10" height="10" aria-hidden focusable="false">
                    <path d="M5 0v9M1 5l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.25" />
                  </svg>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className={s.palco} data-muro="">
        <p className={s.palavra} aria-hidden data-palavra>
          Coded by M
        </p>

        <div className={s.dispositivos} data-dispositivos>
          <figure className={s.computador}>
            <img
              src={PECA.quadro}
              srcSet={PECA.quadro2x ? `${PECA.quadro} 1440w, ${PECA.quadro2x} 2880w` : undefined}
              sizes="(max-width: 900px) 84vw, 68vw"
              width={1440}
              height={900}
              alt={`Primeira tela do site ${PECA.nome} no computador`}
              loading="eager"
              fetchPriority="high"
              decoding="async"
            />
          </figure>
          {PECA.celular && (
            <figure className={s.celular}>
              <img
                src={PECA.celular}
                width={780}
                height={1688}
                alt={`Primeira tela do site ${PECA.nome} no celular`}
                loading="eager"
                decoding="async"
              />
            </figure>
          )}
        </div>

        <div className={s.legenda}>
          <div>
            <p className={s.legRotulo}>Na tela</p>
            <p className={s.legNome}>{PECA.nome}</p>
            <p className={s.legMeta}>
              {PECA.tipo} · {PECA.ano}
            </p>
          </div>
          {PROVA && (
            <div className={s.prova}>
              <p className={s.numero}>{PROVA.value}</p>
              <div>
                <p className={s.provaRotulo}>
                  {PROVA.label} {PROVA.period}
                </p>
                <p className={s.fonte}>{PROVA.source}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
