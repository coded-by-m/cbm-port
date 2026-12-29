"""Variantes leves das capturas dos três projetos da vitrine (seção 03).

A vitrine mostra o primeiro quadro de cada site num monitor e num celular.
As capturas originais são 1440x900 (`desktop-top.webp`) e 780x1688
(`mobile-top@2x.webp`); num celular o monitor ocupa ~330px e o celular
~100px de largura, então o aparelho baixava de três a oito vezes mais
imagem do que mostra. Este script gera, a partir das mesmas capturas:

    desktop-top-720.webp   720x450
    mobile-top.webp        390x844

`AMonumental.tsx` aponta para os dois por `srcSet`. Rodar de novo sempre
que uma captura desses três projetos for refeita:

    python scripts/variantes-vitrine.py
"""
from pathlib import Path
from PIL import Image

RAIZ = Path(__file__).resolve().parent.parent / "public" / "cases"
PASTAS = ["nord-arch", "machado", "stige", "valdete-costuras", "forgescan"]
VARIANTES = [("desktop-top.webp", "desktop-top-720.webp", 720), ("mobile-top@2x.webp", "mobile-top.webp", 390)]

for pasta in PASTAS:
    for origem, destino, largura in VARIANTES:
        src = RAIZ / pasta / origem
        im = Image.open(src).convert("RGB")
        altura = round(im.height * largura / im.width)
        out = RAIZ / pasta / destino
        im.resize((largura, altura), Image.LANCZOS).save(out, "WEBP", quality=82, method=6)
        print(f"{pasta}/{destino}: {largura}x{altura}, {out.stat().st_size // 1024} KB (origem {src.stat().st_size // 1024} KB)")
