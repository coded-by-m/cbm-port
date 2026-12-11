"""
Passo 3 da cena da hero (2026-12-11, preparação do tráfego pago): as
variantes que o <picture> serve, a partir de `cena-mestre.webp` (nesta
pasta: a cena montada por `telas.py`, 2720×1530, WebP qualidade 90). O
mestre fica fora de `public/` para nunca ser recomprimido por cima de si.

  cena-{828,1280,1920,2720}.{avif,webp}   a cena inteira (tablet e computador)
  cena-m-{828,1232}.{avif,webp}           o recorte do celular

O RECORTE DO CELULAR é exatamente o trecho da cena que aparece abaixo de
600px (hero-cena.module.css: --vx0 0.452, --vx1 0.905, --vy0 0.15, --vy1 1).
As telas dos aparelhos continuam posicionadas em % do palco inteiro: só a
imagem de fundo encolhe para o trecho visível. 1232 px é a largura do
trecho na cena de 2720 (não existe mais detalhe que isso para ampliar).

Rodar de novo sempre que `telas.py` remontar a cena (ele grava o mestre):
    python scripts/hero-cena/variantes.py
"""
import os
from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__))
HERO = os.path.join(AQUI, '..', '..', 'public', 'lab', 'hero')
VX0, VX1, VY0, VY1 = 0.452, 0.905, 0.15, 1.0

cena = Image.open(os.path.join(AQUI, 'cena-mestre.webp')).convert('RGB')
W, H = cena.size
recorte = cena.crop((round(VX0 * W), round(VY0 * H), round(VX1 * W), round(VY1 * H)))


def salvar(im, nome, largura):
    if im.width != largura:
        im = im.resize((largura, round(im.height * largura / im.width)), Image.LANCZOS)
    tamanhos = []
    for ext, kw in (('avif', dict(quality=58, speed=4)), ('webp', dict(quality=82, method=6))):
        destino = os.path.join(HERO, f'{nome}.{ext}')
        im.save(destino, ext.upper(), **kw)
        tamanhos.append(f'{ext} {os.path.getsize(destino) // 1024} KB')
    print(f'{nome} {im.size}: ' + ', '.join(tamanhos))


for w in (828, 1280, 1920, 2720):
    salvar(cena, f'cena-{w}', w)
for w in (828, recorte.width):
    salvar(recorte, f'cena-m-{w}', w)
