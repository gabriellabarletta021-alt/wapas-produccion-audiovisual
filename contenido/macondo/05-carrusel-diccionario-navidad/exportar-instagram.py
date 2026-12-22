"""Entrega para Instagram y hoja de revisión (adaptado del post 3; la llama render.js).

Uso: python3 exportar-instagram.py carpeta-con-01…06.png
  final/instagram/macondo-diccionario-navidad-1.png … 6.png  1080 × 1350, sRGB incrustado y un toque de nitidez
  revision.png  arriba, las 6 láminas pegadas (para ver la guirnalda de corrido); abajo, las 6 en grande
"""
import os
import sys
from PIL import Image, ImageCms, ImageFilter

aqui = os.path.dirname(os.path.abspath(__file__))
dest = os.path.join(aqui, 'final', 'instagram')
os.makedirs(dest, exist_ok=True)
srgb = ImageCms.ImageCmsProfile(ImageCms.createProfile('sRGB')).tobytes()
ims = []
for n in range(1, 7):
    im = Image.open(os.path.join(sys.argv[1], f'0{n}.png')).convert('RGB')
    assert im.size == (1080, 1350), im.size
    im = im.filter(ImageFilter.UnsharpMask(radius=.8, percent=45, threshold=2))
    im.save(os.path.join(dest, f'macondo-diccionario-navidad-{n}.png'), optimize=True, icc_profile=srgb)
    ims.append(im)

m, w, h = 40, 640, 800
ancho = m + 3 * (w + m)
tw = (ancho - 2 * m) // 6
th = tw * 1350 // 1080
hoja = Image.new('RGB', (ancho, m + th + m + 2 * (h + m)), (226, 219, 208))
for i, im in enumerate(ims):
    hoja.paste(im.resize((tw, th), Image.LANCZOS), (m + i * tw, m))
    hoja.paste(im.resize((w, h), Image.LANCZOS), (m + (i % 3) * (w + m), 2 * m + th + (i // 3) * (h + m)))
hoja.save(os.path.join(aqui, 'revision.png'), optimize=True)
print('entrega lista en', dest)
