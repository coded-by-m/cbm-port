#!/usr/bin/env python3
"""
Prepara a fotografia da Nexa Engenharia — a empresa FICTÍCIA da seção 04.

Por que existe uma empresa fictícia: a seção compara duas apresentações da
MESMA empresa. Com um cliente real, a comparação viraria crítica pública ao
trabalho de alguém. Com duas empresas diferentes, não seria comparação. A
Nexa não é cliente, não existe, e a seção diz isso em letra miúda.

As três fotografias foram geradas (gpt-image-2.5-flare, via Figma, 05/12/2026)
exatamente porque não podia ser foto de cliente real num site que não existe.
São as MESMAS três nas duas versões da interface: o que muda entre elas é o
enquadramento, a escala e o tratamento — nunca a matéria-prima. É esse o
argumento da seção.

Uso:  python scripts/prepara-nexa.py
"""

from pathlib import Path

from PIL import Image

RAIZ = Path(__file__).resolve().parent.parent
CRU = RAIZ / ".nexa-raw"
SAIDA = RAIZ / "public/lab/percepcao/nexa"

# (origem, destino, largura, altura, foco vertical 0..1)
#
# Os masters saem quadrados do gerador. Guardo cada um no enquadramento mais
# largo que qualquer uma das duas interfaces pede, e o resto é `object-fit`
# na página — assim as duas versões apontam para o MESMO arquivo.
PECAS = [
    ("obra.png", "obra.webp", 1024, 1024, 0.5),
    ("equipe.png", "equipe.webp", 1024, 1024, 0.5),
    ("detalhe.png", "detalhe.webp", 1024, 1024, 0.5),
]


def main() -> None:
    SAIDA.mkdir(parents=True, exist_ok=True)
    if not CRU.exists():
        raise SystemExit(f"Falta {CRU} com os PNGs crus. Veja o cabeçalho.")
    for origem, destino, w, h, _foco in PECAS:
        im = Image.open(CRU / origem).convert("RGB")
        if im.size != (w, h):
            im = im.resize((w, h), Image.LANCZOS)
        im.save(SAIDA / destino, "WEBP", quality=86, method=6)
        kb = (SAIDA / destino).stat().st_size / 1024
        print(f"  {destino:16s} {w}x{h}  {kb:5.0f} KB")


if __name__ == "__main__":
    main()
