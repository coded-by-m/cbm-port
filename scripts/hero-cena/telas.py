"""Seção 01, a cena da hero — passo 2: montar a cena e as telas.

Entra a cena limpa (limpa.png, de limpar.py) e o celular renderizado
(celular.png + celular.json, de celular.py). Sai:

  scripts/hero-cena/cena-mestre.webp  (as variantes servidas: variantes.py)
      a cena com o celular pousado no piso (sombra e reflexo) e o primeiro
      projeto já pintado nas duas telas
  public/cases/<pasta>/hero-tela(.webp|@1.5x.webp|@2x.webp)  e  hero-tela-cor(...)
      o site no monitor: P&B que deixa passar o vermelho / a cor do site
  public/cases/<pasta>/hero-cel(.webp|@2x.webp)   e  hero-cel-cor(...)
      o site no celular, idem

Cada recorte tem o tamanho da caixa que envolve a tela (as CAIXAs impressas no
fim são as porcentagens usadas em hero-cena.module.css) e alfa na borda. O
recorte do monitor já vem furado onde o celular passa na frente dele.

  python scripts/hero-cena/limpar.py
  blender -b --python scripts/hero-cena/celular.py
  python scripts/hero-cena/telas.py
"""
import sys, json, os
import numpy as np, cv2
from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__))
PUBLIC = os.path.join(AQUI, '..', '..', 'public')
# Os três projetos principais, na ordem de BOBINA (data/projetos.ts), que é a
# de CURADOS em components/lab/vitrine/data.ts. O primeiro vai pintado na cena.
PASTAS = ['nord-arch', 'machado', 'stige']
if len(sys.argv) > 1: PASTAS = sys.argv[1].split(',')
# Quadros que terminam com o começo da seção seguinte: corta a sobra (linhas de 1800).
CORTE = {'mj-engenharia': 1770}
SS = 2                                  # superamostragem
W, H = 2720, 1530

def srgb2lin(a): return np.where(a <= 0.04045, a/12.92, ((a+0.055)/1.055)**2.4)
def lin2srgb(a): return np.where(a <= 0.0031308, a*12.92, 1.055*np.power(np.maximum(a, 0), 1/2.4)-0.055)

def tom(bgr):
    """P&B que deixa passar o vermelho (a cor da hero)."""
    hsv = cv2.cvtColor(bgr, cv2.COLOR_BGR2HSV)          # float: H em 0..360, S e V em 0..1
    h, s_ = hsv[..., 0], hsv[..., 1]
    d = np.minimum(h, 360-h)
    k = np.clip((30-d)/14, 0, 1) * np.clip((s_-0.30)/0.25, 0, 1)
    k = (k*k*(3-2*k))[..., None]
    g = cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY)[..., None]
    return g*(1-k) + bgr*k

def reflexo(w, h, b0, b1, forca0):
    """O reflexo de luz no vidro: uma cunha clara no alto, à esquerda. A
    diagonal que a fecha vai de u=b0 no alto até a borda esquerda em v=b0/b1."""
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    u, v = xx/w, yy/h
    dentro = np.clip((b0 - b1*v - u)/0.012, 0, 1)
    forca = 0.030 + forca0*(1-v)**1.25
    forca *= 0.82 + 0.18*(1-u/b0).clip(0, 1)
    geral = 0.012*(1-v)                                   # véu leve no resto do vidro
    return (dentro*forca + geral)[..., None]


