"""Prepare local hero fixtures from the V1.3 handoff using Pillow."""
import hashlib
import io
import json
import sys
from pathlib import Path
from zipfile import ZipFile

from PIL import Image


FIXTURES = Path(__file__).resolve().parent / 'public' / 'fixtures'
PROJECTS = ('zion-guinchos', 'machado-plataformas')
CAPTURES = {
    'desktop': ('1440x900@2x', (2880, 1800), (720, 1440)),
    'mobile': ('390x844@3x', (1170, 2532), (390, 650, 780)),
}


def prepare(archive_path):
    with ZipFile(archive_path) as archive:
        index = {entry['path']: entry for entry in json.loads(archive.read('05-assets/ASSET-INDEX.json'))}
        for project in PROJECTS:
            for device, (suffix, original_size, widths) in CAPTURES.items():
                source = f'05-assets/{project}/{device}'
                destination = FIXTURES / project / device
                destination.mkdir(parents=True, exist_ok=True)
                layers = {
                    'final': f'layer-03-final-{suffix}.png',
                    'wireframe': f'layer-02-wireframe-on-dark-{suffix}.png',
                    'grid': f'layer-01-grid-on-dark-{suffix}.png',
                }
                for name, filename in layers.items():
                    path = f'{source}/{filename}'
                    data = archive.read(path)
                    if hashlib.sha256(data).hexdigest() != index[path]['sha256']:
                        raise ValueError(f'Checksum divergente: {path}')
                    with Image.open(io.BytesIO(data)) as master:
                        if master.size != original_size:
                            raise ValueError(f'Dimensões incompatíveis: {path}')
                        for width in widths:
                            size = (width, original_size[1] * width // original_size[0])
                            derivative = master.convert('RGB').resize(size, Image.Resampling.LANCZOS)
                            derivative.save(destination / f'{name}-{width}.webp', quality=87, method=6)
    print(f'Capturas e camadas verificadas e preparadas em {FIXTURES}')


if __name__ == '__main__':
    if len(sys.argv) != 2:
        sys.exit('Uso: python creative-playground/prepare_media.py <handoff-v1.3.zip>')
    prepare(sys.argv[1])
