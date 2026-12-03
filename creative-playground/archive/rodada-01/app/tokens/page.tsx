import type { CSSProperties } from 'react';
import { heroCopy } from '../content';
import { LabFrame } from '../lab';

const colors = [
  ['bg', 'Fundo grafite', '#101010'], ['surface', 'Superfície', '#191919'], ['border', 'Divisória', '#303030'],
  ['text', 'Texto', '#F5F2ED'], ['muted', 'Texto secundário', '#C8C4BE'], ['accent', 'Ação', '#FB3640'],
  ['focus', 'Foco', '#F5F2ED'], ['brand-dark', 'Fundo de marca', '#000F08'],
] as const;

export default function Tokens() {
  return (
    <LabFrame title="Tokens candidatos" active="/tokens">
      <p>Grid de 12 / 8 / 4 colunas · margens fluidas · cantos retos</p>
      <ul className="lab__swatches" aria-label="Paleta experimental">
        {colors.map(([name, label, value]) => (
          <li key={name}>
            <span className="lab__swatch" style={{ '--sample': `var(--${name})` } as CSSProperties} />
            <strong>{label}</strong> <code>{value}</code>
          </li>
        ))}
      </ul>
      <div className="lab__split">
        <section>
          <h2>Geist + JetBrains Mono</h2>
          <p className="lab__type-sample">{heroCopy.title.join(' ')}</p>
          <p>{heroCopy.description}</p>
          <div className="lab__actions">
            <a href="/hero-a">Hero A</a><a href="/hero-b">Hero B</a><a href="/hero-a?fundo=marca">Testar fundo da marca</a>
          </div>
        </section>
        <section data-type="brand">
          <h2>Panchang + Satoshi</h2>
          <p className="lab__type-sample">{heroCopy.title.join(' ')}</p>
          <p>{heroCopy.description}</p>
          <div className="lab__actions">
            <a href="/hero-a?tipo=marca">Hero A</a><a href="/hero-b?tipo=marca">Hero B</a><a href="/hero-a?tipo=marca&fundo=marca">Testar fundo da marca</a>
          </div>
        </section>
      </div>
      <section className="lab__controls">
        <h2>Controles</h2>
        <div className="lab__actions">
          <a className="button button--primary" href="/orcamento">{heroCopy.action}</a>
          <a className="button button--secondary" href="/comparar">Comparar alternativas</a>
          <button type="button" className="button button--primary" disabled>Indisponível</button>
        </div>
        <label className="lab__field">
          Exemplo de campo
          <input type="text" autoComplete="off" placeholder="Digite para testar o foco" />
        </label>
        <label className="lab__field">
          Exemplo com erro
          <input type="text" aria-invalid="true" aria-describedby="sample-error" />
          <span id="sample-error">Preencha este campo.</span>
        </label>
      </section>
    </LabFrame>
  );
}
