#!/usr/bin/env python3
"""
Gera os fragmentos da alternativa C ("Mosaico") da seção de projetos.

Entrada: as capturas reais em `public/cases/*` e `public/lab/exposicao/*`.
Saída:   `public/lab/exposicao/mosaico/*.webp`.

Recortar é enquadrar. Nenhum quadro é redesenhado, recolorido ou recomposto —
o que sai daqui é um pedaço do site do cliente como ele foi entregue.

Duas regras que custaram uma rodada inteira de retrabalho:

1. NENHUM RECORTE CORTA TEXTO DA INTERFACE PELO MEIO. Seis dos treze primeiros
   cortavam ("ANÇA DE / COLOCA A / FORMA"), e isso lê como defeito, não como
   enquadramento. Para escolher as coordenadas, gere a captura com uma grade
   percentual por cima e leia os números antes de decidir.

2. PEÇA QUASE TODA PRETA NÃO É PEÇA. `gallery-3` tem luminância média 9 em 255:
   vira um buraco na parede. Antes de aceitar um recorte, confira a média — e
   desconfie de qualquer coisa abaixo de ~25 que não seja fotografia noturna
   com assunto iluminado (a `m-media` tem 11 de média, mas o caminhão está
   todo aceso: aí funciona).

Uso:  python scripts/recorta-mosaico.py
"""

from pathlib import Path

from PIL import Image

RAIZ = Path(__file__).resolve().parent.parent
SAIDA = RAIZ / "public/lab/exposicao/mosaico"
CASES = RAIZ / "public/cases"
LAB = RAIZ / "public/lab/exposicao"


def recorta(
    origem: Path,
    destino: str,
    caixa: tuple[float, float, float, float],
    largura: int,
    aspecto: float | None = None,
) -> None:
    """`caixa` em fração (x0, y0, x1, y1) da origem; `largura` em px na saída.

    Com `aspecto`, o `y1` da caixa é ignorado e o corte desce só até onde for
    preciso para a peça sair naquela proporção. É o que mantém os celulares na
    mesma altura na parede — e o que garante que o aspecto do arquivo seja
    exatamente o declarado em `pecas.ts`. Qualquer diferença entre os dois faz
    o `object-fit: cover` comer as bordas da captura.
    """
    im = Image.open(origem).convert("RGB")
    w, h = im.size
    x0, y0, x1, y1 = caixa
    if aspecto:
        y1 = min(1.0, y0 + ((x1 - x0) * w / aspecto) / h)
    im = im.crop((round(x0 * w), round(y0 * h), round(x1 * w), round(y1 * h)))
    alt = round(im.height * largura / im.width)
    im = im.resize((largura, alt), Image.LANCZOS)
    im.save(SAIDA / destino, "WEBP", quality=87, method=6)

    amostra = im.resize((48, 48), Image.LANCZOS)
    lums = [sum(p) / 3 for p in amostra.getdata()]
    media = sum(lums) / len(lums)
    aviso = "  <- ESCURA DEMAIS?" if media < 25 else ""
    print(f"  {destino:24s} {largura}x{alt}  a={largura / alt:.3f}  lum={media:5.1f}{aviso}")


