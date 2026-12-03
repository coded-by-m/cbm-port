import { LabFrame, captures } from '../lab';

export default function Compare() {
  return (
    <LabFrame title="Comparar as heroes" active="/comparar">
      <p>Capturas reais do Chromium, na largura indicada, sem a interface do laboratório. Rodada 04: C refinada. Rodada 03: C e D (capa Machado). Rodada 02: A e B (Zion). A rodada 01 fica arquivada em <code>archive/rodada-01</code>.</p>
      {captures.map(({ slug, label, width, height }) => (
        <section className="lab__comparison" key={slug}>
          <h2>{label} · {width} × {height}</h2>
          <div className="lab__split">
            {(['c2', 'c', 'd', 'a', 'b'] as const).map((variant) => {
              const path = `/review/hero-${variant}-${slug}.png`;
              return (
                <figure key={variant}>
                  <figcaption><a href={`/hero-${variant}`}>Abrir Hero {variant.toUpperCase()}</a></figcaption>
                  <a className="lab__capture" href={path}>
                    {/* eslint-disable-next-line @next/next/no-img-element -- evidência pixel a pixel do Chromium */}
                    <img src={path} loading="lazy" width={width} height={height} alt={`Primeira dobra da Hero ${variant.toUpperCase()}, ${label.toLowerCase()}`} />
                  </a>
                </figure>
              );
            })}
          </div>
        </section>
      ))}
    </LabFrame>
  );
}
