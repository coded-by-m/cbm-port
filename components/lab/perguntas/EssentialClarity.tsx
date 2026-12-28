"use client";

import { Fragment, useLayoutEffect, useRef, useState } from "react";
import { AcaoWhatsApp } from "@/components/lp/acoes/Acoes";
import { carregarGsap } from "@/lib/gsap-tardio";
import { entrada } from "@/lib/entrada";
import { trackEvent } from "@/lib/analytics";
import { BLOCO, PERGUNTAS, VALORES } from "./dados";
import s from "./perguntas.module.css";


/**
 * Seção 07 — "Essential Clarity". Perguntas frequentes.
 *
 * Editorial Split: manchete à esquerda em ~40%, acordeão à direita em
 * ~60%, os dois alinhados pelo topo. A direção de arte vem da Rama
 * (grafite quase preto, manchete grande, fios finos contínuos, o acento da
 * marca só no indicador) e a estrutura, da Altra (fio embaixo de cada
 * linha, indicador na ponta direita, resposta recuada no mesmo eixo da
 * pergunta, ritmo vertical curto).
 *
 * TRÊS DECISÕES QUE CARREGAM A SEÇÃO:
 *
 * 1. A ALTURA É CSS, NÃO JAVASCRIPT. A resposta abre com
 *    `grid-template-rows: 0fr → 1fr`, que é animável e não precisa medir
 *    nada. Sem `scrollHeight`, sem `ResizeObserver`, sem salto quando a
 *    fonte carrega ou quando o texto reflui.
 * 2. FECHADA, A RESPOSTA SOME DE VERDADE. `visibility: hidden` tira o
 *    conteúdo da árvore de acessibilidade e da ordem de tabulação — não
 *    adianta esconder só visualmente e deixar onze respostas no caminho de
 *    quem navega por teclado ou leitor de tela.
 * 3. O ACENTO É SÓ O INDICADOR. O vermelho aparece no mais/menos e na
 *    linha de foco, em nenhum outro lugar. É o que a Rama faz com o
 *    amarelo, e é o que mantém onze linhas legíveis em vez de festivas.
 *
 * Parâmetro `estatico`: desliga a revelação de entrada para screenshot.
 */
