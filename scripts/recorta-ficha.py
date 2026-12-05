#!/usr/bin/env python3
"""
Gera as chapas da alternativa D ("Ficha") da seção de projetos.

DUAS REGRAS, e as duas custaram uma rodada de retrabalho cada.

1. **Todas as chapas de um projeto saem da MESMA captura, do mesmo dia.**
   A alternativa C quebrou isso sem ninguém perceber e o resultado leu como
   desconexo — e estava: na mesma fileira conviviam o desktop da Machado de
   11/11 (hero claro, caminhão recortado em estúdio) e o celular de 04/12
   (hero escuro, fotografia real do guincho). São dois designs diferentes do
   mesmo site, lado a lado. `ORIGENS` é a fonte da verdade e toda chapa
   aponta para a chave do próprio projeto.

2. **Cada chapa é uma SEÇÃO INTEIRA, de borda a borda.** A primeira versão
   da D recortava fatias arbitrárias do meio da página e empilhava coladas.
   Medido depois da reclamação ("as mídias meio que não tão encaixando"):

     - a chapa do meio da Machado tinha luminância média 8 em 255, com 89%
       dos pixels quase pretos — um buraco entre as outras duas;
     - essa mesma chapa terminava em cima do botão "VER LINHA COMPLETA", que
       JÁ VEM CORTADO NA CAPTURA (a seção de linhas aparece três vezes na
       página inteira, uma por aba, e nas três o botão está cortado). Por
       isso a seção escura inteira ficou de fora: não há recorte que a
       conserte;
     - a junta entre ela e a chapa de baixo pulava 243 níveis de luminância,
       preto puro contra quase branco, sem nada no meio;
     - a segunda chapa da Nord terminava no meio da tira de fotografias (e a
       tira já vem cortada na captura de viewport `hero-2`, então a Nord
       passou a sair da página inteira, `desktop-tall`).

   A tela de serviços da Nord (`hero-3`) foi testada no lugar dela e reprovou
   na mesma peneira: 90% quase preta, 1,8% de pixels claros — indistinguível
   do buraco canônico `machado/gallery-3` (88% / 1,4%). Bonita no site, uma
   mancha preta a 460px de largura.

   Agora todo corte cai numa fronteira de seção lida no pixel (varredura de
   luminância por linha), e `confere_chapas()` recusa chapa escura demais e
   avisa junta com salto violento.

Uso:  python scripts/recorta-ficha.py
"""

from pathlib import Path

from PIL import Image

RAIZ = Path(__file__).resolve().parent.parent
SAIDA = RAIZ / "public/lab/exposicao/ficha"

# Uma captura por projeto. Nada neste script lê de outro lugar.
ORIGENS = {
    "machado": (RAIZ / "public/lab/hero-exhibition/machado-tall.webp", "04/12/2026 — versão nova"),
    "nord": (RAIZ / "public/cases/nord-arch/desktop-tall.webp", "11/11/2026"),
    "zion": (RAIZ / "public/lab/hero-exhibition/zion-desktop.webp", "03/12/2026 — única do site"),
}

# (projeto, chave da origem, destino, caixa em fração, largura final)
#
# As frações da Machado são fronteiras de seção medidas em `machado-tall`:
# a seção clara começa na linha 1000 (0.11643), o bloco do vídeo termina na
# 1992 (0.23204), a seção de confiança vai da 5889 (0.68564) à 7736 (0.90068).
CHAPAS = [
    ("machado", "machado", "machado-1.webp", (0, 0, 1, 0.11643), 1400),    # hero inteiro
    ("machado", "machado", "machado-2.webp", (0, 0.11643, 1, 0.23204), 1400),  # "Feito aqui" inteira
    ("machado", "machado", "machado-3.webp", (0, 0.68564, 1, 0.90068), 1400),  # "Confiança" inteira
    # Nord: fronteiras lidas em `desktop-tall` — o hero termina na linha 900
    # (0.13694) e a seção "Primeiro o lugar" na 1869 (0.28439).
    ("nord", "nord", "nord-1.webp", (0, 0, 1, 0.13694), 1400),
    ("nord", "nord", "nord-2.webp", (0, 0.13694, 1, 0.28439), 1400),
    ("zion", "zion", "zion-1.webp", (0, 0, 1, 1), 1400),
]


def recorta(origem: Path, destino: str, caixa: tuple[float, float, float, float], largura: int) -> tuple[int, int]:
    im = Image.open(origem).convert("RGB")
    w, h = im.size
    im = im.crop((round(caixa[0] * w), round(caixa[1] * h), round(caixa[2] * w), round(caixa[3] * h)))
    alt = round(im.height * largura / im.width)
    im = im.resize((largura, alt), Image.LANCZOS)
    im.save(SAIDA / destino, "WEBP", quality=88, method=6)
    return largura, alt


def _lum(px: tuple[int, int, int]) -> float:
    return (px[0] * 299 + px[1] * 587 + px[2] * 114) / 1000


