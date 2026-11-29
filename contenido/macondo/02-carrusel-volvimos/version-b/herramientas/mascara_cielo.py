"""Separa el cielo de la ciudad (montañas, edificios, Cristo Rey, árboles) en la foto de Cali.

Salida: assets/hd/mascara-ciudad.png (blanco = ciudad, negro = cielo), al tamaño de la foto reescalada.
El texto que va "detrás de la ciudad" se multiplica por (1 - mascara) en el montaje.
"""
from pathlib import Path
import cv2
import numpy as np

RAIZ = Path(__file__).resolve().parent.parent
img = cv2.imread(str(RAIZ / 'assets/originales/cali-atardecer.webp'))
h, w = img.shape[:2]

# GrabCut: arriba es cielo seguro, abajo ciudad segura; en medio lo decide el algoritmo
m = np.full((h, w), cv2.GC_PR_BGD, np.uint8)
m[:110] = cv2.GC_BGD
hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
v = hsv[..., 2].astype(int)
s = hsv[..., 1].astype(int)
# Zonas oscuras/verdes (montaña, árboles) por debajo del horizonte → ciudad probable/segura
verde = (hsv[..., 0] > 25) & (hsv[..., 0] < 95) & (s > 60)
m[(verde) & (np.arange(h)[:, None] > 200)] = cv2.GC_PR_FGD
m[440:] = cv2.GC_FGD
bgd, fgd = np.zeros((1, 65), np.float64), np.zeros((1, 65), np.float64)
cv2.grabCut(img, m, None, bgd, fgd, 8, cv2.GC_INIT_WITH_MASK)
ciudad = np.where((m == cv2.GC_FGD) | (m == cv2.GC_PR_FGD), 255, 0).astype(np.uint8)
# Limpieza: quitar islas sueltas en el cielo y huecos en la ciudad
n, etq, st, _ = cv2.connectedComponentsWithStats(ciudad, 8)
for i in range(1, n):
    if st[i, cv2.CC_STAT_AREA] < 60:
        ciudad[etq == i] = 0
inv = 255 - ciudad
n, etq, st, _ = cv2.connectedComponentsWithStats(inv, 8)
for i in range(1, n):
    if st[i, cv2.CC_STAT_AREA] < 400 and st[i, cv2.CC_STAT_TOP] > 150:
        ciudad[etq == i] = 255
# Línea del horizonte por columna: montañas (oscuras) y edificios blancos que GrabCut confunde con cielo
yy = np.arange(h)[:, None]
desvio = (v < 150) | ((s < 75) & (yy > 240))
xx = np.arange(w)[None, :]
desvio &= ~((xx > 230) & (xx < 345) & (yy < 372) & (v > 150))   # el sol: brillante y poco saturado, pero es cielo
seguido = desvio[:-2] & desvio[1:-1] & desvio[2:]
seguido[:150] = False
horizonte = np.where(seguido.any(0), seguido.argmax(0), h)
horizonte = np.minimum(horizonte, 445)
debajo = (yy >= horizonte[None, :]).astype(np.uint8) * 255
ciudad = np.maximum(ciudad, debajo)
cv2.imwrite(str(RAIZ / 'capas/mascara-ciudad-baja.png'), ciudad)

# Afinar el borde a alta resolución con un filtro guiado por la foto reescalada
hd_path = RAIZ / 'assets/hd/cali-atardecer-x3.png'
if hd_path.exists():
    hd = cv2.imread(str(hd_path))
    H, W = hd.shape[:2]
    grande = cv2.resize(ciudad, (W, H), interpolation=cv2.INTER_LINEAR).astype(np.float32) / 255
    guia = cv2.cvtColor(hd, cv2.COLOR_BGR2GRAY).astype(np.float32) / 255
    fino = cv2.ximgproc.guidedFilter(guia, grande, 6, 1e-3)
    cv2.imwrite(str(RAIZ / 'assets/hd/mascara-ciudad.png'), (np.clip(fino, 0, 1) * 255).astype(np.uint8))
    print('máscara HD', W, H)
print('máscara baja lista')
