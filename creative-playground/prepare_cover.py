"""Deriva as mídias da capa (Heroes C, C2 e variações de motion, D) a partir do case Machado já publicado no portfólio.

Fonte: public/cases/machado (hero-1 = primeira dobra, hero-3 = Linha Leve; versão publicada em machadoplataformas.com.br, usada em data/cases.ts).
Saída: creative-playground/public/fixtures/machado-capa (ignorada pelo Git).
Uso (na raiz do repositório): python creative-playground/prepare_cover.py
"""
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / 'public' / 'cases' / 'machado'
OUT = Path(__file__).resolve().parent / 'public' / 'fixtures' / 'machado-capa'

# nome de saída: (arquivo de origem, recorte (x0, y0, x1, y1) ou None, larguras, qualidade)
JOBS = {
    'page': ('desktop-tall.webp', (0, 0, 1440, 3240), (960, 1440), 82),
    'page-mobile': ('mobile-tall.webp', (0, 0, 560, 2600), (420, 560), 82),
    'fold': ('hero-1.webp', None, (960, 1440, 2160), 84),
    'section': ('hero-3.webp', (0, 405, 2880, 1800), (720, 1440), 82),
    # Living Website: a home inteira (desktop) e até Linha Leve (celular).
    'long': ('desktop-tall.webp', (0, 0, 1440, 6260), (960, 1440), 78),
    'long-mobile': ('mobile-tall.webp', (0, 0, 560, 5900), (420, 560), 76),
}


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for name, (filename, box, widths, quality) in JOBS.items():
        with Image.open(SOURCE / filename) as source:
            image = source.convert('RGB')
            if box:
                image = image.crop(box)
            for width in widths:
                height = round(image.height * width / image.width)
                image.resize((width, height), Image.Resampling.LANCZOS).save(
                    OUT / f'{name}-{width}.webp', quality=quality, method=6)
                print(f'{name}-{width}.webp {width}x{height}')


if __name__ == '__main__':
    main()
