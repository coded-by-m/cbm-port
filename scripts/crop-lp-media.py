#!/usr/bin/env python3
"""
Recorta as mídias da seção "Projetos selecionados" da landing.

As capturas cruas mostram o site do cliente inteiro, com o cabeçalho dele e os
botões de ação dele — inclusive um botão verde de WhatsApp. Dentro de uma
seção cujo único objetivo é o clique no WhatsApp da Coded by M, isso é
affordance falsa: o visitante vê três botões de outra marca ao lado do CTA
real. Este script corta essas faixas e deixa só a peça de design.

Entrada:  landing-media/projetos/   (originais, fora do git)
Saída:    public/lab/projetos/      (o que a seção serve)

Na primeira execução os arquivos de `public/` são copiados para a pasta de
entrada; a partir daí ela é a fonte. Rodar de novo é inofensivo: o recorte
sempre parte do original, nunca de um arquivo já cortado.

    python scripts/crop-lp-media.py           recorta o que falta
    python scripts/crop-lp-media.py --force   refaz tudo

Precisa de ffmpeg/ffprobe no PATH e de Pillow.
"""

from __future__ import annotations

import argparse
import shutil
import subprocess
import sys
from pathlib import Path

try:
    from PIL import Image
except ImportError:  # pragma: no cover
    sys.exit("Pillow não encontrado: pip install pillow")

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "landing-media" / "projetos"
OUT = ROOT / "public" / "lab" / "projetos"

# Vídeo da vitrine da Machado (1920x1200). Mantém caminhão, título da linha e
# descrição; tira o cabeçalho do site (0-120), a lista de linhas cortada ao
# meio (140-240) e, embaixo, o par "VER LINHA COMPLETA" + WhatsApp (1010-1075)
# com o contador "01 / 03" (1130-1150).
VITRINE = {
    "video": "machado-vitrine.mp4",
    "poster": "machado-vitrine-poster.webp",
    "crop": (1920, 740, 0, 260),  # w, h, x, y
}

# Painéis de cada linha, na versão mobile do site (780 de largura). O corte é
# por painel porque a descrição da Linha Média tem uma linha a menos; todos
# terminam na mesma tela de 780x860, com preto embaixo — o fundo do site já é
# preto, então a sobra não aparece. Uniformizar a altura também corrige o
# "pulo" do ciclo, que hoje alterna 1046/998/1046.
PANELS = [
    ("machado-linha-leve.webp", 857),
    ("machado-linha-media.webp", 809),
    ("machado-linha-pesada.webp", 857),
]
PANEL_SIZE = (780, 860)


def run(cmd: list[str]) -> None:
    done = subprocess.run(cmd, capture_output=True, text=True)
    if done.returncode != 0:
        sys.exit(f"falhou: {' '.join(cmd[:3])}…\n{done.stderr.strip()}")


def stage_sources(names: list[str]) -> None:
    """Primeira execução: a cópia crua vem do que está publicado hoje."""
    SRC.mkdir(parents=True, exist_ok=True)
    for name in names:
        src, out = SRC / name, OUT / name
        if not src.exists():
            if not out.exists():
                sys.exit(f"não achei {name} nem em landing-media/ nem em public/")
            shutil.copy2(out, src)
            print(f"  guardado  landing-media/projetos/{name}")


def crop_video(force: bool) -> None:
    src = SRC / VITRINE["video"]
    out = OUT / VITRINE["video"]
    poster = OUT / VITRINE["poster"]
    w, h, x, y = VITRINE["crop"]
    if not force and out.exists() and probe_size(out) == (w, h):
        print(f"  ok        {out.name} (já em {w}x{h})")
        return
    tmp = out.with_suffix(".tmp.mp4")
    run([
        "ffmpeg", "-v", "error", "-y", "-i", str(src),
        "-vf", f"crop={w}:{h}:{x}:{y}",
        "-c:v", "libx264", "-preset", "slow", "-crf", "24",
        "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an",
        str(tmp),
    ])
    tmp.replace(out)
    print(f"  recortado {out.name} -> {w}x{h}")
    # O poster é o primeiro quadro do vídeo recortado: a troca imagem → vídeo
    # continua sendo um dissolve entre quadros iguais, sem salto.
    run([
        "ffmpeg", "-v", "error", "-y", "-i", str(out), "-frames:v", "1",
        "-c:v", "libwebp", "-quality", "82", str(poster),
    ])
    print(f"  regerado  {poster.name} (primeiro quadro)")


def probe_size(path: Path) -> tuple[int, int] | None:
    done = subprocess.run(
        ["ffprobe", "-v", "error", "-select_streams", "v:0",
         "-show_entries", "stream=width,height", "-of", "csv=p=0:s=x", str(path)],
        capture_output=True, text=True,
    )
    if done.returncode != 0:
        return None
    try:
        w, h = done.stdout.strip().split("x")
        return int(w), int(h)
    except ValueError:
        return None


def crop_panels(force: bool) -> None:
    for name, keep in PANELS:
        out = OUT / name
        if not force and out.exists() and Image.open(out).size == PANEL_SIZE:
            print(f"  ok        {name} (já em {PANEL_SIZE[0]}x{PANEL_SIZE[1]})")
            continue
        im = Image.open(SRC / name).convert("RGB")
        canvas = Image.new("RGB", PANEL_SIZE, (0, 0, 0))
        canvas.paste(im.crop((0, 0, im.width, keep)), (0, 0))
        canvas.save(out, "WEBP", quality=86, method=6)
        print(f"  recortado {name} -> {PANEL_SIZE[0]}x{PANEL_SIZE[1]} (cortado em y={keep})")


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--force", action="store_true", help="refaz mesmo se já estiver no tamanho certo")
    args = ap.parse_args()

    OUT.mkdir(parents=True, exist_ok=True)
    stage_sources([VITRINE["video"]] + [n for n, _ in PANELS])
    print("vitrine:")
    crop_video(args.force)
    print("painéis das linhas:")
    crop_panels(args.force)
    print("pronto.")


if __name__ == "__main__":
    main()
