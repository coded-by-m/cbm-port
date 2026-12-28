import Link from "next/link";
import { Reveal } from "@/components/ui/Reveal";
import { CaseLiveButton } from "@/components/case/CaseLiveButton";
import { LANDING_PATH } from "@/lib/site";
import { cbm } from "@/lib/palette";
import { TriArrow } from "@/components/ui/TriArrow";

export function CaseReturnCTA({
  siteUrl,
  next,
}: {
  siteUrl?: string;
  /** O case seguinte na ordem da vitrine — o caminho natural depois deste. */
  next?: { slug: string; title: string };
}) {
  return (
    <section
      className="flex flex-col items-center justify-center gap-6 px-8 py-32 text-center"
      style={{
        background: cbm("page"),
        borderTop: "1px solid rgba(245,242,237,0.06)",
      }}
    >
      <Reveal className="flex flex-col items-center gap-6">
        <p className="font-display text-[9px] font-semibold uppercase tracking-[0.4em] text-cbm-red">
          {siteUrl ? "Veja ao vivo" : "Continuar Explorando"}
        </p>

        <h2
          className="font-display font-extrabold text-cbm-white"
          style={{
            fontSize: "clamp(28px,3.5vw,44px)",
            letterSpacing: "-0.025em",
            lineHeight: 1.05,
          }}
        >
          {siteUrl ? (
            <>
              Nada substitui
              <br />
              ver funcionando
            </>
          ) : (
            <>
              Outros
              <br />
              projetos
            </>
          )}
        </h2>

        <p className="max-w-[340px] font-body text-[14px] font-light leading-[1.75] text-cbm-gray-400">
          {siteUrl
            ? "Abra o projeto no ar e navegue pelo resultado final."
            : "Cada projeto tem o case por dentro e o endereço no ar."}
        </p>

        {siteUrl && (
          <div className="mt-2">
            <CaseLiveButton url={siteUrl} cmId="case-footer-live-site" />
          </div>
        )}

        <Link
          href="/projetos"
          data-cm-role="secondary-cta"
          data-cm-id="case-more-projects"
          className="mt-2 font-display text-[11px] font-semibold uppercase tracking-[0.15em] text-cbm-gray-400 transition-colors duration-200 hover:text-cbm-white focus-visible:outline focus-visible:outline-[1.5px] focus-visible:outline-white/20 focus-visible:outline-offset-[5px]"
        >
          <TriArrow dir="left" /> Todos os projetos
        </Link>

        <Link
          href={LANDING_PATH}
          data-cm-role="secondary-cta"
          data-cm-id="case-criacao-de-sites"
          className="font-display text-[11px] font-semibold uppercase tracking-[0.15em] text-cbm-gray-400 transition-colors duration-200 hover:text-cbm-white focus-visible:outline focus-visible:outline-[1.5px] focus-visible:outline-white/20 focus-visible:outline-offset-[5px]"
        >
          Preço e prazo de um site
        </Link>

        {next && (
          <Link
            href={`/cases/${next.slug}`}
            data-cm-role="secondary-cta"
            data-cm-id="case-next-project"
            className="font-display text-[11px] font-semibold uppercase tracking-[0.15em] text-cbm-gray-400 transition-colors duration-200 hover:text-cbm-white focus-visible:outline focus-visible:outline-[1.5px] focus-visible:outline-white/20 focus-visible:outline-offset-[5px]"
          >
            Próximo: {next.title} <span className="text-[#FB3640]"><TriArrow dir="right" /></span>
          </Link>
        )}
      </Reveal>
    </section>
  );
}
