import { INVESTIMENTO } from "@/data/criacaoDeSites";
import { SeletorProjeto } from "./SeletorProjeto";
import s from "./exemplos.module.css";

export function InvestimentoExemplos() {
  return (
    <section className={s.fundo} aria-labelledby="investimento-titulo" data-cm-section="investimento">
      <div className={s.secao}>
        <p className={s.rotulo}>{INVESTIMENTO.eyebrow}</p>
        <h2 id="investimento-titulo">Site ou landing page?</h2>
        <SeletorProjeto />
        <Condicoes />
      </div>
    </section>
  );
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
