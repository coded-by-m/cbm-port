import { LabFrame } from '../lab';

export default function QualityAssurance() {
  return (
    <LabFrame title="QA da hero" active="/qa">
      <p>Gate visual aberto para avaliação. Os tokens e as composições são experimentais.</p>
      <div className="lab__actions">
        <a className="button button--secondary" href="/comparar">Abrir capturas A/B</a>
        <a href="/hero-a?tipo=marca">Conferir Panchang + Satoshi</a>
      </div>
      <div className="lab__split">
        <section>
          <h2>O que avaliar</h2>
          <p>A oferta e a próxima ação precisam ser claras na primeira dobra. Compare se a abertura editorial evidencia melhor o trabalho e se as camadas da B ajudam a entender a construção.</p>
        </section>
        <section>
          <h2>Uso das mídias</h2>
          <p>Zion é a captura do comparativo. A atualização da Machado está disponível para avaliação interna. A autorização de uso comercial precisa ser confirmada antes da publicação.</p>
        </section>
      </div>
    </LabFrame>
  );
}
