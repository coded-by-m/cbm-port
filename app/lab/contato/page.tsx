import type { Metadata } from "next";
import Link from "next/link";
import { FinalStatement, type Estado } from "@/components/lab/contato/FinalStatement";
import { DEPENDENCIAS } from "@/components/lab/contato/dados";
import s from "./page.module.css";

export const metadata: Metadata = { title: "Laboratório · encerramento e contato (playground)" };

const ESTADOS: { id: Estado; rotulo: string; nota: string }[] = [
  { id: "inicial", rotulo: "Inicial", nota: "vazio, foco e preenchido vivem aqui — são estados de campo" },
  { id: "erro", rotulo: "Erro de envio", nota: "o backend recusou; os dados continuam no formulário" },
  { id: "sem-backend", rotulo: "Sem backend", nota: "o estado real de hoje: caminho honesto pelo WhatsApp" },
  { id: "enviando", rotulo: "Enviando", nota: "trava contra envio duplicado, campos desabilitados" },
  { id: "sucesso", rotulo: "Sucesso", nota: "SÓ após confirmação real do backend" },
];

/**
 * Creative Playground da seção 08 (The Final Statement). Herda o noindex
 * de `app/lab/layout.tsx`.
 *
 *   ?estado=erro|sem-backend|enviando|sucesso   força um estado
 *   ?static=1                                   sem a revelação de entrada
 *   ?clean=1                                    sem o dossiê e sem a barra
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
  const pedido = um("estado");
  const estado: Estado =
    ESTADOS.find((e) => e.id === pedido)?.id ?? "inicial";

  return (
    <main className={s.main} id="top">
      {!limpo && (
        <nav className={s.barra} aria-label="Estados do formulário">
          <span className={s.barraTitulo}>Estados</span>
          {ESTADOS.map((e) => (
            <Link
              key={e.id}
              href={`/lab/contato?estado=${e.id}`}
              className={s.barraItem}
              data-ativo={estado === e.id ? "" : undefined}
              title={e.nota}
            >
              {e.rotulo}
            </Link>
          ))}
          <span className={s.barraNota}>
            {ESTADOS.find((e) => e.id === estado)?.nota}
          </span>
        </nav>
      )}

      {/* `onEnviar` NÃO é passada: sem backend, o componente nunca mostra
          sucesso por conta própria. O estado forçado acima serve só para
          inspeção visual aqui no playground. */}
      <FinalStatement estatico={um("static") === "1"} estadoInicial={estado} />

      {!limpo && (
        <section className={s.dossie}>
          <h2 className={s.dossieTitulo}>O que falta para publicar</h2>
          <p className={s.dossieIntro}>
            Não existe rota de formulário neste repositório, e a seção de contato da landing atual
            diz no próprio comentário que não tem formulário de propósito — <b>&quot;um formulário
            sem backend seria um retorno falso&quot;</b>. Por isso a mensagem de sucesso aqui só
            aparece depois de uma confirmação real: o componente recebe <code>onEnviar</code> e, sem
            ela, oferece o WhatsApp com tudo o que a pessoa escreveu. Nada é simulado.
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
