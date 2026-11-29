"""Reescala las fotos originales con EDSR (super-resolución) para que se vean nítidas.

Uso: python3 reescalar.py RUTA_MODELOS
Necesita opencv-contrib-python-headless<5 y los modelos EDSR_x2.pb / EDSR_x3.pb
(github.com/Saafke/EDSR_Tensorflow). Salida en assets/fotos/hd/.
"""
import sys
from pathlib import Path
import cv2
import numpy as np

RAIZ = Path(__file__).resolve().parent.parent
ORIG = RAIZ / 'assets/fotos/originales'
HD = RAIZ / 'assets/fotos/hd'
modelos = Path(sys.argv[1])


def sr(escala):
    m = cv2.dnn_superres.DnnSuperResImpl_create()
    m.readModel(str(modelos / f'EDSR_x{escala}.pb'))
    m.setModel('edsr', escala)
    return m


def por_mosaicos(modelo, img, escala, lado=320, borde=16):
    """Procesa por partes para no agotar la memoria."""
    h, w = img.shape[:2]
    out = np.zeros((h * escala, w * escala, 3), np.uint8)
    for y in range(0, h, lado):
        for x in range(0, w, lado):
            y0, x0 = max(y - borde, 0), max(x - borde, 0)
            y1, x1 = min(y + lado + borde, h), min(x + lado + borde, w)
            t = modelo.upsample(img[y0:y1, x0:x1])
            oy, ox = (y - y0) * escala, (x - x0) * escala
            hh, ww = min(lado, h - y) * escala, min(lado, w - x) * escala
            out[y * escala:y * escala + hh, x * escala:x * escala + ww] = t[oy:oy + hh, ox:ox + ww]
    return out


HD.mkdir(parents=True, exist_ok=True)
x2, x3 = sr(2), sr(3)

# Empaque (con transparencia): color con EDSR x3, transparencia con interpolación
emp = cv2.imread(str(ORIG / 'paquete_dulcesysaladas.png'), cv2.IMREAD_UNCHANGED)
a = emp[..., 3]
bgr = emp[..., :3].copy()
bgr[a < 8] = 255
up = por_mosaicos(x3, bgr, 3)
a_up = cv2.resize(a, (up.shape[1], up.shape[0]), interpolation=cv2.INTER_CUBIC)
cv2.imwrite(str(HD / 'paquete_dulcesysaladas.png'), np.dstack([up, a_up]))
print('empaque listo', up.shape, flush=True)

for nombre in ['crispetas-flotando.jpg', 'bowl-crispetas.jpg']:
    img = cv2.imread(str(ORIG / nombre))
    up = por_mosaicos(x2, img, 2)
    cv2.imwrite(str(HD / nombre.replace('.jpg', '.png')), up)
    print(nombre, 'listo', up.shape, flush=True)