# (origem, destino, caixa, largura[, aspecto]) — ordem igual à de `pecas.ts`.
PECAS = [
    # --- Machado: 10 das 20 colunas da parede ---
    (CASES / "machado/hero-1.webp", "m-home.webp", (0, 0, 1, 1), 1100),
    (LAB / "machado-mobile.webp", "m-mobile.webp", (0, 0, 1, 1), 720, 0.62),
    (CASES / "machado/hero-2.webp", "m-feito.webp", (0, 0, 0.56, 1), 720),
    # título + parágrafo + "01 ROBUSTEZ" inteiros; para em 52% porque o "02"
    # começa em 53,8% e em 80% porque o "03" começa em 87,6%.
    (CASES / "machado/section-01.webp", "m-diferenciais.webp", (0.10, 0.155, 0.52, 0.80), 800),
    # só o caminhão: a moldura não pega nenhum texto, então não há o que cortar.
    (CASES / "machado/gallery-3.webp", "m-media.webp", (0.34, 0.10, 1.0, 0.97), 900),
    # 0.2267 é onde a faixa clara do topo termina — medido, não chutado.
    (CASES / "machado/hero-3.webp", "m-leve.webp", (0, 0.2267, 1, 1.0), 1100),
    (CASES / "machado/section-02.webp", "m-nota.webp", (0.555, 0.485, 0.905, 0.725), 1000),
    # --- Nord: 6 das 20 ---
    (CASES / "nord-arch/hero-1.webp", "n-home.webp", (0, 0, 1, 1), 1100),
    (CASES / "nord-arch/hero-2.webp", "n-fotografia.webp", (0.02, 0.22, 0.98, 0.86), 1100),
    (CASES / "nord-arch/section-03.webp", "n-doze.webp", (0.045, 0.12, 0.42, 0.93), 760),
    (CASES / "nord-arch/section-01.webp", "n-lugar.webp", (0.615, 0.40, 0.955, 0.865), 820),
    # --- Zion: 4 das 20. Tudo sai da ÚNICA captura que existe do site. ---
    (LAB / "zion-home.webp", "z-foto.webp", (0.390, 0.096, 0.993, 0.880), 1000),
    (LAB / "zion-home.webp", "z-tipo.webp", (0.015, 0.090, 0.375, 0.860), 720),
    (LAB / "zion-mobile-poster.webp", "z-mobile.webp", (0, 0, 1, 1), 720, 0.62),
]

# Enquadramentos prontos que ficaram de fora só pela conta de colunas (a parede
# fecha em 20). Se a direção C for escolhida e a Nord ganhar mais espaço, estes
# três entram sem precisar de captura nova.
RESERVA = [
    (CASES / "nord-arch/hero-3.webp", "n-marcenaria.webp", (0.025, 0.12, 0.99, 0.94), 1200),
    (LAB / "nord-mobile.webp", "n-mobile.webp", (0, 0, 1, 1), 720, 0.62),
    (LAB / "machado-painel-leve.webp", "m-painel.webp", (0, 0, 1, 1), 720),
]


def confere_declaracao() -> None:
    """O `width`/`height` de `pecas.ts` TEM de bater com o arquivo.

    É daí que sai o `aspect-ratio` da moldura. Um pixel de diferença e o
    `object-fit: cover` começa a comer a borda da captura — silenciosamente,
    que é o pior jeito de um bug desses aparecer.
    """
    import re

    fonte = (RAIZ / "components/lab/exposicao/mosaico/pecas.ts").read_text(encoding="utf-8")
    padrao = (
        r"src: `\$\{P\}/([a-z-]+)\.webp`,\s*"
        r"width: (\d+),\s*"
        r"height: (\d+),"
    )
    declarado = re.findall(padrao, fonte)
    erros = []
    for nome, w, h in declarado:
        arq = SAIDA / f"{nome}.webp"
        if not arq.exists():
            erros.append(f"{nome}: declarado em pecas.ts mas não existe em {SAIDA.name}/")
            continue
        im = Image.open(arq)
        if (im.width, im.height) != (int(w), int(h)):
            erros.append(f"{nome}: pecas.ts diz {w}x{h}, arquivo é {im.width}x{im.height}")
    if erros:
        print("\nDIVERGÊNCIA entre pecas.ts e os arquivos:")
        for e in erros:
            print(f"  {e}")
        raise SystemExit(1)
    print(f"\npecas.ts confere com os {len(declarado)} arquivos.")


def main() -> None:
    SAIDA.mkdir(parents=True, exist_ok=True)
    print(f"Parede ({len(PECAS)} peças) -> {SAIDA}")
    for peca in PECAS:
        recorta(*peca)
    confere_declaracao()
    print("\nReserva (não entra na parede; descomente a chamada abaixo para gerar):")
    for peca in RESERVA:
        print(f"  {peca[1]}")
    # for peca in RESERVA:
    #     recorta(*peca)


if __name__ == "__main__":
    main()
