import { LogoNexa } from "./LogoNexa";
import { NEXA } from "../dados";
import s from "./convencional.module.css";

/**
 * Nexa Engenharia — apresentação CONVENCIONAL.
 *
 * O briefing é explícito: isto não pode ser um site ruim de propósito. É um
 * site que funciona, informa e converte alguma coisa — o tipo que qualquer
 * agência regional entrega e qualquer empresa de engenharia tem. O defeito
 * dele não é erro, é ausência: não há decisão de hierarquia, a fotografia
 * está encaixada em vez de enquadrada, tudo tem o mesmo peso e nada é
 * memorável. Trocando o logotipo, serve para qualquer concorrente.
 *
 * Para ele ser crível e não caricato, as escolhas aqui são as escolhas
 * médias de verdade, cada uma defensável sozinha:
 *   - tipografia do sistema, título e corpo em famílias sem parentesco;
 *   - título do hero centralizado sobre a foto escurecida por um véu chapado;
 *   - cartões iguais, com borda, raio próprio e sombra;
 *   - cada seção com título centralizado e um tracinho embaixo;
 *   - faixa de números em azul com gradiente, rodapé em três colunas.
 *
 * A degradação mora toda na folha de estilo, e de propósito: a marcação
 * desta página é a mesma de antes, com os mesmos elementos na mesma ordem.
 * O que separa as duas apresentações não é conteúdo nem estrutura — é
 * direção. `convencional.module.css` documenta defeito por defeito, cada um
 * amarrado a um dos três eixos que o carimbo da seção nomeia (hierarquia,
 * enquadramento, respiro). Mexer aqui para piorar seria trapaça: viraria
 * um site pior, não a mesma empresa mal apresentada.
 *
 * Todo texto, foto e dado vem de `../dados.ts` — os mesmos da versão 02.
 */
export function NexaConvencional() {
  return (
    <div className={s.site}>
      <header className={s.topo}>
        <span className={s.marca}>
          <LogoNexa size={20} />
          <span className={s.marcaTexto}>
            <strong>{NEXA.nome}</strong> {NEXA.sobrenome}
          </span>
        </span>
        <nav className={s.nav}>
          {NEXA.navegacao.map((item) => (
            <span key={item} className={s.navItem}>
              {item}
            </span>
          ))}
        </nav>
        <span className={s.botaoTopo}>
          Solicitar orçamento
        </span>
      </header>

      <section className={s.hero} data-marca="enquadramento">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className={s.heroFoto} src={NEXA.fotos.obra.src} alt={NEXA.fotos.obra.alt}
          width={NEXA.fotos.obra.width}
          height={NEXA.fotos.obra.height}
          loading="lazy"
          decoding="async"
        />
        <div className={s.heroVeu} />
        <div className={s.heroConteudo} data-marca="hierarquia">
          <p className={s.heroEyebrow}>{NEXA.heroEyebrow}</p>
          {/* p, não h1: é a manchete de um site ilustrado (role="img"), não da landing. */}
          <p className={s.heroTitulo}>{NEXA.heroTitulo}</p>
          <p className={s.heroTexto}>{NEXA.heroTexto}</p>
          <div className={s.heroBotoes}>
            <span className={s.botaoPrimario}>{NEXA.heroBotao}</span>
            <span className={s.botaoSecundario}>{NEXA.heroBotaoSecundario}</span>
          </div>
        </div>
      </section>

      <section className={s.numeros}>
        {NEXA.numeros.map((n) => (
          <div key={n.rotulo} className={s.numero}>
            <strong>{n.valor}</strong>
            <span>{n.rotulo}</span>
          </div>
        ))}
      </section>

      <section className={s.sobre} data-marca="respiro">
        <div className={s.sobreTexto}>
          <p className={s.selo}>A empresa</p>
          <h2 className={s.h2}>{NEXA.sobreTitulo}</h2>
          <p className={s.paragrafo}>{NEXA.sobreTexto}</p>
          <span className={s.link}>Conheça a Nexa →</span>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className={s.sobreFoto} src={NEXA.fotos.equipe.src} alt={NEXA.fotos.equipe.alt}
          width={NEXA.fotos.equipe.width}
          height={NEXA.fotos.equipe.height}
          loading="lazy"
          decoding="async"
        />
      </section>

      <section className={s.servicos}>
        <div className={s.cabecaCentral}>
          <h2 className={s.h2}>{NEXA.servicosTitulo}</h2>
          <span className={s.tracinho} />
        </div>
        <div className={s.cartoes}>
          {NEXA.servicos.map((item) => (
            <article key={item.index} className={s.cartao}>
              <span className={s.icone}>
                <LogoNexa size={14} />
              </span>
              <h3 className={s.cartaoTitulo}>{item.nome}</h3>
              <p className={s.cartaoTexto}>{item.texto}</p>
              <span className={s.cartaoLink}>Saiba mais →</span>
            </article>
          ))}
        </div>
      </section>

      <section className={s.obra}>
        <div className={s.cabecaCentral}>
          <h2 className={s.h2}>Obras entregues</h2>
          <span className={s.tracinho} />
        </div>
        <div className={s.obraGrade}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className={s.obraFoto} src={NEXA.fotos.detalhe.src} alt={NEXA.fotos.detalhe.alt}
          width={NEXA.fotos.detalhe.width}
          height={NEXA.fotos.detalhe.height}
          loading="lazy"
          decoding="async"
        />
          <div className={s.obraTexto}>
            <h3 className={s.cartaoTitulo}>{NEXA.obraTitulo}</h3>
            <p className={s.cartaoTexto}>{NEXA.obraTexto}</p>
            <span className={s.cartaoLink}>Ver obra →</span>
          </div>
        </div>
      </section>

      <section className={s.contato}>
        <h2 className={s.contatoTitulo}>{NEXA.contatoTitulo}</h2>
        <p className={s.contatoTexto}>
          {NEXA.telefone} · {NEXA.email}
        </p>
        <span className={s.botaoPrimario}>Solicitar orçamento</span>
      </section>

      <footer className={s.rodape}>
        <div>
          <span className={s.marcaTexto}>
            <strong>{NEXA.nome}</strong> {NEXA.sobrenome}
          </span>
          <p className={s.rodapeTexto}>{NEXA.endereco}</p>
        </div>
        <div>
          <p className={s.rodapeTitulo}>Contato</p>
          <p className={s.rodapeTexto}>{NEXA.telefone}</p>
          <p className={s.rodapeTexto}>{NEXA.whatsapp}</p>
          <p className={s.rodapeTexto}>{NEXA.email}</p>
        </div>
        <div>
          <p className={s.rodapeTitulo}>Atendimento</p>
          <p className={s.rodapeTexto}>{NEXA.horario}</p>
          <p className={s.rodapeTexto}>{NEXA.praca}</p>
        </div>
      </footer>
    </div>
  );
}
