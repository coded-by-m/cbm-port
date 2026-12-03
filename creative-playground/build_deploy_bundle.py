"""Monta uma cópia autossuficiente do Creative Playground para deploy na Vercel (projeto lab-acquisition-hero).

Uso, na raiz do repositório:
  python creative-playground/build_deploy_bundle.py . <pasta-temporária>/lab-acquisition-hero
  cd <pasta-temporária>/lab-acquisition-hero && npx vercel deploy --prod --yes --scope theusinshows-projects
O nome da pasta precisa ser lab-acquisition-hero para o CLI ligar ao projeto existente.

Não altera o repositório: copia app/public/fonts, reescreve os caminhos de fonte que apontavam
para ../../public/fonts e escreve package.json, tsconfig e next.config próprios."""
import json, shutil, sys
from pathlib import Path

repo = Path(sys.argv[1])
out = Path(sys.argv[2])
src = repo / 'creative-playground'
if out.exists():
    shutil.rmtree(out)
out.mkdir(parents=True)

shutil.copytree(src / 'app', out / 'app')
shutil.copytree(src / 'public', out / 'public')
shutil.copytree(src / 'fonts', out / 'fonts')
for f in ['Panchang-600.woff2', 'Panchang-700.woff2', 'Satoshi-400.woff2', 'Satoshi-700.woff2']:
    shutil.copy2(repo / 'public' / 'fonts' / f, out / 'fonts' / f)

css = out / 'app' / 'tokens.css'
text = css.read_text(encoding='utf-8')
assert '../../public/fonts/' in text
css.write_text(text.replace('../../public/fonts/', '../fonts/'), encoding='utf-8')

shutil.copy2(src / 'next-env.d.ts', out / 'next-env.d.ts')
(out / 'next.config.mjs').write_text("""/** @type {import('next').NextConfig} */
const config = {
  eslint: { ignoreDuringBuilds: true },
  async headers() {
    return [{
      source: '/:path*',
      headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' }],
    }];
  },
};

export default config;
""", encoding='utf-8')

(out / 'tsconfig.json').write_text(json.dumps({
    'compilerOptions': {
        'lib': ['dom', 'dom.iterable', 'esnext'], 'allowJs': True, 'skipLibCheck': True, 'strict': True,
        'noEmit': True, 'esModuleInterop': True, 'module': 'esnext', 'moduleResolution': 'bundler',
        'resolveJsonModule': True, 'isolatedModules': True, 'jsx': 'preserve', 'incremental': True,
        'plugins': [{'name': 'next'}],
    },
    'include': ['next-env.d.ts', 'app/**/*.ts', 'app/**/*.tsx', '.next/types/**/*.ts'],
    'exclude': ['node_modules'],
}, indent=2), encoding='utf-8')

(out / 'package.json').write_text(json.dumps({
    'name': 'lab-acquisition-hero',
    'private': True,
    'scripts': {'dev': 'next dev', 'build': 'next build', 'start': 'next start'},
    'dependencies': {'next': '14.2.35', 'react': '18.3.1', 'react-dom': '18.3.1', 'gsap': '3.15.0'},
    'devDependencies': {'typescript': '5.9.3', '@types/node': '20.19.41', '@types/react': '18.3.29', '@types/react-dom': '18.3.7'},
    'engines': {'node': '24.x'},
}, indent=2), encoding='utf-8')

(out / '.vercelignore').write_text('node_modules\n.next\n', encoding='utf-8')
size = sum(p.stat().st_size for p in out.rglob('*') if p.is_file())
print(f'{sum(1 for p in out.rglob("*") if p.is_file())} arquivos, {size / 1e6:.1f} MB em {out}')
