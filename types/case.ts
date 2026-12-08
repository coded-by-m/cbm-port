export interface CaseMeta {
  cliente: string;
  setor: string;
  tipo: string;
  ano: string;
}

export interface CaseOverviewData {
  heading: string;
  body: string[];
  challenge: string;
  /**
   * Resultado real do projeto (métrica ou depoimento autorizado). Omitido =
   * o bloco não aparece. Nunca inventar: conceito não tem resultado.
   */
  result?: string;
}

/** Tipo de entrega do projeto — dirige a cor sutil do fragmento na vitrine. */
export type ProjectType = "institucional" | "landing" | "webapp" | "ecommerce";

/** Mockups 3D/renderizados do projeto (gerados pelo Coded Atlas). */
export interface CaseMockups {
  /** Render 3D do desktop — peça central do showcase. */
  desktop3d?: string;
  /** Render 3D do mobile — sobreposto ao desktop no showcase. */
  mobile3d?: string;
  /** Mockup em moldura de navegador (flat). */
  browser?: string;
  /** Mockup em moldura de celular (flat). */
  phone?: string;
}

export interface CaseProject {
  slug: string;
  eyebrow: string;
  title: string;
  /**
   * Nicho em minúsculas, pra frase do título da página: "[Título] — [tipo]
   * para [niche]". Ex.: "escritório de arquitetura".
   */
  niche?: string;
  /**
   * Título da aba, sem o sufixo "· Coded by M" (o template do layout
   * acrescenta). Quando omitido, o título sai de `title` + tipo + niche.
   */
  seoTitle?: string;
  /** Resumo curto (1-2 frases) usado no card de hover na Paisagem. */
  description: string;
  meta: CaseMeta;
  heroImages: string[];
  overview: CaseOverviewData;
  gallery: string[];
  /**
   * Estado do case na vitrine.
   *  - "published" (default): clickable, vai para /cases/[slug]
   *  - "coming-soon": fragmento renderiza mas card mostra "Em breve" e click é no-op
   */
  status?: "published" | "coming-soon";
  /**
   * Projeto conceitual (estudo autoral, sem cliente contratante). Omitido =
   * projeto de cliente. Muda o rótulo no case, no card, no título da página e
   * no schema — o site nunca apresenta um conceito como entrega.
   */
  concept?: boolean;
  /** Domínio exibido na barra do BrowserFrame (ex.: "machadoplataformas.com.br"). */
  siteUrl?: string;
  /**
   * Imagens de preview mostradas no card de hover da Paisagem.
   * - desktop: screenshot da home/landing (aspect ~16:10)
   * - mobile: screenshot do mobile (aspect ~9:16)
   * Quando omitido (ou em coming-soon), um placeholder triangulado é renderizado.
   */
  preview?: {
    desktop: string;
    mobile: string;
    /**
     * Recorte do topo, 760x874, para o card da grade.
     *
     * Os `desktop`/`mobile` são páginas inteiras (até 1440x12486). Carregar
     * isso pra mostrar 260px de altura trava celular. Gerado por
     * scripts/capture-cases.py a partir do desktop.
     */
    card?: string;
    /**
     * Primeiro quadro do `desktop`, 16:10 e leve (scripts/build-case-posters.py).
     * Pintado atrás do print no hero do case: aparece antes do print inteiro
     * baixar, com os mesmos pixels do topo — é o LCP da página.
     */
    top?: string;
    /**
     * O mesmo recorte do `top` em 2880x1800 (scripts/capture-cases.py build).
     * O `top` é leve de propósito, porque é o pôster do LCP no hero do case;
     * quando a mesma imagem aparece grande (a chapa do portfólio ocupa a
     * largura da tela), 1440 sobe 1,3x em 1920 e 1,8x em 2560 e borra.
     * Entra por `srcSet`, então o celular continua baixando só o leve.
     */
    top2x?: string;
    /**
     * Primeira tela do celular, 780x1688 (390x844 a 2x), cortada do bruto
     * sem reamostrar (scripts/capture-cases.py build). É o aparelho da
     * composição do portfólio; o `mobile` é a página inteira, pesada demais
     * para mostrar só o topo.
     */
    mobileTop2x?: string;
  };
  /**
   * Tipo de entrega — dirige a cor do apex do fragmento na Paisagem.
   * Omitido → tratado como "institucional" (cor vermelha da marca).
   */
  type?: ProjectType;
  /** Stack técnica exibida na página de case (ex.: ["Next.js", "React"]). */
  stack?: string[];
  /**
   * Recortes de seção do site, exibidos na grade "As Telas" junto de
   * heroImages e gallery. Omitido → grade usa só hero/gallery.
   */
  sections?: string[];
  /**
   * Mockups 3D/renderizados. Quando presente, a página de case renderiza a
   * seção CaseShowcase entre a Visão Geral e As Telas.
   */
  mockups?: CaseMockups;
  /** Cores da marca do site capturado — tingem o gradiente do CaseShowcase. */
  palette?: string[];
  /**
   * Vídeo vitrine (mp4), paisagem. Quando presente, entra no showcase
   * depois dos mockups. Conceito sem vídeo omite o bloco.
   */
  video?: string;
  /**
   * Reel vertical (mp4). Quando presente, o phone frame da seção
   * responsiva toca ele no lugar do scroll da imagem.
   */
  reel?: string;
}
