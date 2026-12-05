import type { Metadata } from "next";
import { NexaEstrategico } from "@/components/lab/percepcao/nexa/NexaEstrategico";
import { MolduraNexa } from "../moldura";

export const metadata: Metadata = { title: "Laboratório · Nexa 02 estratégica (demonstração)" };

export default function Page() {
  return (
    <MolduraNexa titulo="02 · Apresentação estratégica">
      <NexaEstrategico />
    </MolduraNexa>
  );
}
