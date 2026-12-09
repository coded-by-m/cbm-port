"use client";

import { Fragment, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { LogoMark } from "@/components/ui/LogoMark";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { SetaDiagonal, useWhatsAppHref } from "@/components/lp/acoes/Acoes";
import { trackContact, trackCta, trackEvent } from "@/lib/analytics";
import { messageWithCampaign, readCampaign } from "@/lib/campaign";
import { waLink } from "@/lib/contact";
import { LEGAL, SITE_NAME } from "@/lib/site";
import {
  BLOCO,
  CAMPOS,
  CONDICIONAIS,
  CONVERSA,
  DESCRICAO_NUM_COM_SITE,
  DESCRICAO_NUM_SEM_SITE,
  MANIFESTO,
  PLACEHOLDER_NEUTRO,
  PRIVACIDADE,
  REDES,
  SERVICOS,
  SUCESSO,
  type CampoId,
} from "../dados";
import { LeadError, enviarLead } from "../lead";
import { VAZIO, mascaraWhatsapp, resumoWhatsapp, validar, type Dados } from "../logica";
import s from "./v3.module.css";

gsap.registerPlugin(ScrollTrigger);

/** O que a barra do celular escuta para sumir enquanto o formulário está aberto. */
export const EVENTO_FORMULARIO = "cbm:formulario";

/** Mesmo limite de `app/api/lead/route.ts`. */
const TEMPO_MINIMO = 2500;

type Estado = "inicial" | "enviando" | "erro" | "limite" | "encaminhado" | "sucesso";

/**
 * Seção 08 — "The Final Statement", Conversational Edition (V3, 2026-12-09).
 *
 * A V2 fechava a página num formulário monumental. Funcionava como peça e
 * cobrava um briefing de quem só queria conversar. Aqui a ordem inverte:
 *
 * 1. A CONVERSA É O ENCERRAMENTO. A manchete aprovada continua, agora em
 *    grafite sobre off-white — a seção clara entre o FAQ escuro e o rodapé
 *    grafite. Embaixo dela, numa grade assimétrica de 5 + 7 colunas, o texto
 *    de apoio à esquerda e, à direita, um bloco grafite inteiro que é o
 *    link: "Vamos conversar.", o canal dito por extenso e a seta diagonal
 *    numa célula vermelha. Um clique abre o WhatsApp. Sem campo, sem escolha
 *    de serviço, sem etapa.
 *
 * 2. O FORMULÁRIO É A ALTERNATIVA, E COMEÇA FECHADO. "Preencher formulário"
 *    é um botão com `aria-expanded` que abre a região logo abaixo, na mesma
 *    seção — sem página nova, sem modal. Fechado, o formulário sai da árvore
 *    de acessibilidade e da tabulação (`visibility: hidden`), mas continua
 *    montado: o que a pessoa escreveu fica lá se ela fechar e abrir de novo.
 *
 * 3. MESMA LEI ARQUITETÔNICA, MENOS ALTURA. Cada campo ainda é uma célula
 *    separada por fios, o rótulo é permanente e o valor é a tipografia da
 *    linha. O que mudou é a escala: três campos por linha em vez de dois, e
 *    o corpo do valor desce de 40 para 26px.
 *
 * 4. SUCESSO SÓ COM CONFIRMAÇÃO DO SERVIDOR. `modo="api"` envia para
 *    `/api/lead` e só mostra "Seu próximo projeto começa aqui." depois do
 *    2xx. `modo="whatsapp"` (o de hoje, enquanto o destino dos leads não
 *    está decidido) não promete envio nenhum: o botão diz "Enviar pelo
 *    WhatsApp" e é isso que acontece. Nenhum caminho simula sucesso.
 *
 * Regras de validação, máscara e resumo: `../logica.ts`, as mesmas da V1/V2.
 */
export function FinalStatementV3({
  modo = "whatsapp",
  estatico = false,
  abertoInicial = false,
  estadoInicial = "inicial",
  secao = "contato-08",
}: {
  /** `api` quando há destino de leads configurado; `whatsapp` enquanto não. */
  modo?: "api" | "whatsapp";
  estatico?: boolean;
  /** Só o playground usa: abre o formulário de saída para inspeção. */
  abertoInicial?: boolean;
  estadoInicial?: Estado;
  secao?: string;
}) {
  const raiz = useRef<HTMLElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const regiao = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/:/g, "");
  const regiaoId = `c08v3-${uid}-formulario`;
  const campoId = (c: CampoId) => `c08v3-${uid}-${c}`;
  const erroId = (c: CampoId) => `c08v3-${uid}-${c}-erro`;

  const [aberto, setAberto] = useState(abertoInicial);
  const [dados, setDados] = useState<Dados>(VAZIO);
  const [erros, setErros] = useState<Partial<Record<CampoId, string>>>({});
  const [estado, setEstado] = useState<Estado>(estadoInicial);
  const [jaTentou, setJaTentou] = useState(false);
  /** Cai para o WhatsApp se o servidor disser que o destino saiu do ar. */
  const [modoAtual, setModoAtual] = useState(modo);

  const armadilha = useRef<HTMLInputElement>(null);
  const blocoSucesso = useRef<HTMLDivElement>(null);
  const abertoEm = useRef(Date.now());
  const jaAbriu = useRef(abertoInicial);
  const comecou = useRef(false);

  const waConversa = useWhatsAppHref("orcamento");
  const [campanha, setCampanha] = useState<string | null>(null);
  useEffect(() => setCampanha(readCampaign(window.location.search)), []);
  const resumo = useMemo(
    () => messageWithCampaign(resumoWhatsapp(dados), campanha),
    [dados, campanha],
  );

  const servico = dados.servico;
  const placeholderDescricao = SERVICOS.find((x) => x.id === servico)?.placeholder ?? PLACEHOLDER_NEUTRO;
  const mostraSite = servico === "redesign";
  const aviso = servico ? CONDICIONAIS[servico] : undefined;
  const enviando = estado === "enviando";
  const sucesso = estado === "sucesso";

  useLayoutEffect(() => {
    const el = raiz.current;
    if (!el) return;
    if (estatico || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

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
        scrollTrigger: { trigger: el.querySelector("[data-rodape]"), start: "top 88%", once: true },
      });
    }, el);

    return () => ctx.revert();
  }, [estatico]);

  /* O formulário sai do DOM no sucesso: o foco, que estava no botão de
     envio, vai para a confirmação em vez de cair no <body>. */
  useEffect(() => {
    if (estado === "sucesso") blocoSucesso.current?.focus({ preventScroll: true });
  }, [estado]);

  /* A barra do celular some enquanto o formulário está aberto. */
  useEffect(() => {
    window.dispatchEvent(new CustomEvent(EVENTO_FORMULARIO, { detail: { aberto } }));
  }, [aberto]);

  function alternar() {
    const abrir = !aberto;
    setAberto(abrir);
    if (!abrir) return;
    /* O relógio da armadilha de tempo conta da PRIMEIRA abertura: quem
       recolhe e reabre com os campos já preenchidos não volta ao zero. */
    if (!jaAbriu.current) {
      jaAbriu.current = true;
      abertoEm.current = Date.now();
    }
    comecou.current = false;
    trackEvent("form_open", { form_id: "orcamento", section: secao });
    /* A região abre logo abaixo do botão; se ela nascer fora da tela, a
       página acompanha. Depois do quadro em que a altura já existe. */
    requestAnimationFrame(() => {
      const alvo = regiao.current;
      if (!alvo) return;
      const { top } = alvo.getBoundingClientRect();
      if (top > window.innerHeight * 0.55) {
        const suave = !matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollBy({ top: top - window.innerHeight * 0.3, behavior: suave ? "smooth" : "auto" });
      }
    });
  }

  /** `form_start`: a primeira vez que um campo recebe foco, por abertura. */
  function aoFocar() {
    if (comecou.current) return;
    comecou.current = true;
    trackEvent("form_start", { form_id: "orcamento", section: secao });
  }

  /* Depois da primeira tentativa, um campo que ficou bom apaga o próprio
     erro na hora. Só APAGA: nunca cria erro novo enquanto se digita. */
  function atualiza(mudanca: Partial<Dados>) {
    const proximos = { ...dados, ...mudanca };
    setDados(proximos);
    if (estado === "erro" || estado === "limite" || estado === "encaminhado") setEstado("inicial");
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

  function focarPrimeiro(problemas: Partial<Record<CampoId, string>>) {
    const primeiro = (Object.keys(problemas) as CampoId[])[0];
    const alvo = form.current?.querySelector<HTMLElement>(
      primeiro === "servico" ? `[name="c08v3-servico-${uid}"]` : `#${campoId(primeiro)}`,
    );
    alvo?.focus();
  }

  /**
   * Abre o WhatsApp com o resumo do que a pessoa escreveu. Sempre por
   * `window.open`, nunca por um `href`: o resumo tem nome e empresa, e um
   * link com isso no endereço poderia ser lido pela medição automática de
   * cliques de saída. Reabrir a mesma conversa não é um segundo contato.
   */
  function abrirWhatsapp(motivo: "envio" | "falha" | "reabrir" = "envio") {
    const id = motivo === "reabrir" ? "lp-contato-form-reabrir" : "lp-contato-form";
    trackCta(id, "whatsapp", secao, {
      cta_text: motivo === "envio" ? CONVERSA.enviarWhatsapp : undefined,
      cta_location: "form",
      service_type: dados.servico || undefined,
    });
    if (motivo !== "reabrir") {
      trackContact("whatsapp", "lp-contato-form", secao, {
        cta_id: "lp-contato-form",
        cta_location: "form",
        service_type: dados.servico || undefined,
      });
    }
    window.open(waLink(resumo), "_blank", "noopener,noreferrer");
    setEstado("encaminhado");
  }

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    if (enviando) return;
    setJaTentou(true);
    const problemas = validar(dados);
    setErros(problemas);
    if (Object.keys(problemas).length > 0) {
      setEstado("inicial");
      trackEvent("form_error", {
        form_id: "orcamento",
        section: secao,
        error_fields: Object.keys(problemas).join("."),
      });
      focarPrimeiro(problemas);
      return;
    }

    if (modoAtual === "whatsapp") {
      abrirWhatsapp();
      return;
    }

    /* Campo-armadilha preenchido: nada vai ao servidor. Se foi um
       preenchimento automático e não um robô, a pessoa não fica diante de
       um botão morto — vê a mensagem de falha, com o caminho do WhatsApp. */
    if (armadilha.current?.value) {
      setEstado("erro");
      return;
    }

    setEstado("enviando");
    try {
      /* Armadilha de tempo: o servidor recusa o que chega menos de 2,5 s
         depois da abertura. Uma pessoa rápida (preenchimento automático)
         não é descartada em silêncio — o envio espera o resto do intervalo
         com o botão já em "Enviando". Sem servidor (modo WhatsApp) a
         armadilha não se aplica: não há o que proteger. */
      const falta = TEMPO_MINIMO - (Date.now() - abertoEm.current);
      if (falta > 0) await new Promise((r) => setTimeout(r, falta));
      const { repetido } = await enviarLead(dados, { armadilha: "", tempo: Date.now() - abertoEm.current });
      setEstado("sucesso");
      /* Pedido idêntico já entregue: a confirmação é verdadeira, mas não é
         um lead novo — não conta de novo no GA4, na Meta nem no Ads. */
      if (!repetido) {
        trackEvent("generate_lead", {
          form_id: "orcamento",
          section: secao,
          service_type: dados.servico || undefined,
        });
      }
    } catch (falha) {
      const codigo = falha instanceof LeadError ? falha.code : "failed";
      trackEvent("form_error", { form_id: "orcamento", section: secao, error_fields: `servidor-${codigo}` });
      if (codigo === "not_configured") {
        /* O destino saiu do ar depois do build: o caminho honesto é o
           WhatsApp. O botão muda de rótulo E a pessoa é avisada. */
        setModoAtual("whatsapp");
        setEstado("erro");
        return;
      }
      setEstado(codigo === "rate_limited" ? "limite" : "erro");
    }
  }

  return (
    <section className={s.secao} ref={raiz} data-cm-section={secao} aria-labelledby="c08-titulo">
      <div className={s.claro}>
        <div className={s.wrap}>
          {/* ─────────── Manchete ─────────── */}
          <header className={s.abertura}>
            <p className={s.eyebrow} data-entra>
              <span className={s.losango} aria-hidden />
              {CONVERSA.eyebrow}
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
          </header>

          <span className={s.fio} data-fio aria-hidden />

          {/* ─────────── A conversa: 5 + 7 ─────────── */}
          <div className={s.conversa}>
            <div className={s.apoio} data-entra>
              <p className={s.apoioFrase}>{CONVERSA.apoio}</p>
              <p className={s.apoioTexto}>{CONVERSA.complementar}</p>
            </div>

            <div className={s.acao} data-entra>
              <a
                className={s.bloco}
                href={waConversa}
                target="_blank"
                rel="noopener noreferrer"
                data-cm-role="whatsapp"
                data-cm-id="lp-final"
                data-cm-cta="lp-final"
                data-cm-place="closing"
                data-cm-label={CONVERSA.cta}
              >
                <span className={s.blocoCanal}>
                  <WhatsAppIcon size={15} />
                  {CONVERSA.canal}
                </span>
                <span className={s.blocoTexto}>{CONVERSA.cta}</span>
                <span className={s.sr}> (abre em nova aba)</span>
                <span className={s.blocoSeta} aria-hidden>
                  <SetaDiagonal className={s.blocoSetaIcone} />
                </span>
              </a>
              <p className={s.micro}>{CONVERSA.microcopy}</p>
            </div>
          </div>

          <span className={s.fio} data-fio aria-hidden />

          {/* ─────────── O caminho secundário ─────────── */}
          <div className={s.secundario} data-entra>
            <p className={s.secundarioPergunta}>{CONVERSA.secundarioPergunta}</p>
            <button
              type="button"
              className={s.gatilho}
              aria-expanded={aberto}
              aria-controls={regiaoId}
              onClick={alternar}
            >
              <span className={s.gatilhoTexto}>
                {aberto ? CONVERSA.secundarioFechar : CONVERSA.secundarioAcao}
              </span>
              <span className={s.sinal} aria-hidden>
                <span className={s.sinalBarra} />
                <span className={`${s.sinalBarra} ${s.sinalBarraV}`} />
              </span>
            </button>
          </div>

          {/* ─────────── O formulário, recolhido por padrão ─────────── */}
          <div
            className={s.caixa}
            id={regiaoId}
            ref={regiao}
            role="region"
            aria-label="Formulário de solicitação"
            data-aberto={aberto || undefined}
          >
            <div className={s.caixaInterna}>
              {sucesso ? (
                <div className={s.sucesso} role="status" tabIndex={-1} ref={blocoSucesso}>
                  <span className={s.losango} aria-hidden />
                  <p className={s.sucessoTitulo}>{SUCESSO.titulo}</p>
                  <p className={s.sucessoCorpo}>{SUCESSO.corpo}</p>
                </div>
              ) : (
                <form
                  ref={form}
                  className={s.grade}
                  onSubmit={enviar}
                  onFocus={aoFocar}
                  noValidate
                  aria-describedby={`c08v3-${uid}-status`}
                  /* O formulário relata os próprios eventos (lib/analytics.ts):
                     nem o listener global nem a captura automática do tracker
                     contam o `submit` — tentativa inválida não é lead. */
                  data-cm-manual=""
                  data-cm-ignore=""
                >
                  <div className={s.armadilha} aria-hidden>
                    {/* Nome neutro de propósito: "site", "url" ou "email" seriam
                        preenchidos sozinhos pelo navegador. */}
                    <label htmlFor={`c08v3-${uid}-campo-z`}>Não preencha este campo</label>
                    <input
                      ref={armadilha}
                      id={`c08v3-${uid}-campo-z`}
                      name="campo-z"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                    />
                  </div>

                  <span className={s.fio} aria-hidden />

                  {/* Linha 1 — Nome | Empresa | WhatsApp */}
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
                        aria-describedby={jaTentou && erros.nome ? erroId("nome") : undefined}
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
                        aria-describedby={jaTentou && erros.empresa ? erroId("empresa") : undefined}
                        onChange={(e) => atualiza({ empresa: e.target.value })}
                        onBlur={() => jaTentou && setErros(validar(dados))}
                      />
                    </Celula>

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
                        aria-describedby={jaTentou && erros.whatsapp ? erroId("whatsapp") : undefined}
                        onChange={(e) => atualiza({ whatsapp: mascaraWhatsapp(e.target.value) })}
                        onBlur={() => jaTentou && setErros(validar(dados))}
                      />
                    </Celula>
                  </div>

                  <span className={s.fio} aria-hidden />

                  {/* Linha 2 — Tipo de projeto, as quatro opções lado a lado.
                      Nenhuma vem marcada. `radiogroup` com `aria-labelledby`
                      em vez de fieldset/legend: a legend não aceita ser item
                      de grade. */}
                  <div
                    className={s.tipo}
                    data-preenchido={dados.servico ? "" : undefined}
                    data-erro={jaTentou && erros.servico ? "" : undefined}
                  >
                    <p className={s.rotulo} id={`${campoId("servico")}-rot`}>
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
                      aria-describedby={jaTentou && erros.servico ? erroId("servico") : undefined}
                    >
                      {SERVICOS.map((op) => {
                        const escolhido = dados.servico === op.id;
                        return (
                          <label key={op.id} className={s.opcao} data-escolhido={escolhido ? "" : undefined}>
                            <input
                              type="radio"
                              className={s.sr}
                              name={`c08v3-servico-${uid}`}
                              value={op.id}
                              checked={escolhido}
                              disabled={enviando}
                              onChange={() =>
                                atualiza({ servico: op.id, site: op.id === "redesign" ? dados.site : "" })
                              }
                            />
                            {/* Losango cheio, peso e régua: três sinais de
                                escolha, nenhum deles só cor. */}
                            <span className={s.opcaoMarca} aria-hidden />
                            <span className={s.opcaoTexto}>{op.rotulo}</span>
                          </label>
                        );
                      })}
                    </div>

                    {jaTentou && erros.servico && (
                      <p className={s.erro} id={erroId("servico")}>
                        <span className={s.erroMarca} aria-hidden>
                          !
                        </span>
                        {erros.servico}
                      </p>
                    )}

                    {aviso && (
                      <p className={s.aviso} role="status">
                        <span className={s.avisoMarca} aria-hidden />
                        {aviso}
                      </p>
                    )}
                  </div>

                  <span className={s.fio} aria-hidden />

                  {/* Linha 3 — opcionais: site atual (só no redesign) e descrição */}
                  <div className={s.linha} data-colunas={mostraSite ? "1-2" : "1"}>
                    {mostraSite && (
                      <Celula
                        campo={CAMPOS.site}
                        id={campoId("site")}
                        erroId={erroId("site")}
                        preenchido={dados.site.trim().length > 0}
                        mostraErro={false}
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
                    )}
                    <Celula
                      campo={{
                        ...CAMPOS.descricao,
                        num: mostraSite ? DESCRICAO_NUM_COM_SITE : DESCRICAO_NUM_SEM_SITE,
                      }}
                      id={campoId("descricao")}
                      erroId={erroId("descricao")}
                      preenchido={dados.descricao.trim().length > 0}
                      mostraErro={false}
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

                  <span className={s.fio} aria-hidden />

                  {/* Pé — privacidade à esquerda, envio à direita */}
                  <div className={s.pe}>
                    <div className={s.peTexto}>
                      {modoAtual === "whatsapp" && <p className={s.peNota}>{CONVERSA.notaWhatsapp}</p>}
                      <p className={s.privacidade}>
                        {PRIVACIDADE.antes}
                        <Link className={s.privacidadeLink} href={PRIVACIDADE.href}>
                          {PRIVACIDADE.link}
                        </Link>
                        {PRIVACIDADE.depois}
                      </p>
                    </div>
                    <button type="submit" className={s.enviar} disabled={enviando}>
                      {modoAtual === "whatsapp" && <WhatsAppIcon size={16} />}
                      <span className={s.enviarTexto}>
                        {enviando
                          ? "Enviando…"
                          : modoAtual === "whatsapp"
                            ? CONVERSA.enviarWhatsapp
                            : CONVERSA.enviarApi}
                      </span>
                      <SetaDiagonal className={s.enviarSeta} />
                    </button>
                  </div>

                  <div className={s.status} id={`c08v3-${uid}-status`} aria-live="polite">
                    {estado === "erro" && (
                      <p className={s.statusMsg} role="alert">
                        <span className={s.erroMarca} aria-hidden>
                          !
                        </span>
                        <span>
                          Não consegui enviar agora. Seus dados continuam aqui: tente de novo ou{" "}
                          <button type="button" className={s.statusLink} onClick={() => abrirWhatsapp("falha")}>
                            mande pelo WhatsApp
                            <span className={s.sr}> (abre em nova aba)</span>
                          </button>
                          , com tudo já preenchido.
                        </span>
                      </p>
                    )}
                    {estado === "limite" && (
                      <p className={s.statusMsg} role="alert">
                        <span className={s.erroMarca} aria-hidden>
                          !
                        </span>
                        <span>
                          Recebi muitas tentativas seguidas daqui. Espere alguns minutos ou{" "}
                          <button type="button" className={s.statusLink} onClick={() => abrirWhatsapp("falha")}>
                            mande pelo WhatsApp
                            <span className={s.sr}> (abre em nova aba)</span>
                          </button>
                          .
                        </span>
                      </p>
                    )}
                    {estado === "encaminhado" && (
                      <p className={s.statusMsg} role="status">
                        <span className={s.avisoMarca} aria-hidden />
                        <span>
                          {CONVERSA.encaminhado}{" "}
                          <button type="button" className={s.statusLink} onClick={() => abrirWhatsapp("reabrir")}>
                            Abrir de novo
                            <span className={s.sr}> (abre em nova aba)</span>
                          </button>
                          .
                        </span>
                      </p>
                    )}
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>

      <Rodape waHref={waConversa} />
    </section>
  );
}

/* ──────────────────────────── Célula ──────────────────────────── */

/** Rótulo permanente e pequeno; quem tem escala é o valor. */
function Celula({
  campo,
  id,
  erroId,
  erro,
  preenchido,
  mostraErro,
  children,
}: {
  campo: { num: string; rotulo: string; obrigatorio: boolean };
  id: string;
  erroId: string;
  erro?: string;
  preenchido: boolean;
  mostraErro: boolean;
  children: React.ReactNode;
}) {
  const comErro = mostraErro && !!erro;
  return (
    <div className={s.celula} data-preenchido={preenchido ? "" : undefined} data-erro={comErro ? "" : undefined}>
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
        <p className={s.erro} id={erroId}>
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
 * O rodapé da V2, igual em conteúdo: manifesto, assinatura, redes reais,
 * privacidade, cookies, copyright e volta ao topo. O que muda é a entrada —
 * antes um fio na mesma superfície, agora a virada do off-white para o
 * grafite, que dispensa o primeiro fio.
 */
function Rodape({ waHref }: { waHref: string }) {
  const linhaLegal = [LEGAL.razaoSocial, LEGAL.cnpj ? `CNPJ ${LEGAL.cnpj}` : null].filter(Boolean).join(" · ");

  return (
    /* `role` explícito: dentro de <main>/<section> o <footer> não é exposto
       como rodapé da página para leitor de tela. */
    <footer className={s.rodape} data-rodape role="contentinfo">
      <div className={s.wrap}>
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

        <span className={`${s.fio} ${s.fioEscuro}`} data-fio aria-hidden />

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
                data-cm-place="footer"
              >
                {r.rotulo}
                <span className={s.sr}> (abre em nova aba)</span>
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

        <span className={`${s.fio} ${s.fioEscuro}`} data-fio aria-hidden />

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
    </footer>
  );
}
