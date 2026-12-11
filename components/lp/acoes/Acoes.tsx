"use client";

import { useId, type CSSProperties, type ReactNode } from "react";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { useCampaignHref } from "@/components/lp/LpCta";
import { WA_LANDING, type WaLandingKey } from "@/lib/contact";
import s from "./acoes.module.css";

/**
 * As ações da landing `/criacao-de-sites`. As regras visuais estão em
 * `acoes.module.css`; aqui fica o que cada uma É:
 *
 *   <AcaoWhatsApp>  primária, conversão. Abre a conversa direto. Desde
 *                   2026-12-11 tem o canto da rodada 8 de /lab/acoes: o
 *                   triângulo cortado a 45°, que vira no hover.
 *   <AcaoExplorar>  secundária, navegação dentro do site. Sobre o escuro é
 *                   vidro líquido (rodada 9 de /lab/acoes, V1).
 *
 * O link complementar (terciário) não é componente: cada seção o escreve na
 * tipografia dos próprios rótulos, sem sublinhado e sem seta (2026-12-10).
 *
 * Medição: `id` vira `data-cm-cta` (clique em botão de ação) e, na primária,
 * também `data-cm-id` (o "onde" do clique no WhatsApp). O listener global de
 * `components/analytics/Analytics.tsx` cuida do resto — nenhuma ação daqui
 * tem `onClick`.
 */

type Sobre = "escuro" | "claro";

/** O link do WhatsApp de uma das mensagens da landing, com a origem da campanha. */
export function useWhatsAppHref(mensagem: WaLandingKey = "orcamento", busca?: string | null) {
  return useCampaignHref(WA_LANDING[mensagem], busca);
}

/** A seta diagonal dos CTAs de contato do encerramento (a primária usa o canto). */
export function SetaDiagonal({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden focusable="false">
      <path d="M6 18 18 6M18 6H9M18 6v9" stroke="currentColor" strokeWidth="2" strokeLinecap="square" />
    </svg>
  );
}

/** O triângulo da marca (equilátero, como o do logotipo), apontando para onde
 *  a ação leva: para baixo na âncora, para a direita na rota. Substituiu a
 *  seta fina em 2026-12-11. */
function SetaNavegacao({ seta }: { seta: "baixo" | "direita" }) {
  return seta === "baixo" ? (
    <svg className={s.seta} data-seta="baixo" viewBox="0 0 10 8.66" width="9" height="7.8" aria-hidden focusable="false">
      <path d="M0 0h10L5 8.66z" fill="currentColor" />
    </svg>
  ) : (
    <svg className={s.seta} data-seta="direita" viewBox="0 0 8.66 10" width="7.8" height="9" aria-hidden focusable="false">
      <path d="M0 0l8.66 5L0 10z" fill="currentColor" />
    </svg>
  );
}

export function AcaoWhatsApp({
  id,
  mensagem = "orcamento",
  tamanho = "md",
  sobre = "escuro",
  servico,
  lugar,
  canal = false,
  busca,
  className,
  children,
}: {
  /** Query de onde a campanha veio, se não for a desta página (ver `useCampaignHref`). */
  busca?: string | null;
  /** `data-cm-cta` e `data-cm-id`: onde o clique aconteceu. */
  id: string;
  /** Posição no layout para a medição (`header`, `hero`, `sticky_mobile`, `antes_depois`, `investimento_*`, `cta_final`…). O padrão é `section`. */
  lugar?: string;
  /** Escreve "WhatsApp" ao lado da seta, onde o glifo sozinho não basta. */
  canal?: boolean;
  mensagem?: WaLandingKey;
  tamanho?: "sm" | "md";
  sobre?: Sobre;
  /** Só quando o CTA já diz o serviço (ex.: redesign). Vai para a medição. */
  servico?: string;
  className?: string;
  children: ReactNode;
}) {
  const href = useWhatsAppHref(mensagem, busca);
  return (
    <a
      className={`${s.acao} ${s.primaria}${className ? ` ${className}` : ""}`}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      data-tamanho={tamanho}
      data-sobre={sobre}
      data-cm-role="whatsapp"
      data-cm-id={id}
      data-cm-cta={id}
      data-cm-service={servico}
      data-cm-place={lugar}
      data-cm-label={typeof children === "string" ? children : undefined}
    >
      <WhatsAppIcon size={tamanho === "sm" ? 16 : 18} />
      <span className={s.texto}>{children}</span>
      {canal ? (
        <>
          <span className={s.canal} data-canal="" aria-hidden>
            WhatsApp
          </span>
          <span className={s.leitor}> pelo WhatsApp (abre em nova aba)</span>
        </>
      ) : (
        <span className={s.leitor}> pelo WhatsApp (abre em nova aba)</span>
      )}
      {/* A seta é o canto: o triângulo que sai do corte e vira no hover. */}
      <span className={s.canto} aria-hidden />
    </a>
  );
}

export function AcaoExplorar({
  id,
  href,
  seta = "direita",
  sobre = "escuro",
  className,
  children,
}: {
  id: string;
  href: string;
  seta?: "baixo" | "direita";
  sobre?: Sobre;
  className?: string;
  children: ReactNode;
}) {
  // Um filtro de refração por instância: id único, sem repetir na página.
  const filtroId = `vidro-${useId().replace(/:/g, "")}`;
  const vidro = sobre === "escuro";
  return (
    <a
      className={`${s.acao} ${s.secundaria}${className ? ` ${className}` : ""}`}
      href={href}
      data-sobre={sobre}
      data-cm-cta={id}
      style={vidro ? ({ "--vidro": `url(#${filtroId})` } as CSSProperties) : undefined}
    >
      {vidro && (
        <svg className={s.filtro} width="0" height="0" aria-hidden focusable="false">
          <filter id={filtroId} x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
            <feTurbulence type="fractalNoise" baseFrequency="0.012 0.022" numOctaves={2} seed={11} result="ruido" />
            <feGaussianBlur in="ruido" stdDeviation="1.5" result="suave" />
            <feDisplacementMap in="SourceGraphic" in2="suave" scale={26} xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </svg>
      )}
      <span className={s.texto}>{children}</span>
      <SetaNavegacao seta={seta} />
    </a>
  );
}
