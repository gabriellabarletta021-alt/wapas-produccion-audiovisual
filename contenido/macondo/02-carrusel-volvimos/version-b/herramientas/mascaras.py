"""Máscaras cielo / primer plano para cada foto (blanco = ciudad o montaña, negro = cielo).

Uso: python3 mascaras.py
Salida: capas/mascara-<foto>.png al tamaño de la foto original.
"""
from pathlib import Path
import cv2
import numpy as np
from scipy import ndimage

RAIZ = Path(__file__).resolve().parent.parent


def limpiar(m, min_isla=25):
    n, etq, st, _ = cv2.connectedComponentsWithStats(m.astype(np.uint8), 8)
    out = np.zeros_like(m, bool)
    for i in range(1, n):
        if st[i, cv2.CC_STAT_AREA] >= min_isla:
            out |= etq == i
    return out


def horizonte(fg, sostenido=6, desde=0):
    """Todo lo que está debajo del primer tramo continuo de primer plano en cada columna."""
    h, w = fg.shape
    seg = fg.copy()
    for k in range(1, sostenido):
        seg[:-k] &= fg[k:]
    seg[:desde] = False
    y = np.where(seg.any(0), seg.argmax(0), h)
    y = ndimage.minimum_filter1d(y, 3)
    return np.arange(h)[:, None] >= y[None, :]


def afinar(img, m, radio=4):
    guia = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY).astype(np.float32) / 255
    return np.clip(cv2.ximgproc.guidedFilter(guia, m.astype(np.float32), radio, 1e-3), 0, 1)


def tres_cruces():
    img = cv2.imread(str(RAIZ / 'assets/originales/tres-cruces.jpg'))
    hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV).astype(np.float32)
    h_, s, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    cielo = (s < 75) & (v > 150)
    verde = (h_ > 25) & (h_ < 95) & (s > 70)
    fondo_v = cv2.blur(np.where(cielo, v, np.nan_to_num(v)), (31, 31))
    oscuro = v < fondo_v - 28                          # antenas y estructuras finas
    fg = (~cielo) | oscuro | verde
    fg = limpiar(fg, 20)
    base_h = fg & ~oscuro | verde
    base_h[:820, 1200:] &= ~verde[:820, 1200:]       # las hojas de arriba a la derecha no son montaña
    base_h[:820, 1200:] &= ~(~cielo)[:820, 1200:]
    abajo = horizonte(base_h, 8, 300)
    m = abajo | fg
    # Arriba a la derecha solo cuentan las hojas y ramas (lo demás es cielo entre las hojas)
    zona = np.zeros_like(m); zona[:820, 1150:] = True
    m = np.where(zona & ~abajo, fg & (verde | oscuro | (v < 140)), m)
    m = ndimage.binary_closing(m, iterations=1)
    return img, m


def ermita():
    img = cv2.imread(str(RAIZ / 'assets/originales/ermita.jpg'))
    hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV).astype(np.float32)
    s, v = hsv[..., 1], hsv[..., 2]
    b, g, r = [img[..., i].astype(np.float32) for i in range(3)]
    # Cielo de tormenta oscuro: lo claro (fachadas, aguja) o saturado (edificio amarillo, árboles) es ciudad
    yy, xx = np.mgrid[0:img.shape[0], 0:img.shape[1]]
    # Brillo del cielo fila por fila (franja de cielo puro entre la torre y los edificios de la derecha)
    ref = np.median(v[:, 1150:1400], axis=1)
    ref = ndimage.uniform_filter1d(ref, 25)
    umbral_v = ref[:, None] + 26
    umbral_v = np.where((xx > 1440) & (yy < 720), umbral_v + 30, umbral_v)   # a la derecha el cielo es más claro
    croma = img.max(-1).astype(np.float32) - img.min(-1)    # la saturación HSV engaña en grises oscuros
    umbral_v = np.where((xx > 1780) & (yy < 800), np.maximum(umbral_v + 40, 236), umbral_v)
    fg = (v > umbral_v) | (croma > 34)
    fg = ndimage.binary_opening(fg, iterations=1)
    fg = limpiar(fg, 60)
    abajo = horizonte(fg, 12, 20)
    m = ndimage.binary_closing(abajo | fg, iterations=2)
    m[740:, 1100:1440] = True          # edificios del fondo a la derecha de la Ermita
    m[660:, 1150:1310] = True
    return img, m


if __name__ == '__main__':
    (RAIZ / 'capas').mkdir(exist_ok=True)
    for nombre, f in [('tres-cruces', tres_cruces), ('ermita', ermita)]:
        img, m = f()
        fino = afinar(img, m)
        cv2.imwrite(str(RAIZ / f'capas/mascara-{nombre}.png'), (fino * 255).astype(np.uint8))
        vista = img.copy()
        vista[fino < .5] = (vista[fino < .5] * .25 + np.array([255, 0, 255]) * .75).astype(np.uint8)
        cv2.imwrite(f'/tmp/claude-0/-home-user-wapas-produccion-audiovisual/3461224c-1146-547f-ba8e-1c60d6701119/scratchpad/m-{nombre}.jpg', vista)
        print(nombre, 'lista')
