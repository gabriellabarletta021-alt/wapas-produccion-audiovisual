"""Reescala la foto de Cali ×3 con EDSR (super-resolución). Uso: python3 reescalar_cali.py RUTA_MODELOS"""
import sys
from pathlib import Path
import cv2
import numpy as np

RAIZ = Path(__file__).resolve().parent.parent
m = cv2.dnn_superres.DnnSuperResImpl_create()
m.readModel(str(Path(sys.argv[1]) / 'EDSR_x3.pb'))
m.setModel('edsr', 3)
img = cv2.imread(str(RAIZ / 'assets/originales/cali-atardecer.webp'))
h, w = img.shape[:2]
E, lado, borde = 3, 240, 12
out = np.zeros((h * E, w * E, 3), np.uint8)
for y in range(0, h, lado):
    for x in range(0, w, lado):
        y0, x0 = max(y - borde, 0), max(x - borde, 0)
        y1, x1 = min(y + lado + borde, h), min(x + lado + borde, w)
        t = m.upsample(img[y0:y1, x0:x1])
        oy, ox = (y - y0) * E, (x - x0) * E
        hh, ww = min(lado, h - y) * E, min(lado, w - x) * E
        out[y * E:y * E + hh, x * E:x * E + ww] = t[oy:oy + hh, ox:ox + ww]
    print('fila', y, flush=True)
cv2.imwrite(str(RAIZ / 'assets/hd/cali-atardecer-x3.png'), out)
print('listo', out.shape)
