import { LogoNexa } from "./LogoNexa";
import { NEXA } from "../dados";
import s from "./estrategico.module.css";

/**
 * Nexa Engenharia — apresentação ESTRATÉGICA.
 *
 * Mesmo logotipo, mesma paleta, mesmas três fotografias, mesmas palavras,
 * mesmo telefone. Tudo vem de `../dados.ts`, igual à versão 01. Se algum
 * texto aqui divergisse de lá, a comparação deixaria de provar o que se
 * propõe a provar.
 *
 * O que muda, e só isso:
 *
 *   hierarquia     uma coisa por tela é a maior. No hero, a frase; no
 *                  manifesto, o número; na lista, o nome do serviço.
 *   enquadramento  a fotografia sangra e é cortada para compor, em vez de
 *                  ser encaixada numa caixa de altura fixa com raio de 8px.
 *                  O texto não pede véu: ele sobe numa lâmina sólida, com
 *                  borda reta, que é também um elemento de composição.
 *   tipografia     uma família, três pesos, tracking negativo no display e
 *                  positivo nos rótulos. Nenhum título centralizado.
 *   respiro        o vazio é medido e desigual. Margens assimétricas.
 *   superfície     grafite e off-white se alternam em faixas inteiras, de
 *                  sangria a sangria, em vez de cartões sobre cinza claro.
 *
 * O azul da Nexa aparece em três lugares e nada mais: o logotipo, o fio do
 * índice e a seta do contato. Na versão 01 ele está em onze.
 */
export function NexaEstrategico() {
  return (
    <div className={s.site}>
      <header className={s.topo}>
        <span className={s.marca}>
          <LogoNexa size={18} />
          <span className={s.marcaTexto}>
            {NEXA.nome}
            <em>{NEXA.sobrenome}</em>
          </span>
        </span>
        <nav className={s.nav}>
          {NEXA.navegacao.map((item) => (
            <span key={item} className={s.navItem}>
              {item}
            </span>
          ))}
        </nav>
        <span className={s.topoAcao}>Solicitar orçamento</span>
      </header>

      <section className={s.hero} data-marca="enquadramento">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className={s.heroFoto} src={NEXA.fotos.obra.src} alt={NEXA.fotos.obra.alt}
          width={NEXA.fotos.obra.width}
          height={NEXA.fotos.obra.height}
          loading="lazy"
          decoding="async"
        />
        {/* Lâmina sólida de borda reta: resolve a legibilidade SEM apagar a
            fotografia, e de quebra organiza a composição em duas massas. */}
        <div className={s.heroLamina} data-marca="hierarquia">
          <p className={s.indice}>
            <span className={s.indiceFio} />
            {NEXA.heroEyebrow}
          </p>
          {/* p, não h1: é a manchete de um site ilustrado (role="img"), não da landing. */}
          <p className={s.heroTitulo}>{NEXA.heroTitulo}</p>
          <p className={s.heroTexto}>{NEXA.heroTexto}</p>
          <p className={s.heroAcoes}>
            <span className={s.acaoForte}>{NEXA.heroBotao}</span>
            <span className={s.acaoFraca}>{NEXA.heroBotaoSecundario}</span>
          </p>
        </div>
        <p className={s.heroLegenda}>Fábrica própria · {NEXA.praca}</p>
        <p className={s.heroLateral}>
          {NEXA.descritor} — desde {NEXA.desde}
        </p>
      </section>

      <section className={s.manifesto} data-marca="respiro">
        <div className={s.manifestoTexto}>
          <p className={s.selo}>A empresa</p>
          <h2 className={s.h2}>{NEXA.sobreTitulo}</h2>
          <p className={s.paragrafo}>{NEXA.sobreTexto}</p>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className={s.manifestoFoto} src={NEXA.fotos.equipe.src} alt={NEXA.fotos.equipe.alt}
          width={NEXA.fotos.equipe.width}
          height={NEXA.fotos.equipe.height}
          loading="lazy"
          decoding="async"
        />
        <dl className={s.numeros}>
          {NEXA.numeros.map((n) => (
            <div key={n.rotulo}>
              <dt>{n.rotulo}</dt>
              <dd>{n.valor}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className={s.servicos}>
        <h2 className={s.servicosTitulo}>{NEXA.servicosTitulo}</h2>
        <ol className={s.lista}>
          {NEXA.servicos.map((item) => (
            <li key={item.index} className={s.linha}>
              <span className={s.linhaIndex}>{item.index}</span>
              <h3 className={s.linhaNome}>{item.nome}</h3>
              <p className={s.linhaTexto}>{item.texto}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className={s.obra}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className={s.obraFoto} src={NEXA.fotos.detalhe.src} alt={NEXA.fotos.detalhe.alt}
          width={NEXA.fotos.detalhe.width}
          height={NEXA.fotos.detalhe.height}
          loading="lazy"
          decoding="async"
        />
        <div className={s.obraLamina}>
          <p className={s.selo}>Obra entregue</p>
          <h3 className={s.obraTitulo}>{NEXA.obraTitulo}</h3>
          <p className={s.obraTexto}>{NEXA.obraTexto}</p>
        </div>
      </section>

      <section className={s.contato}>
        <h2 className={s.contatoTitulo}>{NEXA.contatoTitulo}</h2>
        <dl className={s.dados}>
          <div>
            <dt>Telefone</dt>
            <dd>{NEXA.telefone}</dd>
          </div>
          <div>
            <dt>WhatsApp</dt>
            <dd>{NEXA.whatsapp}</dd>
          </div>
          <div>
            <dt>E-mail</dt>
            <dd>{NEXA.email}</dd>
          </div>
          <div>
            <dt>Fábrica</dt>
            <dd>{NEXA.endereco}</dd>
          </div>
        </dl>
        <span className={s.contatoAcao}>
          Solicitar orçamento
          <i aria-hidden>→</i>
        </span>
      </section>

      <footer className={s.rodape}>
        <span className={s.marca}>
          <LogoNexa size={14} />
          <span className={s.marcaTexto}>
            {NEXA.nome}
            <em>{NEXA.sobrenome}</em>
          </span>
        </span>
        <span>{NEXA.horario}</span>
        <span>{NEXA.praca}</span>
      </footer>
    </div>
  );
}
