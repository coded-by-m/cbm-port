import type { Metadata } from "next";
import Link from "next/link";
import { FinalStatement, type Estado } from "@/components/lab/contato/FinalStatement";
import { FinalStatementV2 } from "@/components/lab/contato/v2/FinalStatementV2";
import { FinalStatementV3 } from "@/components/lab/contato/v3/FinalStatementV3";
import { DEPENDENCIAS } from "@/components/lab/contato/dados";
import s from "./page.module.css";

export const metadata: Metadata = { title: "Laboratório · encerramento e contato (playground)" };

const ESTADOS: { id: Estado; rotulo: string; nota: string }[] = [
  { id: "inicial", rotulo: "Inicial", nota: "vazio, foco e preenchido vivem aqui — são estados de campo" },
  { id: "erro", rotulo: "Erro de envio", nota: "o backend recusou; os dados continuam no formulário" },
  { id: "sem-backend", rotulo: "Indisponível", nota: "V3: o recebimento saiu do ar; V1/V2: sem backend" },
  { id: "enviando", rotulo: "Enviando", nota: "trava contra envio duplicado, campos desabilitados" },
  { id: "sucesso", rotulo: "Sucesso", nota: "SÓ após confirmação real do backend" },
];

/**
 * As duas composições vivas. A V1 fica de pé para comparação, como
 * pedido — não é histórico de git, é uma rota que abre.
 */
const VERSOES = [
  {
    id: "v3",
    rotulo: "V3 · Conversational Edition",
    nota: "WhatsApp primeiro: bloco grafite sobre off-white, formulário recolhido (?aberto=1 abre, ?form=0 mostra a página sem o recebimento configurado)",
  },
  {
    id: "v2",
    rotulo: "V2 · Refinamento premium",
    nota: "campo em escala de manchete, chapa off-white no tipo de projeto, WhatsApp dentro da grade",
  },
  {
    id: "v1",
    rotulo: "V1 · Primeira entrega",
    nota: "a composição original, preservada para comparação",
  },
] as const;

type VersaoId = (typeof VERSOES)[number]["id"];

/**
 * Creative Playground da seção 08 (The Final Statement). Herda o noindex
 * de `app/lab/layout.tsx`.
 *
 *   ?v=v3|v2|v1                                 troca de composição (V3 é o padrão)
 *   ?aberto=1 · ?form=0                         só na V3: formulário aberto; sem recebimento configurado (formulário oculto)
 *   ?estado=erro|sem-backend|enviando|sucesso   força um estado
 *   ?static=1                                   sem a revelação de entrada
 *   ?clean=1                                    sem o dossiê e sem as barras
 */
export default function ContatoLabPage({
  searchParams,
}: {
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const um = (k: string) => {
    const v = searchParams[k];
    return Array.isArray(v) ? v[0] : v;
  };
  const limpo = um("clean") === "1";
  const estatico = um("static") === "1";
  const estado: Estado = ESTADOS.find((e) => e.id === um("estado"))?.id ?? "inicial";
  const versao: VersaoId = VERSOES.find((v) => v.id === um("v"))?.id ?? "v3";

  const link = (p: Partial<{ v: string; estado: string }>) => {
    const q = new URLSearchParams();
    q.set("v", p.v ?? versao);
    q.set("estado", p.estado ?? estado);
    if (estatico) q.set("static", "1");
    return `/lab/contato?${q.toString()}`;
  };

  const Secao = versao === "v1" ? FinalStatement : FinalStatementV2;

  return (
    <main className={s.main} id="top">
      {!limpo && (
        <>
          <nav className={s.barra} aria-label="Composições">
            <span className={s.barraTitulo}>Composição</span>
            {VERSOES.map((v) => (
              <Link
                key={v.id}
                href={link({ v: v.id })}
                className={s.barraItem}
                data-ativo={versao === v.id ? "" : undefined}
                title={v.nota}
              >
                {v.rotulo}
              </Link>
            ))}
            <span className={s.barraNota}>{VERSOES.find((v) => v.id === versao)?.nota}</span>
          </nav>

          <nav className={s.barra} aria-label="Estados do formulário">
            <span className={s.barraTitulo}>Estados</span>
            {ESTADOS.map((e) => (
              <Link
                key={e.id}
                href={link({ estado: e.id })}
                className={s.barraItem}
                data-ativo={estado === e.id ? "" : undefined}
                title={e.nota}
              >
                {e.rotulo}
              </Link>
            ))}
            <span className={s.barraNota}>{ESTADOS.find((e) => e.id === estado)?.nota}</span>
          </nav>
        </>
      )}

      {/* A V3 envia de verdade para /api/lead (que responde 503 enquanto o
          recebimento não estiver configurado neste ambiente). V1 e V2 não
          enviam nada. O estado forçado acima é só inspeção visual. */}
      {versao === "v3" ? (
        <FinalStatementV3
          estatico={estatico}
          abertoInicial={um("aberto") === "1" || estado !== "inicial"}
          formulario={um("form") !== "0"}
          estadoInicial={estado === "sem-backend" ? "indisponivel" : estado}
        />
      ) : (
        <Secao estatico={estatico} estadoInicial={estado} />
      )}

      {!limpo && (
        <section className={s.dossie}>
          <h2 className={s.dossieTitulo}>O que falta para publicar</h2>
          <p className={s.dossieIntro}>
            O formulário da V3 tem recebimento próprio: <code>/api/lead</code> grava o pedido num
            Postgres e avisa o responsável, e a mensagem de sucesso só aparece depois dessa
            confirmação. <b>Nada é simulado e nada abre o WhatsApp sozinho.</b> O código está pronto;
            o que falta é configuração externa, listada abaixo e em <code>docs/lp/leads.md</code>.
          </p>
          <ul className={s.dossieLista}>
            {DEPENDENCIAS.map((d) => (
              <li key={d.id} className={s.dossieItem}>
                <span className={s.dossieIndex}>—</span>
                <strong className={s.dossieOQue}>{d.o_que}</strong>
                <span className={s.dossieFonte}>{d.medida}</span>
                <span className={s.dossiePorQue}>{d.por_que}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
