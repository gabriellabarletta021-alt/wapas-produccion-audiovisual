"""Recorta las crispetas de la foto con fondo negro y las ajusta al color del empaque.

Uso: python3 recortar_crispetas.py
Salida: assets/fotos/recortes/crispeta-NN.png + recortes.json (tamaño y nitidez de cada una)
"""
import json
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

RAIZ = Path(__file__).resolve().parent.parent
# Usa la versión reescalada (assets/fotos/hd) si existe; si no, la original
HD = RAIZ / 'assets/fotos/hd/crispetas-flotando.png'
ORIGEN = HD if HD.exists() else RAIZ / 'assets/fotos/originales/crispetas-flotando.jpg'
K = 2 if HD.exists() else 1  # factor de escala para áreas y márgenes
DESTINO = RAIZ / 'assets/fotos/recortes'


def rgb_a_hsv(rgb):
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    mx, mn = rgb.max(-1), rgb.min(-1)
    d = mx - mn + 1e-6
    h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) / 6
    s = np.where(mx > 0, (mx - mn) / (mx + 1e-6), 0)
    return h, s, mx


def hsv_a_rgb(h, s, v):
    i = np.floor(h * 6).astype(int) % 6
    f = h * 6 - np.floor(h * 6)
    p, q, t = v * (1 - s), v * (1 - f * s), v * (1 - (1 - f) * s)
    sel = [np.stack(c, -1) for c in [(v, t, p), (q, v, p), (p, v, t), (p, q, v), (t, p, v), (v, p, q)]]
    out = np.zeros(h.shape + (3,))
    for k in range(6):
        out[i == k] = sel[k][i == k]
    return out


img = np.asarray(Image.open(ORIGEN).convert('RGB')).astype(float) / 255
lum = img.max(-1)


def ajustar_color(rgb):
    """Un poco menos amarillas (más cerca del empaque) sin perder el dorado ni el contraste."""
    h, s, v = rgb_a_hsv(rgb)
    s = s * (0.62 + 0.25 * (1 - v))
    v = np.clip(v ** 0.95, 0, 1)
    return hsv_a_rgb(h % 1, s, v)


# Cada crispeta se trata por separado: las desenfocadas son más oscuras en el
# borde, así que el umbral se calcula según el brillo de cada una.
etiquetas, n = ndimage.label(ndimage.binary_fill_holes(lum > 0.16))
DESTINO.mkdir(parents=True, exist_ok=True)
for f in DESTINO.glob('crispeta-*.png'):
    f.unlink()
info = []
k = 0
for idx, sl in enumerate(ndimage.find_objects(etiquetas), start=1):
    if (sl[0].stop - sl[0].start) * (sl[1].stop - sl[1].start) < 2500 * K * K:
        continue
    pad = 16 * K
    y0, y1 = max(sl[0].start - pad, 0), min(sl[0].stop + pad, img.shape[0])
    x0, x1 = max(sl[1].start - pad, 0), min(sl[1].stop + pad, img.shape[1])
    propia = ndimage.binary_dilation(etiquetas[y0:y1, x0:x1] == idx, iterations=6 * K)
    L = lum[y0:y1, x0:x1] * propia
    C = img[y0:y1, x0:x1]
    lap = ndimage.laplace(lum[y0:y1, x0:x1])
    nitida = float(lap[L > 0.42].var()) * 1e4 > 8 / K ** 3 if (L > 0.42).any() else False
    if nitida:
        # Nítida: núcleo opaco (las grietas sombreadas son sombra, no transparencia),
        # contorno suave y color del borde tomado desde más adentro (sin halo oscuro)
        nucleo = ndimage.binary_fill_holes(L > 0.42)
        nucleo = ndimage.binary_opening(nucleo, iterations=1)
        a = np.where(nucleo, 1.0, np.clip((L - 0.10) / 0.32, 0, 1) ** 1.4)
        centro = ndimage.binary_erosion(nucleo, iterations=4 * K)
        _, (iy, ix) = ndimage.distance_transform_edt(~centro, return_indices=True)
        c = np.where(centro[..., None], C, C[iy, ix])
    else:
        # Desenfocada: sobre negro, lo observado es color × cobertura. Con la
        # cobertura = L / brillo máximo, el borde se vuelve transparente, no gris.
        m = np.percentile(L[L > 0.16], 95)
        a = np.clip(L / (0.9 * m), 0, 1) ** 1.35
        c = np.clip(C / np.maximum(a, 0.55)[..., None], 0, 1)
        nucleo = a > 0.9
    a = ndimage.gaussian_filter(a, 0.5 * K) * propia
    c = ajustar_color(c)
    nitidez = float(lap[nucleo].var())
    pil = Image.fromarray((np.dstack([c, a]) * 255).round().astype(np.uint8), 'RGBA')
    pil = pil.crop(pil.getbbox())
    k += 1
    nombre = f'crispeta-{k:02d}.png'
    pil.save(DESTINO / nombre)
    info.append({'archivo': nombre, 'ancho': pil.width, 'alto': pil.height, 'nitidez': round(nitidez * 1e4, 2)})

info.sort(key=lambda d: -d['ancho'] * d['alto'])
(DESTINO / 'recortes.json').write_text(json.dumps(info, indent=2, ensure_ascii=False))
for d in info:
    print(d)