class Tela:
    """Uma tela da cena: o quadrilátero, a caixa que o envolve e como pintar nela."""

    def __init__(self, quad, raio=0.0, cunha=(0.462, 0.254, 0.150), furo=False):
        self.q = np.array(quad, np.float32)
        self.x0, self.y0 = (np.floor(self.q.min(axis=0)).astype(int) - 2)
        self.x1, self.y1 = (np.ceil(self.q.max(axis=0)).astype(int) + 2)
        self.bw, self.bh = int(self.x1-self.x0), int(self.y1-self.y0)
        self.raio, self.cunha, self.furo = raio, cunha, furo
        self.caixa = [round(float(v), 4) for v in (self.x0/W*100, self.y0/H*100, self.bw/W*100, self.bh/H*100)]
        self.corta = None                                  # alfa de quem passa na frente (px da cena)

    def pintar(self, bgr, variante):
        """bgr float 0..1 → recorte BGRA da caixa, em SS×."""
        a = tom(bgr) if variante == 'tom' else bgr.copy()
        h, w = a.shape[:2]
        lin = srgb2lin(a)
        yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
        u, v = xx/w-0.5, yy/h-0.5
        queda = 1 - 0.10*(u*u*2.4 + v*v*2.0)[..., None]   # queda de brilho nas bordas
        lin = lin*queda*(0.80 if variante == 'tom' else 0.88)
        lin = 1 - (1-lin)*(1-srgb2lin(reflexo(w, h, *self.cunha)))   # o reflexo soma por cima
        a = lin2srgb(np.clip(lin, 0, 1)).astype(np.float32)
        # a máscara nasce no espaço da captura: cantos redondos e, no celular, o furo da câmera
        m = np.zeros((h, w), np.uint8)
        r = int(round(self.raio*w))
        if r > 0:
            cv2.rectangle(m, (r, 0), (w-1-r, h-1), 255, -1); cv2.rectangle(m, (0, r), (w-1, h-1-r), 255, -1)
            for cx, cy in ((r, r), (w-1-r, r), (r, h-1-r), (w-1-r, h-1-r)): cv2.circle(m, (cx, cy), r, 255, -1, cv2.LINE_AA)
        else:
            m[:] = 255
        if self.furo:
            cv2.circle(a, (w//2, int(0.066*w)), int(0.024*w), (0.006, 0.006, 0.006), -1, cv2.LINE_AA)
        a = np.dstack([a, m.astype(np.float32)/255])
        dst = (self.q - np.array([self.x0, self.y0], np.float32))*SS
        M = cv2.getPerspectiveTransform(np.array([[0, 0], [w, 0], [w, h], [0, h]], np.float32), dst)
        alvo_w = int(self.bw*SS*1.15)                      # reduz antes de deformar
        if w > alvo_w:
            f = alvo_w/w
            a = cv2.resize(a, (alvo_w, int(round(h*f))), interpolation=cv2.INTER_AREA)
            M = M @ np.diag([1/f, 1/f, 1]).astype(np.float64)
        # a cor estica na borda (para não vazar preto no contorno); o alfa não
        cor = cv2.warpPerspective(a[..., :3], M, (self.bw*SS, self.bh*SS), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        M2 = np.diag([2.0, 2.0, 1.0]) @ M                  # o alfa em 2× e reduzido: borda limpa
        alfa = cv2.warpPerspective(a[..., 3], M2, (self.bw*SS*2, self.bh*SS*2), flags=cv2.INTER_LINEAR,
                                   borderMode=cv2.BORDER_CONSTANT, borderValue=0)
        alfa = cv2.resize(alfa, (self.bw*SS, self.bh*SS), interpolation=cv2.INTER_AREA)
        if self.corta is not None:
            c = cv2.resize(self.corta[self.y0:self.y1, self.x0:self.x1], (self.bw*SS, self.bh*SS), interpolation=cv2.INTER_LINEAR)
            alfa = alfa*(1-c)
        return np.dstack([cor, alfa])

    def pousar(self, cena, recorte):
        t = cv2.resize(recorte, (self.bw, self.bh), interpolation=cv2.INTER_AREA)
        al = t[..., 3:4]
        cena[self.y0:self.y1, self.x0:self.x1] = cena[self.y0:self.y1, self.x0:self.x1]*(1-al) + t[..., :3]*al


def webp(bgr_ou_bgra, caminho, largura, q):
    a = (np.clip(bgr_ou_bgra, 0, 1)*255+0.5).astype(np.uint8)
    modo = 'RGBA' if a.shape[2] == 4 else 'RGB'
    im = Image.fromarray(cv2.cvtColor(a, cv2.COLOR_BGRA2RGBA if modo == 'RGBA' else cv2.COLOR_BGR2RGB), modo)
    if im.width != largura:
        im = im.resize((largura, round(im.height*largura/im.width)), Image.LANCZOS)
    im.save(caminho, 'WEBP', quality=q, method=6)
    return os.path.getsize(caminho)


# ── a cena: limpa + celular (sombra, reflexo, aparelho) ──────────────────
cena = cv2.imread(os.path.join(AQUI, 'limpa.png')).astype(np.float32)/255
cel = cv2.imread(os.path.join(AQUI, 'celular.png'), cv2.IMREAD_UNCHANGED).astype(np.float32)/255
info = json.load(open(os.path.join(AQUI, 'celular.json')))
cel_a = cel[..., 3]
base = info['base_y']
PISO_FIM = 1391                                            # a quina da frente do piso
linha = np.nonzero(cel_a[int(base)-6] > 0.5)[0]
xa, xb = int(linha.min()), int(linha.max())

sombra = np.zeros((H, W), np.float32)
cv2.ellipse(sombra, ((xa+xb)//2, int(base)+4), (int((xb-xa)*0.56), 10), 0, 0, 360, 0.62, -1, cv2.LINE_AA)
sombra = cv2.GaussianBlur(sombra, (0, 0), 7)
cv2.ellipse(sombra2 := np.zeros((H, W), np.float32), ((xa+xb)//2, int(base)+1), (int((xb-xa)*0.50), 3), 0, 0, 360, 0.7, -1, cv2.LINE_AA)
sombra = np.maximum(sombra, cv2.GaussianBlur(sombra2, (0, 0), 2))
sombra[PISO_FIM:] = 0
cena *= (1-sombra)[..., None]

# o reflexo no piso: o aparelho espelhado na linha da base, curto e apagando
b = int(round(base))
alto = PISO_FIM - b
esp = cel[b-alto:b][::-1]
desv = (0.20*(1-np.arange(alto)/alto))[:, None]
esp_a = cv2.GaussianBlur(esp[..., 3]*desv, (0, 0), 2.2, sigmaY=1.0)[..., None]
esp_c = cv2.GaussianBlur(esp[..., :3], (0, 0), 2.2, sigmaY=1.0)
cena[b:PISO_FIM] = cena[b:PISO_FIM]*(1-esp_a) + esp_c*esp_a
cena = cena*(1-cel_a[..., None]) + cel[..., :3]*cel_a[..., None]

MONITOR = Tela(json.load(open(os.path.join(AQUI, 'tela.json'))))
MONITOR.corta = cel_a
# sem furo de câmera: as capturas não têm barra de status e ele cairia em cima do logo do site
CELULAR = Tela(info['tela'], raio=info['raio'], cunha=(0.86, 1.10, 0.120))

total = 0
for i, pasta in enumerate(PASTAS):
    for tela, fonte, nome in ((MONITOR, 'desktop-top@2x.webp', 'hero-tela'), (CELULAR, 'mobile-top@2x.webp', 'hero-cel')):
        src = cv2.imread(os.path.join(PUBLIC, 'cases', pasta, fonte)).astype(np.float32)/255
        if tela is MONITOR and pasta in CORTE: src = src[:CORTE[pasta]]
        for variante, sufixo in (('tom', ''), ('cor', '-cor')):
            t = tela.pintar(src, variante)
            destino = os.path.join(PUBLIC, 'cases', pasta, nome + sufixo)
            # monitor: 1,5× e 0,75× da cena; celular (pequeno): 2× e 1×
            grande, pequeno = (tela.bw*3//2, tela.bw*3//4) if tela is MONITOR else (tela.bw*2, tela.bw)
            total += webp(t, destino + '@2x.webp', grande, 82)
            total += webp(t, destino + '.webp', pequeno, 82)
            # monitor: o degrau do meio (1,125× da cena), para o celular de
            # densidade 3 não baixar o de 1,5× (Final Production Pass)
            if tela is MONITOR:
                total += webp(t, destino + '@1.5x.webp', tela.bw*9//8, 82)
            if i == 0 and variante == 'tom':
                tela.pousar(cena, t)
    print(pasta)

# A cena vai para o mestre (fora de public/); as variantes que o <picture>
# serve saem de `variantes.py` (2026-12-11): rodar ele em seguida.
kb = webp(cena, os.path.join(AQUI, 'cena-mestre.webp'), 2720, 90)
print('cena-mestre.webp', kb//1024, 'KB  ->  agora rode variantes.py')
print('telas:', total//1024, 'KB no total')
print('MONITOR  caixa (left, top, width, height em %):', MONITOR.caixa, '| recortes', MONITOR.bw*3//2, 'e', MONITOR.bw*3//4, 'px, proporção', MONITOR.bw, '/', MONITOR.bh)
print('CELULAR  caixa (left, top, width, height em %):', CELULAR.caixa, '| recortes', CELULAR.bw*2, 'e', CELULAR.bw, 'px, proporção', CELULAR.bw, '/', CELULAR.bh)
