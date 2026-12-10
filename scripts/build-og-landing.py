"""
Gera a imagem de compartilhamento EXCLUSIVA da landing `/criacao-de-sites`
(Open Graph / Twitter Card, 1200x630) em public/og/criacao-de-sites.jpg.

É a primeira dobra da própria página, reduzida: fundo grafite, a manchete
original em Panchang, o traço e o botão no vermelho da marca, a palavra
"Coded by M" atrás e as duas telas reais do site da Machado Plataformas (os
mesmos quadros que abrem a hero, da mesma captura).

Uso (da raiz do repo):
    pip install pillow fonttools brotli
    python scripts/build-og-landing.py

Rode de novo se a manchete da hero ou os quadros da Machado mudarem. A
imagem gerada é commitada. Mesma técnica de scripts/build-og-images.py.
"""

import io
import os

from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUBLIC = os.path.join(ROOT, "public")
OUT = os.path.join(PUBLIC, "og", "criacao-de-sites.jpg")

# Tudo é desenhado em 2x e reduzido no fim: cantos e letras saem limpos.
K = 2
W, H = 1200 * K, 630 * K

FUNDO = (10, 10, 10)  # #0A0A0A, o grafite da hero
SUP = (23, 23, 23)  # #171717, a moldura dos aparelhos
TEXTO = (241, 238, 232)  # #F1EEE8
TEXTO_2 = (184, 179, 170)  # #B8B3AA
FIO = (38, 38, 38)  # #262626
VERMELHO = (251, 54, 64)  # #FB3640
TINTA = (10, 10, 10)

KICKER = "CRIAÇÃO DE SITES PROFISSIONAIS"
MANCHETE = ["Um site à altura do", "que você construiu."]
BOTAO = "SOLICITE SEU ORÇAMENTO"
DESKTOP = "cases/machado/reel-hero-desktop.webp"
CELULAR = "cases/machado/reel-hero-mobile.webp"


def fonte(nome, tamanho):
    """woff2 -> ttf em memória (o Pillow não lê woff2)."""
    f = TTFont(os.path.join(PUBLIC, "fonts", f"{nome}.woff2"))
    f.flavor = None
    buf = io.BytesIO()
    f.save(buf)
    buf.seek(0)
    return ImageFont.truetype(buf, tamanho * K)


def espacado(d, xy, texto, fnt, cor, espaco):
    """Texto com entreletra (o Pillow não tem letter-spacing)."""
    x, y = xy
    for ch in texto:
        d.text((x, y), ch, font=fnt, fill=cor)
        x += d.textlength(ch, font=fnt) + espaco * K
    return x


def largura_espacada(d, texto, fnt, espaco):
    return sum(d.textlength(ch, font=fnt) + espaco * K for ch in texto) - espaco * K


def luz(cx, cy, rx, ry, alfa):
    """Uma luz quente e suave, como os degradês radiais da hero."""
    camada = Image.new("L", (W, H), 0)
    ImageDraw.Draw(camada).ellipse((cx - rx, cy - ry, cx + rx, cy + ry), fill=alfa)
    return camada.filter(ImageFilter.GaussianBlur(min(rx, ry) * 0.45))


def aparelho(base, caminho, x, y, largura, raio, borda):
    """A tela dentro da moldura: superfície, fio de luz e sombra, como na página."""
    tela = Image.open(os.path.join(PUBLIC, caminho)).convert("RGB")
    lw = largura - 2 * borda
    lh = round(tela.height * lw / tela.width)
    tela = tela.resize((lw, lh), Image.LANCZOS)
    altura = lh + 2 * borda

    sombra = Image.new("L", (W, H), 0)
    ImageDraw.Draw(sombra).rounded_rectangle(
        (x, y + 40 * K, x + largura, y + altura + 40 * K), raio, fill=235
    )
    base.paste((0, 0, 0), (0, 0), sombra.filter(ImageFilter.GaussianBlur(34 * K)))

    d = ImageDraw.Draw(base)
    d.rounded_rectangle((x - K, y - K, x + largura + K, y + altura + K), raio + K, fill=(44, 43, 42))
    d.rounded_rectangle((x, y, x + largura, y + altura), raio, fill=SUP)
    mascara = Image.new("L", (lw, lh), 0)
    ImageDraw.Draw(mascara).rounded_rectangle((0, 0, lw, lh), max(raio - borda, 2 * K), fill=255)
    base.paste(tela, (x + borda, y + borda), mascara)


