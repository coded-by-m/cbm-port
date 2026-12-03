import { variants } from './content';
import { LabFrame } from './lab';

export default function Playground() {
  return (
    <LabFrame title="Creative Playground">
      <p>Acquisition V1.3 · Exploração da hero comercial</p>
      <div className="lab__split">
        {Object.entries(variants).map(([key, variant]) => (
          <section key={key}>
            <h2>Hero {key.toUpperCase()} · {variant.name}</h2>
            <p>{variant.description}</p>
            <div className="lab__actions">
              <a className="button button--secondary" href={`/hero-${key}`}>Abrir com Zion</a>
              <a href={`/hero-${key}?projeto=machado`}>Machado · uso interno</a>
            </div>
          </section>
        ))}
      </div>
    </LabFrame>
  );
}
