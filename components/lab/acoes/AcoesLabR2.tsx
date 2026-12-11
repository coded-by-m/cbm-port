"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import a from "@/components/lp/acoes/acoes.module.css";
import { Bloco, Cookies, Faq, Opcao, nada } from "./AcoesLab";
import { Seta, Triangulo, TriSeta, type DirecaoTri } from "./formas";
import s from "./acoes-lab.module.css";
import r from "./acoes-r2.module.css";

/**
 * /lab/acoes — rodada 2 (2026-12-11).
 *
 * Decidido na rodada 1: setas = só o triângulo (a refinar), marcador A,
 * link B, FAQ A, tokens de espaçamento, cookies no sistema da landing.
 * Abertos: o triângulo medido, a primária, a secundária, a alça do
 * comparador e o voltar ao topo. A rodada 1 continua em ?rodada=1.
 */

type Caixa = "alta" | "frase";

export function AcoesLabR2() {
  const [caixa, setCaixa] = useState<Caixa>("alta");

  return (
    <div className={`${s.pagina} ${r.raiz}`} data-caixa={caixa}>
      <header className={s.topo}>
        <div className={s.topoInner}>
          <div>
            <p className={s.sobre}>
              Laboratório · sistema de ações · rodada 2 ·{" "}
              <a className={r.voltar} href="/lab/acoes?rodada=1">
                ver rodada 1
              </a>
            </p>
            <h1 className={s.titulo}>Botões, setas e indicadores</h1>
          </div>
          <div className={s.escolha} role="radiogroup" aria-label="Caixa do texto dos botões">
            <span className={s.escolhaRotulo}>Texto dos botões</span>
            {(
              [
                ["alta", "Caixa alta"],
                ["frase", "Frase"],
              ] as [Caixa, string][]
            ).map(([id, nome]) => (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={caixa === id}
                className={s.escolhaBotao}
                onClick={() => setCaixa(id)}>
                {nome}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className={s.main}>
        <section className={s.principio}>
          <p>
            Rodada 1 fechada: setas só com o triângulo, marcador A, link B, FAQ A, espaçamento e cookies como
            proposto. Aqui estão os blocos que você recusou, refeitos, e a lista do que sai por ser slop.
          </p>
          <p className={s.miudo} style={{ marginTop: 10 }}>
            A barra do topo troca a caixa do texto de todos os botões: a caixa alta espaçada em todo botão é um
            dos sinais de página feita por modelo, e vale ver a versão em frase antes de decidir.
          </p>
        </section>

        {/* ───────────── 00 O que sai ───────────── */}
        <Bloco
          n="00"
          titulo="O que sai"
          regra="O que está hoje na landing e lê como modelo pronto. Sai em qualquer uma das opções abaixo.">
          <ul className={r.sai}>
            <Sai
              hoje={<Seta familia="atual" direcao="e" />}
              o="Seta longa e fina (→ de 22×10, traço de 1,25px)"
              fica="O triângulo."
            />
            <Sai
              hoje={
                <span className={r.saiSetas}>
                  {(["ne", "s", "e", "n"] as const).map((d) => (
                    <Seta key={d} familia="atual" direcao={d} />
                  ))}
                </span>
              }
              o="Quatro desenhos de seta, cada um com traço e tamanho próprios"
              fica="Um triângulo só, em quatro direções, medido pela maiúscula."
            />
            <Sai
              hoje={
                <span className={r.saiTres}>
                  <WhatsAppIcon size={12} /> ORÇAMENTO <Seta familia="atual" direcao="ne" />
                </span>
              }
              o="Três sinais no mesmo botão: glifo, rótulo e seta ↗"
              fica="O glifo do canal e, no máximo, um sinal de direção."
            />
            <Sai
              hoje={<span className={r.saiLosango} />}
              o="Losango e [■] como marcador de seção"
              fica="Triângulo cheio (decidido)."
            />
            <Sai hoje={<span className={r.saiMais}>+</span>} o="+ / − nas perguntas" fica="Triângulo em traço que gira (decidido)." />
            <Sai
              hoje={<span className={r.saiCortina} />}
              o="Cortina que corre da esquerda no hover do contorno"
              fica="Troca de cor direta. A cortina é o hover de template mais comum que existe."
            />
            <Sai
              hoje={<span className={r.saiSublinhado}>Privacidade</span>}
              o="Sublinhado vermelho e Panchang 11px no aviso de cookies"
              fica="Satoshi 12px, link em peso 700, sem sublinhado (decidido)."
            />
            <Sai
              hoje={<span className={r.saiTracking}>A B C</span>}
              o="Sete espaçamentos diferentes de caixa alta"
              fica="Três tokens: rótulo, botão, link (decidido)."
            />
          </ul>
        </Bloco>

        {/* ───────────── 01 Triângulo ───────────── */}
        <Bloco
          n="01"
          titulo="O triângulo como seta"
          regra="Escolhido: só o triângulo. O que o deixava ambíguo na rodada 1 era desenho, não ideia: tamanho solto, centro errado e nenhum movimento. Abaixo, ele cru e ele medido, nos quatro lugares onde aparece.">
          <div className={s.grade3}>
            <Opcao letra="Rodada 1" nome="Cru" nota="Girado dentro de uma caixa de 24px: tamanho e centro variam com a direção. Parado, lê como play.">
              <Contextos tipo="cru" />
            </Opcao>
            <Opcao
              letra="C1"
              nome="Medido, com diagonal"
              nota="Lado = altura da maiúscula (8,5px a 12px); ▾ e ▴ com correção óptica; no hover anda 3px no sentido (play não anda, seta anda). O ponto fraco: girado a 45°, o equilátero fica ambíguo, porque é o ângulo mais distante de ▶ e de ▲.">
              <Contextos tipo="medido" />
            </Opcao>
            <Opcao
              letra="C2"
              nome="Medido, sem diagonal"
              nota="O mesmo desenho, com três direções só: ▸ leva a outro lugar (outra página ou outro site), ▾ desce, ▴ volta. Quem diz que sai do site é o texto e o glifo do canal, não a seta."
              recomendada>
              <Contextos tipo="canto" />
            </Opcao>
          </div>
        </Bloco>

        {/* ───────────── 02 Botões ───────────── */}
        <Bloco
          n="02"
          titulo="Primária e secundária, em par"
          regra="Primária e secundária refeitas como sistema: cada direção resolve as duas do mesmo jeito. Cada cartão mostra a dupla da hero sobre a foto, a primária no cartão claro e a secundária sozinha. Dá para misturar (ex.: primária 1 com secundária 3).">
          <div className={s.grade2}>
            <Opcao letra="Hoje" nome="Como está" nota="Três sinais na primária; secundária com cortina e seta fina.">
              <Sistema tipo="hoje" />
            </Opcao>
            <Opcao
              letra="1"
              nome="Ponta"
              nota="A ponta do botão é o triângulo da marca: os dois cortes a 60° formam um equilátero. A forma já aponta, então não leva seta. A secundária é o mesmo contorno em traço."
              recomendada>
              <Sistema tipo="ponta" />
            </Opcao>
            <Opcao
              letra="2"
              nome="Célula"
              nota="O triângulo mora numa célula quadrada na ponta do botão, separada do rótulo. Na primária a célula é separada por um fio de tinta; na secundária, um quadro que se enche no hover.">
              <Sistema tipo="celula" />
            </Opcao>
            <Opcao
              letra="3"
              nome="Plano"
              nota="O mínimo: a primária só com glifo e rótulo; a secundária sem contorno, num véu claro, com o triângulo. Nenhuma forma especial.">
              <Sistema tipo="plano" />
            </Opcao>
          </div>
        </Bloco>

        {/* ───────────── 03 Alça ───────────── */}
        <Bloco
          n="03"
          titulo="Alça do comparador"
          regra="A alça diz “arraste”. Arraste cada uma (ou use as setas do teclado com ela em foco).">
          <div className={s.grade4}>
            <Opcao letra="Hoje" nome="Caixa ‹ ›" nota="Quadrado branco com duas setas abertas, a família que sai.">
              <Comparador alca="hoje" />
            </Opcao>
            <Opcao
              letra="H1"
              nome="Linha e triângulos"
              nota="Sem caixa. A linha vermelha e um triângulo de cada lado, soltos: a linha é a alça."
              recomendada>
              <Comparador alca="linha" />
            </Opcao>
            <Opcao letra="H2" nome="Régua" nota="Um ▾ no topo e um ▴ na base da linha, como cursor de régua. O meio fica livre.">
              <Comparador alca="regua" />
            </Opcao>
            <Opcao letra="H3" nome="Lâmina" nota="Uma barra vermelha estreita no meio da linha, com ◂ ▸ em grafite dentro.">
              <Comparador alca="lamina" />
            </Opcao>
          </div>
        </Bloco>

        {/* ───────────── 04 Topo ───────────── */}
        <Bloco n="04" titulo="Voltar ao topo" regra="Fica no rodapé. O topo é uma posição: triângulo para cima.">
          <div className={s.grade3}>
            <Opcao letra="Hoje" nome="↑ numa caixa" nota="Seta aberta de 2px num quadro de contorno.">
              <a href="#" onClick={nada} className={s.topoLink}>
                <span className={s.topoCaixa}>
                  <Seta familia="atual" direcao="n" />
                </span>
                Voltar ao topo
              </a>
            </Opcao>
            <Opcao letra="T1" nome="Como os links" nota="O mesmo desenho do link (decidido): texto e ▴ vermelho, que sobe 3px no hover." recomendada>
              <a href="#" onClick={nada} className={`${s.link} ${s.linkPadrao} ${r.mover}`}>
                Voltar ao topo
                <TriSeta direcao="n" className={s.vermelho} />
              </a>
            </Opcao>
            <Opcao letra="T2" nome="O triângulo do logotipo" nota="O TriangleMark em traço, 22px, que se enche de vermelho no hover. Leva a marca para o fim da página.">
              <a href="#" onClick={nada} className={`${s.link} ${s.linkPadrao} ${r.topoMarca}`}>
                <Triangulo tamanho={22} cheio={false} traco={1.75} className={r.topoMarcaForma} />
                Topo
              </a>
            </Opcao>
          </div>
        </Bloco>

        {/* ───────────── 05 Decidido ───────────── */}
        <Bloco
          n="05"
          titulo="Decidido na rodada 1"
          regra="Como fica com o triângulo medido do bloco 01. Só para conferir; não há escolha aqui.">
          <div className={s.grade4}>
            <Opcao letra="Marcador" nome="A · triângulo cheio" nota="Mesmo lado da seta: 8,5px.">
              <div className={s.rotulos}>
                <p className={s.rotulo}>
                  <TriSeta direcao="n" className={s.marcador} />
                  Investimento
                </p>
                <div className={s.papelMini}>
                  <p className={s.rotulo} data-papel="">
                    <TriSeta direcao="n" className={s.marcador} />
                    Vamos construir juntos
                  </p>
                </div>
              </div>
            </Opcao>
            <Opcao letra="Link" nome="B · triângulo no hover" nota="Passe o mouse.">
              <div className={s.pilha}>
                <LinkHover>Conhecer projetos</LinkHover>
                <LinkHover>Ver todas as avaliações</LinkHover>
              </div>
            </Opcao>
            <Opcao letra="FAQ" nome="A · triângulo em traço" nota="▸ fechado, ▾ aberto.">
              <Faq sinal="triVazado" />
            </Opcao>
            <Opcao letra="Cookies" nome="Sistema da landing" nota="Satoshi 12px; link sem sublinhado.">
              <Cookies />
            </Opcao>
          </div>
        </Bloco>
      </main>
    </div>
  );
}

/* ──────────────────────────── peças ──────────────────────────── */

function Sai({ hoje, o, fica }: { hoje: ReactNode; o: string; fica: string }) {
  return (
    <li>
      <span className={r.saiHoje}>{hoje}</span>
      <span className={r.saiO}>{o}</span>
      <span className={r.saiFica}>{fica}</span>
    </li>
  );
}

function Tri({ tipo, direcao }: { tipo: "cru" | "medido" | "canto"; direcao: DirecaoTri }) {
  if (tipo === "cru") return <Seta familia="triangulo" direcao={direcao === "w" ? "e" : direcao} tamanho={14} />;
  return <TriSeta direcao={tipo === "canto" && direcao === "ne" ? "e" : direcao} />;
}

function Contextos({ tipo }: { tipo: "cru" | "medido" | "canto" }) {
  const mover = tipo === "cru" ? "" : ` ${r.mover}`;
  return (
    <div className={r.contextos}>
      <div className={r.especime}>
        {(tipo === "canto" ? (["e", "s", "n"] as DirecaoTri[]) : (["e", "s", "ne", "n"] as DirecaoTri[])).map((d) =>
          tipo === "cru" ? (
            <Seta key={d} familia="triangulo" direcao={d === "w" ? "e" : d} tamanho={34} />
          ) : (
            <TriSeta key={d} direcao={d} lado={20} />
          ),
        )}
      </div>
      <a href="#" onClick={nada} className={`${s.link} ${s.linkPadrao}${mover}`}>
        Conhecer projetos
        <span className={s.vermelho}>
          <Tri tipo={tipo} direcao="e" />
        </span>
      </a>
      <a href="#" onClick={nada} className={`${a.acao} ${r.sec} ${r.contorno}${mover}`}>
        <span className={r.rot}>Ver investimento</span>
        <Tri tipo={tipo} direcao="s" />
      </a>
      <a href="#" onClick={nada} className={`${s.link} ${s.linkPadrao}${mover}`}>
        Site no ar
        <span className={s.vermelho}>
          <Tri tipo={tipo} direcao="ne" />
        </span>
      </a>
      <a href="#" onClick={nada} className={`${s.link} ${s.linkPadrao}${mover}`}>
        Voltar ao topo
        <span className={s.vermelho}>
          <Tri tipo={tipo} direcao="n" />
        </span>
      </a>
    </div>
  );
}

type TipoSistema = "hoje" | "ponta" | "celula" | "plano";

function Sistema({ tipo }: { tipo: TipoSistema }) {
  return (
    <div className={r.sistema}>
      <p className={r.onde}>Na hero</p>
      <div className={r.cena}>
        <Primaria tipo={tipo}>Solicitar orçamento</Primaria>
        <Secundaria tipo={tipo} direcao="s">
          Ver investimento
        </Secundaria>
      </div>
      <p className={r.onde}>No cartão claro</p>
      <div className={r.papel}>
        <Primaria tipo={tipo} claro>
          Quero um site institucional
        </Primaria>
      </div>
      <p className={r.onde}>Secundária sozinha</p>
      <div className={r.escuro}>
        <Secundaria tipo={tipo} direcao="e">
          Ver todos os projetos
        </Secundaria>
      </div>
    </div>
  );
}

function Primaria({ tipo, claro, children }: { tipo: TipoSistema; claro?: boolean; children: ReactNode }) {
  const sobre = claro ? "claro" : undefined;
  if (tipo === "hoje")
    return (
      <a href="#" onClick={nada} data-sobre={sobre} className={`${a.acao} ${a.primaria}`}>
        <WhatsAppIcon size={16} />
        <span className={`${a.texto} ${r.rot}`}>{children}</span>
        <Seta familia="atual" direcao="ne" />
      </a>
    );
  if (tipo === "ponta")
    return (
      <a href="#" onClick={nada} data-sobre={sobre} className={`${a.acao} ${a.primaria} ${r.ponta}`}>
        <WhatsAppIcon size={16} />
        <span className={`${a.texto} ${r.rot}`}>{children}</span>
      </a>
    );
  if (tipo === "celula")
    return (
      <a href="#" onClick={nada} data-sobre={sobre} className={`${a.acao} ${a.primaria} ${r.celula} ${r.mover}`}>
        <WhatsAppIcon size={16} />
        <span className={`${a.texto} ${r.rot}`}>{children}</span>
        <span className={r.casaP}>
          <TriSeta direcao="e" />
        </span>
      </a>
    );
  return (
    <a href="#" onClick={nada} data-sobre={sobre} className={`${a.acao} ${a.primaria} ${r.plano}`}>
      <WhatsAppIcon size={16} />
      <span className={`${a.texto} ${r.rot}`}>{children}</span>
    </a>
  );
}

function Secundaria({ tipo, direcao, children }: { tipo: TipoSistema; direcao: "s" | "e"; children: ReactNode }) {
  if (tipo === "hoje")
    return (
      <a href="#" onClick={nada} className={`${a.acao} ${a.secundaria} ${s.h56}`}>
        <span className={`${a.texto} ${r.rot}`}>{children}</span>
        <Seta familia="atual" direcao={direcao} className={s.setaSecundaria} />
      </a>
    );
  if (tipo === "ponta")
    return (
      <a href="#" onClick={nada} className={`${a.acao} ${r.sec} ${r.pontaSec}`}>
        <span className={r.rot}>{children}</span>
        <svg className={r.pontaTraco} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden focusable="false">
          <polyline points="0,0 100,50 0,100" fill="none" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        </svg>
      </a>
    );
  if (tipo === "celula")
    return (
      <a href="#" onClick={nada} className={`${a.acao} ${r.sec} ${r.celulaSec} ${r.mover}`}>
        <span className={r.rot}>{children}</span>
        <span className={r.casaS}>
          <TriSeta direcao={direcao} />
        </span>
      </a>
    );
  return (
    <a href="#" onClick={nada} className={`${a.acao} ${r.sec} ${r.veu} ${r.mover}`}>
      <span className={r.rot}>{children}</span>
      <TriSeta direcao={direcao} />
    </a>
  );
}

function LinkHover({ children }: { children: ReactNode }) {
  return (
    <a href="#" onClick={nada} className={`${s.link} ${s.linkPadrao} ${s.linkTri}`}>
      {children}
      <span className={s.linkTriForma}>
        <TriSeta direcao="e" className={s.vermelho} />
      </span>
    </a>
  );
}

type Alca = "hoje" | "linha" | "regua" | "lamina";

function Comparador({ alca }: { alca: Alca }) {
  const [p, setP] = useState(54);
  return (
    <div className={r.cmp} style={{ "--p": `${p}%` } as CSSProperties} data-alca={alca}>
      <div className={r.cmpA}>
        <span>Estratégico</span>
      </div>
      <div className={r.cmpB}>
        <span>Comum</span>
      </div>
      <div className={r.cmpLinha} aria-hidden>
        {alca === "hoje" && (
          <span className={r.alcaHoje}>
            <svg viewBox="0 0 20 12" width="20" height="12">
              <path d="M6 1 1 6l5 5M14 1l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="2" />
            </svg>
          </span>
        )}
        {alca === "linha" && (
          <span className={r.alcaLinha}>
            <TriSeta direcao="w" lado={11} />
            <TriSeta direcao="e" lado={11} />
          </span>
        )}
        {alca === "regua" && (
          <>
            <TriSeta direcao="s" lado={14} className={r.reguaTopo} />
            <TriSeta direcao="n" lado={14} className={r.reguaBase} />
          </>
        )}
        {alca === "lamina" && (
          <span className={r.alcaLamina}>
            <TriSeta direcao="w" lado={8} />
            <TriSeta direcao="e" lado={8} />
          </span>
        )}
      </div>
      <input
        className={r.cmpRange}
        type="range"
        min={4}
        max={96}
        value={p}
        onChange={(e) => setP(+e.target.value)}
        aria-label="Comparar as duas versões"
      />
    </div>
  );
}
