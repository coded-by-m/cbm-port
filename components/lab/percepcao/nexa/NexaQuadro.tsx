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
 * anima uma vez e as duas molduras leem.
 *
 * O CURSO É COMUM ÀS DUAS. Cada moldura mede o próprio curso possível — em
 * px já escalados — mas quem manda é o MENOR dos dois, escrito em `--curso`
 * no elemento da comparação e herdado pelas duas. Antes cada uma percorria
 * o seu, e o progresso ficava sincronizado sem o pixel estar: depois que a
 * tela 01 encolheu, ela percorria 76px contra 623px da 02, uma ficava
 * praticamente parada e a outra rolava o site inteiro. Parecia defeito, e
 * quebrava o "enquadramento consistente" que a seção promete — se as duas
 * telas andam distâncias diferentes, não é mais a mesma régua. Pelo menor,
 * as duas andam o mesmo tanto e nenhuma passa do próprio rodapé.
 *
 * Fora de uma comparação (`[data-comparacao]`), a moldura volta a percorrer
 * o curso que ela mesma mediu.
 */

/**
 * Lê o curso que cada moldura do grupo mediu e publica o menor deles no
 * grupo. Roda a cada medição de qualquer uma das molduras, então o valor se
 * corrige sozinho quando a segunda termina de medir ou quando uma foto
 * entra e muda a altura de uma das páginas.
 */
function sincronizaCurso(janela: HTMLElement) {
  const grupo = janela.closest<HTMLElement>("[data-comparacao]");
  if (!grupo) {
    janela.style.setProperty("--curso", `${-Number(janela.dataset.curso ?? 0)}px`);
    return;
  }
  const medidos = Array.from(grupo.querySelectorAll<HTMLElement>("[data-curso]")).map(
    (m) => Number(m.dataset.curso) || 0,
  );
  if (!medidos.length) return;
  grupo.style.setProperty("--curso", `${-Math.min(...medidos)}px`);
}
/* `inert` como atributo vazio: o React 18 só serializa a forma em string, e
   os tipos do React declaram booleano (forma do React 19). */
const INERTE = { inert: "" } as unknown as Record<string, never>;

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
      const proprio = Math.max(0, alturaEscalada - j.clientHeight);
      j.style.setProperty("--escala", String(escala));
      /* O curso próprio fica no DOM, não em estado: é dele que a outra
         moldura precisa, e as duas são irmãs, não pai e filho. */
      j.dataset.curso = String(Math.round(proprio));
      sincronizaCurso(j);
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
    /* A tela é demonstração, não conteúdo da página (2026-12-09):
       - `data-nosnippet`: o Google não usa o texto fictício (nome, telefone,
         e-mail da Nexa) em trechos de resultado;
       - `data-cm-ignore`: o tracker não captura clique aqui dentro;
       - `inert` + `pointer-events: none` (quadro.module.css): nada é
         focável, selecionável ou tocável — o telefone fictício não vira
         link de discagem no celular. */
    <div className={[s.quadro, className].filter(Boolean).join(" ")} data-nosnippet="" data-cm-ignore="">
      <div className={s.janela} ref={janela} role="img" aria-label={rotulo}>
        <div className={s.pagina} ref={pagina} aria-hidden {...INERTE}>
          {children}
        </div>
      </div>
    </div>
  );
}
