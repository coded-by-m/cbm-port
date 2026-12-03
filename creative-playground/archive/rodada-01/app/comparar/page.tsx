import { LabFrame, captures } from '../lab';

export default function Compare() {
  return (
    <LabFrame title="Comparar as heroes" active="/comparar">
      {captures.map(({ slug, label, width, height }) => (
        <section className="lab__comparison" key={slug}>
          <h2>{label} · {width} × {height}</h2>
          <div className="lab__split">
            {(['a', 'b'] as const).map((variant) => {
              const path = `/review/hero-${variant}-${slug}.png`;
              return (
                <figure key={variant}>
                  <figcaption><a href={`/hero-${variant}`}>Abrir Hero {variant.toUpperCase()}</a></figcaption>
                  <a className="lab__capture" href={path}>
                    {/* eslint-disable-next-line @next/next/no-img-element -- pixel-exact Chromium evidence */}
                    <img src={path} loading="lazy" width={width} height={height} alt={`Captura integral da dobra da Hero ${variant.toUpperCase()}, ${label.toLowerCase()}`} />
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
