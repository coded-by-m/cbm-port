"use client";

import { useEffect, useState, type ReactNode } from "react";
import { MeshButton } from "@/components/ui/MeshButton";
import { TriArrow } from "@/components/ui/TriArrow";
import { AcaoWhatsApp, PedidoPadrao } from "@/components/lp/acoes/Acoes";
import { BarraMobile } from "@/components/lp/barra/BarraMobile";
import { LANDING_PAGE_PATH, LANDING_PATH } from "@/lib/site";
import s from "./case-da-landing.module.css";

/**
 * Case aberto a partir da landing paga (`/criacao-de-sites`), 2026-12-10.
 *
 * O "Ver projeto" da landing tira a pessoa do anúncio. Para o case não virar
 * vazamento, quem chega de lá encontra o caminho de volta e o orçamento:
 *
 *   - o botão do canto vira "Voltar" e leva a `/criacao-de-sites#projetos`,
 *     com a mesma query (os UTM do anúncio voltam junto), ou à abertura de
 *     landing page, se foi essa que a pessoa viu;
 *   - o WhatsApp da landing: no topo, no desktop; a barra do celular, no
 *     celular (as mesmas regras de quando aparece);
 *   - a campanha segue na mensagem do WhatsApp, lida da query da landing;
 *   - o flutuante genérico (`WhatsAppFab`) sai: seria o segundo WhatsApp na
 *     tela, e no celular cairia em cima da barra.
 *
 * Como sabe: `document.referrer` da própria origem em `/criacao-de-sites`.
 * Guarda a query na sessão, para sobreviver a recarregar e a ir de um case a
 * outro. Chegar de qualquer outra página do site (que não um case) apaga.
 * Os links da landing não mudam.
 *
 * Antes de montar (e para quem não veio da landing) fica o `padrao`, o botão
 * de sempre.
 */

const CHAVE = "cbm:origem-lp";
const CHAVE_PAGINA = "cbm:origem-lp-pagina";

function origemDaLanding(): string | null {
  try {
    const ref = document.referrer ? new URL(document.referrer) : null;
    if (ref && ref.origin === window.location.origin) {
      if (ref.pathname.startsWith(LANDING_PATH)) {
        sessionStorage.setItem(CHAVE, ref.search);
        sessionStorage.setItem(CHAVE_PAGINA, ref.pathname === LANDING_PAGE_PATH ? LANDING_PAGE_PATH : LANDING_PATH);
      }
      else if (!ref.pathname.startsWith("/cases/")) sessionStorage.removeItem(CHAVE);
    }
    return sessionStorage.getItem(CHAVE);
  } catch {
    return null;
  }
}

function paginaDeOrigem(): string {
  try {
    return sessionStorage.getItem(CHAVE_PAGINA) === LANDING_PAGE_PATH ? LANDING_PAGE_PATH : LANDING_PATH;
  } catch {
    return LANDING_PATH;
  }
}

export function CaseDaLanding({ padrao }: { padrao: ReactNode }) {
  const [busca, setBusca] = useState<string | null>(null);

  useEffect(() => setBusca(origemDaLanding()), []);

  if (busca === null) return <>{padrao}</>;

  /* Só depois de montar: aqui a sessão já existe. */
  const pagina = paginaDeOrigem();

  return (
    <PedidoPadrao value={pagina === LANDING_PAGE_PATH ? "landing" : "orcamento"}>
      <style>{"[data-whatsapp-fab]{display:none}"}</style>

      <div className="fixed left-5 top-5 z-50">
        <MeshButton
          label="Voltar"
          size="sm"
          showArrow={false}
          lead={<TriArrow dir="left" />}
          href={`${pagina}${busca}#projetos`}
          aria-label="Voltar para a página de criação de sites"
        />
      </div>

      <div className={s.topo}>
        <AcaoWhatsApp id="case-lp-topo" lugar="header" tamanho="sm" busca={busca}>
          Solicitar orçamento
        </AcaoWhatsApp>
      </div>

      <BarraMobile
        id="case-lp-barra"
        heroCta='[data-cm-section="case-study"] > section'
        fim='[data-cm-id="case-more-projects"]'
        busca={busca}
      />
    </PedidoPadrao>
  );
}
