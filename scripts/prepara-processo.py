#!/usr/bin/env python3
"""
Prepara a fotografia da seção 06 — Nosso Processo.

AS QUATRO IMAGENS SÃO CONCEITUAIS E PROVISÓRIAS. Foram geradas
(gpt-image-2.5-flare, via Figma, 06/12/2026) porque o estúdio ainda não tem
fotografia própria destas quatro etapas e o briefing veda screenshot de site
como imagem principal. Elas NÃO são registro do escritório, do método nem de
nenhum projeto: são uma direção fotográfica em pé, para o playground, até que
a fotografia real entre no lugar.

A seção declara isso em letra miúda, e a legenda sai junto com as fotos no dia
em que elas forem substituídas. Enquanto estiverem aqui, a legenda fica.

O que as quatro compartilham, e é o que precisa sobreviver a uma troca:
preto e branco puro, contraste alto, uma única fonte de luz dura e direcional,
sem luz de preenchimento, sombra esmagada tomando a maior parte do quadro,
superfícies foscas, enquadramento arquitetônico com o assunto cortado pela
borda, e nenhuma pessoa, texto legível ou marca.

Proporções: as verticais em 4:5 e as horizontais em 16:9, exatamente como o
grid da seção pede. O gerador já devolveu nessas proporções; aqui não se
recorta nada — só se garante o cinza puro e se converte para WebP.

Entrada:  `.processo-raw/` (PNGs crus, fora do versionamento)
Saída:    `public/lab/processo/`

Uso:  python scripts/prepara-processo.py
"""

from pathlib import Path

from PIL import Image

RAIZ = Path(__file__).resolve().parent.parent
CRU = RAIZ / ".processo-raw"
SAIDA = RAIZ / "public/lab/processo"

# (arquivo cru, arquivo final, largura, altura)
#
# As medidas são as do gerador, não uma escolha minha: conferir que elas
# batem com o que a seção declara em `dados.ts` é metade do valor deste
# script. Se o gerador devolver outra coisa, o assert abaixo acusa.
PECAS = [
    ("01-entendemos.png", "01-entendemos.webp", 1024, 1280),
    ("02-projetamos.png", "02-projetamos.webp", 1536, 864),
    ("03-construimos.png", "03-construimos.webp", 1536, 864),
    ("04-publicamos.png", "04-publicamos.webp", 1024, 1280),
]


def main() -> None:
    SAIDA.mkdir(parents=True, exist_ok=True)
    if not CRU.exists():
        raise SystemExit(f"Falta {CRU} com os PNGs crus. Veja o cabeçalho.")

    for origem, destino, w, h in PECAS:
        im = Image.open(CRU / origem)
        if im.size != (w, h):
            raise SystemExit(f"{origem}: esperava {w}x{h}, veio {im.size}.")

        # `L` e de volta para `RGB`: o briefing pede preto e branco, e o
        # gerador às vezes deixa um resto de dominante. Melhor matar aqui
        # do que confiar num filtro CSS que o navegador pode não aplicar.
        cinza = im.convert("L")
        extremos = cinza.getextrema()
        if extremos[1] - extremos[0] < 200:
            raise SystemExit(
                f"{origem}: faixa tonal de {extremos[0]} a {extremos[1]} — "
                "contraste baixo demais para esta seção."
            )

        # Sombra esmagada é a direção; retângulo preto não é. A primeira
        # versão da 03 saiu com média 17 e 2% de pixels claros: na página
        # ela virava um vazio, e um vazio não prova etapa nenhuma. Estes
        # dois pisos são o que separa "noturna" de "apagada" — e é por isso
        # que o roteiro falha em vez de salvar o arquivo.
        histograma = cinza.histogram()
        total = sum(histograma)
        media = sum(i * n for i, n in enumerate(histograma)) / total
        claros = sum(histograma[129:]) / total
        if media < 28 or claros < 0.06:
            raise SystemExit(
                f"{origem}: média {media:.1f} e {claros:.1%} de pixels claros — "
                "escura demais, o assunto some no tamanho da página."
            )

        cinza.convert("RGB").save(SAIDA / destino, "WEBP", quality=84, method=6)
        kb = (SAIDA / destino).stat().st_size / 1024
        print(
            f"  {destino:22s} {w}x{h}  faixa {extremos[0]}–{extremos[1]}  "
            f"média {media:4.1f}  claros {claros:4.1%}  {kb:5.0f} KB"
        )


if __name__ == "__main__":
    main()
