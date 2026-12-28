"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CONSENT_EVENT, getConsent, setConsent } from "@/lib/analytics";
import { PRIVACY_PATH } from "@/data/privacidade";
import { cbm } from "@/lib/palette";

const BOTAO: React.CSSProperties = {
  flex: "1 1 auto",
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  minHeight: 44,
  background: "transparent",
  color: "#F5F2ED",
  borderWidth: 1,
  borderStyle: "solid",
  borderColor: "rgba(245,242,237,0.38)",
  borderRadius: 0,
  padding: "0 8px",
  fontFamily: "Satoshi, sans-serif",
  fontWeight: 700,
  fontSize: 14,
  textDecoration: "none",
  cursor: "pointer",
};

/**
 * Banner de consentimento de cookies (LGPD) — no design system da marca.
 *
 * Aparece em todas as páginas enquanto não há decisão salva. "Aceitar" libera os
 * cookies do Google (Consent Mode) e carrega o Meta Pixel; "Recusar" mantém tudo
 * negado; "Preferências" leva à escolha explicada em /privacidade#cookies.
 * Linguagem angular (border-radius 0), fundo escuro da paleta ativa (token `base`), acento vermelho raro.
 *
 * Faixa baixa, e não um cartão: o cartão de antes cobria um quinto da tela no
 * celular e disputava a dobra com o botão de orçamento. Texto e botões ficam
 * na mesma linha quando cabem (cerca de 64px de altura) e quebram em duas no
 * celular (cerca de 90px).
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
        width: "min(calc(100vw - 24px), 580px)",
        boxSizing: "border-box",
        background: cbm("base", 0.94),
        backdropFilter: "blur(10px)",
        WebkitBackdropFilter: "blur(10px)",
        border: "1px solid rgba(245,242,237,0.14)",
        padding: "10px 12px 10px 14px",
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        gap: "8px 16px",
        boxShadow: "0 18px 44px -12px rgba(0,0,0,0.8)",
      }}
    >
      <p
        style={{
          flex: "1 1 230px",
          margin: 0,
          fontFamily: "Satoshi, sans-serif",
          fontWeight: 400,
          fontSize: 13,
          lineHeight: 1.45,
          color: cbm("gray-200"),
        }}
      >
        Usamos cookies para medir as visitas e o resultado dos anúncios.
      </p>

      <div style={{ flex: "1 1 290px", display: "flex", gap: 8 }}>
        <button
          type="button"
          className="focus-signal"
          onClick={() => decide("granted")}
          style={{
            ...BOTAO,
            background: "rgba(245,242,237,0.94)",
            color: cbm("base"),
            borderColor: "rgba(245,242,237,0.94)",
          }}
        >
          Aceitar
        </button>
        <button type="button" className="focus-signal" onClick={() => decide("denied")} style={BOTAO}>
          Recusar
        </button>
        {/* Sem prefetch: a faixa aparece na primeira tela de toda página, e o
            Next baixaria a /privacidade junto com a primeira dobra. */}
        <Link
          href={`${PRIVACY_PATH}#cookies`}
          prefetch={false}
          aria-label="Preferências de cookies e política de privacidade"
          className="focus-signal"
          style={{ ...BOTAO, borderColor: "transparent" }}
        >
          Preferências
        </Link>
      </div>
    </div>
  );
}
