import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cases, getCaseBySlug } from "@/data/cases";
import { CaseMonumental } from "@/components/lab/case/CaseMonumental";

/**
 * Protótipo da página de case na linguagem da landing nova. Mesmos dados de
 * `/cases/[slug]`; o case no ar só muda depois de aprovado. Herda o noindex
 * de `app/lab/layout.tsx`.
 *
 *   ?static=1   sem motion (screenshot)
 */
export const dynamicParams = false;

export function generateStaticParams() {
  return cases.filter((c) => c.status === "published").map((c) => ({ slug: c.slug }));
}

export const metadata: Metadata = {
  title: "Laboratório · case na linguagem nova (playground)",
};

export default function CaseLabPage({
  params,
  searchParams,
}: {
  params: { slug: string };
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const project = getCaseBySlug(params.slug);
  if (!project || project.status !== "published") notFound();
  const publicados = cases.filter((c) => c.status === "published");
  const next = publicados[(publicados.indexOf(project) + 1) % publicados.length];
  const st = searchParams.static;
  return <CaseMonumental project={project} next={next} estatico={(Array.isArray(st) ? st[0] : st) === "1"} />;
}
