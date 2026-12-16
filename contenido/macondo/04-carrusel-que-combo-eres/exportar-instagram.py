"""Entrega final para Instagram (la llama `node render.js --final`; también se puede correr sola).

final/instagram/        macondo-que-combo-eres-1.png … 6.png  · 1080 × 1350 (4:5, el máximo que Instagram
                        muestra en el feed), sRGB incrustado y un toque de nitidez para que la compresión de
                        Instagram no las ablande. Más descripcion.txt.
final/alta-resolucion/  las mismas láminas a 2160 × 2700 (las deja render.js --final), para archivo,
                        impresión u otros formatos. No subir estas a Instagram: las reduce él mismo.
"""
import os
import shutil
from PIL import Image, ImageCms, ImageFilter

aqui = os.path.dirname(os.path.abspath(__file__))
dest = os.path.join(aqui, 'final', 'instagram')
os.makedirs(dest, exist_ok=True)
srgb = ImageCms.ImageCmsProfile(ImageCms.createProfile('sRGB')).tobytes()
for n in range(1, 7):
    im = Image.open(os.path.join(aqui, f'0{n}.png')).convert('RGB')
    assert im.size == (1080, 1350), im.size
    im = im.filter(ImageFilter.UnsharpMask(radius=.8, percent=45, threshold=2))
    im.save(os.path.join(dest, f'macondo-que-combo-eres-{n}.png'), optimize=True, icc_profile=srgb)
shutil.copyfile(os.path.join(aqui, 'descripcion.txt'), os.path.join(dest, 'descripcion.txt'))
print('entrega lista en', dest)
