import { LabFrame } from '../lab';

export default function QualityAssurance() {
  return (
    <LabFrame title="QA da hero" active="/qa">
      <p>Gate visual aberto. Tokens e composições são experimentais e aguardam a decisão do responsável. O registro completo, com números, está no README do Playground.</p>
      <div className="lab__actions">
        <a className="button button--secondary" href="/comparar">Abrir capturas A/B</a>
        <a href="/hero-a?tipo=marca">A com Panchang + Satoshi</a>
        <a href="/hero-b?tipo=marca">B com Panchang + Satoshi</a>
        <a href="/hero-a?projeto=machado">A com Machado · interno</a>
        <a href="/hero-b?projeto=machado">B com Machado · interno</a>
      </div>
      <div className="lab__split">
        <section>
          <h2>O que avaliar</h2>
          <p>Se a oferta e a próxima ação ficam claras antes do site do cliente. Se a página ainda parece Coded by M, e não uma landing de guincho. Se o registro da B se lê como construção ou como captura incompleta.</p>
        </section>
        <section>
          <h2>Pendências</h2>
          <p>Direitos de uso comercial da captura da Zion. A legenda da B, “Interface e estrutura de layout do mesmo projeto, em registro.”, é texto novo, fora da V1.2, e precisa de aprovação. Machado só para uso interno. Safari, Firefox e aparelhos físicos ainda sem teste.</p>
        </section>
      </div>
    </LabFrame>
  );
}
