import Link from "next/link";
import { waLink } from "@/lib/contact";
import { publishedPosts } from "@/data/blog";
import { LANDING_PATH } from "@/lib/site";
import { PRIVACY_PATH } from "@/data/privacidade";
import { TriArrow } from "@/components/ui/TriArrow";
import { PORTFOLIO_WA_MESSAGE } from "@/data/projetos";

export { PORTFOLIO_WA_MESSAGE };

/**
 * Links internos do rodapé: vitrine, sobre, contato e blog (se houver artigo).
 * Exportado porque o fecho da `/projetos` mostra a mesma navegação.
 */
export const FOOTER_LINKS = [
  { href: LANDING_PATH, label: "Criação de sites" },
  { href: "/projetos", label: "Projetos" },
  { href: "/sobre", label: "Sobre" },
  { href: "/contato", label: "Contato" },
  ...(publishedPosts().length ? [{ href: "/blog", label: "Blog" }] : []),
  { href: PRIVACY_PATH, label: "Privacidade" },
];

/**
 * Rodapé CTA da vitrine e dos artigos. WhatsApp no botão, /contato na
 * navegação. `current` omite a página em que se está.
 */
export function GalleryFooter({ current }: { current?: string }) {
  const waHref = waLink(PORTFOLIO_WA_MESSAGE);
  return (
    <footer data-cm-section="contact" className="mt-20 border-t border-[#F5F2ED]/10">
      <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-5 py-14 md:flex-row md:items-center md:justify-between">
        <p
          className="text-2xl leading-tight text-[#F5F2ED]"
          style={{ fontFamily: '"Panchang", sans-serif', fontWeight: 500 }}
        >
          Tem um projeto em mente?
        </p>
        <div className="flex flex-wrap items-center gap-4">
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            data-cm-role="whatsapp"
            data-cm-id="gallery-footer-whatsapp"
            className="inline-flex min-h-[44px] items-center gap-2 border border-[#FB3640]/60 bg-[#FB3640]/10 px-6 text-[0.7rem] font-medium uppercase tracking-[0.28em] text-[#F5F2ED] transition-colors duration-300 hover:border-[#FB3640] hover:bg-[#FB3640] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FB3640]"
          >
            Falar no WhatsApp
            <span aria-hidden><TriArrow dir="up-right" /></span>
          </a>
        </div>
      </div>
      <nav
        aria-label="Navegação do rodapé"
        className="mx-auto flex max-w-6xl flex-col gap-3 border-t border-[#F5F2ED]/10 px-5 py-8 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-8"
      >
        <span className="text-[0.62rem] uppercase tracking-[0.3em] text-cbm-gray-400">
          Navegação
        </span>
        {FOOTER_LINKS.filter((l) => l.href !== current).map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className="text-[0.8rem] text-[#F5F2ED]/65 transition-colors hover:text-[#F5F2ED] focus-visible:text-[#F5F2ED]"
          >
            {l.label}
          </Link>
        ))}
        <span className="text-[0.62rem] uppercase tracking-[0.2em] text-cbm-gray-400 sm:ml-auto">
          Coded by M · Florianópolis - SC
        </span>
      </nav>
    </footer>
  );
}
