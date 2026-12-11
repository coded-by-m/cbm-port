import type { Metadata } from "next";
import { AcoesLab } from "@/components/lab/acoes/AcoesLab";

export const metadata: Metadata = { title: "Laboratório · sistema de ações" };

/**
 * Prancha de opções do sistema de ações (botões, setas, indicadores) da
 * landing `/criacao-de-sites`, com o triângulo da marca como princípio.
 * Herda o noindex de `app/lab/layout.tsx`. Nada daqui está na landing.
 */
export default function AcoesLabPage() {
  return <AcoesLab />;
}
