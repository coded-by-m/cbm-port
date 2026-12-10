"""O degrau do meio das telas do monitor, sem regerar a cena.

`telas.py` passou a gerar `hero-tela@1.5x.webp` (1031 px) junto com os
outros. Este script cria só esse degrau a partir do `@2x` já publicado
(mesmo filtro e mesma qualidade de `telas.py`), para os três projetos.

uso: python scripts/hero-cena/meio.py
"""
import os
from PIL import Image

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'public', 'cases')
PASTAS = ('nord-arch', 'machado', 'stige')
for pasta in PASTAS:
    for nome in ('hero-tela', 'hero-tela-cor'):
        im = Image.open(os.path.join(RAIZ, pasta, nome + '@2x.webp'))
        largura = round(im.width * 3 / 4)
        meio = im.resize((largura, round(im.height * largura / im.width)), Image.LANCZOS)
        destino = os.path.join(RAIZ, pasta, nome + '@1.5x.webp')
        meio.save(destino, 'WEBP', quality=82, method=6)
        print(pasta, nome + '@1.5x.webp', meio.size, os.path.getsize(destino) // 1024, 'KB')
