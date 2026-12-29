"use client";

import { createContext, useContext, type ReactNode } from "react";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { useCampaignHref } from "@/components/lp/LpCta";
import { WA_LANDING, type WaLandingKey } from "@/lib/contact";
import s from "./acoes.module.css";

/**
 * As ações da landing `/criacao-de-sites`. As regras visuais estão em
 * `acoes.module.css`; aqui fica o que cada uma É:
 *
 *   <AcaoWhatsApp>  primária, conversão. Fenda Bicolor, rodada 12 de /lab/acoes.
 *   <AcaoExplorar>  secundária, navegação dentro do site. Fenda vazada.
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

/**
 * O pedido que os botões sem mensagem própria fazem. Na abertura de landing
 * page (`/criacao-de-sites/landing-page`) a conversa já chega dizendo isso.
 */
const Pedido = createContext<"orcamento" | "landing">("orcamento");
export function PedidoPadrao({ value, children }: { value: "orcamento" | "landing"; children: ReactNode }) {
  return <Pedido.Provider value={value}>{children}</Pedido.Provider>;
}

/** O link do WhatsApp de uma das mensagens da landing, com a origem da campanha. */
export function useWhatsAppHref(mensagem?: WaLandingKey, busca?: string | null) {
  const padrao = useContext(Pedido);
  return useCampaignHref(WA_LANDING[mensagem ?? padrao], busca);
}

/** A seta diagonal antiga. Só a HeroEstudio (laboratório) ainda a usa. */
export function SetaDiagonal({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden focusable="false">
      <path d="M6 18 18 6M18 6H9M18 6v9" stroke="currentColor" strokeWidth="2" strokeLinecap="square" />
    </svg>
  );
}

/** O triângulo da marca (equilátero, como o do logotipo), apontando para onde
 *  a ação leva: para baixo na âncora, para a direita na rota. Substituiu a
 *  seta fina em 2026-12-11 e, em 2026-12-17, as que restavam na página. Com
 *  `className`, quem chama decide tamanho e movimento. */
export function SetaNavegacao({ seta, className }: { seta: "baixo" | "cima" | "direita"; className?: string }) {
  if (seta === "cima") {
    return (
      <svg className={className ?? s.seta} data-seta="cima" viewBox="0 0 10 8.66" width="9" height="7.8" aria-hidden focusable="false">
        <path d="M0 8.66h10L5 0z" fill="currentColor" />
      </svg>
    );
  }
  return seta === "baixo" ? (
    <svg className={className ?? s.seta} data-seta="baixo" viewBox="0 0 10 8.66" width="9" height="7.8" aria-hidden focusable="false">
      <path d="M0 0h10L5 8.66z" fill="currentColor" />
    </svg>
  ) : (
    <svg className={className ?? s.seta} data-seta="direita" viewBox="0 0 8.66 10" width="7.8" height="9" aria-hidden focusable="false">
      <path d="M0 0l8.66 5L0 10z" fill="currentColor" />
    </svg>
  );
}

export function AcaoWhatsApp({
  id,
  mensagem,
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
  const padrao = useContext(Pedido);
  const pedido = servico ?? (!mensagem && padrao === "landing" ? "landing" : undefined);
  return (
    <a
      className={`${s.acao} ${s.bicolor}${className ? ` ${className}` : ""}`}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      data-tamanho={tamanho}
      data-sobre={sobre}
      data-cm-role="whatsapp"
      data-cm-id={id}
      data-cm-cta={id}
      data-cm-service={pedido}
      data-cm-place={lugar}
      data-cm-label={typeof children === "string" ? children : undefined}
    >
      <span className={s.simbolo}><WhatsAppIcon size={tamanho === "sm" ? 16 : 20} /></span>
      <span className={s.texto}>{children}</span>
      {canal && <span className={s.canal} data-canal="" aria-hidden>WhatsApp</span>}
      <span className={s.leitor}> pelo WhatsApp (abre em nova aba)</span>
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
      className={`${s.acao} ${s.explorar}${className ? ` ${className}` : ""}`}
      href={href}
      data-sobre={sobre}
      data-cm-cta={id}
    >
      <span className={s.rotulo}>{children}</span>
      <span className={s.ponta}><SetaNavegacao seta={seta} /></span>
    </a>
  );
}
