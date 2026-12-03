export const heroCopy = {
  eyebrow: 'CRIAÇÃO DE SITES PROFISSIONAIS',
  title: ['Um site à altura', 'do que você construiu.'],
  description: 'Desenvolvemos sites personalizados que valorizam sua empresa, fortalecem sua credibilidade e facilitam a conquista de novos clientes.',
  action: 'Solicitar orçamento',
  note: 'Design sob medida. Sem templates. Atendimento direto.',
};

export const variants = {
  a: { name: 'Editorial', description: 'A interface final ocupa um plano único ao lado da oferta.' },
  b: { name: 'Arquitetura da interface', description: 'Grid, wireframe e interface final aparecem em um recorte da mesma captura.' },
};

export const projects = {
  'zion-guinchos': { name: 'Zion Guinchos', type: 'Projeto · Landing page' },
  'machado-plataformas': { name: 'Machado Plataformas', type: 'Site institucional · prévia interna' },
};

export type Variant = keyof typeof variants;
export type Project = keyof typeof projects;
