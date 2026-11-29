"""Recorta las crispetas de las fotos de producto.

- crispetas-fondo-azul.jpg: ~45 crispetas pequeñas sobre azul claro (clave de color).
- assets/hd/crispetas-flotando.png (de la versión A, reescalada): 5 crispetas grandes y nítidas.
Salida: assets/recortes/azul-NN.png y grande-NN.png (RGBA, color neutro; el color de la escena se aplica en el montaje).
"""
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage

RAIZ = Path(__file__).resolve().parent.parent
DEST = RAIZ / 'assets/recortes'
DEST.mkdir(parents=True, exist_ok=True)
for f in DEST.glob('*.png'):
    f.unlink()

# --- Crispetas sobre azul ---
img = np.asarray(Image.open(RAIZ / 'assets/originales/crispetas-fondo-azul.jpg').convert('RGB')).astype(float)
azul = img[..., 2] - img[..., 0]                     # fondo ≈ +45, sombra ≈ +75, crispeta < 0
alfa = np.clip((22 - azul) / 26, 0, 1)
solido = ndimage.binary_fill_holes(alfa > 0.5)
solido = ndimage.binary_opening(solido, iterations=2)
alfa = np.where(solido, 1.0, alfa * ndimage.binary_dilation(solido, iterations=3))
alfa = ndimage.gaussian_filter(alfa, 0.7)
# Color del borde tomado del interior (sin reflejo azul)
centro = ndimage.binary_erosion(solido, iterations=3)
_, (iy, ix) = ndimage.distance_transform_edt(~centro, return_indices=True)
rgb = np.where(centro[..., None], img, img[iy, ix])
rgb[..., 2] = np.minimum(rgb[..., 2], rgb[..., 1])  # quitar el tinte azul que queda
etq, n = ndimage.label(solido)
H, W = solido.shape
k = 0
for i, sl in enumerate(ndimage.find_objects(etq), start=1):
    if sl[0].start < 3 or sl[1].start < 3 or sl[0].stop > H - 3 or sl[1].stop > W - 3:
        continue                                      # cortadas por el borde de la foto
    if (etq[sl] == i).sum() < 4000:
        continue
    pad = 6
    y0, y1, x0, x1 = sl[0].start - pad, sl[0].stop + pad, sl[1].start - pad, sl[1].stop + pad
    region = ndimage.binary_dilation(etq[y0:y1, x0:x1] == i, iterations=pad - 1)
    a = alfa[y0:y1, x0:x1] * region
    out = np.dstack([rgb[y0:y1, x0:x1], a * 255]).clip(0, 255).astype(np.uint8)
    k += 1
    Image.fromarray(out, 'RGBA').save(DEST / f'azul-{k:02d}.png')
print('crispetas pequeñas:', k)

# --- Crispetas grandes (de la versión A) ---
A = RAIZ.parent / 'assets/fotos/recortes'
for j, n_ in enumerate(['04', '09', '02', '03', '12'], start=1):
    Image.open(A / f'crispeta-{n_}.png').save(DEST / f'grande-{j:02d}.png')
print('crispetas grandes: 5')
