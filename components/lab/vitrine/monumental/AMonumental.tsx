"use client";

import { useRef } from "react";
import { AcaoExplorar } from "@/components/lp/acoes/Acoes";
import { COPY, CURADOS, RESTANTES, procedencia, type Peca } from "../data";
import { palavraDe, useDeriva, useMuro } from "./muro";
import s from "./monumental.module.css";

/**
 * Direção 5 — MONUMENTAL (briefing "referência 02", 2026-12-07).
 *
 * Um palco por projeto curado. O nome do projeto vira camada gráfica: caixa
 * alta, Panchang no peso mais forte, em escala de muro, em carvão quase da
 * cor do fundo, atrás de tudo e cortado nas bordas. Na frente, o computador
 * em destaque e o celular encaixado no canto dele, dividindo a mesma linha
 * de base — um conjunto, não dois mockups soltos.
 *
 * Hierarquia pedida: 1 rótulo → 2 headline → 3 mídia → 4 texto de apoio →
 * 5 tipografia monumental. A palavra de fundo é `aria-hidden`: o nome que
 * se lê (e que o leitor de tela anuncia) é o h3 da legenda.
 *
 * Escala da palavra: medida, não chutada. Cada palavra é ajustada para até
 * 122% da largura do palco (cerca de meia letra cortada em cada borda), com teto pela
 * altura dos aparelhos para as palavras curtas não virarem uma parede. Ela
 * fica no alto do palco e o computador cobre a metade de baixo: a parte que
 * aparece é o bastante para ser o nome, a que some dá a profundidade.
 * Recalcula quando a fonte carrega e quando o palco muda de tamanho.
 */

/**
 * Pastas de `public/cases/` que têm as variantes leves das capturas
 * (`desktop-top-720.webp` e `mobile-top.webp`), geradas por
 * `scripts/variantes-vitrine.py`. Sem elas o celular baixava a captura de
 * 1440px para mostrar em ~330px. Projeto novo na vitrine: rodar o script e
 * acrescentar a pasta aqui — fora da lista ele só usa as capturas inteiras.
 */
const COM_LEVES = new Set(["nord-arch", "machado", "stige", "valdete-costuras", "forgescan"]);
const pastaDe = (caminho: string) => caminho.split("/").slice(-2, -1)[0];

function Palco({ p, i }: { p: Peca; i: number }) {
  const id = `monumental-${p.slug}`;
  const leve = COM_LEVES.has(pastaDe(p.quadro));
  const quadros = [
    leve && `${p.quadro.replace(/\.webp$/, "-720.webp")} 720w`,
    (leve || p.quadro2x) && `${p.quadro} 1440w`,
    p.quadro2x && `${p.quadro2x} 2880w`,
  ].filter(Boolean);
  return (
    <article className={s.palco} data-muro="" data-lado={i % 2 ? "esquerda" : "direita"} aria-labelledby={id}>
      <p className={s.palavra} aria-hidden data-palavra>
        {palavraDe(p.nome)}
      </p>

      <div className={s.dispositivos} data-dispositivos>
        <figure className={s.computador}>
          <img
            src={p.quadro}
            srcSet={quadros.length ? quadros.join(", ") : undefined}
            sizes="(max-width: 900px) 84vw, 58vw"
            width={1440}
            height={900}
            alt={`Primeira tela do site ${p.nome} no computador`}
            /* Todos preguiçosos, inclusive o primeiro: ele fica a mais de
               uma tela do alto e, carregado cedo, disputava a rede com o
               hero (150 KB antes do título aparecer, medido no celular). O
               navegador começa a baixar bem antes de a seção entrar. */
            loading="lazy"
            decoding="async"
          />
        </figure>
        {p.celular && (
          <figure className={s.celular}>
            <img
              src={p.celular}
              srcSet={leve ? `${p.celular.replace("@2x", "")} 390w, ${p.celular} 780w` : undefined}
              sizes={leve ? "(max-width: 900px) 23vw, 14vw" : undefined}
              width={780}
              height={1688}
              alt={`Primeira tela do site ${p.nome} no celular`}
              loading="lazy"
              decoding="async"
            />
          </figure>
        )}
      </div>

      <div className={s.legenda}>
        <div className={s.identidade}>
          <p className={s.rotulo}>
            <span className={s.indice}>{String(i + 1).padStart(2, "0")}</span>
            {p.tipo} · {p.ano}
          </p>
          <h3 id={id} className={s.nome}>
            {p.nome}
          </h3>
        </div>
        <div className={s.apoio}>
          {p.linha && <p className={s.linha}>{p.linha}</p>}
          <p className={s.procedencia}>{procedencia(p)}</p>
        </div>
        {/* O link do case é navegação complementar, não conversão (decisão
            03): fala a língua dos rótulos da própria legenda — caixa alta
            espaçada, sem contorno, sem sublinhado e sem seta. O nome do
            projeto segue no texto para leitor de tela. */}
        <a className={s.ver} href={p.href} data-cm-cta={`vitrine-ver-${p.slug}`} data-cm-portfolio={p.slug}>
          Ver projeto<span className={s.leitor}> {p.nome}</span>
        </a>
      </div>
    </article>
  );
}

export function AMonumental({
  estatico = false,
  secao = "vitrine-monumental",
}: {
  estatico?: boolean;
  /** O nome da seção na medição. */
  secao?: string;
}) {
  const raiz = useRef<HTMLElement>(null);

  useMuro(raiz);
  useDeriva(raiz, estatico);

  return (
    <section ref={raiz} className={s.secao} aria-labelledby="monumental-titulo" data-cm-section={secao} data-estatico={estatico || undefined}>
      <header className={s.abertura}>
        <p className={s.eyebrow}>{COPY.eyebrow}</p>
        <h2 id="monumental-titulo" className={s.headline}>
          {COPY.headline}
        </h2>
      </header>

      {CURADOS.map((p, i) => (
        <Palco key={p.slug} p={p} i={i} />
      ))}

      <footer className={s.saida}>
        <p className={s.tambem}>Também no portfólio</p>
        <ul className={s.restantes}>
          {RESTANTES.map((p) => (
            <li key={p.slug}>
              <a href={p.href} data-cm-portfolio={p.slug}>
                {p.nome}
              </a>
            </li>
          ))}
        </ul>
        {/* Secundária do sistema de ações: leva ao portfólio completo. */}
        <AcaoExplorar id="lp-projetos-todos" href="/projetos" className={s.todos}>
          {COPY.todos}
        </AcaoExplorar>
      </footer>
    </section>
  );
}
