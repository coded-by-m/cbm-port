"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  GA_ID,
  GOOGLE_ADS_ID,
  META_PIXEL_ID,
  CONSENT_EVENT,
  getConsent,
  contactKind,
  safeLabel,
  trackContact,
  trackCta,
  trackEvent,
  trackPortfolio,
  trackProjectOpen,
  type ConsentValue,
} from "@/lib/analytics";
import { currentAttribution } from "@/lib/attribution";

/**
 * Carrega GA4, Google Ads e Meta Pixel APENAS após consentimento (LGPD).
 *
 * Os <Script> só entram no DOM quando o consentimento é "granted" — antes disso
 * nenhum request de rastreamento sai. Reage à mudança de consentimento sem
 * reload (via CONSENT_EVENT) e dispara page_view em navegações client-side
 * (o App Router não faz isso sozinho).
 */
export function Analytics() {
  const [consent, setConsentState] = useState<ConsentValue | null>(null);
  const pathname = usePathname();
  const firstRun = useRef(true);

  // Estado inicial + escuta mudanças de consentimento.
  useEffect(() => {
    setConsentState(getConsent());
    const onChange = (e: Event) =>
      setConsentState((e as CustomEvent<ConsentValue>).detail);
    window.addEventListener(CONSENT_EVENT, onChange);
    return () => window.removeEventListener(CONSENT_EVENT, onChange);
  }, []);

  // page_view em troca de rota (o primeiro é enviado pelo próprio init).
  useEffect(() => {
    if (consent !== "granted") return;
    if (firstRun.current) {
      firstRun.current = false;
      return;
    }
    window.gtag?.("event", "page_view", { page_path: pathname });
    window.fbq?.("track", "PageView");
  }, [pathname, consent]);

  // Atribuição do lead: guarda as UTMs da chegada (só nesta aba) para o
  // formulário não perdê-las se a pessoa navegar antes de enviar. O
  // identificador de clique (gclid/gbraid/wbraid) só é guardado com
  // consentimento; se ele for retirado, o que estava guardado é apagado.
  useEffect(() => {
    currentAttribution(consent === "granted");
  }, [consent, pathname]);

  // Contato e formulário → Coded Insights sempre (first-party, sem cookie).
  // GA4/Meta continuam atrás do consentimento, dentro de `trackEvent`.
  //
  // O listener fica em `window` na captura: roda antes do autocapture do
  // tracker (que escuta `document`). `stopPropagation` evita o evento em
  // dobro. O default do link segue — a navegação não é cancelada. Se o
  // tracker ainda não carregou, o clique segue e o autocapture cobre.
  useEffect(() => {
    // Duplo clique e toque repetido no mesmo link contam uma vez só.
    let last = { key: "", at: 0 };
    const onClick = (e: MouseEvent) => {
      if (e.type === "auxclick" && e.button !== 1) return;
      const link = (e.target as Element | null)?.closest?.("a[href]");
      if (!link) return;
      const href = link.getAttribute("href") ?? "";
      const kind = contactKind(href);
      // `data-cm-cta` marca um botão de ação; `data-cm-project`, o link que
      // abre o site no ar de um projeto. São etapas diferentes do funil: o
      // clique no CTA não é o clique no WhatsApp, e nenhum dos dois é contato.
      const cta = link.getAttribute("data-cm-cta");
      const project = link.getAttribute("data-cm-project");
      // `data-cm-portfolio`: o link de um case dentro da página.
      const portfolio = link.getAttribute("data-cm-portfolio");
      if (!kind && !cta && !project && !portfolio) return;
      const tracked = Boolean(window.__codedInsightsInternals?.emit);
      const key = `${cta ?? ""}|${project ?? ""}|${portfolio ?? ""}|${href}`;
      const now = Date.now();
      if (key === last.key && now - last.at < 1000) {
        if (kind && tracked) e.stopPropagation();
        return;
      }
      last = { key, at: now };
      const section =
        link.closest("[data-cm-section]")?.getAttribute("data-cm-section") ?? undefined;
      // Contexto do clique, todo vindo de atributos e do texto do próprio
      // botão — nunca de algo que o visitante digitou.
      const context = {
        cta_id: cta ?? undefined,
        cta_text: safeLabel(link.getAttribute("data-cm-label") ?? link.textContent),
        cta_location: link.getAttribute("data-cm-place") ?? "section",
        service_type: link.getAttribute("data-cm-service") ?? undefined,
      };
      // O link de um case é `portfolio_click`, não `cta_click`: um clique,
      // um evento.
      if (portfolio) trackPortfolio(portfolio, section);
      else if (cta) {
        const dest =
          kind ?? (href.startsWith("#") ? "anchor" : /^https?:/.test(href) ? "external" : "internal");
        trackCta(cta, dest, section, context);
      }
      if (project) trackProjectOpen(project, section);
      if (!kind) return;
      const location = link.getAttribute("data-cm-id") ?? section ?? "unknown";
      trackContact(kind, location, section, context);
      if (tracked) e.stopPropagation();
    };
    const onSubmit = (e: Event) => {
      const form = e.target;
      if (!(form instanceof HTMLFormElement)) return;
      if (form.getAttribute("role") === "search" || form.querySelector('input[type="password"]')) {
        return;
      }
      // `data-cm-manual`: o formulário relata os próprios eventos (abriu,
      // começou, errou, lead confirmado). Sem isto, toda tentativa de envio
      // — inclusive a barrada pela validação — contava como `form_submit`,
      // e um envio inválido passava por lead.
      if (form.hasAttribute("data-cm-manual")) return;
      trackEvent("form_submit", {
        form_id: form.getAttribute("data-cm-id") || form.id || form.getAttribute("name") || undefined,
        form_role: form.getAttribute("data-cm-role") || undefined,
        section: form.closest("[data-cm-section]")?.getAttribute("data-cm-section") || undefined,
      });
      /* AQUI HAVIA UM `e.stopPropagation()` quando o Coded Insights estava
         carregado, e ele QUEBRAVA TODO FORMULÁRIO DO SITE.
         Este listener é de CAPTURA e está na `window`, ou seja, roda antes
         de qualquer outro nó: parar a propagação aqui fazia o evento nunca
         chegar ao `<form>`. Nenhum `onSubmit` do React rodava, ninguém
         chamava `preventDefault()`, e o navegador então fazia o envio
         nativo — a página recarregava com os campos na query string e os
         dados da pessoa iam embora.
         Ninguém tinha esbarrado nisso porque até agora não havia
         formulário nenhum no repositório. O primeiro é o da seção 08.
         A intenção era evitar contagem dupla com o emissor do Insights.
         Contar duas vezes é um problema de métrica; formulário que não
         envia é um lead perdido. A deduplicação tem que ser resolvida no
         emissor, não matando o evento da página. */
    };
    window.addEventListener("click", onClick, true);
    window.addEventListener("auxclick", onClick, true);
    window.addEventListener("submit", onSubmit, true);
    return () => {
      window.removeEventListener("click", onClick, true);
      window.removeEventListener("auxclick", onClick, true);
      window.removeEventListener("submit", onSubmit, true);
    };
  }, []);

  // `section_view` para o GA4: cada seção marcada conta uma vez por página,
  // quando cruza a linha do meio da tela (o `rootMargin` encolhe a área de
  // observação até essa linha — vale igual para seção curta e para seção de
  // 3.000px). Um observador só, sem listener de rolagem. O Coded Insights já
  // mede seções por conta própria; aqui é só o GA4, e só com consentimento
  // (o `trackEvent` barra sem ele).
  useEffect(() => {
    if (consent !== "granted") return;
    const sections = Array.from(document.querySelectorAll<HTMLElement>("[data-cm-section]"));
    if (!sections.length || !("IntersectionObserver" in window)) return;
    const seen = new Set<string>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const id = entry.target.getAttribute("data-cm-section");
          io.unobserve(entry.target);
          if (!id || seen.has(id)) continue;
          seen.add(id);
          trackEvent("section_view", { section: id });
        }
      },
      { rootMargin: "-50% 0px -50% 0px", threshold: 0 },
    );
    sections.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [consent, pathname]);

  // `?debug_mode=true` liga o DebugView do GA4 depois do consentimento,
  // sem mudar o HTML do servidor. O gtag chega depois do script, então
  // espera ele aparecer.
  useEffect(() => {
    if (consent !== "granted") return;
    if (new URLSearchParams(window.location.search).get("debug_mode") !== "true") return;
    let tries = 0;
    const id = window.setInterval(() => {
      tries += 1;
      if (window.gtag) {
        window.gtag("config", GA_ID, { debug_mode: true });
        window.clearInterval(id);
      } else if (tries > 20) {
        window.clearInterval(id);
      }
    }, 250);
    return () => window.clearInterval(id);
  }, [consent]);

  if (consent !== "granted") return null;

  return (
    <>
      {/* Google Analytics 4 */}
      <Script
        id="ga-src"
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
        strategy="afterInteractive"
      />
      <Script id="ga-init" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${GA_ID}');
          ${GOOGLE_ADS_ID ? `gtag('config', '${GOOGLE_ADS_ID}');` : ""}
        `}
      </Script>

      {/* Meta Pixel */}
      <Script id="meta-pixel" strategy="afterInteractive">
        {`
          !function(f,b,e,v,n,t,s)
          {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
          n.callMethod.apply(n,arguments):n.queue.push(arguments)};
          if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
          n.queue=[];t=b.createElement(e);t.async=!0;
          t.src=v;s=b.getElementsByTagName(e)[0];
          s.parentNode.insertBefore(t,s)}(window, document,'script',
          'https://connect.facebook.net/en_US/fbevents.js');
          fbq('init', '${META_PIXEL_ID}');
          fbq('track', 'PageView');
        `}
      </Script>
      <noscript>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          height="1"
          width="1"
          style={{ display: "none" }}
          alt=""
          src={`https://www.facebook.com/tr?id=${META_PIXEL_ID}&ev=PageView&noscript=1`}
        />
      </noscript>
    </>
  );
}