def _medida(arquivo: Path) -> tuple[float, float, float]:
    """Luminância média, fração quase preta e fração de marcas claras.

    A fração clara é o que separa uma tela escura POR DESIGN de um buraco:
    o hero da Machado tem 6,8% de pixels claros e se lê; `gallery-3` tem
    1,4% e vira um retângulo preto na página.
    """
    im = Image.open(arquivo).convert("RGB").resize((160, 160), Image.LANCZOS)
    lums = [_lum(p) for p in im.getdata()]
    n = len(lums)
    return (
        sum(lums) / n,
        sum(1 for x in lums if x < 20) / n,
        sum(1 for x in lums if x > 120) / n,
    )


def _borda(arquivo: Path, topo: bool) -> float:
    im = Image.open(arquivo).convert("RGB")
    faixa = im.crop((0, 0, im.width, 12)) if topo else im.crop((0, im.height - 12, im.width, im.height))
    faixa = faixa.resize((64, 12), Image.LANCZOS)
    lums = [_lum(p) for p in faixa.getdata()]
    return sum(lums) / len(lums)


def confere_chapas(pilhas: dict[str, list[str]]) -> None:
    """Chapa quase toda preta não é chapa, e junta com salto violento lê como
    colagem errada. Eram exatamente os dois defeitos da primeira versão."""
    erros, avisos = [], []
    for projeto, arqs in pilhas.items():
        for a in arqs:
            media, preto, claro = _medida(SAIDA / a)
            print(f"  {a:18s} lum={media:5.1f}  quase-preto={preto * 100:3.0f}%  claro={claro * 100:4.1f}%")
            if preto > 0.70 and claro < 0.04:
                erros.append(
                    f"{a}: {preto * 100:.0f}% quase preto e só {claro * 100:.1f}% de marcas claras"
                    f" (lum {media:.0f}) — é um buraco, não uma chapa"
                )
        for i in range(len(arqs) - 1):
            base, topo = _borda(SAIDA / arqs[i], False), _borda(SAIDA / arqs[i + 1], True)
            salto = abs(base - topo)
            marca = "  <- salto" if salto > 150 else ""
            print(f"    junta {arqs[i]} -> {arqs[i + 1]}: {base:5.1f} | {topo:5.1f}  delta={salto:5.1f}{marca}")
            if salto > 150:
                avisos.append(f"{projeto}: junta {arqs[i]} -> {arqs[i + 1]} salta {salto:.0f} níveis")
    if avisos:
        print("\nATENÇÃO (junta dura, confira a olho):")
        for a in avisos:
            print(f"  {a}")
    if erros:
        print("\nDIVERGÊNCIA:")
        for e in erros:
            print(f"  {e}")
        raise SystemExit(1)


def confere_declaracao(medidas: dict[str, tuple[int, int]]) -> None:
    """`width`/`height` em dados.ts tem de bater com o arquivo, ou o navegador
    reserva a caixa errada e a pilha salta quando a imagem carrega."""
    import re

    fonte = (RAIZ / "components/lab/exposicao/ficha/dados.ts").read_text(encoding="utf-8")
    padrao = r"src: `\$\{P\}/([a-z0-9-]+)\.webp`,\s*width: (\d+),\s*height: (\d+),"
    erros = []
    declarados = set()
    for nome, w, h in re.findall(padrao, fonte):
        declarados.add(f"{nome}.webp")
        real = medidas.get(f"{nome}.webp")
        if real is None:
            erros.append(f"{nome}: declarado em dados.ts mas este script não o gera")
        elif real != (int(w), int(h)):
            erros.append(f"{nome}: dados.ts diz {w}x{h}, arquivo é {real[0]}x{real[1]}")
    for gerada in medidas:
        if gerada not in declarados:
            erros.append(f"{gerada}: gerada aqui mas não usada em dados.ts")
    if erros:
        print("\nDIVERGÊNCIA:")
        for e in erros:
            print(f"  {e}")
        raise SystemExit(1)
    print(f"\ndados.ts confere com as {len(declarados)} chapas.")


def main() -> None:
    SAIDA.mkdir(parents=True, exist_ok=True)
    medidas: dict[str, tuple[int, int]] = {}
    pilhas: dict[str, list[str]] = {}
    projeto_atual = None
    for projeto, chave, destino, caixa, largura in CHAPAS:
        origem, data = ORIGENS[chave]
        if projeto != projeto_atual:
            print(f"\n{projeto.upper()}  ({data})")
            projeto_atual = projeto
        medidas[destino] = recorta(origem, destino, caixa, largura)
        pilhas.setdefault(projeto, []).append(destino)
        w, h = medidas[destino]
        print(f"  {destino:18s} {w}x{h}  a={w / h:.3f}  <- {origem.name}")
    print("\nTom e juntas:")
    confere_chapas(pilhas)
    confere_declaracao(medidas)


if __name__ == "__main__":
    main()
