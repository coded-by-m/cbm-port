import { GOOGLE_MAPS_URL } from "@/lib/contact";
import { PROVA } from "@/data/criacaoDeSites";
import s from "./faixa-prova.module.css";

/**
 * Faixa de prova logo abaixo da hero (2026-12-11, preparação do tráfego
 * pago): duas afirmações curtas e verificáveis antes de qualquer seção.
 *
 *   · a nota no Google, com as estrelas no vermelho da marca, levando ao
 *     perfil do estúdio (o mesmo do `sameAs` do ProfessionalService). Sem o
 *     número de avaliações: decisão do Matheus, volta quando ele mandar.
 *   · onde os sites estão no ar.
 *
 * Nada de selo de PageSpeed: retirado por decisão dele. A faixa mora no mundo
 * da hero escura (mesmo fundo, margem e fio), então lê como o pé dela.
 */
export function FaixaProva() {
  return (
    <section className={s.faixa} aria-label="Avaliação e presença">
      <ul className={s.lista}>
        <li className={s.item}>
          <a
            className={s.google}
            href={GOOGLE_MAPS_URL}
            target="_blank"
            rel="noopener noreferrer"
            data-cm-cta="lp-prova-google"
            data-cm-place="faixa_prova">
            <span className={s.estrelas} role="img" aria-label={`Nota ${PROVA.nota} de 5`}>
              {Array.from({ length: 5 }, (_, i) => (
                <svg key={i} viewBox="0 0 12 12" aria-hidden>
                  <path d="M6 .6l1.62 3.5 3.83.42-2.85 2.6.8 3.78L6 8.98 2.6 10.9l.8-3.78L.55 4.52l3.83-.42z" />
                </svg>
              ))}
            </span>
            <span>{PROVA.google}</span>
            <span className={s.sr}> (abre o perfil no Google em outra aba)</span>
          </a>
        </li>
        <li className={s.item}>
          <span className={s.ponto} aria-hidden />
          {PROVA.presenca}
        </li>
        <li className={s.item}>
          <span className={s.ponto} aria-hidden />
          {PROVA.autor}
        </li>
      </ul>
    </section>
  );
}
