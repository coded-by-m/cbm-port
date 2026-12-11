import { AcaoWhatsApp } from "@/components/lp/acoes/Acoes";
import { SERVICOS } from "@/components/lab/anatomia/dados";
import { PERGUNTAS, PRAZO } from "@/components/lab/perguntas/dados";
import { INVESTIMENTO } from "@/data/criacaoDeSites";
import { PUBLIC_PRICE } from "@/data/servicePages";
import type { WaLandingKey } from "@/lib/contact";
import s from "./investimento.module.css";

/**
 * Seção Investimento da `/criacao-de-sites` (2026-12-11, preparação do
 * tráfego pago). Fica logo depois dos depoimentos e é o destino do botão
 * "Ver investimento" da hero (`#investimento`).
 *
 * Dois cartões: o institucional em destaque (a superfície off-white, a mesma
 * que destaca o institucional na seção 05) e a landing page. Cada um tem o
 * seu WhatsApp, com mensagem própria e posição própria na medição
 * (`investimento_institucional`, `investimento_lp`).
 *
 * Nenhum número nasce aqui: preço de `PUBLIC_PRICE`, prazo de `PRAZO`,
 * pagamento da resposta 02 do FAQ, descrição dos serviços da seção 05.
 * Server component: nada aqui precisa de JavaScript além dos botões.
 */

const texto = (id: string) => SERVICOS.find((v) => v.id === id)?.texto ?? "";
const PAGAMENTO = PERGUNTAS.find((p) => p.id === "pagamento")?.a[0] ?? "";

const CARTOES: {
  id: "institucional" | "landing";
  nome: string;
  preco: string;
  prazo: string;
  texto: string;
  selo?: string;
  mensagem: WaLandingKey;
  cta: string;
  lugar: string;
  destaque: boolean;
}[] = [
  {
    id: "institucional",
    nome: "Site institucional",
    preco: PUBLIC_PRICE.institucional.display,
    prazo: PRAZO.institucional,
    texto: texto("institucional"),
    selo: INVESTIMENTO.lancamento,
    mensagem: "institucional",
    cta: "Quero um site institucional",
    lugar: "investimento_institucional",
    destaque: true,
  },
  {
    id: "landing",
    nome: "Landing page",
    preco: PUBLIC_PRICE.landing.display,
    prazo: PRAZO.landing,
    texto: texto("landing"),
    mensagem: "landing",
    cta: "Quero uma landing page",
    lugar: "investimento_lp",
    destaque: false,
  },
];

export function Investimento({ secao = "investimento" }: { secao?: string }) {
  return (
    <section className={s.secao} aria-labelledby="investimento-titulo" data-cm-section={secao}>
      <div className={s.inner}>
        <header className={s.cabeca}>
          <p className={s.eyebrow}>
            <span className={s.losango} aria-hidden />
            {INVESTIMENTO.eyebrow}
          </p>
          <h2 id="investimento-titulo" className={s.h2}>
            {INVESTIMENTO.headline}
          </h2>
        </header>

        <div className={s.paraQuem}>
          <p className={s.rotulo}>{INVESTIMENTO.paraQuem.rotulo}</p>
          <ul className={s.segmentos}>
            {INVESTIMENTO.paraQuem.segmentos.map((g) => (
              <li key={g.nome} className={s.segmento}>
                <strong className={s.segmentoNome}>{g.nome}</strong>
                <span className={s.segmentoLinha}>{g.linha}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className={s.cartoes}>
          {CARTOES.map((c) => (
            <article
              key={c.id}
              className={s.cartao}
              data-destaque={c.destaque || undefined}
              aria-labelledby={`investimento-${c.id}`}
            >
              <header className={s.cartaoTopo}>
                <h3 id={`investimento-${c.id}`} className={s.nome}>
                  {c.nome}
                </h3>
                {c.selo && <p className={s.selo}>{c.selo}</p>}
              </header>

              <p className={s.preco}>
                <span className={s.aPartir}>a partir de</span>
                <span className={s.valor}>{c.preco}</span>
              </p>
              <p className={s.texto}>{c.texto}</p>

              <dl className={s.prazo}>
                <dt>Prazo</dt>
                <dd>cerca de {c.prazo}</dd>
              </dl>

              <AcaoWhatsApp
                id={`lp-investimento-${c.id}`}
                lugar={c.lugar}
                mensagem={c.mensagem}
                servico={c.id}
                sobre={c.destaque ? "claro" : "escuro"}
                className={s.acao}
              >
                {c.cta}
              </AcaoWhatsApp>
            </article>
          ))}
        </div>

        {/* Os inclusos são os mesmos nos dois: uma lista só, em vez de a
            mesma lista repetida em cada cartão. */}
        <div className={s.rodape}>
          <div className={s.incluso}>
            <p className={s.rotulo} id="investimento-incluso">
              {INVESTIMENTO.inclusoRotulo}
            </p>
            <ul className={s.inclusos} aria-labelledby="investimento-incluso">
              {INVESTIMENTO.inclusos.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div className={s.condicoes}>
          <p className={s.pagamento}>
            <span className={s.rotulo}>{INVESTIMENTO.pagamentoRotulo}</span>
            {PAGAMENTO}
          </p>
          <p className={s.nota}>{INVESTIMENTO.nota}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
