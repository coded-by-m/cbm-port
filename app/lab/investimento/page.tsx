import Link from "next/link";
import { Investimento } from "@/components/lp/investimento/Investimento";
import { AcaoWhatsApp } from "@/components/lp/acoes/Acoes";
import { SeletorProjeto } from "@/components/lp/investimento/SeletorProjeto";
import { Condicoes } from "@/components/lp/investimento/InvestimentoExemplos";
import { ofertas, type Oferta } from "@/components/lp/investimento/ofertas";
import { PRAZO } from "@/components/lab/perguntas/dados";
import { INVESTIMENTO } from "@/data/criacaoDeSites";
import { PUBLIC_PRICE } from "@/data/servicePages";
import s from "./lab.module.css";

export const metadata = { title: "Investimento · Laboratório Coded by M" };

const versoes = [
  ["01", "Objetivo", "Qual site faz sentido para você?"],
  ["02", "Comparativo", "Compare os dois formatos."],
  ["03", "Exemplos", "Site ou landing page?"],
  ["atual", "Anterior", ""],
] as const;

function Acao({ item, claro = false }: { item: Oferta; claro?: boolean }) {
  return (
    <AcaoWhatsApp className={s.acao} id={`lab-investimento-${item.id}`} mensagem={item.id}
      servico={item.id} sobre={claro ? "claro" : "escuro"}>
      {item.id === "institucional" ? "Orçar meu site" : "Orçar landing page"}
    </AcaoWhatsApp>
  );
}

function Preco({ item }: { item: Oferta }) {
  return <div className={s.preco}>
    <p>a partir de <strong>{PUBLIC_PRICE[item.id].display}</strong></p>
    <p>Em cerca de <b>{PRAZO[item.id]}</b></p>
  </div>;
}

function Objetivos() {
  return <div className={s.dupla}>
    {ofertas.map((item, i) => (
      <article key={item.id} className={s.oferta}>
        <p className={s.rotulo}><span>0{i + 1}</span> {item.nome}</p>
        <h2>{item.objetivo}</h2>
        <p>{item.exemplo}</p>
        <Preco item={item} />
        <Acao item={item} claro={i === 0} />
        {i === 0 && <small>{INVESTIMENTO.lancamento}</small>}
      </article>
    ))}
  </div>;
}

function Comparativo() {
  const linhas = [
    ["Investimento inicial", (o: Oferta) => PUBLIC_PRICE[o.id].display],
    ["Prazo médio", (o: Oferta) => PRAZO[o.id]],
    ["Objetivo", (o: Oferta) => o.resumo],
    ["Estrutura", (o: Oferta) => o.formato],
    ["Exemplo", (o: Oferta) => o.exemplo],
  ] as const;
  return <>
    <table className={s.tabela} aria-label="Comparação de serviços">
      <thead><tr><td aria-hidden /><th scope="col">Site institucional</th><th scope="col">Landing page</th></tr></thead>
      <tbody>{linhas.map(([nome, valor], i) => (
        <tr key={nome}><th scope="row">{nome}</th>
          {ofertas.map(o => <td key={o.id}>{i === 0 ? <><small>a partir de</small><strong>{valor(o)}</strong></> : valor(o)}</td>)}
        </tr>
      ))}</tbody>
    </table>
    <p className={s.aviso}>Site institucional · {INVESTIMENTO.lancamento}</p>
    <div className={s.botoes}>{ofertas.map(o => <Acao key={o.id} item={o} />)}</div>
  </>;
}

export default function Pagina({ searchParams }: { searchParams: Record<string, string | string[] | undefined> }) {
  const [v,, titulo] = versoes.find(([id]) => id === searchParams.v) ?? versoes[0];
  const limpo = searchParams.clean === "1";
  return <main className={s.lab}>
    {!limpo && <nav className={s.nav} aria-label="Versões de investimento">
      <span>Lab / Investimento</span>
      {versoes.map(([id, nome]) => <Link key={id} href={`?v=${id}`} aria-current={v === id ? "page" : undefined}>
        {id !== "atual" && <b>{id}</b>}{nome}
      </Link>)}
    </nav>}
    {v === "atual" ? <Investimento secao="lab-investimento" /> :
      <section className={s.secao}>
        <p className={s.rotulo}>{INVESTIMENTO.eyebrow}</p>
        <h1>{titulo}</h1>
        {v === "01" && <Objetivos />}
        {v === "02" && <Comparativo />}
        {v === "03" && <SeletorProjeto lab={searchParams.tipo === "landing" ? "landing" : "institucional"} limpo={limpo} />}
        <Condicoes />
      </section>}
  </main>;
}
