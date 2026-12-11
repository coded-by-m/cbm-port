"use client";

import { useState, type ReactNode } from "react";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import a from "@/components/lp/acoes/acoes.module.css";
import { FAMILIAS, MarcadorRotulo, Seta, Triangulo, type Direcao, type Familia, type Marcador } from "./formas";
import s from "./acoes-lab.module.css";

/**
 * /lab/acoes — o fino do sistema de ações da landing (2026-12-11).
 *
 * Cada bloco mostra como está hoje e as opções, lado a lado. A barra do topo
 * troca a família de setas da página inteira: as opções dos outros blocos
 * passam a usar a seta escolhida, para ver cada uma aplicada de verdade.
 *
 * O princípio que organiza as opções vem da marca, que parte do triângulo:
 *
 *   triângulo cheio ... estado e posição (marcador, abrir, alça, topo)
 *   ponta triangular .. movimento (ir, descer, sair do site)
 *
 * Nada daqui está na landing. Os links não levam a lugar nenhum (`#`).
 */

export const nada = (e: React.MouseEvent) => e.preventDefault();

export function AcoesLab() {
  const [familia, setFamilia] = useState<Familia>("triangular");

  return (
    <div className={s.pagina}>
      <header className={s.topo}>
        <div className={s.topoInner}>
          <div>
            <p className={s.sobre}>Laboratório · sistema de ações</p>
            <h1 className={s.titulo}>Botões, setas e indicadores</h1>
          </div>
          <div className={s.escolha} role="radiogroup" aria-label="Família de setas aplicada na página">
            <span className={s.escolhaRotulo}>Setas na página</span>
            {FAMILIAS.map((f) => (
              <button
                key={f.id}
                type="button"
                role="radio"
                aria-checked={familia === f.id}
                className={s.escolhaBotao}
                onClick={() => setFamilia(f.id)}>
                {f.letra}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className={s.main}>
        <section className={s.principio}>
          <p>
            A marca parte do triângulo. A proposta usa o equilátero do logotipo em dois papéis, e só neles:
          </p>
          <ul>
            <li>
              <Triangulo tamanho={12} className={s.vermelho} /> <b>Triângulo cheio</b> marca estado e posição:
              o rótulo da seção, o que abre, a alça do comparador, o topo.
            </li>
            <li>
              <Seta familia="triangular" direcao="e" tamanho={18} className={s.vermelho} /> <b>Ponta triangular</b>{" "}
              marca movimento: ir para outra página, descer, sair do site.
            </li>
          </ul>
          <p className={s.miudo}>
            O resto continua como é hoje: canto reto, Satoshi, vermelho #FB3640, anel de foco de 2px, alvo de 44px.
          </p>
        </section>

        {/* ───────────── 01 Setas ───────────── */}
        <Bloco
          n="01"
          titulo="Família de setas"
          regra="Uma família só, em quatro direções: ↗ sai do site (WhatsApp, site no ar), → vai para outra página, ↓ desce na página, ↑ volta ao topo.">
          <div className={s.grade5}>
            {FAMILIAS.map((f) => (
              <Opcao
                key={f.id}
                letra={f.letra}
                nome={f.nome}
                nota={f.nota}
                recomendada={f.id === "triangular"}
                ativa={familia === f.id}>
                <div className={s.setas}>
                  {(["ne", "e", "s", "n"] as Direcao[]).map((d) => (
                    <span key={d} className={s.setaCasa}>
                      <Seta familia={f.id} direcao={d} tamanho={22} />
                    </span>
                  ))}
                </div>
                <div className={s.setasMiudas}>
                  {(["ne", "e", "s", "n"] as Direcao[]).map((d) => (
                    <Seta key={d} familia={f.id} direcao={d} tamanho={14} />
                  ))}
                  <span className={s.miudo}>no corpo do botão</span>
                </div>
              </Opcao>
            ))}
          </div>
        </Bloco>

        {/* ───────────── 02 Marcador ───────────── */}
        <Bloco
          n="02"
          titulo="Marcador do rótulo"
          regra="O sinal vermelho que abre o rótulo de toda seção. Hoje é um losango de 7px; nas opções, o próprio triângulo da marca.">
          <div className={s.grade4}>
            {(
              [
                ["losango", "Hoje", "Losango", "Quadrado girado. Correto, mas não diz nada da marca."],
                ["triCheio", "A", "Triângulo cheio", "O equilátero do logotipo, 10px. Estado/posição: o papel dele."],
                ["triVazado", "B", "Triângulo em traço", "O TriangleMark em miniatura, traço de 1,5px. Mais leve."],
                ["diagonal", "C", "Diagonal do M", "O traço vermelho do logotipo. Elegante, mas some em 12px."],
              ] as [Marcador, string, string, string][]
            ).map(([tipo, letra, nome, nota]) => (
              <Opcao key={tipo} letra={letra} nome={nome} nota={nota} recomendada={tipo === "triCheio"}>
                <div className={s.rotulos}>
                  <p className={s.rotulo}>
                    <MarcadorRotulo tipo={tipo} className={s.marcador} />
                    Investimento
                  </p>
                  <div className={s.papelMini}>
                    <p className={s.rotulo} data-papel="">
                      <MarcadorRotulo tipo={tipo} className={s.marcador} />
                      Vamos construir juntos
                    </p>
                  </div>
                </div>
              </Opcao>
            ))}
          </div>
        </Bloco>

        {/* ───────────── 03 Primária ───────────── */}
        <Bloco
          n="03"
          titulo="Botão primário (WhatsApp)"
          regra="Conversão. Vermelho, glifo do canal à esquerda, seta ↗ à direita. A seta acompanha a família escolhida no topo; aqui a pergunta é a forma.">
          <div className={s.grade3}>
            <Opcao letra="Hoje" nome="Retângulo" nota="Canto reto. Hover só troca o vermelho." recomendada>
              <Superficies>
                <Primaria familia={familia}>Solicitar orçamento</Primaria>
              </Superficies>
            </Opcao>
            <Opcao
              letra="A"
              nome="Quina a 60°"
              nota="A quina de cima corta no ângulo do triângulo. Assinatura discreta, visível de longe.">
              <Superficies>
                <Primaria familia={familia} className={s.quina}>
                  Solicitar orçamento
                </Primaria>
              </Superficies>
            </Opcao>
            <Opcao
              letra="B"
              nome="Hover em diagonal"
              nota="No hover, um vermelho mais claro entra com a borda a 60°. Parado, igual a hoje.">
              <Superficies>
                <Primaria familia={familia} className={s.varreduraPrimaria}>
                  Solicitar orçamento
                </Primaria>
              </Superficies>
            </Opcao>
          </div>
        </Bloco>

        {/* ───────────── 04 Secundária ───────────── */}
        <Bloco
          n="04"
          titulo="Botão secundário (contorno)"
          regra="Exploração dentro do site. Hoje há duas alturas (56px na hero, 50px nos projetos); a proposta fixa 56px, igual à primária ao lado dela.">
          <div className={s.grade3}>
            <Opcao letra="Hoje" nome="Duas alturas, duas setas" nota="Preenchimento corre da esquerda com a borda reta.">
              <div className={s.pilha}>
                <a href="#" onClick={nada} className={`${a.acao} ${a.secundaria} ${s.h56}`}>
                  <span className={a.texto}>Ver investimento</span>
                  <Seta familia="atual" direcao="s" className={s.setaSecundaria} />
                </a>
                <a href="#" onClick={nada} className={`${a.acao} ${a.secundaria} ${s.h50}`}>
                  <span className={a.texto}>Ver todos os projetos</span>
                  <Seta familia="atual" direcao="e" className={s.setaSecundaria} />
                </a>
              </div>
            </Opcao>
            <Opcao letra="A" nome="56px, borda reta" nota="Uma altura só e a seta da família. O hover de hoje.">
              <div className={s.pilha}>
                <Secundaria familia={familia} direcao="s">
                  Ver investimento
                </Secundaria>
                <Secundaria familia={familia} direcao="e">
                  Ver todos os projetos
                </Secundaria>
              </div>
            </Opcao>
            <Opcao
              letra="B"
              nome="56px, borda a 60°"
              nota="O preenchimento entra inclinado no ângulo do triângulo. Passe o mouse."
              recomendada>
              <div className={s.pilha}>
                <Secundaria familia={familia} direcao="s" angulo>
                  Ver investimento
                </Secundaria>
                <Secundaria familia={familia} direcao="e" angulo>
                  Ver todos os projetos
                </Secundaria>
              </div>
            </Opcao>
          </div>
        </Bloco>

        {/* ───────────── 05 Terciária ───────────── */}
        <Bloco
          n="05"
          titulo="Link em caixa alta (terciário)"
          regra="“Conhecer projetos”, “Ver projeto”, “Ver todas as avaliações”, rodapé. Hoje cada um tem peso e espaçamento próprios; a proposta é um só: Satoshi 700, 12px, 0,16em. Sem sublinhado.">
          <div className={s.grade4}>
            <Opcao letra="Hoje" nome="Três desenhos" nota="700/0,16em na hero, 500/0,18em na faixa de prova, 400/0,16em no rodapé.">
              <div className={s.pilha}>
                <a href="#" onClick={nada} className={s.link} style={{ fontWeight: 700, letterSpacing: "0.16em" }}>
                  Conhecer projetos
                </a>
                <a href="#" onClick={nada} className={s.link} style={{ fontWeight: 500, letterSpacing: "0.18em" }}>
                  5,0 no Google
                </a>
                <a href="#" onClick={nada} className={s.link} style={{ fontWeight: 400, letterSpacing: "0.16em" }}>
                  Instagram
                </a>
              </div>
            </Opcao>
            <Opcao letra="A" nome="Só a cor" nota="Parado em off-white; no hover, vermelho.">
              <div className={s.pilha}>
                <a href="#" onClick={nada} className={`${s.link} ${s.linkPadrao}`}>
                  Conhecer projetos
                </a>
                <a href="#" onClick={nada} className={`${s.link} ${s.linkPadrao}`}>
                  Ver todas as avaliações
                </a>
              </div>
            </Opcao>
            <Opcao
              letra="B"
              nome="Triângulo no hover"
              nota="No hover, o triângulo cheio entra à direita e o texto vai a vermelho. Parado, limpo."
              recomendada>
              <div className={s.pilha}>
                <LinkTri>Conhecer projetos</LinkTri>
                <LinkTri>Ver todas as avaliações</LinkTri>
              </div>
            </Opcao>
            <Opcao letra="C" nome="Triângulo fixo" nota="O triângulo sempre à frente, em vermelho. Mais sinalizado, mais ruído.">
              <div className={s.pilha}>
                <a href="#" onClick={nada} className={`${s.link} ${s.linkPadrao} ${s.linkFixo}`}>
                  <Triangulo tamanho={8} giro={90} className={s.vermelho} />
                  Conhecer projetos
                </a>
                <a href="#" onClick={nada} className={`${s.link} ${s.linkPadrao} ${s.linkFixo}`}>
                  <Triangulo tamanho={8} giro={90} className={s.vermelho} />
                  Ver todas as avaliações
                </a>
              </div>
            </Opcao>
          </div>
        </Bloco>

        {/* ───────────── 06 Indicadores ───────────── */}
        <Bloco
          n="06"
          titulo="Indicadores"
          regra="O que mostra estado: abrir uma pergunta, arrastar o comparador, voltar ao topo. Aqui o triângulo cheio é o candidato natural; o play da hero já é um.">
          <h3 className={s.subtitulo}>Abrir uma pergunta (FAQ)</h3>
          <div className={s.grade3}>
            <Opcao letra="Hoje" nome="+ / −" nota="Duas barras de 1,5px; a vertical some ao abrir.">
              <Faq sinal="mais" />
            </Opcao>
            <Opcao letra="A" nome="Triângulo em traço que gira" nota="▸ fechado, ▾ aberto. O TriangleMark pequeno." recomendada>
              <Faq sinal="triVazado" />
            </Opcao>
            <Opcao letra="B" nome="Triângulo cheio que gira" nota="Mesmo giro, cheio. Pesa mais em onze linhas seguidas.">
              <Faq sinal="triCheio" />
            </Opcao>
          </div>

          <h3 className={s.subtitulo}>Alça do comparador e voltar ao topo</h3>
          <div className={s.grade4}>
            <Opcao letra="Hoje" nome="Alça ‹ ›" nota="Quadrado branco com duas setas abertas.">
              <div className={s.alca}>
                <svg viewBox="0 0 20 12" width="20" height="12" aria-hidden>
                  <path d="M6 1 1 6l5 5M14 1l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="2" />
                </svg>
              </div>
            </Opcao>
            <Opcao letra="A" nome="Alça ◂ ▸" nota="Dois triângulos cheios. É estado (arrastar), então triângulo." recomendada>
              <div className={s.alca}>
                <Triangulo tamanho={9} giro={-90} />
                <Triangulo tamanho={9} giro={90} />
              </div>
            </Opcao>
            <Opcao letra="Hoje" nome="Topo ↑ em caixa" nota="Seta aberta de 2px numa caixa de contorno.">
              <a href="#" onClick={nada} className={s.topoLink}>
                <span className={s.topoCaixa}>
                  <Seta familia="atual" direcao="n" />
                </span>
                Voltar ao topo
              </a>
            </Opcao>
            <Opcao letra="B" nome="Topo ▴ em caixa" nota="Triângulo cheio: o topo é uma posição, não um caminho." recomendada>
              <a href="#" onClick={nada} className={s.topoLink}>
                <span className={s.topoCaixa}>
                  <Triangulo tamanho={9} />
                </span>
                Voltar ao topo
              </a>
            </Opcao>
          </div>
        </Bloco>

        {/* ───────────── 07 Espaçamento ───────────── */}
        <Bloco
          n="07"
          titulo="Espaçamento da caixa alta"
          regra="Hoje há sete espaçamentos entre letras nos textos em caixa alta (0,08 a 0,26em). A proposta é um por papel.">
          <div className={s.grade2}>
            <Opcao letra="Hoje" nome="Sete valores" nota="Cada seção escolheu o seu.">
              <div className={s.pilha}>
                {["0.12em", "0.14em", "0.16em", "0.18em", "0.2em", "0.26em"].map((v) => (
                  <p key={v} className={s.amostraCaixa} style={{ letterSpacing: v }}>
                    Rótulo da seção <span className={s.miudo}>{v}</span>
                  </p>
                ))}
              </div>
            </Opcao>
            <Opcao letra="Proposta" nome="Três tokens" nota="--ls-rotulo, --ls-botao, --ls-link." recomendada>
              <div className={s.pilha}>
                <p className={s.amostraCaixa} style={{ letterSpacing: "0.2em", fontWeight: 500 }}>
                  <MarcadorRotulo tipo="triCheio" className={s.marcador} /> Rótulo · 500 · 0,20em
                </p>
                <p className={s.amostraCaixa} style={{ letterSpacing: "0.14em", fontWeight: 700 }}>
                  Botão · 700 · 0,14em
                </p>
                <p className={s.amostraCaixa} style={{ letterSpacing: "0.16em", fontWeight: 700 }}>
                  Link · 700 · 0,16em
                </p>
              </div>
            </Opcao>
          </div>
        </Bloco>

        {/* ───────────── 08 Cookies ───────────── */}
        <Bloco
          n="08"
          titulo="Aviso de cookies"
          regra="Os únicos botões do site em Panchang, a 11px (abaixo do piso de 12px), e o único link sublinhado em vermelho. Aparece em todas as páginas.">
          <div className={s.grade2}>
            <Opcao letra="Hoje" nome="Panchang 11px" nota="Lê como outra marca dentro da página.">
              <Cookies atual />
            </Opcao>
            <Opcao letra="Proposta" nome="O sistema da landing" nota="Satoshi 700, 12px, 0,14em; link sem sublinhado, em 700." recomendada>
              <Cookies />
            </Opcao>
          </div>
        </Bloco>
      </main>
    </div>
  );
}

/* ──────────────────────────── peças ──────────────────────────── */

export function Bloco({ n, titulo, regra, children }: { n: string; titulo: string; regra: string; children: ReactNode }) {
  return (
    <section className={s.bloco} aria-labelledby={`b${n}`}>
      <header className={s.blocoCabeca}>
        <span className={s.blocoN}>{n}</span>
        <div>
          <h2 id={`b${n}`} className={s.blocoTitulo}>
            {titulo}
          </h2>
          <p className={s.blocoRegra}>{regra}</p>
        </div>
      </header>
      {children}
    </section>
  );
}

export function Opcao({
  letra,
  nome,
  nota,
  recomendada,
  ativa,
  children,
}: {
  letra: string;
  nome: string;
  nota: string;
  recomendada?: boolean;
  ativa?: boolean;
  children: ReactNode;
}) {
  return (
    <article className={s.opcao} data-ativa={ativa || undefined} data-hoje={letra === "Hoje" || undefined}>
      <header className={s.opcaoCabeca}>
        <span className={s.opcaoLetra}>{letra}</span>
        <span className={s.opcaoNome}>{nome}</span>
        {recomendada && <span className={s.selo}>Recomendada</span>}
      </header>
      <div className={s.palco}>{children}</div>
      <p className={s.opcaoNota}>{nota}</p>
    </article>
  );
}

/** A mesma peça no grafite e no off-white (cartão do Investimento, encerramento). */
function Superficies({ children }: { children: ReactNode }) {
  return (
    <div className={s.superficies}>
      <div className={s.superficie}>{children}</div>
      <div className={s.superficie} data-papel="">
        {children}
      </div>
    </div>
  );
}

function Primaria({ familia, className, children }: { familia: Familia; className?: string; children: ReactNode }) {
  return (
    <a href="#" onClick={nada} className={`${a.acao} ${a.primaria} ${s.primaria}${className ? ` ${className}` : ""}`}>
      <WhatsAppIcon size={16} />
      <span className={a.texto}>{children}</span>
      <Seta familia={familia} direcao="ne" tamanho={15} className={s.setaPrimaria} />
    </a>
  );
}

function Secundaria({
  familia,
  direcao,
  angulo,
  children,
}: {
  familia: Familia;
  direcao: Direcao;
  angulo?: boolean;
  children: ReactNode;
}) {
  return (
    <a
      href="#"
      onClick={nada}
      className={`${a.acao} ${a.secundaria} ${s.h56}${angulo ? ` ${s.varreduraAngulo}` : ""}`}>
      <span className={a.texto}>{children}</span>
      <Seta familia={familia} direcao={direcao} tamanho={14} className={s.setaSecundaria} />
    </a>
  );
}

function LinkTri({ children }: { children: ReactNode }) {
  return (
    <a href="#" onClick={nada} className={`${s.link} ${s.linkPadrao} ${s.linkTri}`}>
      {children}
      <span className={s.linkTriForma}>
        <Triangulo tamanho={8} giro={90} className={s.vermelho} />
      </span>
    </a>
  );
}

export function Faq({ sinal }: { sinal: "mais" | "triVazado" | "triCheio" }) {
  const [aberta, setAberta] = useState(0);
  const perguntas = ["Quanto custa criar um site?", "Quanto tempo leva?", "O site será realmente meu?"];
  return (
    <ul className={s.faq}>
      {perguntas.map((p, i) => (
        <li key={p} data-aberta={aberta === i || undefined}>
          <button type="button" className={s.faqBotao} aria-expanded={aberta === i} onClick={() => setAberta(aberta === i ? -1 : i)}>
            <span>{p}</span>
            {sinal === "mais" ? (
              <span className={s.faqMais} aria-hidden>
                <span />
                <span data-v="" />
              </span>
            ) : (
              <Triangulo tamanho={11} cheio={sinal === "triCheio"} giro={aberta === i ? 180 : 90} className={s.faqTri} />
            )}
          </button>
        </li>
      ))}
    </ul>
  );
}

export function Cookies({ atual }: { atual?: boolean }) {
  return (
    <div className={s.cookies} data-atual={atual || undefined}>
      <p>
        Usamos cookies para medir o uso do site.{" "}
        <a href="#" onClick={nada}>
          Privacidade
        </a>
      </p>
      <div className={s.cookiesBotoes}>
        <button type="button" data-tipo="aceitar">
          Aceitar
        </button>
        <button type="button" data-tipo="recusar">
          Recusar
        </button>
      </div>
    </div>
  );
}
