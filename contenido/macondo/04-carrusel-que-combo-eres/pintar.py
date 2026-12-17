"""Acabado "pintado a mano" para las láminas (lo usa render.js).

Recibe tres pasadas de cada lámina renderizadas al doble (2160 × 2700):
  base.png     la ilustración completa, sin textos
  mascara.png  la misma escena con las imágenes reales (empaques, logos) en magenta plano
  textos.png   solo los textos, con fondo transparente
y devuelve la lámina final de 1080 × 1350.

Qué hace, en orden:
  1. Pulso de mano: los bordes de la ilustración tiemblan apenas (desplazamiento con ruido suave),
     como recortes y trazos hechos a mano. Los empaques y logos no se mueven.
  2. Línea de color: donde cambia el color, el pigmento se acumula y oscurece un poco el borde
     (como gouache o acuarela), con intensidad irregular a lo largo del trazo. Sin contornos negros.
  3. Pintura: manchas grandes y pequeñas, y pinceladas, para que ningún plano sea un color perfecto.
  4. Los empaques y logos reales se pegan nítidos encima (sellos intactos), y luego los textos.
  5. Luz y papel para toda la pieza: resplandor de las luces, sombras un poco moradas y luces cálidas,
     fibra de papel y viñeta suave. Así todo parece de la misma hoja.

Uso: python3 pintar.py base.png mascara.png textos.png salida.png semilla [pintado|animado] [limpia.png]
  pintado  acabado de ilustración pintada (pulso de mano, línea de color, pintura)
  animado  la base ya trae volumen (filtro del HTML); aquí solo luz, grano y papel
  limpia   pasada sin volumen de donde salen los empaques y logos (si no se da, se usan los de base)
"""
import os
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd

base_p, masc_p, text_p, sal_p, semilla = sys.argv[1:6]
modo = sys.argv[6] if len(sys.argv) > 6 else 'pintado'
limpia_p = sys.argv[7] if len(sys.argv) > 7 else None
K = {   # intensidades de cada paso según el acabado
    'pintado': dict(pulso=1.5, linea=.17, manchas=(.012, .010, .012), pincel=.012, pigmento=.004, brillo=.22, sombra=.045, calido=.016, papel=(.009, .006, .004), vineta=.05),
    'mixto': dict(pulso=.25, linea=.07, manchas=(.008, .007, .010), pincel=.008, pigmento=.003, brillo=.26, sombra=.05, calido=.018, papel=(.008, .005, .003), vineta=.05),
    'animado': dict(pulso=0, linea=.05, manchas=(.005, .004, .008), pincel=0, pigmento=.002, brillo=.28, sombra=.05, calido=.02, papel=(.007, .004, .003), vineta=.05),
}[modo]
rng = np.random.default_rng(int(semilla))


def ruido(forma, sigma):
    n = nd.gaussian_filter(rng.standard_normal(forma).astype(np.float32), sigma)
    return n / (n.std() + 1e-6)


base = np.asarray(Image.open(base_p).convert('RGB'), dtype=np.float32) / 255
H, W, _ = base.shape

# imágenes reales visibles (magenta en la pasada de máscara)
mm = np.asarray(Image.open(masc_p).convert('RGB'), dtype=np.float32)
m = np.clip((np.minimum(mm[..., 0], mm[..., 2]) - mm[..., 1] - 80) / 175, 0, 1)
m3 = m[..., None]

# 1 · pulso de mano
amp = K['pulso']
dx = ruido((H, W), 22) * amp + ruido((H, W), 5) * .7
dy = ruido((H, W), 22) * amp + ruido((H, W), 5) * .7
quieto = np.clip(nd.gaussian_filter(m, 5) * 3, 0, 1)        # cerca de los empaques no se mueve nada
dx *= 1 - quieto
dy *= 1 - quieto
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
img = np.stack([nd.map_coordinates(base[..., c], [yy + dy, xx + dx], order=1, mode='nearest') for c in range(3)], -1)

# 2 · línea de color (pigmento acumulado en los bordes)
suave = nd.gaussian_filter(img, (1.0, 1.0, 0))
g = np.zeros((H, W), np.float32)
for c in range(3):
    g += np.hypot(nd.sobel(suave[..., c], 1), nd.sobel(suave[..., c], 0))
borde = np.clip((g - .15) * 1.6, 0, 1)
borde = nd.gaussian_filter(borde, .9)
trazo = np.clip(.72 + .28 * ruido((H, W), 26), .35, 1)        # el trazo no tiene la misma fuerza en todo su largo
img *= (1 - K['linea'] * borde * trazo)[..., None]

# 3 · pintura: manchas y pinceladas
a1, a2, a3 = K['manchas']
manchas = 1 + a1 * ruido((H, W), 70) + a2 * ruido((H, W), 14) + a3 * ruido((H, W), 1.1)
pincel = nd.gaussian_filter(rng.standard_normal((H, W)).astype(np.float32), (1.3, 11))
pincel /= pincel.std() + 1e-6
img *= (manchas + K['pincel'] * pincel)[..., None]
img += np.stack([K['pigmento'] * ruido((H, W), 50) for _ in range(3)], -1)   # el color varía un poco, como pigmento real
img = np.clip(img, 0, 1)

# 4 · imágenes reales nítidas encima, luego los textos
limpia = np.asarray(Image.open(limpia_p).convert('RGB'), dtype=np.float32) / 255 if limpia_p else base
img = img * (1 - m3) + limpia * m3
tx = np.asarray(Image.open(text_p).convert('RGBA'), dtype=np.float32) / 255
a = tx[..., 3:4]
img = img * (1 - a) + tx[..., :3] * a

# 5 · luz y papel para toda la pieza
lum = img @ np.array([.299, .587, .114], np.float32)
brillo = np.clip((lum - .8) / .2, 0, 1)[..., None] * img
brillo = nd.gaussian_filter(brillo, (26, 26, 0))
img = 1 - (1 - img) * (1 - K['brillo'] * brillo)
lum = img @ np.array([.299, .587, .114], np.float32)
sombra = ((1 - lum) ** 2)[..., None]
img = img * (1 - K['sombra'] * sombra) + K['sombra'] * sombra * np.array([.22, .15, .32], np.float32)
img += K['calido'] * (lum ** 2)[..., None] * np.array([1, .55, .05], np.float32)
p1, p2, p3 = K['papel']
papel = 1 + p1 * ruido((H, W), .8) + p2 * ruido((H, W), 3) + p3 * ruido((H, W), 140)
img *= papel[..., None]
ry, rx = (yy / H - .5) * 2, (xx / W - .5) * 2
img *= (1 - K['vineta'] * np.clip(np.hypot(rx, ry * .9) - .35, 0, None) ** 1.6)[..., None]
img = np.clip(img, 0, 1)

grande = Image.fromarray((img * 255 + .5).astype(np.uint8))
if os.environ.get('HD_SALIDA'):                      # copia en alta resolución (2160 × 2700), si se pide
    grande.save(os.environ['HD_SALIDA'], optimize=True)
grande.resize((W // 2, H // 2), Image.LANCZOS).save(sal_p, optimize=True)
