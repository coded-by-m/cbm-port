"""Seção 01, a cena da hero — passo 1: limpar a referência.

A cena é uma imagem que o Matheus gerou (referencia.jpg, 2720×1530) já com o
layout inteiro desenhado por cima: título, botões, etiqueta, contador, fios,
texto em pé, e uma maçã no monitor. Nada disso pode ir para o site: o texto
é HTML e a marca alheia não entra. Este passo apaga tudo e devolve só a cena
(limpa.png, ao lado), que o passo 2 (telas.py) usa.

Como: cada elemento vira máscara (letra por limiar, botão por retângulo) e
a máscara é preenchida resolvendo Laplace a partir da borda — onde o fundo é
riscado (piso, metal escovado) as ligações seguem a direção do risco.

  python scripts/hero-cena/limpar.py
"""
import os
import numpy as np, cv2
from scipy import sparse
from scipy.sparse.linalg import factorized

AQUI = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(AQUI, 'referencia.jpg')
k = 2720/2576
D = lambda *v: tuple(int(round(x*k)) for x in v)

bgr = cv2.imread(SRC).astype(np.float32)/255
H, W = bgr.shape[:2]
# O cabeçalho da referência é um véu de 41% por cima da cena: desfaz.
VEU_S = np.array([0.5921, 0.5894, 0.5901], np.float32)
VEU_I = np.array([13.157, 11.119, 9.376], np.float32)/255
bgr[:123] = np.clip((bgr[:123] - VEU_I)/VEU_S, 0, 1)
mx = bgr.max(axis=2)
hw = np.ones((H, W), np.float32)   # peso das ligações horizontais
vw = np.ones((H, W), np.float32)   # peso das ligações verticais
dw = np.zeros((H, W), np.float32)  # peso das ligações na diagonal '/'
mask = np.zeros((H, W), bool)
wall = np.zeros((H, W), bool)

def tophat(rect, kern, thr=0.055, dil=4):
    x0, y0, x1, y1 = D(*rect)
    pad = kern
    a = mx[max(0,y0-pad):y1+pad, max(0,x0-pad):x1+pad]
    se = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (kern, kern))
    th = a - cv2.morphologyEx(a, cv2.MORPH_OPEN, se)
    m = (th > thr).astype(np.uint8)
    m = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2*dil+1, 2*dil+1)))
    full = np.zeros((H, W), bool)
    full[max(0,y0-pad):y1+pad, max(0,x0-pad):x1+pad] = m.astype(bool)
    box = np.zeros((H, W), bool); box[y0:y1, x0:x1] = True
    mask[full & box] = True

def rect(r):
    x0, y0, x1, y1 = D(*r); mask[y0:y1, x0:x1] = True

# texto claro sobre fundo liso
tophat((136, 34, 336, 86), 25)            # "Coded by M"
rect((90, 34, 136, 84))                   # símbolo
tophat((1088, 220, 1736, 334), 17)        # subtítulo
tophat((86, 532, 1100, 752), 71, dil=5)   # título
tophat((471, 792, 805, 883), 17)          # botão de contorno
tophat((86, 891, 452, 950), 17)           # nota
tophat((528, 893, 747, 927), 17)          # ver investimento
tophat((88, 1300, 268, 1384), 51, thr=0.04, dil=5)  # contador
tophat((2494, 216, 2538, 814), 15, thr=0.07, dil=2) # texto em pé
x0, y0, x1, y1 = D(2494, 216, 2538, 814); hw[y0:y1, x0:x1] = 0.02; vw[y0:y1, x0:x1] = 0.02; dw[y0:y1, x0:x1] = 1
# áreas cheias
rect((2112, 21, 2437, 97))                # ação do cabeçalho
rect((91, 794, 467, 881))                 # ação primária
rect((1752, 984, 1810, 1050))             # maçã
cv2.circle(M := np.zeros((H, W), np.uint8), D(2518, 1392), int(38*k), 1, -1); mask |= M.astype(bool)

# fios: acha a linha exata e mascara uma faixa fina
def fio_h(yd, span=8):
    y = int(yd*k); a = mx[y-span:y+span, 200:2400]
    prof = (a - cv2.GaussianBlur(a, (0,0), 6)).mean(axis=1)
    yy = y - span + int(np.argmax(prof)); print('fio h', yy, prof.max())
    mask[yy-2:yy+4, :] = True
