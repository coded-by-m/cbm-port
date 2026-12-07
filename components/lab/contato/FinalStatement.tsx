"use client";

import { Fragment, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { LogoMark } from "@/components/ui/LogoMark";
import { trackEvent } from "@/lib/analytics";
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
  WHATSAPP,
  type CampoId,
  type ServicoId,
} from "./dados";
import s from "./contato.module.css";

gsap.registerPlugin(ScrollTrigger);

/* ──────────────────────────── Tipos ──────────────────────────── */

export type Dados = {
  nome: string;
  empresa: string;
  whatsapp: string;
  servico: ServicoId | "";
  site: string;
  descricao: string;
};

/** Os sete estados do briefing. "inicial" cobre vazio, foco e preenchido,
 *  que são estados de CADA campo, não do formulário — eles vivem no CSS. */
export type Estado = "inicial" | "enviando" | "erro" | "sucesso" | "sem-backend";

const VAZIO: Dados = { nome: "", empresa: "", whatsapp: "", servico: "", site: "", descricao: "" };

/* ──────────────────────────── Validação ──────────────────────────── */

/** Só os dígitos. É assim que o número é validado e enviado. */
function digitos(v: string) {
  return v.replace(/\D/g, "");
}

/** (48) 99991-6638 enquanto digita. Não bloqueia a digitação: só formata. */
function mascaraWhatsapp(v: string) {
  const d = digitos(v).slice(0, 11);
  if (d.length <= 2) return d;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

export function validar(d: Dados): Partial<Record<CampoId, string>> {
  const erros: Partial<Record<CampoId, string>> = {};
  const nome = d.nome.trim();
  if (!nome) erros.nome = CAMPOS.nome.vazio;
  else if (nome.length < 2) erros.nome = CAMPOS.nome.invalido;

  if (!d.empresa.trim()) erros.empresa = CAMPOS.empresa.vazio;

  const tel = digitos(d.whatsapp);
  if (!tel) erros.whatsapp = CAMPOS.whatsapp.vazio;
  else if (tel.length < 10 || tel.length > 11) erros.whatsapp = CAMPOS.whatsapp.invalido;

  if (!d.servico) erros.servico = CAMPOS.servico.vazio;
  return erros;
}

/** Resumo para o caminho do WhatsApp. Só o que a pessoa escreveu. */
function resumoWhatsapp(d: Dados) {
  const servico = SERVICOS.find((x) => x.id === d.servico)?.rotulo ?? "";
  const linhas: string[] = [
    "Olá! Vim pelo site da Coded by M e quero um orçamento.",
    "",
    `Nome: ${d.nome.trim()}`,
    `Empresa: ${d.empresa.trim()}`,
  ];
  if (servico) linhas.push(`Tipo de projeto: ${servico}`);
  if (d.site.trim()) linhas.push(`Site atual: ${d.site.trim()}`);
  if (d.descricao.trim()) linhas.push(`Sobre o projeto: ${d.descricao.trim()}`);
  return linhas.join("\n");
}

/* ──────────────────────────── Seção ──────────────────────────── */

/**
 * Seção 08 — "The Final Statement". Formulário de conversão + rodapé.
 *
 * A direção é a Editorial Contact Grid da Non-Linear Studio, medida no
 * próprio site: lá cada campo é uma LINHA da composição, com o rótulo em
 * tipografia de 80px e o input transparente na mesma linha, separados por
 * um fio contínuo que atravessa a largura inteira. Nenhuma caixa, nenhuma
 * borda em volta de campo, nenhum cartão. O formulário é a arquitetura da
 * página, não um objeto pousado nela.
 *
 * O QUE FOI ADAPTADO, E POR QUÊ:
 *
 * - A referência é clara (cinza quase branco); aqui é o grafite da casa.
 *   O fio contínuo vira off-white a 14%, que é o mesmo fio das seções 06
 *   e 07.
 * - A referência usa cápsulas de canto redondo nos seletores. Aqui não:
 *   o Design System é de canto reto, e a escolha de serviço é uma chapa
 *   off-white invertida — superfície, não pílula.
 * - A referência tem 80px de rótulo porque a coluna tem 1000px. Aqui o
 *   rótulo é permanente e pequeno, e quem ganha a escala é o VALOR
 *   digitado: é ele que precisa ser lido enquanto se escreve.
 *
 * ESTADOS: `onEnviar` é a única porta para o sucesso. Sem ela o
 * componente entra em "sem-backend" e oferece o WhatsApp com os dados já
 * escritos — não existe sucesso simulado. Ver `DEPENDENCIAS` em dados.ts.
 */
export function FinalStatement({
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
  const campoId = (c: CampoId) => `c08-${uid}-${c}`;
  const erroId = (c: CampoId) => `c08-${uid}-${c}-erro`;

  const [dados, setDados] = useState<Dados>(VAZIO);
  const [erros, setErros] = useState<Partial<Record<CampoId, string>>>({});
  const [estado, setEstado] = useState<Estado>(estadoInicial);
  /** Só valida ao vivo DEPOIS da primeira tentativa: validar enquanto a
      pessoa ainda está escrevendo o nome é acusar antes da hora. */
  const [jaTentou, setJaTentou] = useState(estadoInicial === "erro");

  /* Duas armadilhas de spam que funcionam sem servidor: um campo que
     humano não vê e um relógio. Robô preenche tudo e envia na hora. */
  const armadilha = useRef<HTMLInputElement>(null);
  const abertoEm = useRef(Date.now());

  const servico = dados.servico;
  const placeholderDescricao =
    SERVICOS.find((x) => x.id === servico)?.placeholder ?? PLACEHOLDER_NEUTRO;
  const mostraSite = servico === "redesign";
  const aviso = servico ? CONDICIONAIS[servico] : undefined;

  const campo = (c: CampoId) => ({
    preenchido: String(dados[c] ?? "").trim().length > 0,
    erro: erros[c],
  });

  /* ─────────────────── Movimento ─────────────────── */
  useLayoutEffect(() => {
    const el = raiz.current;
    if (!el) return;
    if (estatico || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      /* Os fios da grade abrem da esquerda. É a revelação coordenada que
         o briefing pede, e é o único movimento que o formulário tem: nada
         anima enquanto a pessoa digita. */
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
      /* A assinatura chega por último e sozinha. */
      gsap.from(el.querySelectorAll("[data-assina]"), {
        opacity: 0,
        y: 24,
        duration: 1,
        ease: "power3.out",
        scrollTrigger: { trigger: el.querySelector("[data-rodape]"), start: "top 88%", once: true },
      });
    }, el);

    return () => ctx.revert();
  }, [estatico]);

  /* ─────────────────── Envio ─────────────────── */
  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    if (estado === "enviando") return; // trava contra envio duplicado

    /* Armadilhas. Se caiu numa delas, o formulário não reclama nem envia:
       dizer "você parece um robô" só ensina o robô. */
    if (armadilha.current?.value) return;
    if (Date.now() - abertoEm.current < 2500) return;

    setJaTentou(true);
    const problemas = validar(dados);
    setErros(problemas);
    if (Object.keys(problemas).length > 0) {
      setEstado("inicial");
      const primeiro = (Object.keys(problemas) as CampoId[])[0];
      const alvo = form.current?.querySelector<HTMLElement>(
        primeiro === "servico" ? `[name="c08-servico-${uid}"]` : `#${campoId(primeiro)}`,
      );
      alvo?.focus();
      return;
    }

    /* Sem backend não há sucesso. O briefing é explícito: não simular. */
    if (!onEnviar) {
      setEstado("sem-backend");
      return;
    }

    setEstado("enviando");
    try {
      await onEnviar(dados);
      setEstado("sucesso");
      /* Só aqui, e só depois da confirmação. Nenhum dado pessoal vai
         junto: `form_submit` leva o id do formulário e nada mais. */
      trackEvent("form_submit", { form_id: "orcamento", form_role: "lead", section: secao });
    } catch {
      /* Os dados ficam. Perder o que a pessoa escreveu é perder o lead. */
      setEstado("erro");
    }
  }

  const enviando = estado === "enviando";
  const resumo = useMemo(() => resumoWhatsapp(dados), [dados]);

  /* ─────────────────── Sucesso ─────────────────── */
  if (estado === "sucesso") {
    return (
      <section className={s.secao} ref={raiz} data-cm-section={secao} aria-labelledby="c08-titulo">
        <div className={s.wrap}>
          <div className={s.sucesso} role="status">
            <span className={s.losango} aria-hidden />
            <h2 id="c08-titulo" className={s.sucessoTitulo}>
              {SUCESSO.titulo}
            </h2>
            <p className={s.sucessoCorpo}>{SUCESSO.corpo}</p>
          </div>
        </div>
        <Rodape />
      </section>
    );
  }

  return (
    <section className={s.secao} ref={raiz} data-cm-section={secao} aria-labelledby="c08-titulo">
      <div className={s.wrap}>
        {/* ─────────── Abertura ─────────── */}
        <header className={s.abertura}>
          <p className={s.eyebrow} data-entra>
            <span className={s.losango} aria-hidden />
            {BLOCO.eyebrow}
          </p>
          {/* Quebra guiada: cada grupo é inline-block, então a linha só
              pode quebrar ENTRE grupos. O texto lido por leitor de tela
              continua sendo a frase inteira. */}
          <h2 id="c08-titulo" className={s.headline} data-entra>
            {BLOCO.headlineGrupos.map((grupo, i) => (
              <Fragment key={grupo}>
                {i > 0 && " "}
                <span className={s.hGrupo}>{grupo}</span>
              </Fragment>
            ))}
            {" "}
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

        {/* ─────────── O formulário ─────────── */}
        <form
          ref={form}
          className={s.grade}
          onSubmit={enviar}
          noValidate
          aria-describedby={`c08-${uid}-status`}
        >
          {/* Armadilha. `tabIndex -1` e `aria-hidden` tiram do teclado e do
              leitor de tela; quem preenche não é gente. */}
          <div className={s.armadilha} aria-hidden>
            <label htmlFor={`c08-${uid}-site-web`}>Não preencha este campo</label>
            <input
              ref={armadilha}
              id={`c08-${uid}-site-web`}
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
              {...campo("nome")}
              mostraErro={jaTentou}
            >
              <input
                id={campoId("nome")}
                className={s.input}
                type="text"
                name="nome"
                autoComplete="name"
                placeholder={CAMPOS.nome.placeholder}
                enterKeyHint="next"
                value={dados.nome}
                disabled={enviando}
                aria-required
                aria-invalid={jaTentou && !!erros.nome}
                aria-describedby={jaTentou && erros.nome ? erroId("nome") : undefined}
                onChange={(e) => setDados((d) => ({ ...d, nome: e.target.value }))}
                onBlur={() => jaTentou && setErros(validar(dados))}
              />
            </Celula>

            <Celula
              campo={CAMPOS.empresa}
              id={campoId("empresa")}
              erroId={erroId("empresa")}
              {...campo("empresa")}
              mostraErro={jaTentou}
            >
              <input
                id={campoId("empresa")}
                className={s.input}
                type="text"
                name="empresa"
                autoComplete="organization"
                placeholder={CAMPOS.empresa.placeholder}
                enterKeyHint="next"
                value={dados.empresa}
                disabled={enviando}
                aria-required
                aria-invalid={jaTentou && !!erros.empresa}
                aria-describedby={jaTentou && erros.empresa ? erroId("empresa") : undefined}
                onChange={(e) => setDados((d) => ({ ...d, empresa: e.target.value }))}
                onBlur={() => jaTentou && setErros(validar(dados))}
              />
            </Celula>
          </div>

          <span className={s.fio} data-fio aria-hidden />

          {/* Linha 2 — WhatsApp | Tipo de projeto */}
          <div className={s.linha}>
            <Celula
              campo={CAMPOS.whatsapp}
              id={campoId("whatsapp")}
              erroId={erroId("whatsapp")}
              {...campo("whatsapp")}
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
                aria-describedby={jaTentou && erros.whatsapp ? erroId("whatsapp") : undefined}
                onChange={(e) =>
                  setDados((d) => ({ ...d, whatsapp: mascaraWhatsapp(e.target.value) }))
                }
                onBlur={() => jaTentou && setErros(validar(dados))}
              />
            </Celula>

            {/* O seletor é um radiogroup de verdade: quatro chapas, setas do
                teclado, e o estado escolhido inverte a SUPERFÍCIE — não é só
                a cor que muda. */}
            <fieldset
              className={`${s.celula} ${s.celulaServico}`}
              data-preenchido={dados.servico ? "" : undefined}
              data-erro={jaTentou && erros.servico ? "" : undefined}
              disabled={enviando}
            >
              <legend className={s.rotulo}>
                <span className={s.num} aria-hidden>
                  {CAMPOS.servico.num}
                </span>
                <span className={s.nome}>{CAMPOS.servico.rotulo}</span>
                <span className={s.obrigatorio}>
                  <span aria-hidden>*</span>
                  <span className={s.sr}>obrigatório</span>
                </span>
              </legend>
              <div
                className={s.opcoes}
                role="radiogroup"
                aria-label={CAMPOS.servico.rotulo}
                aria-required
                aria-invalid={jaTentou && !!erros.servico}
                aria-describedby={jaTentou && erros.servico ? erroId("servico") : undefined}
              >
                {SERVICOS.map((op) => {
                  const escolhido = dados.servico === op.id;
                  return (
                    <label key={op.id} className={s.opcao} data-escolhido={escolhido ? "" : undefined}>
                      <input
                        type="radio"
                        className={s.sr}
                        name={`c08-servico-${uid}`}
                        value={op.id}
                        checked={escolhido}
                        disabled={enviando}
                        onChange={() => {
                          setDados((d) => ({ ...d, servico: op.id, site: op.id === "redesign" ? d.site : "" }));
                          if (jaTentou) setErros((e) => ({ ...e, servico: undefined }));
                        }}
                      />
                      {/* O losango preenchido é o sinal de escolha que não
                          depende de cor: ele existe ou não existe. */}
                      <span className={s.opcaoMarca} aria-hidden />
                      <span className={s.opcaoTexto}>{op.rotulo}</span>
                    </label>
                  );
                })}
              </div>
              {jaTentou && erros.servico && (
                <p className={s.erro} id={erroId("servico")} role="alert">
                  <span className={s.erroMarca} aria-hidden>
                    !
                  </span>
                  {erros.servico}
                </p>
              )}
            </fieldset>
          </div>

          {/* Condicional: a mensagem do serviço escolhido. */}
          {aviso && (
            <>
              <span className={s.fio} data-fio aria-hidden />
              <p className={s.aviso} role="status">
                <span className={s.avisoMarca} aria-hidden />
                {aviso}
              </p>
            </>
          )}

          {/* Condicional: endereço do site atual, só no redesign. */}
          {mostraSite && (
            <>
              <span className={s.fio} data-fio aria-hidden />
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
                    onChange={(e) => setDados((d) => ({ ...d, site: e.target.value }))}
                  />
                </Celula>
              </div>
            </>
          )}

          <span className={s.fio} data-fio aria-hidden />

          {/* Linha 3 — descrição, largura inteira */}
          <div className={s.linha}>
            <Celula
              campo={{
                ...CAMPOS.descricao,
                num: mostraSite ? DESCRICAO_NUM_COM_SITE : DESCRICAO_NUM_SEM_SITE,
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
                onChange={(e) => setDados((d) => ({ ...d, descricao: e.target.value }))}
              />
            </Celula>
          </div>

          <span className={s.fio} data-fio aria-hidden />

          {/* Linha 4 — o CTA, em escala */}
          <button type="submit" className={s.cta} data-cm-cta="lp-contato-orcamento" disabled={enviando}>
            <span className={s.ctaTexto}>{enviando ? "Enviando…" : BLOCO.cta}</span>
            <span className={s.ctaSeta} aria-hidden>
              <svg viewBox="0 0 24 24" fill="none" width="100%" height="100%">
                <path d="M6 18 18 6M18 6H9M18 6v9" stroke="currentColor" strokeWidth="2" strokeLinecap="square" />
              </svg>
            </span>
          </button>

          {/* Estado anunciado para leitor de tela e visível para todos. */}
          <div className={s.status} id={`c08-${uid}-status`} aria-live="polite">
            {estado === "erro" && (
              <p className={s.statusErro} role="alert">
                <span className={s.erroMarca} aria-hidden>
                  !
                </span>
                Não consegui enviar agora. Seus dados continuam aqui — tente de novo ou{" "}
                <a className={s.statusLink} href={`https://wa.me/${WHATSAPP.numero}?text=${encodeURIComponent(resumo)}`} target="_blank" rel="noopener noreferrer">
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
                <a className={s.statusLink} href={`https://wa.me/${WHATSAPP.numero}?text=${encodeURIComponent(resumo)}`} target="_blank" rel="noopener noreferrer">
                  Mande pelo WhatsApp
                </a>{" "}
                — vai tudo o que você escreveu, já preenchido.
              </p>
            )}
          </div>

          {/* Microcopy e privacidade, discretas, embaixo. */}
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

          {/* WhatsApp: alternativa, não concorrente. */}
          <p className={s.alternativa}>
            {BLOCO.whatsapp}{" "}
            <a
              className={s.alternativaLink}
              href={WHATSAPP.href}
              target="_blank"
              rel="noopener noreferrer"
              data-cm-id="lp-contato-wa"
            >
              {WHATSAPP.display}
            </a>
          </p>
        </form>
      </div>

      <Rodape />
    </section>
  );
}

/* ──────────────────────────── Célula ──────────────────────────── */

/**
 * Uma célula da composição. O rótulo é permanente, a numeração é editorial
 * e o `<label>` cobre a célula inteira — clicar em qualquer lugar dela põe
 * o cursor no campo, que é o "área clicável ampla" do briefing.
 *
 * Os estados NUNCA dependem só de cor:
 * - preenchido → o losango da numeração fica cheio;
 * - foco       → o fio de baixo engrossa (1px → 2px) além de ficar vermelho;
 * - erro       → entra um "!" e uma frase, além do fio vermelho.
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
 * O rodapé é a mesma superfície da conversão, separado só por um fio: o
 * briefing pede integração visual, não um bloco à parte.
 *
 * A assinatura é o `LogoMark` — o SVG vetorial oficial, o mesmo do
 * cabeçalho — em escala grande. O texto "Coded by M" ao lado é o lockup
 * que o site já usa (SiteFooter), não uma recriação do logotipo.
 */
function Rodape() {
  const linhaLegal = [LEGAL.razaoSocial, LEGAL.cnpj ? `CNPJ ${LEGAL.cnpj}` : null]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className={s.rodape} data-rodape>
      <span className={s.fio} data-fio aria-hidden />
      <div className={s.wrap}>
        <div className={s.manifesto} data-assina>
          <div className={s.manifestoTexto}>
            {MANIFESTO.map((linha) => (
              <p key={linha}>{linha}</p>
            ))}
          </div>
          <div className={s.assinatura} aria-hidden>
            <LogoMark size={128} />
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
                href={r.href}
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
            {/* O controle de cookies do site vive em /privacidade
                (`ConsentChoice`). Este link leva até ele em vez de abrir um
                segundo painel que precisaria ser mantido em dois lugares. */}
            <Link className={s.rodapeLink} href={`${PRIVACIDADE.href}#cookies`}>
              Preferências de cookies
            </Link>
          </nav>

          <div className={s.rodapeFim}>
            <p className={s.copyright}>
              © {new Date().getFullYear()} {SITE_NAME}
              {linhaLegal ? ` · ${linhaLegal}` : ""} · {LEGAL.city}
            </p>
            <a className={s.topo} href="#top">
              <span className={s.topoSeta} aria-hidden>
                <svg viewBox="0 0 24 24" fill="none" width="100%" height="100%">
                  <path d="M12 19V5M12 5l-6 6M12 5l6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="square" />
                </svg>
              </span>
              Voltar ao topo
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
