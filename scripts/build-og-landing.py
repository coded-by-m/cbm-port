"""
Gera a imagem de compartilhamento EXCLUSIVA da landing `/criacao-de-sites`
(Open Graph / Twitter Card, 1200x630) em public/og/criacao-de-sites.jpg.

É a própria hero em cena, fotografada no navegador em 1200x630: a cena, a
marca, o rótulo e a manchete curta (`HERO.headlineMobile`, que cabe grande e
continua legível na miniatura do WhatsApp). As telas mostram a Machado
Plataformas, cliente real, no lugar do estudo conceitual que abre a página.
Botões, subtítulo e legenda saem: na miniatura seriam só ruído.

Uso (da raiz do repo, com o site no ar):
    pip install pillow playwright && playwright install chromium
    npx next build && npx next start -p 3100
    python scripts/build-og-landing.py [http://localhost:3100]

Rode de novo se a manchete, a cena ou as telas da Machado mudarem. A imagem
gerada é commitada. As outras imagens saem de scripts/build-og-images.py.
"""

import io
import os
import sys

from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "public", "og", "criacao-de-sites.jpg")
BASE = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:3100"

# As classes são de hero-cena.module.css; o hash do fim muda a cada build.
CSS = """
*, *::before, *::after { animation: none !important; transition: none !important; }
[class*="hero-cena_topoAcao"], [class*="hero-cena_sub__"], [class*="hero-cena_acoes"],
[class*="hero-cena_parte"], [class*="hero-cena_atalho"], [class*="hero-cena_vertical"],
[class*="hero-cena_etiqueta"], [class*="hero-cena_pausa"], nextjs-portal,
[data-agentation], [class*="styles-module__toolbar"] { display: none !important; }
[class*="hero-cena_hero__"]::after { display: none !important; }
[class*="hero-cena_chamada"] { top: auto !important; bottom: 215px !important; left: 46px !important; width: 640px !important; transform: none !important; }
[class*="hero-cena_rotulo"] { font-size: 15px !important; margin-bottom: 20px !important; }
[class*="hero-cena_titulo__"] { font-size: 44px !important; line-height: 1.1 !important; width: auto !important; }
[class*="hero-cena_tituloMobile"] { display: block !important; }
[class*="hero-cena_tituloMobile"] > span { display: block !important; white-space: nowrap !important; }
"""

# Troca o projeto das duas telas, na versão em cor.
TELAS = """
() => Promise.all([...document.querySelectorAll('[class*="hero-cena_site"]')].map((img) => {
  const nome = img.src.includes('hero-cel') ? 'hero-cel-cor@2x' : 'hero-tela-cor@2x';
  img.removeAttribute('srcset');
  img.src = `/cases/machado/${nome}.webp`;
  return img.decode();
}))
"""


def main():
    with sync_playwright() as p:
        navegador = p.chromium.launch()
        pagina = navegador.new_page(
            viewport={"width": 1200, "height": 630}, device_scale_factor=2, reduced_motion="reduce"
        )
        pagina.goto(f"{BASE}/criacao-de-sites", wait_until="load")
        pagina.add_style_tag(content=CSS)
        pagina.evaluate(TELAS)
        pagina.evaluate("() => document.fonts.ready")
        pagina.wait_for_timeout(1500)
        foto = pagina.screenshot()
        navegador.close()

    final = Image.open(io.BytesIO(foto)).convert("RGB").resize((1200, 630), Image.LANCZOS)
    final.save(OUT, "JPEG", quality=86, optimize=True, progressive=True)
    print("og/criacao-de-sites.jpg", os.path.getsize(OUT) // 1024, "KB")


if __name__ == "__main__":
    main()
