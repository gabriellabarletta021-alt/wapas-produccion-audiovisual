"""Fotomontaje de la versión B: "Lluvia de crispetas sobre Cali".

Uso:  python3 montaje.py            (todas las láminas)
      python3 montaje.py 1 4        (solo las láminas indicadas, para revisar)

Capas, de atrás hacia adelante:
  1. Foto de Cali reescalada (EDSR ×3) con poca profundidad de campo.
  2. Texto "detrás de la ciudad": recortado con la máscara del cielo y con un poco de bruma.
  3. Crispetas lejanas (pequeñas, desenfocadas, con bruma).
  4. Crispetas medias.
  5. Empaque.
  6. Crispetas cercanas (grandes, nítidas, con desenfoque de movimiento leve).
  7. Gradación y grano unificados.
Todas las crispetas se iluminan desde el sol de la foto (izquierda, bajo).
"""
import json
import math
import random
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

RAIZ = Path(__file__).resolve().parent
W, H = 6480, 1350
ESCALA = 3.5                      # foto original → lienzo
OY = int(110 * ESCALA)            # recorte vertical (desde la fila 110 de la original)
SOL = np.array([997.0, 805.0])    # posición del sol en el lienzo
SEMILLA = 7

# ---------------------------------------------------------------- utilidades

def leer_rgba(ruta):
    im = np.asarray(Image.open(ruta).convert('RGBA')).astype(np.float32) / 255
    rgb, a = im[..., :3], im[..., 3:]
    return np.concatenate([rgb * a, a], -1)       # premultiplicado


def componer(base, capa, x, y):
    """Pone una capa RGBA premultiplicada sobre base (RGB) con esquina en (x, y)."""
    h, w = capa.shape[:2]
    x0, y0 = max(x, 0), max(y, 0)
    x1, y1 = min(x + w, base.shape[1]), min(y + h, base.shape[0])
    if x1 <= x0 or y1 <= y0:
        return
    c = capa[y0 - y:y1 - y, x0 - x:x1 - x]
    base[y0:y1, x0:x1] = c[..., :3] + base[y0:y1, x0:x1] * (1 - c[..., 3:])


def transformar(sprite, ancho, giro, espejo=False):
    """Escala y rota un sprite premultiplicado."""
    h, w = sprite.shape[:2]
    alto = max(2, int(round(h * ancho / w)))
    s = cv2.resize(sprite, (max(2, int(ancho)), alto), interpolation=cv2.INTER_AREA if ancho < w else cv2.INTER_CUBIC)
    if espejo:
        s = s[:, ::-1]
    d = int(math.ceil(math.hypot(*s.shape[:2]))) + 4
    lienzo = np.zeros((d, d, 4), np.float32)
    oy, ox = (d - s.shape[0]) // 2, (d - s.shape[1]) // 2
    lienzo[oy:oy + s.shape[0], ox:ox + s.shape[1]] = s
    M = cv2.getRotationMatrix2D((d / 2, d / 2), giro, 1)
    return cv2.warpAffine(lienzo, M, (d, d), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_CONSTANT)


def iluminar(sp, pos, intensidad=1.0):
    """Luz cálida de atardecer desde el sol; sombra violácea del lado contrario; borde iluminado."""
    a = sp[..., 3]
    seguro = np.maximum(a, 1e-4)[..., None]
    rgb = sp[..., :3] / seguro
    # Base neutra: lo que venga de cada foto pasa a un blanco crema parecido
    lum = rgb @ np.array([.3, .59, .11], np.float32)
    rgb = rgb * .62 + lum[..., None] * .38
    rgb = np.clip(rgb * 1.06, 0, 1)
    d = SOL - np.array(pos, np.float64)
    d = d / (np.linalg.norm(d) + 1e-6)
    h, w = a.shape
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    cx, cy = w / 2, h / 2
    r = max(w, h) / 2
    lado = ((xx - cx) * d[0] + (yy - cy) * d[1]) / r          # -1 (sombra) … 1 (luz)
    t = np.clip(.5 + .75 * lado, 0, 1)[..., None]
    clave = np.array([1.14, .96, .76], np.float32)
    sombra = np.array([.84, .70, .70], np.float32)
    mult = sombra * (1 - t) + clave * t
    rgb = rgb * (1 + (mult - 1) * intensidad)
    # Borde de luz (rim) del lado del sol
    borde = np.clip(a - cv2.GaussianBlur(a, (0, 0), max(1.0, w / 40)), 0, 1)
    rgb += (borde * np.clip(lado, 0, 1) * 1.1)[..., None] * np.array([1.0, .72, .40], np.float32) * intensidad
    rgb = np.clip(rgb, 0, 1)
    return np.concatenate([rgb * a[..., None], a[..., None]], -1)


