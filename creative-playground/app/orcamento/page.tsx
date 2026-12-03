import { LabFrame } from '../lab';
import { heroCopy } from '../content';

export default function QuotePreview({ searchParams }: { searchParams: { voltar?: string | string[] } }) {
  const previous = searchParams.voltar;
  const valid = typeof previous === 'string' && /^\/hero-(?:a|b|c|c2|d|c2-reveal|c2-living|c2-layers|seq-editorial|seq-cinema)(?:\?(?:projeto=(?:machado|zion)|tipo=marca|fundo=marca)(?:&(?:projeto=(?:machado|zion)|tipo=marca|fundo=marca))*)?$/.test(previous);

  return (
    <LabFrame title={heroCopy.action}>
      <p>Este é o destino de teste do botão. O formulário será avaliado na etapa de conversão.</p>
      <a className="button button--secondary" href={valid ? previous : '/'}>Voltar ao preview</a>
    </LabFrame>
  );
}
