"""Reescala una foto con EDSR. Uso: python3 reescalar.py RUTA_MODELOS ORIGEN DESTINO ESCALA(2|3)"""
import sys
import cv2
import numpy as np

modelos, origen, destino, E = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4])
m = cv2.dnn_superres.DnnSuperResImpl_create()
m.readModel(f'{modelos}/EDSR_x{E}.pb')
m.setModel('edsr', E)
img = cv2.imread(origen)
h, w = img.shape[:2]
lado, borde = 300, 12
out = np.zeros((h * E, w * E, 3), np.uint8)
for y in range(0, h, lado):
    for x in range(0, w, lado):
        y0, x0 = max(y - borde, 0), max(x - borde, 0)
        y1, x1 = min(y + lado + borde, h), min(x + lado + borde, w)
        t = m.upsample(img[y0:y1, x0:x1])
        oy, ox = (y - y0) * E, (x - x0) * E
        hh, ww = min(lado, h - y) * E, min(lado, w - x) * E
        out[y * E:y * E + hh, x * E:x * E + ww] = t[oy:oy + hh, ox:ox + ww]
    print('fila', y, '/', h, flush=True)
cv2.imwrite(destino, out)
print('listo', out.shape)