def enfocar(sp, cantidad=.55):
    """Contraste local para las crispetas del frente (las que están en foco)."""
    a = np.maximum(sp[..., 3:], 1e-4)
    rgb = sp[..., :3] / a
    rgb = np.clip(rgb + cantidad * (rgb - cv2.GaussianBlur(rgb, (0, 0), 2.2)), 0, 1)
    return np.concatenate([rgb * sp[..., 3:], sp[..., 3:]], -1)


def profundidad(sp, capa, bruma_rgb, largo_mov=0):
    """Desenfoque, bruma atmosférica y desenfoque de movimiento según la capa."""
    if capa == 'lejos':
        sp = cv2.GaussianBlur(sp, (0, 0), 1.8)
        a = sp[..., 3:]
        sp = np.concatenate([sp[..., :3] * .55 + bruma_rgb * a * .45, a * .85], -1)
    elif capa == 'medio':
        sp = cv2.GaussianBlur(sp, (0, 0), .9)
        a = sp[..., 3:]
        sp = np.concatenate([sp[..., :3] * .82 + bruma_rgb * a * .18, a], -1)
    if largo_mov >= 3:
        k = np.zeros((largo_mov, largo_mov), np.float32)
        k[:, largo_mov // 2] = 1 / largo_mov                    # caen en vertical
        sp = cv2.filter2D(sp, -1, k)
    return sp


# ---------------------------------------------------------------- escena

def fondo():
    ruta = RAIZ / 'assets/hd/cali-atardecer-x3.png'
    if ruta.exists():
        hd = cv2.imread(str(ruta))[..., ::-1]
    else:  # vista previa mientras termina el reescalado
        hd = cv2.imread(str(RAIZ / 'assets/originales/cali-atardecer.webp'))[..., ::-1]
    hd = cv2.resize(hd, (int(2000 * ESCALA), int(667 * ESCALA)), interpolation=cv2.INTER_CUBIC)
    img = hd[OY:OY + H, :W].astype(np.float32) / 255
    # Poca profundidad de campo: la ciudad queda suave detrás de las crispetas enfocadas
    img = cv2.GaussianBlur(img, (0, 0), 1.1)
    rm = RAIZ / 'assets/hd/mascara-ciudad.png'
    m = cv2.imread(str(rm if rm.exists() else RAIZ / 'capas/mascara-ciudad-baja.png'), 0)
    m = cv2.resize(m, (int(2000 * ESCALA), int(667 * ESCALA)), interpolation=cv2.INTER_LINEAR)
    m = cv2.GaussianBlur(m[OY:OY + H, :W].astype(np.float32) / 255, (0, 0), 1.1)
    return img, m


def texto_detras(base, ciudad, bruma):
    t = leer_rgba(RAIZ / 'capas/texto-detras.png')[:H, :W]
    t = cv2.GaussianBlur(t, (0, 0), .55)
    a = t[..., 3:]
    # Bruma: el texto está lejos, toma un poco del color del cielo
    t = np.concatenate([t[..., :3] * .86 + bruma * a * .14, a], -1)
    t = t * (1 - ciudad[..., None])
    componer(base, t, 0, 0)


def cargar_sprites():
    chicas = [leer_rgba(p) for p in sorted((RAIZ / 'assets/recortes').glob('azul-*.png'))]
    grandes = [leer_rgba(p) for p in sorted((RAIZ / 'assets/recortes').glob('grande-*.png'))]
    return chicas, grandes


def lluvia(rng, x0, x1, n, capa, tam, evitar=()):
    """Posiciones aleatorias en una franja, evitando cajas de texto (x0, y0, x1, y1)."""
    out = []
    while len(out) < n:
        x, y = rng.uniform(x0, x1), rng.uniform(-40, H + 40)
        if any(a <= x <= c and b <= y <= d for a, b, c, d in evitar) and rng.random() < .85:
            continue
        out.append((x, y, rng.uniform(*tam), rng.uniform(0, 360), rng.random() < .5, capa))
    return out


# Lluvia por lámina: (crispetas lejanas, medias) — empieza suave y se intensifica
DENSIDAD = {1: (34, 9), 2: (80, 22), 3: (110, 30), 4: (130, 36), 5: (120, 32), 6: (40, 10)}
CAJAS_TEXTO = {1: [(40, 230, 1080, 720)], 4: [(3260, 100, 4320, 660)]}

# Crispetas cercanas puestas a mano: (x, y, ancho, giro, espejo, fuente)  fuente: 'g' grande / 'c' chica
CERCANAS = {
    1: [(150, 1180, 230, 20, False, 'c'), (900, 1170, 360, -18, True, 'g2'), (760, 190, 130, 40, False, 'c'),
        (1040, 760, 110, -24, False, 'c')],
    4: [(3540, 1080, 600, -10, False, 'g1'), (3990, 880, 380, 24, True, 'g2'), (3370, 610, 230, -26, False, 'g5'),
        (3700, 640, 150, 30, False, 'c'), (4180, 1250, 300, 12, False, 'g3'),
        (4215, 230, 170, -18, False, 'g4'), (3300, 140, 120, 20, True, 'c')],
}


def main(laminas):
    rng = random.Random(SEMILLA)
    base, ciudad = fondo()
    bruma = cv2.GaussianBlur(base, (0, 0), 60)
    texto_detras(base, ciudad, bruma)
    chicas, grandes = cargar_sprites()

    gotas = []
    for n in laminas:
        lejos, medio = DENSIDAD[n]
        x0, x1 = (n - 1) * 1080 - 60, n * 1080 + 60
        gotas += lluvia(rng, x0, x1, lejos, 'lejos', (14, 34), CAJAS_TEXTO.get(n, ()))
        gotas += lluvia(rng, x0, x1, medio, 'medio', (40, 92), CAJAS_TEXTO.get(n, ()))
    for x, y, tam, giro, esp, capa in sorted(gotas, key=lambda g: g[2]):
        sp = transformar(rng.choice(chicas), tam, giro, esp)
        sp = iluminar(sp, (x, y), .9)
        b = bruma[int(np.clip(y, 0, H - 1)), int(np.clip(x, 0, W - 1))]
        sp = profundidad(sp, capa, b)
        componer(base, sp, int(x - sp.shape[1] / 2), int(y - sp.shape[0] / 2))

    # Empaque (asoma en la lámina 4 y desciende en la 5)
    if 4 in laminas or 5 in laminas:
        emp = leer_rgba(RAIZ.parent / 'assets/fotos/hd/paquete_dulcesysaladas.png')
        sp = transformar(emp, 640, -10)
        sp = iluminar(sp, (4405, 600), .5)
        sp = profundidad(sp, 'cerca', None, 4)
        componer(base, sp, int(4405 - sp.shape[1] / 2), int(600 - sp.shape[0] / 2))

    for n in laminas:
        for x, y, tam, giro, esp, f in CERCANAS.get(n, []):
            src = grandes[int(f[1]) - 1] if f.startswith('g') else rng.choice(chicas)
            tam = min(tam, src.shape[1] * .95)                 # nunca agrandar más allá de la foto
            sp = transformar(src, tam, giro, esp)
            sp = iluminar(sp, (x, y), .6 if f.startswith('g') else .8)
            sp = enfocar(sp)
            sp = profundidad(sp, 'cerca', None, int(max(0, tam * .009)))
            componer(base, sp, int(x - sp.shape[1] / 2), int(y - sp.shape[0] / 2))

    # Gradación unificada: un poco de contraste, cálido en luces, grano fino
    img = np.clip(base, 0, 1)
    # Halo de luz fotográfico alrededor de lo más brillante (sol, luces)
    brillo = np.clip(img - .78, 0, 1)
    img = np.clip(img + cv2.GaussianBlur(brillo, (0, 0), 28) * .9 + cv2.GaussianBlur(brillo, (0, 0), 6) * .4, 0, 1)
    img = img ** 1.04
    img = np.clip((img - .5) * 1.05 + .5, 0, 1)
    img[..., 2] *= .97
    grano = np.random.default_rng(3).normal(0, .018, (H, W, 1)).astype(np.float32)
    img = np.clip(img + grano * (1 - img * .6), 0, 1)
    out = (img * 255 + .5).astype(np.uint8)

    salida = RAIZ / 'final'
    salida.mkdir(exist_ok=True)
    Image.fromarray(out).save(salida / 'tira-completa.png')
    for n in laminas:
        Image.fromarray(out[:, (n - 1) * 1080:n * 1080]).save(salida / f'lamina-{n}.png')
    print('listo:', laminas)


if __name__ == '__main__':
    sel = [int(a) for a in sys.argv[1:]] or [1, 2, 3, 4, 5, 6]
    main(sel)
