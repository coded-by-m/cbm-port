import type { Metadata } from "next";
import { AcoesLab } from "@/components/lab/acoes/AcoesLab";
import { AcoesLabR2 } from "@/components/lab/acoes/AcoesLabR2";
import { AcoesLabR3 } from "@/components/lab/acoes/AcoesLabR3";
import { AcoesLabR4 } from "@/components/lab/acoes/AcoesLabR4";
import { AcoesLabR5 } from "@/components/lab/acoes/AcoesLabR5";
import { AcoesLabR6 } from "@/components/lab/acoes/AcoesLabR6";
import { AcoesLabR7 } from "@/components/lab/acoes/AcoesLabR7";
import { AcoesLabR8 } from "@/components/lab/acoes/AcoesLabR8";
import { AcoesLabR9 } from "@/components/lab/acoes/AcoesLabR9";
import { AcoesLabR10 } from "@/components/lab/acoes/AcoesLabR10";
import { AcoesLabR11 } from "@/components/lab/acoes/AcoesLabR11";
import { AcoesLabR13 } from "@/components/lab/acoes/AcoesLabR13";

export const metadata: Metadata = { title: "Laboratório · sistema de ações" };

/**
 * Prancha de opções do sistema de ações (botões, setas, indicadores) da
 * landing `/criacao-de-sites`, com o triângulo da marca como princípio.
 * Herda o noindex de `app/lab/layout.tsx`. Nada daqui está na landing.
 *
 *   (padrão)    rodada 14, Conhecer projetos
 *   ?rodada=13  secundária ao lado do Bicolor
 *   ?rodada=12  tipografia do Bicolor
 *   ?rodada=11  variações da Fenda na abertura
 *   ?rodada=10  seis desenhos contra a primária da landing
 *   ?rodada=9   letra, neon e vidro, um de cada vez
 *   ?rodada=8   o Vira com detalhe e contraste (aplicado na landing)
 *   ?rodada=7   o canto vira a seta (do desenho dele)
 *   ?rodada=6   a seta vira a ponta inteira do botão (rejeitada)
 *   ?rodada=5   a 4 sem o slop: cada referência só com a regra dela
 *   ?rodada=4   botões com matéria (referências do Refero), com os efeitos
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
  if (searchParams.rodada === "4") return <AcoesLabR4 />;
  if (searchParams.rodada === "5") return <AcoesLabR5 />;
  if (searchParams.rodada === "6") return <AcoesLabR6 />;
  if (searchParams.rodada === "7") return <AcoesLabR7 />;
  if (searchParams.rodada === "8") return <AcoesLabR8 />;
  if (searchParams.rodada === "9") return <AcoesLabR9 />;
  if (searchParams.rodada === "10") return <AcoesLabR10 />;
  if (searchParams.rodada === "11" || searchParams.rodada === "12")
    return <AcoesLabR11 tipografia={searchParams.rodada === "12"} />;
  return <AcoesLabR13 terciario={searchParams.rodada !== "13"} />;
}
