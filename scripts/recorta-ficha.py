#!/usr/bin/env python3
"""
Gera as chapas da alternativa D ("Ficha") da seção de projetos.

A REGRA DESTE SCRIPT, que é a razão de ele existir: **todas as chapas de um
projeto saem da MESMA captura, do mesmo dia.**

A alternativa C quebrou isso sem ninguém perceber e o resultado leu como
desconexo — e estava: na mesma fileira conviviam o desktop da Machado de
11/11 (hero claro, caminhão recortado em estúdio) e o celular de 04/12 (hero
escuro, fotografia real do guincho). São dois designs diferentes do mesmo
site, lado a lado. Um terceiro fragmento saía de `gallery-3.webp`, de 06/06,
cinco meses mais velho que tudo.

Por isso aqui cada projeto tem UMA origem declarada, e o script recusa
misturar: `ORIGENS` é a fonte da verdade e toda chapa aponta para a chave do
próprio projeto.

A Zion tem uma chapa só porque existe uma única captura do site. Recortar o
mesmo quadro duas vezes para encher o bloco seria reintroduzir o defeito por
outro caminho. Ver `FALTA_CAPTURAR` em `components/lab/exposicao/data.ts`.

Uso:  python scripts/recorta-ficha.py
"""

from pathlib import Path

from PIL import Image

RAIZ = Path(__file__).resolve().parent.parent
SAIDA = RAIZ / "public/lab/exposicao/ficha"

# Uma captura por projeto. Nada neste script lê de outro lugar.
ORIGENS = {
    "machado": (RAIZ / "public/lab/hero-exhibition/machado-tall.webp", "04/12/2026 — versão nova"),
    "nord-home": (RAIZ / "public/cases/nord-arch/hero-1.webp", "11/11/2026"),
    "nord-fotos": (RAIZ / "public/cases/nord-arch/hero-2.webp", "11/11/2026"),
    "zion": (RAIZ / "public/lab/hero-exhibition/zion-desktop.webp", "03/12/2026 — única do site"),
}

# (projeto, chave da origem, destino, caixa em fração, largura final)
CHAPAS = [
    # Machado — tudo de machado-tall. Coordenadas lidas numa grade percentual
    # sobre a página inteira, não estimadas.
    ("machado", "machado", "machado-1.webp", (0, 0, 1, 0.1150), 1400),      # hero
    ("machado", "machado", "machado-3.webp", (0, 0.3700, 1, 0.4780), 1400),  # linha leve
    ("machado", "machado", "machado-2.webp", (0, 0.6870, 1, 0.8180), 1400),  # confiança + nota 5,0
    # Nord — as duas de 11/11.
    ("nord", "nord-home", "nord-1.webp", (0, 0, 1, 1), 1400),
    ("nord", "nord-fotos", "nord-2.webp", (0.02, 0.18, 0.98, 0.90), 1400),
    # Zion — a única que existe.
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
    projeto_atual = None
    for projeto, chave, destino, caixa, largura in CHAPAS:
        origem, data = ORIGENS[chave]
        if projeto != projeto_atual:
            print(f"\n{projeto.upper()}  <- {origem.name}  ({data})")
            projeto_atual = projeto
        medidas[destino] = recorta(origem, destino, caixa, largura)
        w, h = medidas[destino]
        print(f"  {destino:18s} {w}x{h}  a={w / h:.3f}")
    confere_declaracao(medidas)


if __name__ == "__main__":
    main()
