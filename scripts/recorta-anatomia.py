"""Recorta as evidências reais da seção 05 (Anatomy of Excellence).

O briefing da seção é explícito: nada de imagem genérica, nada de métrica
inventada, nada de interface fabricada. Toda mídia aqui sai de uma captura
real de um projeto real da Coded by M.

DUAS REGRAS, as mesmas de `recorta-ficha.py`:

1. TODA MÍDIA DE UM PROJETO VEM DA MESMA CAPTURA. O Machado tem duas
   versões capturadas; vale a de 04/12/2026, em `public/lab/hero-exhibition/`.
   Misturar as duas põe dois sites diferentes lado a lado dizendo que são o
   mesmo.
2. TODO RECORTE É UMA SEÇÃO INTEIRA. Cortar no meio de um bloco produz uma
   tira que não se lê. Os limites abaixo foram medidos nos arquivos, não
   estimados.

As três telas do Coded Insights NÃO passam por aqui: elas não são recorte
de captura de site, são capturas do painel em produção
(insights.codedbym.com, 06/12/2026), tiradas com o nome e o domínio do
cliente mascarados no DOM antes do clique. Procedência e regras em
`components/lab/anatomia/dados.ts`, em INSIGHTS_TELAS.

E uma regra nova, desta seção: CADA EVIDÊNCIA DECLARA DE QUE PROJETO É. Os
números de performance são do Machado; a interface de estrutura é da Nord
Arch. Sem a etiqueta, o leitor atribui o número à imagem que está vendo.
"""

from pathlib import Path
from PIL import Image

RAIZ = Path(__file__).resolve().parent.parent
DESTINO = RAIZ / "public/lab/anatomia"

# (origem, data da captura) — a data entra aqui para a regra 1 ficar auditável.
ORIGENS = {
    "nord": (RAIZ / "public/cases/nord-arch/desktop-tall.webp", "11/11/2026"),
    "machado": (RAIZ / "public/lab/hero-exhibition/machado-tall.webp", "04/12/2026"),
}

# (origem, arquivo, (x0, y0, x1, y1) em fração, largura final)
RECORTES = [
    # DESIGN — a interface final da Nord Arch. O hero inteiro: é dele que a
    # estrutura é derivada, então ele tem de caber por completo no quadro.
    ("nord", "nord-interface.webp", (0, 0, 1, 0.13694), 1440),
    # TECNOLOGIA — o site que os números medem.
    #
    # NÃO é o hero. O hero do Machado é escuro (56% quase preto) e, reduzido
    # ao tamanho que a evidência ocupa na coluna, vira um retângulo vazio —
    # uma "evidência" que não mostra nada é pior do que nenhuma. O perfil de
    # luminância da captura dá duas seções claras; esta é a primeira, com os
    # limites medidos no salto de luminância (147→231 na entrada, 255→74 na
    # saída), então o recorte é uma seção inteira e não uma fatia.
    ("machado", "machado-medido.webp", (0, 0.231, 1, 0.363), 1440),
]


def _lum(p):
    return 0.2126 * p[0] + 0.7152 * p[1] + 0.0722 * p[2]


def _medida(arquivo: Path) -> tuple[float, float, float]:
    """Luminância média, fração quase preta e fração de marcas claras.

    A fração clara é o que separa uma tela escura POR DESIGN de um buraco:
    uma tela escura legível tem marcas claras; um buraco não tem nenhuma.
    """
    im = Image.open(arquivo).convert("RGB").resize((160, 160), Image.LANCZOS)
    lums = [_lum(p) for p in im.getdata()]
    n = len(lums)
    return (
        sum(lums) / n,
        sum(1 for x in lums if x < 20) / n,
        sum(1 for x in lums if x > 120) / n,
    )


def recorta():
    DESTINO.mkdir(parents=True, exist_ok=True)
    feitos = []
    for chave, nome, (fx0, fy0, fx1, fy1), largura in RECORTES:
        origem, data = ORIGENS[chave]
        if not origem.exists():
            raise SystemExit(f"origem ausente: {origem}")
        im = Image.open(origem).convert("RGB")
        L, A = im.size
        caixa = (int(fx0 * L), int(fy0 * A), int(fx1 * L), int(fy1 * A))
        corte = im.crop(caixa)
        altura = round(corte.size[1] * largura / corte.size[0])
        corte = corte.resize((largura, altura), Image.LANCZOS)
        saida = DESTINO / nome
        corte.save(saida, "WEBP", quality=88, method=6)
        feitos.append((nome, largura, altura, saida, chave, data))
        print(f"  {nome:<26} {largura}x{altura:<6} {saida.stat().st_size // 1024:>4} KB   {chave} ({data})")
    return feitos


def confere(feitos):
    """Recusa um recorte sem conteúdo. Melhor falhar aqui do que publicar
    um retângulo preto chamado de 'evidência de qualidade técnica'."""
    problemas = []
    for nome, _, _, saida, _, _ in feitos:
        media, preto, claro = _medida(saida)
        print(f"  {nome:<26} lum {media:>6.1f}   preto {preto:>5.1%}   claro {claro:>5.1%}")
        if preto > 0.70 and claro < 0.04:
            problemas.append(f"{nome}: {preto:.0%} quase preto e só {claro:.1%} de marcas claras — é um buraco")
        # O caso que esta guarda deixou passar na primeira volta: o hero do
        # Machado tinha 56% de preto, abaixo do corte acima, e mesmo assim
        # sumia ao ser reduzido para a largura de uma coluna. Evidência não
        # é exibida em tamanho real — o que vale é se ela se lê pequena.
        elif media < 60:
            print(f"    AVISO  {nome}: luminância {media:.0f}. Reduzido a 250px de largura isto")
            print(f"           tende a ler como retângulo vazio. Prefira uma seção clara.")
    if problemas:
        raise SystemExit("RECORTES RECUSADOS:\n  " + "\n  ".join(problemas))


if __name__ == "__main__":
    print("Recortando:")
    feitos = recorta()
    print("\nConferindo:")
    confere(feitos)
    print("\nOK. Declare estas medidas em components/lab/anatomia/dados.ts.")
