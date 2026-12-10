"use client";

import type { ReactNode } from "react";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { useCampaignHref } from "@/components/lp/LpCta";
import { WA_LANDING, type WaLandingKey } from "@/lib/contact";
import s from "./acoes.module.css";

/**
 * As três ações da landing `/criacao-de-sites`. As regras visuais estão em
 * `acoes.module.css`; aqui fica o que cada uma É:
 *
 *   <AcaoWhatsApp>  primária, conversão. Abre a conversa direto.
 *   <AcaoExplorar>  secundária, navegação dentro do site.
 *   <AcaoTexto>     terciária, link complementar.
 *
 * Medição: `id` vira `data-cm-cta` (clique em botão de ação) e, na primária,
 * também `data-cm-id` (o "onde" do clique no WhatsApp). O listener global de
 * `components/analytics/Analytics.tsx` cuida do resto — nenhuma ação daqui
 * tem `onClick`.
 */

type Sobre = "escuro" | "claro";

/** O link do WhatsApp de uma das mensagens da landing, com a origem da campanha. */
export function useWhatsAppHref(mensagem: WaLandingKey = "orcamento") {
  return useCampaignHref(WA_LANDING[mensagem]);
}

/** A seta diagonal da conversão: a mesma em todo CTA de contato. */
export function SetaDiagonal({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden focusable="false">
      <path d="M6 18 18 6M18 6H9M18 6v9" stroke="currentColor" strokeWidth="2" strokeLinecap="square" />
    </svg>
  );
}

function SetaNavegacao({ seta }: { seta: "baixo" | "direita" }) {
  return seta === "baixo" ? (
    <svg className={s.seta} data-seta="baixo" viewBox="0 0 10 10" width="10" height="10" aria-hidden focusable="false">
      <path d="M5 0v9M1 5l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.25" />
    </svg>
  ) : (
    <svg className={s.seta} data-seta="direita" viewBox="0 0 22 10" width="22" height="10" aria-hidden focusable="false">
      <path d="M0 5h20M16 1l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.25" />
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
  className,
  children,
}: {
  /** `data-cm-cta` e `data-cm-id`: onde o clique aconteceu. */
  id: string;
  /** Posição no layout para a medição (`header`, `hero`, `sticky-bar`…). O padrão é `section`. */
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
  const href = useWhatsAppHref(mensagem);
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
      <WhatsAppIcon size={tamanho === "sm" ? 14 : 16} />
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
      <SetaDiagonal className={s.setaDiagonal} />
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
  return (
    <a
      className={`${s.acao} ${s.secundaria}${className ? ` ${className}` : ""}`}
      href={href}
      data-sobre={sobre}
      data-cm-cta={id}
    >
      <span className={s.texto}>{children}</span>
      <SetaNavegacao seta={seta} />
    </a>
  );
}

export function AcaoTexto({
  id,
  href,
  seta,
  sobre = "escuro",
  projeto,
  className,
  children,
}: {
  id: string;
  href: string;
  seta?: "baixo" | "direita";
  sobre?: Sobre;
  /** Slug do projeto, quando o link leva a um case (`portfolio_click`). */
  projeto?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <a
      className={`${s.acao} ${s.terciaria}${className ? ` ${className}` : ""}`}
      href={href}
      data-sobre={sobre}
      data-cm-cta={id}
      data-cm-portfolio={projeto}
    >
      {children}
      {seta && <SetaNavegacao seta={seta} />}
    </a>
  );
}