def fio_v(xd, span=8):
    x = int(xd*k); a = mx[150:1400, x-span:x+span]
    prof = (a - cv2.GaussianBlur(a, (0,0), 6)).mean(axis=0)
    xx = x - span + int(np.argmax(prof)); print('fio v', xx, prof.max())
    mask[:, xx-3:xx+3] = True
fio_h(117); fio_v(2459)

# etiqueta: caixa inteira; a borda da esquerda e a de baixo não contam
tx0, ty0, tx1, ty1 = 1158, 1284, 1545, 1395
mask[ty0:ty1, tx0:tx1] = True
vw[ty0:ty1, tx0:tx1] = 0.02
wall[ty0-2:ty1+6, tx0-6:tx0] = True
wall[ty1:ty1+6, tx0-6:tx1+2] = True
wall &= ~mask

# ── preenchimento harmônico (Laplace) ────────────────────────────────────
idx = -np.ones((H, W), np.int64)
ys, xs = np.nonzero(mask); n = len(ys); idx[ys, xs] = np.arange(n)
print('pixels a preencher:', n)
rows, cols, vals = [], [], []
diag = np.zeros(n); rhs = np.zeros((n, 3))
for dy, dx in ((1,0),(-1,0),(0,1),(0,-1),(1,-1),(-1,1)):
    ny, nx = ys+dy, xs+dx
    ok = (ny >= 0) & (ny < H) & (nx >= 0) & (nx < W)
    nyc, nxc = np.clip(ny, 0, H-1), np.clip(nx, 0, W-1)
    wmap = dw if dy*dx != 0 else (vw if dx == 0 else hw)
    w = np.minimum(wmap[ys, xs], wmap[nyc, nxc]).astype(np.float64)
    unk = ok & mask[nyc, nxc]
    kn = ok & ~mask[nyc, nxc] & ~wall[nyc, nxc]
    diag += (unk + kn)*w
    r = np.nonzero(unk)[0]
    rows.append(r); cols.append(idx[nyc[r], nxc[r]]); vals.append(-w[r])
    r = np.nonzero(kn)[0]
    rhs[r] += bgr[nyc[r], nxc[r]]*w[r, None]
diag[diag == 0] = 1
A = sparse.csc_matrix((np.concatenate(vals + [diag]),
                       (np.concatenate(rows + [np.arange(n)]), np.concatenate(cols + [np.arange(n)]))), shape=(n, n))
solve = factorized(A)
out = bgr.copy()
for c in range(3):
    out[ys, xs, c] = solve(rhs[:, c])

# ── alisa o entorno das letras na área lisa (halo escuro que sobra) ──────
liso = np.zeros((H, W), np.uint8)
for r in ((80, 20, 345, 100), (1080, 210, 1745, 345), (70, 515, 1105, 770), (70, 780, 815, 960), (75, 1290, 280, 1395), (2100, 10, 2450, 108)):
    x0, y0, x1, y1 = D(*r); liso[max(0,y0):y1, max(0,x0):x1] = 1
zona = cv2.dilate(mask.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (41, 41))) & liso
zona = cv2.GaussianBlur(zona.astype(np.float32), (0,0), 12)[..., None]
out = out*(1-zona) + cv2.GaussianBlur(out, (0,0), 16)*zona
mask_grao = np.maximum(mask.astype(np.float32), zona[..., 0])

# ── grão: o preenchimento sai liso demais; devolve o ruído da vizinhança ──
hp = bgr - cv2.GaussianBlur(bgr, (0,0), 1.5)
kw = (~cv2.dilate(mask.astype(np.uint8), np.ones((25,25),np.uint8)).astype(bool)).astype(np.float32)
num = cv2.GaussianBlur((hp**2).mean(axis=2)*kw, (0,0), 25); den = cv2.GaussianBlur(kw, (0,0), 25)
sd = np.sqrt(num/np.maximum(den, 1e-4)); sd = np.minimum(sd, 0.008)
rng = np.random.default_rng(7)
noise = cv2.GaussianBlur(rng.standard_normal((H, W)).astype(np.float32), (0,0), 0.8)
noise /= noise.std()
x0, y0, x1, y1 = D(1740, 972, 1822, 1062); mask_grao[y0:y1, x0:x1] = 0   # o queixo do monitor é liso
soft = cv2.GaussianBlur(mask_grao, (0,0), 1.2)
out += (noise*sd*soft)[..., None]
out = np.clip(out, 0, 1)
cv2.imwrite(os.path.join(AQUI, 'limpa.png'), (out*255+0.5).astype(np.uint8))
