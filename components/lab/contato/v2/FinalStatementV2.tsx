"use client";

import {
  Fragment,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { LogoMark } from "@/components/ui/LogoMark";
import { trackEvent } from "@/lib/analytics";
import { messageWithCampaign, readCampaign } from "@/lib/campaign";
import { waLink } from "@/lib/contact";
import { LEGAL, SITE_NAME } from "@/lib/site";
import {
  BLOCO,
  CAMPOS,
  CONDICIONAIS,
  DESCRICAO_NUM_COM_SITE,
  DESCRICAO_NUM_SEM_SITE,
  MANIFESTO,
  PLACEHOLDER_NEUTRO,
  PRIVACIDADE,
  REDES,
  SERVICOS,
  SUCESSO,
  WA_MENSAGEM,
  WHATSAPP,
  type CampoId,
} from "../dados";
import {
  VAZIO,
  mascaraWhatsapp,
  resumoWhatsapp,
  validar,
  type Dados,
  type Estado,
} from "../logica";
import s from "./v2.module.css";

gsap.registerPlugin(ScrollTrigger);

/**
 * Seção 08 — "The Final Statement", V2 (refinamento premium).
 *
 * A V1 funcionava e estava convencional: rótulo miúdo em cima, campo
 * médio embaixo, tudo dentro de células altas demais para o que
 * carregavam. A composição não vinha dos campos; vinha das bordas.
 *
 * O QUE MUDA, E POR QUÊ — tudo medido na Non-Linear Studio:
 *
 * 1. O CAMPO VIROU A TIPOGRAFIA DA LINHA. Lá o input tem 80px numa
 *    coluna de 1000px; aqui ele vai a 42px em meia coluna de 572px, que
 *    é a mesma proporção. O que a pessoa escreve é o maior texto do
 *    formulário — maior que o rótulo, maior que tudo menos a manchete.
 *    Foi o que acabou com a sensação de componente pequeno dentro de
 *    célula grande: a célula agora é do tamanho do que ela carrega.
 *
 * 2. O TIPO DE PROJETO GANHOU UMA CHAPA OFF-WHITE DE LARGURA INTEIRA.
 *    Era meia célula com quatro caixinhas 2×2; virou a única superfície
 *    clara da seção, com as quatro opções lado a lado em escala. A chapa
 *    começa e termina exatamente nos limites da grade, entre dois fios —
 *    não é overlay, é uma faixa da própria composição.
 *
 * 3. O WHATSAPP ALTERNATIVO ENTROU NA GRADE. Era uma linha solta embaixo
 *    de tudo; agora é a célula ao lado do campo de WhatsApp, que é
 *    exatamente onde a dúvida "prefiro conversar" aparece. Deixou de ser
 *    rodapé do formulário e virou parte dele, sem competir com o CTA.
 *
 * 4. OS SECUNDÁRIOS SUBIRAM DE CONTRASTE. Rótulo, numeração, placeholder
 *    e microcopy estavam entre 3,3:1 e 5,8:1 — o placeholder reprovava.
 *    Ver os tokens no CSS, todos medidos.
 *
 * O resto é igual à V1 de propósito: mesmos campos, mesmos condicionais,
 * mesma validação (importada de `logica.ts`, uma só para as duas
 * versões), mesma regra de que SEM BACKEND NÃO HÁ SUCESSO.
 */
export function FinalStatementV2({
  onEnviar,
  estatico = false,
  estadoInicial = "inicial",
  secao = "contato-08",
}: {
  /** Quando existe, é ela que confirma o envio. Sem ela não há sucesso. */
  onEnviar?: (dados: Dados) => Promise<void>;
  estatico?: boolean;
  /** Só o playground usa: força um estado para inspeção visual. */
  estadoInicial?: Estado;
  secao?: string;
}) {
  const raiz = useRef<HTMLElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const uid = useId().replace(/:/g, "");
  const campoId = (c: CampoId) => `c08v2-${uid}-${c}`;
  const erroId = (c: CampoId) => `c08v2-${uid}-${c}-erro`;

  const [dados, setDados] = useState<Dados>(VAZIO);
  const [erros, setErros] = useState<Partial<Record<CampoId, string>>>({});
  const [estado, setEstado] = useState<Estado>(estadoInicial);
  const [jaTentou, setJaTentou] = useState(estadoInicial === "erro");

  const armadilha = useRef<HTMLInputElement>(null);
  const abertoEm = useRef(Date.now());

  const servico = dados.servico;
  const placeholderDescricao =
    SERVICOS.find((x) => x.id === servico)?.placeholder ?? PLACEHOLDER_NEUTRO;
  const mostraSite = servico === "redesign";
  const aviso = servico ? CONDICIONAIS[servico] : undefined;
  const enviando = estado === "enviando";
  /* A landing recebe clique pago: a origem (utm/gclid) vai anexada à
     mensagem do WhatsApp, como no CTA da hero. Lida só no cliente. */
  const [campanha, setCampanha] = useState<string | null>(null);
  useEffect(() => setCampanha(readCampaign(window.location.search)), []);
  const waDireto = campanha ? waLink(messageWithCampaign(WA_MENSAGEM, campanha)) : WHATSAPP.href;
  const resumo = useMemo(() => messageWithCampaign(resumoWhatsapp(dados), campanha), [dados, campanha]);

  useLayoutEffect(() => {
    const el = raiz.current;
    if (!el) return;
    if (estatico || matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;

    const ctx = gsap.context(() => {
      gsap.from(el.querySelectorAll("[data-fio]"), {
        scaleX: 0,
        transformOrigin: "left center",
        duration: 0.9,
        ease: "power3.out",
        stagger: 0.06,
        scrollTrigger: { trigger: el, start: "top 72%", once: true },
      });
      gsap.from(el.querySelectorAll("[data-entra]"), {
        y: 18,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out",
        stagger: 0.09,
        scrollTrigger: { trigger: el, start: "top 72%", once: true },
      });
      gsap.from(el.querySelectorAll("[data-assina]"), {
        opacity: 0,
        y: 24,
        duration: 1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: el.querySelector("[data-rodape]"),
          start: "top 88%",
          once: true,
        },
      });
    }, el);

    return () => ctx.revert();
  }, [estatico]);

  /**
   * Toda mudança de campo passa por aqui. Depois da primeira tentativa
   * de envio, um campo que ficou bom apaga o próprio erro NA HORA, sem
   * esperar o blur — que era a última inconsistência do formulário: a
   * chapa já limpava no instante da escolha, e os campos de texto
   * seguravam a régua vermelha até a pessoa sair dali.
   *
   * O caminho é de mão única: só APAGA erro resolvido, nunca cria erro
   * novo enquanto se digita. Acusar um e-mail incompleto na terceira
   * letra é hostil; o erro continua nascendo no envio e no blur.
   */
  function atualiza(mudanca: Partial<Dados>) {
    const proximos = { ...dados, ...mudanca };
    setDados(proximos);
    if (!jaTentou) return;
    const restantes = validar(proximos);
    setErros((atuais) => {
      const novos: Partial<Record<CampoId, string>> = {};
      let resolveu = false;
      for (const campo of Object.keys(atuais) as CampoId[]) {
        const erro = atuais[campo];
        if (!erro) continue;
        if (restantes[campo]) novos[campo] = erro;
        else resolveu = true;
      }
      return resolveu ? novos : atuais;
    });
  }

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    if (estado === "enviando") return;
    if (armadilha.current?.value) return;
    if (Date.now() - abertoEm.current < 2500) return;

    setJaTentou(true);
    const problemas = validar(dados);
    setErros(problemas);
    if (Object.keys(problemas).length > 0) {
      setEstado("inicial");
      const primeiro = (Object.keys(problemas) as CampoId[])[0];
      const alvo = form.current?.querySelector<HTMLElement>(
        primeiro === "servico"
          ? `[name="c08v2-servico-${uid}"]`
          : `#${campoId(primeiro)}`,
      );
      alvo?.focus();
      return;
    }

    if (!onEnviar) {
      setEstado("sem-backend");
      return;
    }

    setEstado("enviando");
    try {
      await onEnviar(dados);
      setEstado("sucesso");
      trackEvent("form_submit", {
        form_id: "orcamento",
        form_role: "lead",
        section: secao,
      });
    } catch {
      setEstado("erro");
    }
  }

  if (estado === "sucesso") {
    return (
      <section
        className={s.secao}
        ref={raiz}
        data-cm-section={secao}
        aria-labelledby="c08-titulo"
      >
        <div className={s.wrap}>
          <div className={s.sucesso} role="status">
            <span className={s.losango} aria-hidden />
            <h2 id="c08-titulo" className={s.sucessoTitulo}>
              {SUCESSO.titulo}
            </h2>
            <p className={s.sucessoCorpo}>{SUCESSO.corpo}</p>
          </div>
        </div>
        <Rodape waHref={waDireto} />
      </section>
    );
  }

  return (
    <section
      className={s.secao}
      ref={raiz}
      data-cm-section={secao}
      aria-labelledby="c08-titulo"
    >
      <div className={s.wrap}>
        {/* ─────────── Abertura ─────────── */}
        <header className={s.abertura}>
          <p className={s.eyebrow} data-entra>
            <span className={s.losango} aria-hidden />
            {BLOCO.eyebrow}
          </p>
          <h2 id="c08-titulo" className={s.headline} data-entra>
            {BLOCO.headlineGrupos.map((grupo, i) => (
              <Fragment key={grupo}>
                {i > 0 && " "}
                <span className={s.hGrupo}>{grupo}</span>
              </Fragment>
            ))}{" "}
            <span className={s.hGrupo}>
              {BLOCO.headlineUltimo.antes}
              <em className={s.destaque}>{BLOCO.headlineUltimo.destaque}</em>
              {BLOCO.headlineUltimo.depois}
            </span>
          </h2>
          <p className={s.sub} data-entra>
            {BLOCO.sub}
          </p>
        </header>

        <form
          ref={form}
          className={s.grade}
          onSubmit={enviar}
          noValidate
          aria-describedby={`c08v2-${uid}-status`}
        >
          <div className={s.armadilha} aria-hidden>
            <label htmlFor={`c08v2-${uid}-site-web`}>
              Não preencha este campo
            </label>
            <input
              ref={armadilha}
              id={`c08v2-${uid}-site-web`}
              name="site-web"
              type="text"
              tabIndex={-1}
              autoComplete="off"
            />
          </div>

          <span className={s.fio} data-fio aria-hidden />

          {/* Linha 1 — Nome | Empresa */}
          <div className={s.linha}>
            <Celula
              campo={CAMPOS.nome}
              id={campoId("nome")}
              erroId={erroId("nome")}
              preenchido={dados.nome.trim().length > 0}
              erro={erros.nome}
              mostraErro={jaTentou}
            >
              <input
                id={campoId("nome")}
                className={s.input}
                type="text"
                name="nome"
                autoComplete="name"
                enterKeyHint="next"
                placeholder={CAMPOS.nome.placeholder}
                value={dados.nome}
                disabled={enviando}
                aria-required
                aria-invalid={jaTentou && !!erros.nome}
                aria-describedby={
                  jaTentou && erros.nome ? erroId("nome") : undefined
                }
                onChange={(e) => atualiza({ nome: e.target.value })}
                onBlur={() => jaTentou && setErros(validar(dados))}
              />
            </Celula>

            <Celula
              campo={CAMPOS.empresa}
              id={campoId("empresa")}
              erroId={erroId("empresa")}
              preenchido={dados.empresa.trim().length > 0}
              erro={erros.empresa}
              mostraErro={jaTentou}
            >
              <input
                id={campoId("empresa")}
                className={s.input}
                type="text"
                name="empresa"
                autoComplete="organization"
                enterKeyHint="next"
                placeholder={CAMPOS.empresa.placeholder}
                value={dados.empresa}
                disabled={enviando}
                aria-required
                aria-invalid={jaTentou && !!erros.empresa}
                aria-describedby={
                  jaTentou && erros.empresa ? erroId("empresa") : undefined
                }
                onChange={(e) => atualiza({ empresa: e.target.value })}
                onBlur={() => jaTentou && setErros(validar(dados))}
              />
            </Celula>
          </div>

          <span className={s.fio} data-fio aria-hidden />

          {/* Linha 2 — WhatsApp | o canal alternativo, na própria grade */}
          <div className={s.linha}>
            <Celula
              campo={CAMPOS.whatsapp}
              id={campoId("whatsapp")}
              erroId={erroId("whatsapp")}
              preenchido={dados.whatsapp.trim().length > 0}
              erro={erros.whatsapp}
              mostraErro={jaTentou}
            >
              <input
                id={campoId("whatsapp")}
                className={s.input}
                type="tel"
                inputMode="tel"
                name="whatsapp"
                autoComplete="tel-national"
                enterKeyHint="next"
                placeholder="(48) 99999-9999"
                value={dados.whatsapp}
                disabled={enviando}
                aria-required
                aria-invalid={jaTentou && !!erros.whatsapp}
                aria-describedby={
                  jaTentou && erros.whatsapp ? erroId("whatsapp") : undefined
                }
                onChange={(e) =>
                  atualiza({ whatsapp: mascaraWhatsapp(e.target.value) })
                }
                onBlur={() => jaTentou && setErros(validar(dados))}
              />
            </Celula>

            {/* Não é campo: é a saída para quem não quer preencher nada.
                Mora na grade, ao lado do número, e fica deliberadamente
                em corpo menor que o CTA. */}
            <div className={`${s.celula} ${s.celulaAlt}`}>
              <p className={s.rotulo}>
                {/* O travessão entra num span de largura fixa para ocupar
                    o mesmo avanço de "01" e manter "Outro canal" alinhado
                    com "Empresa", logo acima. */}
                <span className={s.num} aria-hidden>
                  <span className={s.numVago}>—</span>
                </span>
                <span className={s.nome}>Outro canal</span>
              </p>
              <p className={s.altTexto}>{BLOCO.whatsapp}</p>
              <a
                className={s.altLink}
                href={waDireto}
                target="_blank"
                rel="noopener noreferrer"
                data-cm-id="lp-contato-wa"
              >
                {WHATSAPP.display}
                <span className={s.altSeta} aria-hidden>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    width="100%"
                    height="100%"
                  >
                    <path
                      d="M6 18 18 6M18 6H9M18 6v9"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="square"
                    />
                  </svg>
                </span>
              </a>
            </div>
          </div>

          <span className={s.fio} data-fio aria-hidden />

          {/*
           * A CHAPA. Única superfície clara da seção, da largura inteira
           * da grade, entre dois fios. O conteúdo dela respeita o mesmo
           * recuo lateral das células escuras, então as colunas continuam
           * batendo com as de cima.
           */}
          <div
            className={s.chapa}
            data-preenchido={dados.servico ? "" : undefined}
            data-erro={jaTentou && erros.servico ? "" : undefined}
          >
            {/* Não é `<fieldset>`/`<legend>` de propósito: a legend é
                tirada do fluxo normal pelo navegador e não aceita ser
                só o primeiro item de uma grade. `radiogroup` com
                `aria-labelledby` dá a mesma semântica sem a briga de
                layout. */}
            <p
              className={`${s.rotulo} ${s.rotuloChapa}`}
              id={`${campoId("servico")}-rot`}
            >
              <span className={s.num} aria-hidden>
                {CAMPOS.servico.num}
              </span>
              <span className={s.nome}>{CAMPOS.servico.rotulo}</span>
              <span className={s.obrigatorio}>
                <span aria-hidden>*</span>
                <span className={s.sr}>obrigatório</span>
              </span>
            </p>

            <div
              className={s.opcoes}
              role="radiogroup"
              aria-labelledby={`${campoId("servico")}-rot`}
              aria-required
              aria-invalid={jaTentou && !!erros.servico}
              aria-describedby={
                jaTentou && erros.servico ? erroId("servico") : undefined
              }
            >
              {SERVICOS.map((op, i) => {
                const escolhido = dados.servico === op.id;
                return (
                  <label
                    key={op.id}
                    className={s.opcao}
                    data-escolhido={escolhido ? "" : undefined}
                  >
                    <input
                      type="radio"
                      className={s.sr}
                      name={`c08v2-servico-${uid}`}
                      value={op.id}
                      checked={escolhido}
                      disabled={enviando}
                      onChange={() =>
                        atualiza({
                          servico: op.id,
                          site: op.id === "redesign" ? dados.site : "",
                        })
                      }
                    />
                    <span className={s.opcaoNum} aria-hidden>
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className={s.opcaoTexto}>{op.rotulo}</span>
                    {/* O losango cheio e a barra vermelha embaixo são os
                        sinais de escolha que não dependem de cor. */}
                    <span className={s.opcaoMarca} aria-hidden />
                  </label>
                );
              })}
            </div>

            {jaTentou && erros.servico && (
              <p
                className={`${s.erro} ${s.erroChapa}`}
                id={erroId("servico")}
                role="alert"
              >
                <span className={s.erroMarca} aria-hidden>
                  !
                </span>
                {erros.servico}
              </p>
            )}

            {/* A mensagem condicional nasce dentro da chapa: ela pertence
                à escolha que acabou de ser feita. */}
            {aviso && (
              <p className={s.aviso} role="status">
                <span className={s.avisoMarca} aria-hidden />
                {aviso}
              </p>
            )}
          </div>

          <span className={s.fio} data-fio aria-hidden />

          {/* Condicional: endereço do site atual, só no redesign. */}
          {mostraSite && (
            <>
              <div className={s.linha}>
                <Celula
                  campo={CAMPOS.site}
                  id={campoId("site")}
                  erroId={erroId("site")}
                  preenchido={dados.site.trim().length > 0}
                  mostraErro={false}
                  largura="total"
                >
                  <input
                    id={campoId("site")}
                    className={s.input}
                    type="url"
                    inputMode="url"
                    name="site"
                    autoComplete="url"
                    placeholder="www.suaempresa.com.br"
                    value={dados.site}
                    disabled={enviando}
                    onChange={(e) => atualiza({ site: e.target.value })}
                  />
                </Celula>
              </div>
              <span className={s.fio} data-fio aria-hidden />
            </>
          )}

          {/* Descrição, largura inteira */}
          <div className={s.linha}>
            <Celula
              campo={{
                ...CAMPOS.descricao,
                num: mostraSite
                  ? DESCRICAO_NUM_COM_SITE
                  : DESCRICAO_NUM_SEM_SITE,
              }}
              id={campoId("descricao")}
              erroId={erroId("descricao")}
              preenchido={dados.descricao.trim().length > 0}
              mostraErro={false}
              largura="total"
            >
              <textarea
                id={campoId("descricao")}
                className={`${s.input} ${s.area}`}
                name="descricao"
                rows={2}
                placeholder={placeholderDescricao}
                value={dados.descricao}
                disabled={enviando}
                onChange={(e) => atualiza({ descricao: e.target.value })}
              />
            </Celula>
          </div>

          <span className={s.fio} data-fio aria-hidden />

          <button
            type="submit"
            className={s.cta}
            data-cm-cta="lp-contato-orcamento"
            disabled={enviando}
          >
            <span className={s.ctaTexto}>
              {enviando ? "Enviando…" : BLOCO.cta}
            </span>
            <span className={s.ctaSeta} aria-hidden>
              <svg viewBox="0 0 24 24" fill="none" width="100%" height="100%">
                <path
                  d="M6 18 18 6M18 6H9M18 6v9"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="square"
                />
              </svg>
            </span>
          </button>

          <div
            className={s.status}
            id={`c08v2-${uid}-status`}
            aria-live="polite"
          >
            {estado === "erro" && (
              <p className={s.statusErro} role="alert">
                <span className={s.erroMarca} aria-hidden>
                  !
                </span>
                Não consegui enviar agora. Seus dados continuam aqui — tente de
                novo ou{" "}
                <a
                  className={s.statusLink}
                  href={`https://wa.me/${WHATSAPP.numero}?text=${encodeURIComponent(resumo)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  fale pelo WhatsApp
                </a>
                .
              </p>
            )}
            {estado === "sem-backend" && (
              <p className={s.statusErro} role="alert">
                <span className={s.erroMarca} aria-hidden>
                  !
                </span>
                O envio por formulário ainda não está ligado.{" "}
                <a
                  className={s.statusLink}
                  href={`https://wa.me/${WHATSAPP.numero}?text=${encodeURIComponent(resumo)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Mande pelo WhatsApp
                </a>{" "}
                — vai tudo o que você escreveu, já preenchido.
              </p>
            )}
          </div>

          <div className={s.pe}>
            <p className={s.micro}>{BLOCO.microcopy}</p>
            <p className={s.privacidade}>
              {PRIVACIDADE.antes}
              <Link className={s.privacidadeLink} href={PRIVACIDADE.href}>
                {PRIVACIDADE.link}
              </Link>
              {PRIVACIDADE.depois}
            </p>
          </div>
        </form>
      </div>

      <Rodape waHref={waDireto} />
    </section>
  );
}

/* ──────────────────────────── Célula ──────────────────────────── */

/**
 * Uma célula. O rótulo é permanente e pequeno; quem tem escala é o VALOR.
 * O `<label>` cobre a linha do rótulo e o campo ocupa o resto da célula,
 * então a área clicável é a célula inteira.
 */
function Celula({
  campo,
  id,
  erroId,
  erro,
  preenchido,
  mostraErro,
  largura,
  children,
}: {
  campo: { num: string; rotulo: string; obrigatorio: boolean };
  id: string;
  erroId: string;
  erro?: string;
  preenchido: boolean;
  mostraErro: boolean;
  largura?: "total";
  children: React.ReactNode;
}) {
  const comErro = mostraErro && !!erro;
  return (
    <div
      className={s.celula}
      data-larga={largura === "total" ? "" : undefined}
      data-preenchido={preenchido ? "" : undefined}
      data-erro={comErro ? "" : undefined}
    >
      <label className={s.rotulo} htmlFor={id}>
        <span className={s.num} aria-hidden>
          {campo.num}
        </span>
        <span className={s.nome}>{campo.rotulo}</span>
        {campo.obrigatorio ? (
          <span className={s.obrigatorio}>
            <span aria-hidden>*</span>
            <span className={s.sr}>obrigatório</span>
          </span>
        ) : (
          <span className={s.opcional}>opcional</span>
        )}
      </label>
      {children}
      {comErro && (
        <p className={s.erro} id={erroId} role="alert">
          <span className={s.erroMarca} aria-hidden>
            !
          </span>
          {erro}
        </p>
      )}
    </div>
  );
}

/* ──────────────────────────── Rodapé ──────────────────────────── */

/**
 * A transição do formulário para o rodapé é o mesmo fio que separa duas
 * linhas do formulário — não há troca de fundo nem bloco à parte. O que
 * muda do V1: o manifesto e a assinatura entram na MESMA grade de duas
 * colunas das células, então a marca cai na coluna da direita, alinhada
 * com "Empresa" e com o canal alternativo lá em cima.
 */
function Rodape({ waHref }: { waHref: string }) {
  const linhaLegal = [
    LEGAL.razaoSocial,
    LEGAL.cnpj ? `CNPJ ${LEGAL.cnpj}` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className={s.rodape} data-rodape>
      <div className={s.wrap}>
        <span className={s.fio} data-fio aria-hidden />

        <div className={s.manifesto} data-assina>
          <div className={s.manifestoTexto}>
            {MANIFESTO.map((linha) => (
              <p key={linha}>{linha}</p>
            ))}
          </div>
          <div className={s.assinatura} aria-hidden>
            <LogoMark size={132} />
          </div>
        </div>

        <span className={s.fio} data-fio aria-hidden />

        <div className={s.rodapeGrade}>
          <p className={s.marca}>
            Coded <span className={s.marcaBy}>by</span> M
          </p>

          <nav className={s.redes} aria-label="Redes e contato">
            {REDES.map((r) => (
              <a
                key={r.id}
                className={s.rodapeLink}
                href={r.id === "whatsapp" ? waHref : r.href}
                target="_blank"
                rel="noopener noreferrer"
                data-cm-id={`lp-rodape-${r.id}`}
              >
                {r.rotulo}
              </a>
            ))}
          </nav>

          <nav className={s.legais} aria-label="Informações legais">
            <Link className={s.rodapeLink} href={PRIVACIDADE.href}>
              Política de Privacidade
            </Link>
            <Link className={s.rodapeLink} href={`${PRIVACIDADE.href}#cookies`}>
              Preferências de cookies
            </Link>
          </nav>
        </div>

        <span className={s.fio} data-fio aria-hidden />

        <div className={s.rodapeFim}>
          <p className={s.copyright}>
            © {new Date().getFullYear()} {SITE_NAME}
            {linhaLegal ? ` · ${linhaLegal}` : ""} · {LEGAL.city}
          </p>
          <a className={s.topo} href="#top">
            <span className={s.topoSeta} aria-hidden>
              <svg viewBox="0 0 24 24" fill="none" width="100%" height="100%">
                <path
                  d="M12 19V5M12 5l-6 6M12 5l6 6"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="square"
                />
              </svg>
            </span>
            Voltar ao topo
          </a>
        </div>
      </div>
    </div>
  );
}
