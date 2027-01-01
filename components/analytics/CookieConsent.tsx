"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CONSENT_EVENT, getConsent, setConsent } from "@/lib/analytics";
import { PRIVACY_PATH } from "@/data/privacidade";
import { cbm } from "@/lib/palette";

/** Aceitar e Recusar com o mesmo peso: nenhuma das duas é a escolha "certa". */
const BOTAO: React.CSSProperties = {
  flex: "none",
  minHeight: 44,
  background: "transparent",
  color: "#F5F2ED",
  border: "1px solid rgba(245,242,237,0.38)",
  borderRadius: 0,
  padding: "0 12px",
  fontFamily: "Satoshi, sans-serif",
  fontWeight: 700,
  fontSize: 13,
  cursor: "pointer",
};

/**
 * Faixa de consentimento de cookies (LGPD), no design system da marca.
 *
 * Aparece em todas as páginas enquanto não há decisão salva. "Aceitar" libera os
 * cookies do Google (Consent Mode) e carrega o Meta Pixel; "Recusar" mantém tudo
 * negado; "Preferências" leva à escolha explicada em /privacidade#cookies.
 *
 * Discreta de propósito (2027-01-01): uma linha só, também no celular. Não
 * escurece a tela, não bloqueia nada e quem ignora navega normalmente.
 *
 * A posição fica em `.aviso-cookies` (globals.css): no celular a faixa sobe para
 * ficar acima do que estiver fixo na base (a barra ou o botão do WhatsApp).
 */
export function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (getConsent() === null) setVisible(true);
    // A escolha também pode ser feita em /privacidade.
    const hide = () => setVisible(false);
    window.addEventListener(CONSENT_EVENT, hide);
    return () => window.removeEventListener(CONSENT_EVENT, hide);
  }, []);

  if (!visible) return null;

  const decide = (value: "granted" | "denied") => {
    setConsent(value);
    setVisible(false);
  };

  return (
    <div
      role="dialog"
      aria-label="Consentimento de cookies"
      className="aviso-cookies"
      style={{
        position: "fixed",
        left: "clamp(12px,3vw,20px)",
        right: "auto",
        zIndex: 200,
        maxWidth: "calc(100vw - 24px)",
        boxSizing: "border-box",
        background: cbm("base", 0.94),
        backdropFilter: "blur(10px)",
        WebkitBackdropFilter: "blur(10px)",
        border: "1px solid rgba(245,242,237,0.14)",
        padding: "6px 6px 6px 12px",
        display: "flex",
        alignItems: "center",
        gap: 12,
      }}
    >
      <p
        style={{
          flex: "0 1 auto",
          minWidth: 0,
          margin: 0,
          fontFamily: "Satoshi, sans-serif",
          fontWeight: 400,
          fontSize: 13,
          lineHeight: 1.35,
          color: cbm("gray-200"),
        }}
      >
        Usamos cookies para medir visitas e anúncios.{" "}
        {/* Sem prefetch: a faixa aparece na primeira tela de toda página, e o
            Next baixaria a /privacidade junto com a primeira dobra. */}
        <Link
          href={`${PRIVACY_PATH}#cookies`}
          prefetch={false}
          aria-label="Preferências de cookies e política de privacidade"
          className="focus-signal"
          style={{
            display: "inline-block",
            padding: "4px 0",
            margin: "-4px 0",
            fontWeight: 700,
            color: "#F5F2ED",
            textDecoration: "none",
          }}
        >
          Preferências
        </Link>
      </p>

      <div style={{ flex: "none", display: "flex", gap: 6 }}>
        <button type="button" className="focus-signal" onClick={() => decide("granted")} style={BOTAO}>
          Aceitar
        </button>
        <button type="button" className="focus-signal" onClick={() => decide("denied")} style={BOTAO}>
          Recusar
        </button>
      </div>
    </div>
  );
}
