export const ofertas = [
  {
    id: "institucional", nome: "Site institucional", objetivo: "Apresentar minha empresa",
    escolha: "Apresente sua empresa, seus serviços e projetos.",
    caminho: "O cliente explora as opções.",
    resumo: "Apresente a empresa, seus serviços e trabalhos.",
    formato: "Seções para explorar o negócio e escolher um serviço.",
    exemplo: "Uma clínica que apresenta a equipe, os tratamentos e como agendar uma consulta.",
    cliente: "Machado Plataformas", pasta: "machado",
    caso: "O visitante conhece a fábrica, compara os modelos de plataforma e pede um orçamento.",
  },
  {
    id: "landing", nome: "Landing page", objetivo: "Divulgar uma oferta",
    escolha: "Uma página para divulgar uma oferta e gerar contatos.",
    caminho: "O cliente chama pelo WhatsApp.",
    resumo: "Divulgue um serviço ou uma campanha específica.",
    formato: "Uma página com foco em uma ação, como pedir orçamento.",
    exemplo: "A mesma clínica anuncia um tratamento e leva o visitante direto ao agendamento.",
    cliente: "Zion Guinchos", pasta: "zion-guinchos",
    caso: "Quem precisa de um guincho confere a área de atendimento e chama a equipe pelo WhatsApp.",
  },
] as const;
export type Oferta = (typeof ofertas)[number];
