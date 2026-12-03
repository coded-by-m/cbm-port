"""Mídias da hero em três atos (Digital Exhibition Sequence), a partir de cases publicados do portfólio.

Peças: Machado Plataformas (protagonista, desktop e celular) e MJ Engenharia (coleção). Ambos com
status "published" em data/cases.ts; nenhum case marcado como conceito.
Saída: creative-playground/public/fixtures/colecao (ignorada pelo Git).
Uso (na raiz do repositório): python creative-playground/prepare_sequence.py
"""
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
CASES = ROOT / 'public' / 'cases'
OUT = Path(__file__).resolve().parent / 'public' / 'fixtures' / 'colecao'

# nome de saída: (arquivo de origem, recorte ou None, larguras, qualidade)
JOBS = {
    'machado-fold': ('machado/desktop-top.webp', None, (720, 1080, 1440), 82),
    'machado-screen': ('machado/mobile-tall.webp', (0, 0, 560, 1212), (280, 420), 80),
    # A captura do MJ vaza 15 px da seção seguinte (branca) no rodapé: recorte mantendo 16:10.
    'mj-fold': ('mj-engenharia/desktop-top.webp', (12, 0, 1428, 885), (720, 1080), 80),
}


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for name, (filename, box, widths, quality) in JOBS.items():
        with Image.open(CASES / filename) as source:
            image = source.convert('RGB')
            if box:
                image = image.crop(box)
            for width in widths:
                height = round(image.height * width / image.width)
                image.resize((width, height), Image.Resampling.LANCZOS).save(
                    OUT / f'{name}-{width}.webp', quality=quality, method=6)
                print(f'{name}-{width}.webp {width}x{height}', (OUT / f'{name}-{width}.webp').stat().st_size // 1024, 'KB')


if __name__ == '__main__':
    main()
