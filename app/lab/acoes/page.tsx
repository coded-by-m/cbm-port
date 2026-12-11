import type { Metadata } from "next";
import { AcoesLab } from "@/components/lab/acoes/AcoesLab";
import { AcoesLabR2 } from "@/components/lab/acoes/AcoesLabR2";

export const metadata: Metadata = { title: "Laboratório · sistema de ações" };

/**
 * Prancha de opções do sistema de ações (botões, setas, indicadores) da
 * landing `/criacao-de-sites`, com o triângulo da marca como princípio.
 * Herda o noindex de `app/lab/layout.tsx`. Nada daqui está na landing.
 *
 *   (padrão)    rodada 2
 *   ?rodada=1   rodada 1, com todas as opções da primeira volta
 */
export default function AcoesLabPage({
  searchParams,
}: {
  searchParams: Record<string, string | string[] | undefined>;
}) {
  return searchParams.rodada === "1" ? <AcoesLab /> : <AcoesLabR2 />;
}
