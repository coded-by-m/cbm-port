"""
Gera o "pôster" do hero de cada case a partir do print de página inteira.

ATENÇÃO — esta NÃO é mais a fonte do `desktop-top`. Quando existe o bruto
(coded-atlas/_recaptura/<slug>/desktop-full.png, 2880px), quem manda é
`scripts/capture-cases.py build`: ele corta a primeira dobra do bruto e
salva duas resoluções (1440x900 para o pôster e 2880x1800 para a chapa
grande do portfólio). Derivar do `desktop-tall`, que já está em 1x, é um
reamostramento de segunda geração — o texto do print sai cozido.

Este script fica só para o caso sem bruto: ele pula qualquer case que tenha
recaptura e avisa. Não produz @2x, porque a fonte de 1440px não tem pixels
para isso.

Uso (da raiz do repo):
    pip install pillow
    python scripts/build-case-posters.py
"""

import glob
import os

from PIL import Image

Image.MAX_IMAGE_PIXELS = None

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, "coded-atlas", "_recaptura")
MAX_W = 1440

# Pasta em public/cases quando difere do slug da recaptura.
RAW_FOLDER = {"machado": "machado-plataformas"}

pulados = []
for src in sorted(glob.glob(os.path.join(ROOT, "public", "cases", "*", "desktop-tall.*"))):
    folder = os.path.basename(os.path.dirname(src))
    raw = os.path.join(RAW, RAW_FOLDER.get(folder, folder), "desktop-full.png")
    if os.path.exists(raw):
        pulados.append(folder)
        continue
    im = Image.open(src).convert("RGB")
    w, h = im.size
    crop_h = round(w * 10 / 16)
    top = im.crop((0, 0, w, min(crop_h, h)))
    if w > MAX_W:
        top = top.resize((MAX_W, round(top.height * MAX_W / w)), Image.LANCZOS)
    out = os.path.join(os.path.dirname(src), "desktop-top.webp")
    top.save(out, "WEBP", quality=80, method=6)
    print(os.path.relpath(out, ROOT), top.size, os.path.getsize(out) // 1024, "KB")

if pulados:
    print(f"\n{len(pulados)} case(s) com bruto — gere por capture-cases.py build:")
    print("  python scripts/capture-cases.py build " + " ".join(RAW_FOLDER.get(f, f) for f in pulados))
