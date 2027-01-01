"use client";

import { Fragment, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { carregarGsap } from "@/lib/gsap-tardio";
import { entrada } from "@/lib/entrada";
import { LogoMark } from "@/components/ui/LogoMark";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { SetaNavegacao, useWhatsAppHref } from "@/components/lp/acoes/Acoes";
import { trackEvent } from "@/lib/analytics";
import { LEGAL, SITE_NAME } from "@/lib/site";
import { EMAIL, EMAIL_HREF } from "@/lib/contact";
import { BLOCO, CONVERSA, FALHA, MANIFESTO, PEDIDO, PRIVACIDADE, REDES, WHATSAPP } from "../dados";
import { LeadError, enviarLead, novaChave } from "../lead";
import { validarContato, type Contato, type ErrosContato } from "../logica";
import s from "./v3.module.css";

/** Mesmo limite de `app/api/lead/route.ts`. */
const TEMPO_MINIMO = 2500;

const VAZIO: Contato = { nome: "", email: "" };

type Estado = "inicial" | "enviando" | "erro" | "limite" | "indisponivel" | "sucesso";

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
 *    link: "Vamos conversar.", o canal dito por extenso e o triângulo da marca
 *    numa célula vermelha. Um clique abre o WhatsApp. Sem campo, sem escolha
 *    de serviço, sem etapa.
 *
 * 2. O FORMULÁRIO É UMA LINHA (2026-12-17). Para quem prefere e-mail:
 *    nome, e-mail e Enviar, sempre à vista logo abaixo da conversa. Os
 *    campos de empresa, tipo de projeto, site e descrição saíram — nada
 *    deles é necessário para responder à pessoa. Antes ele ficava recolhido e
 *    pedia um briefing.
 *
 * 3. O FORMULÁRIO É UM CANAL PRÓPRIO (2026-12-09, decisão 08). Ele envia para
 *    `/api/lead`, que grava o pedido no banco e avisa o responsável. Só
 *    depois da confirmação do servidor aparece "Recebi seu contato." Nada
 *    abre o WhatsApp sozinho e nenhum caminho simula sucesso: se o envio
 *    falhar, os dados ficam nos campos e a mensagem de erro oferece
 *    um link comum para a conversa. Sem o recebimento configurado
 *    (`formulario={false}`), a alternativa nem aparece — sobra o WhatsApp.
 *
 * Regras de validação e máscara: `../logica.ts`, as mesmas do servidor.
 */
export function FinalStatementV3({
  formulario = false,
  estatico = false,
  estadoInicial = "inicial",
  secao = "contato-08",
}: {
  /** O recebimento está configurado (banco + aviso)? Sem ele o formulário não aparece. */
  formulario?: boolean;
  estatico?: boolean;
  estadoInicial?: Estado;
  secao?: string;
}) {
  const raiz = useRef<HTMLElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const uid = useId().replace(/:/g, "");
  const campoId = (c: keyof Contato) => `c08v3-${uid}-${c}`;
  const erroId = (c: keyof Contato) => `c08v3-${uid}-${c}-erro`;

  const [dados, setDados] = useState<Contato>(VAZIO);
  const [erros, setErros] = useState<ErrosContato>({});
  const [estado, setEstado] = useState<Estado>(estadoInicial);
  const [jaTentou, setJaTentou] = useState(false);

  const armadilha = useRef<HTMLInputElement>(null);
  const blocoSucesso = useRef<HTMLDivElement>(null);
  const abertoEm = useRef(Date.now());
  const comecou = useRef(false);
  /* Chave de idempotência da tentativa atual. Reenviar o MESMO conteúdo
     (a rede caiu depois de o servidor gravar) usa a mesma chave e não cria
     um segundo lead; qualquer campo alterado pede uma chave nova. */
  const chave = useRef("");

  const waConversa = useWhatsAppHref();

  const enviando = estado === "enviando";
  const sucesso = estado === "sucesso";

  useLayoutEffect(() => {
    const el = raiz.current;
    if (!el) return;
    if (estatico || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    /* O GSAP chega depois da primeira pintura (lib/gsap-tardio.ts). */
    let ctx: { revert(): void } | undefined;
    let vivo = true;
    carregarGsap().then(({ gsap }) => {
      if (!vivo) return;
      ctx = gsap.context(() => {
        gsap.from(el.querySelectorAll("[data-fio]"), {
          scaleX: 0,
          transformOrigin: "left center",
          duration: 0.9,
          ease: "power3.out",
          stagger: 0.06,
          scrollTrigger: entrada(el, "top 72%"),
        });
        gsap.from(el.querySelectorAll("[data-entra]"), {
          y: 18,
          opacity: 0,
          duration: 0.8,
          ease: "power3.out",
          stagger: 0.09,
          scrollTrigger: entrada(el, "top 72%"),
        });
        gsap.from(el.querySelectorAll("[data-assina]"), {
          opacity: 0,
          y: 24,
          duration: 1,
          ease: "power3.out",
          scrollTrigger: entrada(el.querySelector("[data-rodape]"), "top 88%"),
        });
      }, el);
    });

    return () => {
      vivo = false;
      ctx?.revert();
    };
  }, [estatico]);

  /* O formulário sai do DOM no sucesso: o foco, que estava no botão de
     envio, vai para a confirmação em vez de cair no <body>. */
  useEffect(() => {
    if (estado === "sucesso") blocoSucesso.current?.focus({ preventScroll: true });
  }, [estado]);

  /** `form_start`: a primeira vez que um campo recebe foco. */
  function aoFocar() {
    if (comecou.current) return;
    comecou.current = true;
    trackEvent("form_start", { form_id: "orcamento", section: secao });
  }

  /* Depois da primeira tentativa, um campo que ficou bom apaga o próprio
     erro na hora. Só APAGA: nunca cria erro novo enquanto se digita. */
  function atualiza(mudanca: Partial<Contato>) {
    const proximos = { ...dados, ...mudanca };
    setDados(proximos);
    chave.current = "";
    if (estado === "erro" || estado === "limite" || estado === "indisponivel") setEstado("inicial");
    if (!jaTentou) return;
    const restantes = validarContato(proximos);
    setErros((atuais) => {
      const novos: ErrosContato = {};
      let resolveu = false;
      for (const campo of Object.keys(atuais) as (keyof Contato)[]) {
        const erro = atuais[campo];
        if (!erro) continue;
        if (restantes[campo]) novos[campo] = erro;
        else resolveu = true;
      }
      return resolveu ? novos : atuais;
    });
  }

  function focarPrimeiro(problemas: ErrosContato) {
    const [primeiro] = Object.keys(problemas) as (keyof Contato)[];
    form.current?.querySelector<HTMLElement>(`#${campoId(primeiro)}`)?.focus();
  }

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    if (enviando) return;
    setJaTentou(true);
    const problemas = validarContato(dados);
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
         depois de a seção montar. Uma pessoa rápida (preenchimento automático)
         não é descartada em silêncio — o envio espera o resto do intervalo
         com o botão já em "Enviando". */
      const falta = TEMPO_MINIMO - (Date.now() - abertoEm.current);
      if (falta > 0) await new Promise((r) => setTimeout(r, falta));
      if (!chave.current) chave.current = novaChave();
      const { repetido, teste } = await enviarLead(dados, {
        armadilha: "",
        tempo: Date.now() - abertoEm.current,
        chave: chave.current,
      });
      setEstado("sucesso");
      /* `generate_lead` só aqui: o servidor confirmou que GRAVOU o pedido.
         Pedido idêntico já gravado é uma confirmação verdadeira, mas não um
         lead novo; e envio de teste (`[TESTE]`) nunca conta. Nenhum dos
         dois vai para o GA4, a Meta ou o Ads. */
      if (!repetido && !teste) {
        trackEvent("generate_lead", { form_id: "orcamento", section: secao });
      }
    } catch (falha) {
      const codigo = falha instanceof LeadError ? falha.code : "failed";
      trackEvent("form_error", { form_id: "orcamento", section: secao, error_fields: `servidor-${codigo}` });
      /* `not_configured`: o recebimento saiu do ar depois do build. Tentar
         de novo não adianta — a mensagem diz isso e aponta a conversa. */
      setEstado(codigo === "rate_limited" ? "limite" : codigo === "not_configured" ? "indisponivel" : "erro");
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
                data-cm-place="cta_final"
                data-cm-label={CONVERSA.cta}
              >
                <span className={s.blocoCanal}>
                  <WhatsAppIcon size={15} />
                  {CONVERSA.canal}
                </span>
                <span className={s.blocoTexto}>{CONVERSA.cta}</span>
                <span className={s.sr}> (abre em nova aba)</span>
                <span className={s.blocoSeta} aria-hidden>
                  <SetaNavegacao seta="direita" className={s.blocoSetaIcone} />
                </span>
              </a>
              <p className={s.micro}>{CONVERSA.microcopy}</p>
              {/* 2026-12-11 (tráfego pago): o e-mail como segundo canal, para
                  quem não usa WhatsApp no trabalho. `mailto:` é medido sozinho
                  como `email_click` (lib/analytics.ts). */}
              {/* Com o formulário de e-mail logo abaixo, a linha seria repetida. */}
              {!formulario && (
                <p className={s.micro}>
                  Prefere e-mail?{" "}
                  <a className={s.emailConversa} href={EMAIL_HREF} data-cm-cta="lp-final-email" data-cm-place="cta_final">
                    {EMAIL}
                  </a>
                </p>
              )}
            </div>
          </div>

          <span className={s.fio} data-fio aria-hidden />

          {/* ─────────── O formulário: uma linha ─────────── */}
          {formulario && (
            <div className={s.pedido} data-entra>
              {sucesso ? (
                <div className={s.sucesso} role="status" tabIndex={-1} ref={blocoSucesso}>
                  <p className={s.pedidoPergunta}>{PEDIDO.sucesso.titulo}</p>
                  <p className={s.pedidoApoio}>
                    {PEDIDO.sucesso.antes}
                    {dados.email && <strong className={s.numero}> {dados.email.trim()}</strong>}.
                  </p>
                </div>
              ) : (
                <>
                  <h3 className={s.pedidoTopo} id={`c08v3-${uid}-pergunta`}>
                    <span className={s.pedidoPergunta}>{PEDIDO.pergunta}</span>{" "}
                    <span className={s.pedidoApoio}>{PEDIDO.apoio}</span>
                  </h3>
                  <form
                    ref={form}
                    onSubmit={enviar}
                    onFocus={aoFocar}
                    noValidate
                    aria-labelledby={`c08v3-${uid}-pergunta`}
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

                    <div className={s.linha}>
                      <Celula rotulo={PEDIDO.nome.rotulo} id={campoId("nome")} erroId={erroId("nome")} erro={erros.nome}>
                        <input
                          id={campoId("nome")}
                          className={s.input}
                          type="text"
                          name="nome"
                          autoComplete="name"
                          enterKeyHint="next"
                          maxLength={120}
                          placeholder={PEDIDO.nome.placeholder}
                          value={dados.nome}
                          disabled={enviando}
                          aria-required
                          aria-invalid={!!erros.nome}
                          aria-describedby={erros.nome ? erroId("nome") : undefined}
                          onChange={(e) => atualiza({ nome: e.target.value })}
                          onBlur={() => jaTentou && setErros(validarContato(dados))}
                        />
                      </Celula>

                      <Celula
                        rotulo={PEDIDO.email.rotulo}
                        id={campoId("email")}
                        erroId={erroId("email")}
                        erro={erros.email}
                      >
                        <input
                          id={campoId("email")}
                          className={s.input}
                          type="email"
                          inputMode="email"
                          name="email"
                          autoComplete="email"
                          autoCapitalize="none"
                          spellCheck={false}
                          maxLength={254}
                          enterKeyHint="send"
                          placeholder={PEDIDO.email.placeholder}
                          value={dados.email}
                          disabled={enviando}
                          aria-required
                          aria-invalid={!!erros.email}
                          aria-describedby={erros.email ? erroId("email") : undefined}
                          onChange={(e) => atualiza({ email: e.target.value })}
                          onBlur={() => jaTentou && setErros(validarContato(dados))}
                        />
                      </Celula>

                      <button type="submit" className={s.enviar} disabled={enviando}>
                        {enviando ? PEDIDO.enviando : PEDIDO.enviar}
                        <SetaNavegacao seta="direita" className={s.enviarSeta} />
                      </button>
                    </div>

                    <div className={s.status} aria-live="polite">
                      {(estado === "erro" || estado === "limite" || estado === "indisponivel") && (
                        <p className={s.statusMsg} role="alert">
                          <span className={s.erroMarca} aria-hidden>
                            !
                          </span>
                          <span>
                            {FALHA[estado].antes}{" "}
                            {/* Link comum para a conversa, com a mensagem padrão:
                                nada do que foi digitado vai no endereço, e o
                                WhatsApp só abre se a pessoa clicar. */}
                            <a
                              className={s.statusLink}
                              href={waConversa}
                              target="_blank"
                              rel="noopener noreferrer"
                              data-cm-role="whatsapp"
                              data-cm-id="lp-contato-form-falha"
                              data-cm-cta="lp-contato-form-falha"
                              data-cm-place="form"
                              data-cm-label={FALHA[estado].link}
                            >
                              {FALHA[estado].link}
                              <span className={s.sr}> (abre em nova aba)</span>
                            </a>
                            .
                          </span>
                        </p>
                      )}
                    </div>

                    <p className={s.privacidade}>
                      {PRIVACIDADE.antes}
                      <Link className={s.privacidadeLink} href={PRIVACIDADE.href}>
                        {PRIVACIDADE.link}
                      </Link>
                      {PRIVACIDADE.depois}
                    </p>
                  </form>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      <Rodape waHref={waConversa} />
    </section>
  );
}

/* ──────────────────────────── Célula ──────────────────────────── */

/** Rótulo permanente e pequeno; quem tem escala é o valor. */
function Celula({
  rotulo,
  id,
  erroId,
  erro,
  children,
}: {
  rotulo: string;
  id: string;
  erroId: string;
  erro?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={s.celula} data-erro={erro ? "" : undefined}>
      <label className={s.rotulo} htmlFor={id}>
        {rotulo}
      </label>
      {children}
      {erro && (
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

/** As três seções que quem chega ao fim costuma querer rever. */
const NESTA_PAGINA = [
  { rotulo: "Projetos", href: "#projetos" },
  { rotulo: "Investimento", href: "#investimento" },
  { rotulo: "Perguntas", href: "#perguntas" },
] as const;

/**
 * O rodapé (2026-12-29, opção B dele): o contato é o assunto principal, com
 * telefone e e-mail grandes à esquerda; à direita, as seções da página e as
 * redes. A marca e o manifesto assinam embaixo, em corpo pequeno.
 */
function Rodape({ waHref }: { waHref: string }) {
  const linhaLegal = [LEGAL.razaoSocial, LEGAL.cnpj ? `CNPJ ${LEGAL.cnpj}` : null].filter(Boolean).join(" · ");

  return (
    /* `role` explícito: dentro de <main>/<section> o <footer> não é exposto
       como rodapé da página para leitor de tela. */
    <footer className={s.rodape} data-rodape role="contentinfo">
      <div className={s.wrap}>
        <div className={s.rodapeGrade} data-assina>
          <div className={s.contato}>
            <div>
              <p className={s.rodapeTitulo}>WhatsApp</p>
              <a
                className={s.telefone}
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                data-cm-id="lp-rodape-whatsapp"
                data-cm-place="footer"
              >
                {WHATSAPP.display}
                <span className={s.sr}> (abre em nova aba)</span>
              </a>
            </div>
            <div>
              <p className={s.rodapeTitulo}>E-mail</p>
              <a className={s.email} href={EMAIL_HREF} data-cm-id="lp-rodape-email" data-cm-place="footer">
                {EMAIL}
              </a>
            </div>
          </div>

          <nav className={s.coluna} aria-label="Nesta página">
            <p className={s.rodapeTitulo}>Nesta página</p>
            {NESTA_PAGINA.map((l) => (
              <a key={l.href} className={s.rodapeLink} href={l.href}>
                {l.rotulo}
              </a>
            ))}
          </nav>

          <nav className={s.coluna} aria-label="Redes">
            <p className={s.rodapeTitulo}>Redes</p>
            {REDES.filter((r) => r.id !== "whatsapp").map((r) => (
              <a
                key={r.id}
                className={s.rodapeLink}
                href={r.href}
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
        </div>

        <span className={`${s.fio} ${s.fioEscuro}`} data-fio aria-hidden />

        <div className={s.assina}>
          <p className={s.marca}>
            <LogoMark size={30} />
            <span>
              Coded <span className={s.marcaBy}>by</span> M
            </span>
          </p>
          <p className={s.manifesto}>
            {MANIFESTO[0]} <span>{MANIFESTO[1]}</span>
          </p>
        </div>

        <div className={s.rodapeFim}>
          {/* O ano sai do build e o navegador pode já estar no ano seguinte. Sem
              isto, na virada, o React descartava o HTML e refazia a página
              inteira (erros 418 e 423 em produção em 2027-01-01). */}
          <p className={s.copyright} suppressHydrationWarning>
            © {new Date().getFullYear()} {SITE_NAME}
            {linhaLegal ? ` · ${linhaLegal}` : ""} · {LEGAL.city}
          </p>
          <nav className={s.legais} aria-label="Informações legais">
            <Link className={s.legal} href={PRIVACIDADE.href}>
              Política de Privacidade
            </Link>
            <Link className={s.legal} href={`${PRIVACIDADE.href}#cookies`}>
              Preferências de cookies
            </Link>
            <a className={s.topo} href="#top">
              <span className={s.topoSeta} aria-hidden>
                <SetaNavegacao seta="cima" />
              </span>
              Voltar ao topo
            </a>
          </nav>
        </div>
      </div>
    </footer>
  );
}
