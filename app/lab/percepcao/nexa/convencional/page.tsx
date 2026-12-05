import type { Metadata } from "next";
import { NexaConvencional } from "@/components/lab/percepcao/nexa/NexaConvencional";
import { MolduraNexa } from "../moldura";

export const metadata: Metadata = { title: "Laboratório · Nexa 01 convencional (demonstração)" };

export default function Page() {
  return (
    <MolduraNexa titulo="01 · Apresentação convencional">
      <NexaConvencional />
    </MolduraNexa>
  );
}