def main():
    img = Image.new("RGB", (W, H), FUNDO)
    quente = Image.new("RGB", (W, H), (237, 233, 225))
    img.paste(quente, (0, 0), luz(round(W * 0.8), round(H * 0.08), 520 * K, 250 * K, 20))
    img.paste(quente, (0, 0), luz(round(W * 0.52), round(H * 0.86), 520 * K, 220 * K, 26))

    d = ImageDraw.Draw(img)
    m = 56 * K  # margem

    # ── Cabeçalho: a marca à esquerda, o botão vermelho à direita ──
    marca = fonte("Panchang-700", 17)
    d.rectangle((m, 46 * K, m + 12 * K, 58 * K), fill=VERMELHO)
    d.text((m + 24 * K, 41 * K), "Coded by M", font=marca, fill=TEXTO)

    bot = fonte("Satoshi-700", 13)
    lb = largura_espacada(d, BOTAO, bot, 1.6)
    bx1 = W - m
    bx0 = bx1 - lb - 44 * K
    d.rectangle((bx0, 34 * K, bx1, 70 * K), fill=VERMELHO)
    espacado(d, (bx0 + 22 * K, 44 * K), BOTAO, bot, TINTA, 1.6)
    d.line((m, 88 * K, W - m, 88 * K), fill=FIO, width=K)

    # ── Rótulo e manchete ──
    rot = fonte("Satoshi-500", 13)
    d.line((m, 127 * K, m + 34 * K, 127 * K), fill=VERMELHO, width=2 * K)
    espacado(d, (m + 48 * K, 119 * K), KICKER, rot, TEXTO_2, 2.2)

    tamanho = 60
    titulo = fonte("Panchang-700", tamanho)
    while max(d.textlength(l, font=titulo) for l in MANCHETE) > W - 2 * m and tamanho > 36:
        tamanho -= 2
        titulo = fonte("Panchang-700", tamanho)
    y = 150 * K
    for linha in MANCHETE:
        d.text((m, y), linha, font=titulo, fill=TEXTO)
        y += round(tamanho * 1.06) * K

    # ── A palavra, atrás das telas: off-white em baixa opacidade ──
    palavra = fonte("Panchang-800", 232)
    camada = Image.new("L", (W, H), 0)
    dp = ImageDraw.Draw(camada)
    lp = dp.textlength("CODED BY M", font=palavra)
    dp.text(((W - lp) / 2, 262 * K), "CODED BY M", font=palavra, fill=255)
    # Apaga para baixo, como o degradê da página (15% -> 2%).
    queda = Image.new("L", (1, H), 0)
    for py in range(H):
        t = min(max((py - 262 * K) / (300 * K), 0), 1)
        queda.putpixel((0, py), round(255 * (0.13 - 0.11 * t)))
    camada = Image.composite(queda.resize((W, H)), Image.new("L", (W, H), 0), camada)
    img.paste(Image.new("RGB", (W, H), TEXTO), (0, 0), camada)

    # ── As duas telas reais da Machado, sangrando pelo pé ──
    aparelho(img, DESKTOP, m + 8 * K, 318 * K, 800 * K, 12 * K, 5 * K)
    aparelho(img, CELULAR, W - m - 196 * K, 372 * K, 172 * K, 18 * K, 5 * K)

    final = img.resize((1200, 630), Image.LANCZOS)
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    final.save(OUT, "JPEG", quality=86, optimize=True, progressive=True)
    print("og/criacao-de-sites.jpg", os.path.getsize(OUT) // 1024, "KB")


if __name__ == "__main__":
    main()