export function EssentialClarity({
  estatico = false,
  secao = "perguntas-07",
}: {
  estatico?: boolean;
  secao?: string;
}) {
  const raiz = useRef<HTMLElement>(null);
  const lista = useRef<HTMLOListElement>(null);

  /* A 01 abre por padrão, a pedido do briefing: o investimento é a objeção
     que a pessoa veio resolver, e deixá-la fechada é esconder o preço. */
  const [aberta, setAberta] = useState<string | null>(PERGUNTAS[0].id);
  const acionado = useRef<HTMLButtonElement | null>(null);

  // O fechamento de uma resposta acima pode tirar a pergunta tocada da tela.
  // Só reposiciona após uma abertura explícita, respeitando a barra fixa.
  useLayoutEffect(() => {
    const botao = acionado.current;
    const painel = botao?.closest("li")?.querySelector<HTMLElement>('[role="region"]');
    if (!aberta || !botao || !painel || !matchMedia("(max-width: 760px)").matches) return;

    let cancelado = false;
    const cancelar = () => {
      cancelado = true;
      window.removeEventListener("touchstart", cancelar);
      window.removeEventListener("wheel", cancelar);
      window.removeEventListener("keydown", cancelar);
    };
    window.addEventListener("touchstart", cancelar, { passive: true });
    window.addEventListener("wheel", cancelar, { passive: true });
    window.addEventListener("keydown", cancelar);
    Promise.allSettled(painel.getAnimations().map((a) => a.finished)).then(() => {
      if (cancelado) return;
      const topo = botao.getBoundingClientRect().top;
      const rodape = parseFloat(getComputedStyle(document.documentElement).scrollPaddingBottom) || 0;
      const limite = window.innerHeight - rodape - 16;
      const excesso = Math.max(0, painel.getBoundingClientRect().bottom - limite);
      const ajuste = Math.min(topo - 16, excesso);
      if (ajuste) window.scrollBy({ top: ajuste, behavior: "instant" });
    }).finally(cancelar);
    return cancelar;
  }, [aberta]);

  useLayoutEffect(() => {
    const el = raiz.current;
    if (!el) return;
    if (estatico || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    /* O GSAP chega depois da primeira pintura (lib/gsap-tardio.ts). */
    let ctx: { revert(): void } | undefined;
    let vivo = true;
    carregarGsap().then(({ gsap }) => {
      if (!vivo) return;
      ctx = gsap.context(() => {
        /* Uma revelação só, em dois blocos. Nada por pergunta: onze entradas
           individuais viram enfeite e atrasam a leitura, que é o contrário
           do que esta seção existe para fazer. */
        gsap.from(el.querySelectorAll("[data-entra]"), {
          y: 16,
          opacity: 0,
          duration: 0.7,
          ease: "power3.out",
          stagger: 0.1,
          scrollTrigger: entrada(el, "top 76%"),
        });
      }, el);
    });

    return () => {
      vivo = false;
      ctx?.revert();
    };
  }, [estatico]);

  /* Teclado: além de Enter e Espaço, que o <button> já dá de graça, as
     setas andam entre as perguntas e Home/End vão às pontas. É o padrão
     ARIA de acordeão, e com onze linhas ele deixa de ser luxo. */
  function navegar(e: React.KeyboardEvent<HTMLButtonElement>) {
    const teclas = ["ArrowDown", "ArrowUp", "Home", "End"];
    if (!teclas.includes(e.key)) return;
    const botoes = Array.from(
      lista.current?.querySelectorAll<HTMLButtonElement>("button[aria-expanded]") ?? [],
    );
    const i = botoes.indexOf(e.currentTarget);
    if (i < 0) return;
    e.preventDefault();
    const destino =
      e.key === "Home"
        ? 0
        : e.key === "End"
          ? botoes.length - 1
          : (i + (e.key === "ArrowDown" ? 1 : -1) + botoes.length) % botoes.length;
    botoes[destino]?.focus();
  }

  return (
    <section className={s.secao} ref={raiz} data-cm-section={secao} aria-labelledby="p07-titulo">
      <div className={s.wrap}>
        <div className={s.split}>
          {/* ---------------- Esquerda ---------------- */}
          <header className={s.cabeca} data-entra>
            <div className={s.cabecaInterna}>
              {/* O losango da marca, 7px girados a 45°, igual ao das seções
                  04, 05 e 06 e ao do SiteHeader. É o único vermelho fora do
                  acordeão. */}
              <p className={s.eyebrow}>
                <span className={s.losango} aria-hidden />
                {BLOCO.eyebrow}
              </p>
              {/* Quebra guiada: cada grupo é inline-block, então a linha só
                  pode quebrar ENTRE grupos. O texto lido por leitor de tela
                  continua sendo a frase inteira, com os espaços no meio. */}
              <h2 id="p07-titulo" className={s.headline}>
                {BLOCO.headlineGrupos.map((grupo, i) => (
                  <Fragment key={grupo}>
                    {i > 0 && " "}
                    <span className={s.headlineGrupo}>{grupo}</span>
                  </Fragment>
                ))}
              </h2>
              {/* Acompanha a leitura das onze respostas. No celular, a barra
                  fixa já faz esse papel. */}
              <AcaoWhatsApp id="lp-perguntas" lugar="perguntas" mensagem="duvida" className={s.falar}>
                Tirar uma dúvida
              </AcaoWhatsApp>
            </div>
          </header>

          {/* ---------------- Direita ---------------- */}
          <ol className={s.lista} ref={lista} data-entra>
            {PERGUNTAS.map((p) => {
              const abertaAqui = aberta === p.id;
              return (
                <li key={p.id} className={s.item} data-aberta={abertaAqui || undefined}>
                  <h3 className={s.titulo}>
                    <button
                      type="button"
                      className={s.gatilho}
                      id={`p07-botao-${p.id}`}
                      aria-expanded={abertaAqui}
                      aria-controls={`p07-resposta-${p.id}`}
                      onClick={(e) => {
                        acionado.current = abertaAqui ? null : e.currentTarget;
                        setAberta(abertaAqui ? null : p.id);
                        // Só a abertura conta; fechar não é interesse novo.
                        if (!abertaAqui) trackEvent("faq_expand", { faq_id: p.index, section: secao });
                      }}
                      onKeyDown={navegar}
                    >
                      {/* O número vem pelo CSS (`content`): no texto do
                          título ele grudava na pergunta ("01Quanto custa…")
                          para buscador e para quem copia o título. */}
                      <span className={s.index} data-n={p.index} aria-hidden />
                      <span className={s.pergunta}>{p.q}</span>
                      {/* Mais e menos desenhados com dois traços: a barra
                          vertical encolhe a zero quando abre. Sem ícone de
                          biblioteca e sem rotação de seta. */}
                      <span className={s.sinal} aria-hidden>
                        <span className={s.sinalBarra} />
                        <span className={`${s.sinalBarra} ${s.sinalBarraV}`} />
                      </span>
                    </button>
                  </h3>

                  <div
                    className={s.caixa}
                    id={`p07-resposta-${p.id}`}
                    role="region"
                    aria-labelledby={`p07-botao-${p.id}`}
                  >
                    <div className={s.caixaInterna}>
                      {/* Só a 01. Duas chapas off-white compactas, lado a
                          lado, separadas por um fio de 2px do próprio
                          grafite: a intervenção clara que o briefing abriu
                          espaço para. São duas superfícies, não um cartão —
                          canto reto, sem borda, sem sombra, e grudadas no
                          mesmo eixo da resposta. */}
                      {p.valores && (
                        <dl className={s.valores}>
                          {VALORES.map((v) => (
                            <div key={v.id} className={s.valor}>
                              <dt className={s.valorRotulo}>{v.rotulo}</dt>
                              <dd className={s.valorCifra}>
                                <span className={s.valorDe}>{v.de}</span>
                                <span className={s.valorNumero}>{v.valor}</span>
                              </dd>
                            </div>
                          ))}
                        </dl>
                      )}

                      {p.a.map((paragrafo) => (
                        <p key={paragrafo} className={s.resposta}>
                          {paragrafo}
                        </p>
                      ))}
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
