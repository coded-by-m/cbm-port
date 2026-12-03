import type { CSSProperties } from 'react';
import { heroCopy } from '../content';
import { Brand } from '../hero';
import { LabFrame } from '../lab';

const colors = [
  ['bg', 'Fundo grafite', '#101010', 'candidato'], ['surface', 'Superfície', '#191919', 'candidato'],
  ['border', 'Divisória', '#303030', 'candidato'], ['control-border', 'Contorno de controle', '#77746F', 'candidato'],
  ['text', 'Texto', '#F5F2ED', 'marca'], ['muted', 'Texto secundário', '#C8C4BE', 'marca · gray200'],
  ['accent', 'Ação', '#FB3640', 'marca'], ['brand-dark', 'Fundo da marca', '#000F08', 'marca · teste'],
] as const;

/** Razões calculadas pela fórmula WCAG 2.x (luminância relativa), não estimadas. */
const contrast = [
  ['Texto #F5F2ED / fundo #101010', '17,04:1', 'AA e AAA'],
  ['Secundário #C8C4BE / fundo #101010', '10,96:1', 'AA e AAA'],
  ['Texto do CTA #101010 / vermelho #FB3640', '5,17:1', 'AA'],
  ['Texto do CTA / hover #FF6068', '6,46:1', 'AA'],
  ['Off-white #F5F2ED / vermelho #FB3640', '3,30:1', 'falha para texto normal; por isso o CTA usa texto escuro'],
  ['Texto / fundo da marca #000F08', '17,55:1', 'AA e AAA'],
  ['Contorno #77746F / superfície #191919', '3,78:1', 'AA para componente (3:1)'],
  ['Divisória #303030 / fundo #101010', '1,44:1', 'decorativa; nunca como único limite de controle'],
] as const;

export default function Tokens() {
  return (
    <LabFrame title="Tokens candidatos" active="/tokens">
      <p>Hipóteses de trabalho. Nenhum valor está congelado sem aceite do responsável.</p>

      <section className="lab__controls">
        <h2>Marca</h2>
        <p>Lockup do manual: símbolo SVG oficial e CODED BY M em Panchang 700, caixa alta, BY em #FB3640. A rodada anterior usava Geist em caixa mista, fora do manual.</p>
        <div className="lab__brand-sample"><Brand /></div>
      </section>

      <ul className="lab__swatches" aria-label="Paleta experimental">
        {colors.map(([name, label, value, origin]) => (
          <li key={name}>
            <span className="lab__swatch" style={{ '--sample': `var(--${name})` } as CSSProperties} />
            <strong>{label}</strong> <code>{value}</code> <small>{origin}</small>
          </li>
        ))}
      </ul>

      <section className="lab__controls">
        <h2>Contraste medido</h2>
        <table className="lab__table">
          <thead><tr><th scope="col">Par</th><th scope="col">Razão</th><th scope="col">Leitura</th></tr></thead>
          <tbody>{contrast.map(([pair, ratio, note]) => <tr key={pair}><td>{pair}</td><td>{ratio}</td><td>{note}</td></tr>)}</tbody>
        </table>
      </section>

      <div className="lab__split">
        <section>
          <h2>Geist + JetBrains Mono</h2>
          <p className="lab__type-sample">{heroCopy.title.join(' ')}</p>
          <p>{heroCopy.description}</p>
          <p><code className="lab__mono">{heroCopy.eyebrow}</code></p>
          <div className="lab__actions">
            <a href="/hero-a">Hero A</a><a href="/hero-b">Hero B</a><a href="/hero-a?fundo=marca">Fundo da marca</a>
          </div>
        </section>
        <section data-type="brand">
          <h2>Panchang + Satoshi</h2>
          <p className="lab__type-sample">{heroCopy.title.join(' ')}</p>
          <p>{heroCopy.description}</p>
          <p>{heroCopy.eyebrow}</p>
          <div className="lab__actions">
            <a href="/hero-a?tipo=marca">Hero A</a><a href="/hero-b?tipo=marca">Hero B</a><a href="/hero-a?tipo=marca&fundo=marca">Fundo da marca</a>
          </div>
        </section>
      </div>

      <section className="lab__controls">
        <h2>Grade e espaço</h2>
        <table className="lab__table">
          <tbody>
            <tr><th scope="row">Colunas</th><td>4 (&lt; 700 px) · 8 (700–1023) · 12 (≥ 1024)</td></tr>
            <tr><th scope="row">Margem</th><td>20–24 px mobile · 32–56 px tablet · 48–96 px desktop</td></tr>
            <tr><th scope="row">Gap</th><td>16 / 24 / 24–32 px. Na Hero B, largura × 24/1312 para coincidir com a grade da Zion</td></tr>
            <tr><th scope="row">Largura útil</th><td>máx. 1600 px</td></tr>
            <tr><th scope="row">Espaço</th><td>4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96 · 128</td></tr>
            <tr><th scope="row">Tipo</th><td>corpo 16–19 px · H1 38–44 px mobile, 52–80 px desktop · mono só no eyebrow</td></tr>
            <tr><th scope="row">Forma</th><td>cantos retos · alvo mínimo 44 px · foco 2 px off-white, afastamento 4 px</td></tr>
          </tbody>
        </table>
      </section>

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
