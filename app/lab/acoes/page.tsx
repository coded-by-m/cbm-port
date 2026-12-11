import type { Metadata } from "next";
import { AcoesLab } from "@/components/lab/acoes/AcoesLab";
import { AcoesLabR2 } from "@/components/lab/acoes/AcoesLabR2";
import { AcoesLabR3 } from "@/components/lab/acoes/AcoesLabR3";
import { AcoesLabR4 } from "@/components/lab/acoes/AcoesLabR4";

export const metadata: Metadata = { title: "Laboratório · sistema de ações" };

/**
 * Prancha de opções do sistema de ações (botões, setas, indicadores) da
 * landing `/criacao-de-sites`, com o triângulo da marca como princípio.
 * Herda o noindex de `app/lab/layout.tsx`. Nada daqui está na landing.
 *
 *   (padrão)    rodada 4, botões com matéria (referências do Refero)
 *   ?rodada=3   botões do zero, leitura e contraste sobre o vermelho
 *   ?rodada=2   triângulo medido, alça, topo, o que sai
 *   ?rodada=1   todas as opções da primeira volta
 */
export default function AcoesLabPage({
  searchParams,
}: {
  searchParams: Record<string, string | string[] | undefined>;
}) {
  if (searchParams.rodada === "1") return <AcoesLab />;
  if (searchParams.rodada === "2") return <AcoesLabR2 />;
  if (searchParams.rodada === "3") return <AcoesLabR3 />;
  return <AcoesLabR4 />;
}
