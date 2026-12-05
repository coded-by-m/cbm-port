"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import s from "./quadro.module.css";

/**
 * A moldura que mostra uma das duas interfaces da Nexa.
 *
 * As interfaces são páginas de verdade, escritas numa largura de projeto
 * fixa de 1280px. Quem as reduz é esta moldura, com `transform: scale()` —
 * não um screenshot. Três razões: o texto continua nítido em qualquer tela,
 * as duas aparecem exatamente na mesma redução (o argumento da seção depende
 * disso) e uma mudança de copy em `dados.ts` aparece nas duas sem recapturar
 * nada.
 *
 * O PAN. A janela é mais curta que a página, e a página sobe conforme a
 * seção rola. O deslocamento vem de `--pan` (0 a 1), que o componente pai
 * anima uma vez e as duas molduras leem — então as duas andam juntas, do
 * topo ao rodapé, e a comparação nunca mostra uma versão numa parte da
 * página e a outra em outra. Cada uma percorre o próprio curso porque as
 * duas páginas têm alturas diferentes; o que está sincronizado é o
 * progresso, não o pixel.
 *
 * `--curso` é medido aqui, em px já escalados, e recalculado quando a
 * moldura muda de tamanho. Sem isso, o pan ou sobra (mostra fundo embaixo da
 * página) ou falta (nunca chega ao rodapé).
 */
export function NexaQuadro({
  rotulo,
  children,
  className,
}: {
  /** Descreve a tela para quem não a enxerga. A moldura é uma imagem. */
  rotulo: string;
  children: ReactNode;
  className?: string;
}) {
  const janela = useRef<HTMLDivElement>(null);
  const pagina = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const j = janela.current;
    const p = pagina.current;
    if (!j || !p) return;

    const medir = () => {
      const escala = j.clientWidth / 1280;
      const alturaEscalada = p.scrollHeight * escala;
      const curso = Math.max(0, alturaEscalada - j.clientHeight);
      j.style.setProperty("--escala", String(escala));
      j.style.setProperty("--curso", `${-curso}px`);
    };

    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(j);
    ro.observe(p);
    /* As fotos entram depois e mudam a altura da página. Sem este segundo
       passe o curso fica curto e o rodapé nunca aparece. */
    const imgs = Array.from(p.querySelectorAll("img"));
    Promise.all(imgs.map((i) => (i.complete ? null : i.decode().catch(() => null)))).then(medir);

    return () => ro.disconnect();
  }, []);

  return (
    <div className={[s.quadro, className].filter(Boolean).join(" ")}>
      <div className={s.janela} ref={janela} role="img" aria-label={rotulo}>
        <div className={s.pagina} ref={pagina} aria-hidden>
          {children}
        </div>
      </div>
    </div>
  );
}
