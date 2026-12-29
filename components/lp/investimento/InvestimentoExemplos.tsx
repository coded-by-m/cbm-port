import { AcaoWhatsApp } from "@/components/lp/acoes/Acoes";
import { INVESTIMENTO } from "@/data/criacaoDeSites";
import type { Oferta } from "./ofertas";
import { SeletorProjeto } from "./SeletorProjeto";
import s from "./exemplos.module.css";

export function InvestimentoExemplos({ inicial }: { inicial?: Oferta["id"] }) {
  return (
    <section className={s.fundo} aria-labelledby="investimento-titulo" data-cm-section="investimento">
      <div className={s.secao}>
        <p className={s.rotulo}>{INVESTIMENTO.eyebrow}</p>
        <h2 id="investimento-titulo">Site ou landing page?</h2>
        <SeletorProjeto inicial={inicial} />
        <JaTemSite />
        <Condicoes />
      </div>
    </section>
  );
}

/** A terceira entrada da seção: quem já tem site não precisa escolher formato. */
function JaTemSite() {
  const { titulo, texto, cta } = INVESTIMENTO.redesign;
  return <div className={s.redesign}>
    <div>
      <h3>{titulo}</h3>
      <p>{texto}</p>
    </div>
    <AcaoWhatsApp className={s.acao} id="lp-investimento-redesign" lugar="investimento_redesign"
      mensagem="redesign" servico="redesign">{cta}</AcaoWhatsApp>
  </div>;
}

export function Condicoes() {
  return <div className={s.condicoes}>
    <div>
      <h3>{INVESTIMENTO.inclusoRotulo}</h3>
      <ul>{INVESTIMENTO.inclusos.map(t => <li key={t}>{t}</li>)}</ul>
    </div>
    <div>
      <h3>Antes de contratar</h3>
      <p>{INVESTIMENTO.nota}</p>
      <dl>{INVESTIMENTO.condicoes.map(c =>
        <div key={c.nome}><dt>{c.nome}</dt><dd>{c.texto}</dd></div>)}</dl>
    </div>
  </div>;
}
