"""Fotomontaje de la versión B: "Lluvia de crispetas sobre Cali".

Uso:  python3 montaje.py            (todas las láminas)
      python3 montaje.py 1 4        (solo las láminas indicadas)

Cada lámina usa una foto real de Cali. Todas se llevan a la misma luz (un anochecer nublado de
diciembre) para que la tira se lea como una sola fotografía:
  1. Foto → cielo reconstruido con su propia textura de nubes + ciudad con gradación de anochecer.
  2. Texto "detrás de la ciudad", recortado con la máscara del cielo.
  3. Ciudad por delante del texto.
  4. Lluvia de crispetas en tres profundidades (lejos / medio / cerca) y montones acumulados.
  5. Texto por delante, empaque, crispetas cercanas.
  6. Gradación, halo y grano comunes a toda la tira.
"""
import math
import random
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

RAIZ = Path(__file__).resolve().parent
W, H = 6480, 1350
SEMILLA = 11

# Paleta del anochecer
CIELO_ARRIBA = np.array([.15, .18, .26], np.float32)
CIELO_HORIZONTE = np.array([.50, .46, .52], np.float32)
BRILLO_HORIZONTE = np.array([.30, .16, .06], np.float32)

# ------------------------------------------------------------------ fotos por lámina
# foto: original (se usa la HD si existe); escala: original → lienzo; x0, y0: dónde cae el píxel (0,0)
# de la foto en el lienzo; desde/hasta: tramo del lienzo que cubre; horizonte: fila del lienzo donde
# el cielo toca la ciudad (para el degradado del cielo)
PLANOS = {
    1: dict(foto='tres-cruces.jpg', hd=None, escala=0.9474, x0=-170, y0=0, desde=0, hasta=1080, horizonte=640),
    4: dict(foto='ermita.jpg', hd='ermita-x2.png', escala=1.30, x0=2558, y0=0, desde=3240, hasta=4320, horizonte=760),
}


def leer_rgba(ruta):
    im = np.asarray(Image.open(ruta).convert('RGBA')).astype(np.float32) / 255
    return np.concatenate([im[..., :3] * im[..., 3:], im[..., 3:]], -1)


def componer(base, capa, x, y, opacidad=1.0):
    h, w = capa.shape[:2]
    x0, y0 = max(x, 0), max(y, 0)
    x1, y1 = min(x + w, base.shape[1]), min(y + h, base.shape[0])
    if x1 <= x0 or y1 <= y0:
        return
    c = capa[y0 - y:y1 - y, x0 - x:x1 - x] * opacidad
    base[y0:y1, x0:x1] = c[..., :3] + base[y0:y1, x0:x1] * (1 - c[..., 3:])


def lum(rgb):
    return rgb @ np.array([.2126, .7152, .0722], np.float32)


# ------------------------------------------------------------------ gradación de anochecer

def cielo_anochecer(foto, horizonte):
    """Reconstruye el cielo con la textura de nubes de la foto, en la paleta común."""
    L = lum(foto)
    lo, hi = np.percentile(L, 3), np.percentile(L, 97)
    nubes = np.clip((L - lo) / max(hi - lo, 1e-3), 0, 1)
    nubes = cv2.GaussianBlur(nubes, (0, 0), 1.2)
    h = foto.shape[0]
    g = np.clip(np.arange(h, dtype=np.float32) / horizonte, 0, 1)[:, None, None]
    color = CIELO_ARRIBA * (1 - g) + CIELO_HORIZONTE * g
    cielo = color * (.62 + .62 * nubes[..., None])
    cielo += BRILLO_HORIZONTE * (g ** 3) * (.55 + .45 * nubes[..., None])
    return np.clip(cielo, 0, 1)


def ciudad_anochecer(foto):
    L = lum(foto)[..., None]
    rgb = foto * .58
    rgb = L * .58 * .32 + rgb * .68                                    # menos saturación
    sombras = np.clip(1 - L * 1.6, 0, 1)
    rgb = rgb * (1 + sombras * np.array([-.06, .0, .10], np.float32))  # sombras azuladas
    luces = np.clip(L * 1.4 - .5, 0, 1)
    rgb = rgb * (1 + luces * np.array([.08, .03, -.06], np.float32))   # luces tibias
    return np.clip(rgb, 0, 1)


def cargar_plano(n):
    p = PLANOS[n]
    ruta_hd = RAIZ / 'assets/hd' / p['hd'] if p['hd'] else None
    if ruta_hd and ruta_hd.exists():
        img = cv2.imread(str(ruta_hd))[..., ::-1]
        f = p['escala'] / 2
    else:
        img = cv2.imread(str(RAIZ / 'assets/originales' / p['foto']))[..., ::-1]
        f = p['escala']
    nombre = p['foto'].rsplit('.', 1)[0]
    m = cv2.imread(str(RAIZ / f'capas/mascara-{nombre}.png'), 0)
    ho, wo = m.shape
    tw, th = int(round(wo * p['escala'])), int(round(ho * p['escala']))
    img = cv2.resize(img, (tw, th), interpolation=cv2.INTER_AREA if f < 1 else cv2.INTER_CUBIC).astype(np.float32) / 255
    m = cv2.resize(m, (tw, th), interpolation=cv2.INTER_LINEAR).astype(np.float32) / 255
    return img, m


def montar_fondo(laminas):
    """Devuelve (cielo, ciudad_rgb, mascara_ciudad) en el lienzo completo."""
    cielo = np.zeros((H, W, 3), np.float32)
    ciudad = np.zeros((H, W, 3), np.float32)
    mask = np.zeros((H, W), np.float32)
    original = np.zeros((H, W, 3), np.float32)
    for n in laminas:
        if n not in PLANOS:
            continue
        p = PLANOS[n]
        img, m = cargar_plano(n)
        x_a, x_b = p['desde'], p['hasta']
        sx0, sx1 = x_a - p['x0'], x_b - p['x0']
        sy0 = -p['y0']
        trozo = img[sy0:sy0 + H, sx0:sx1]
        tm = m[sy0:sy0 + H, sx0:sx1]
        cielo[:, x_a:x_b] = cielo_anochecer(trozo, p['horizonte'])
        ciudad[:, x_a:x_b] = ciudad_anochecer(trozo)
        mask[:, x_a:x_b] = tm
        original[:, x_a:x_b] = trozo
    return cielo, ciudad, mask, original


# ------------------------------------------------------------------ crispetas

def transformar(sprite, ancho, giro, espejo=False):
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
    return cv2.warpAffine(lienzo, M, (d, d), flags=cv2.INTER_CUBIC)


def iluminar(sp, exposicion=.9):
    """Luz de cielo nublado desde arriba (fría y suave) + rebote tibio de la ciudad desde abajo."""
    a = sp[..., 3]
    rgb = sp[..., :3] / np.maximum(a, 1e-4)[..., None]
    L = lum(rgb)[..., None]
    rgb = rgb * .55 + L * .45                                          # todas parten del mismo blanco crema
    h, w = a.shape
    yy = np.linspace(-1, 1, h, dtype=np.float32)[:, None, None]
    arriba = np.clip(-yy, 0, 1)
    abajo = np.clip(yy, 0, 1)
    rgb = rgb * (np.array([.92, .94, 1.0], np.float32) + arriba * .10)
    rgb = rgb * (1 - abajo * .30) + abajo * np.array([.20, .11, .04], np.float32) * L
    borde = np.clip(a - cv2.GaussianBlur(a, (0, 0), max(1.0, w / 36)), 0, 1)[..., None]
    rgb += borde * arriba * np.array([.30, .32, .38], np.float32)      # luz de borde (cielo detrás)
    rgb = np.clip(rgb * exposicion, 0, 1)
    return np.concatenate([rgb * a[..., None], a[..., None]], -1)


def enfocar(sp, cantidad=.5):
    a = sp[..., 3:]
    rgb = sp[..., :3] / np.maximum(a, 1e-4)
    rgb = np.clip(rgb + cantidad * (rgb - cv2.GaussianBlur(rgb, (0, 0), 2.0)), 0, 1)
    return np.concatenate([rgb * a, a], -1)


def profundidad(sp, capa, fondo_rgb, mov=0):
    if capa == 'lejos':
        sp = cv2.GaussianBlur(sp, (0, 0), 1.6)
        a = sp[..., 3:]
        sp = np.concatenate([sp[..., :3] * .5 + fondo_rgb * a * .5, a * .8], -1)
    elif capa == 'medio':
        sp = cv2.GaussianBlur(sp, (0, 0), .8)
        a = sp[..., 3:]
        sp = np.concatenate([sp[..., :3] * .8 + fondo_rgb * a * .2, a], -1)
    if mov >= 3:
        k = np.zeros((mov, mov), np.float32)
        k[:, mov // 2] = 1 / mov
        sp = cv2.filter2D(sp, -1, k)
    return sp


def sombra_contacto(sp, dy=6, fuerza=.55):
    """Sombra suave debajo de una crispeta apoyada."""
    s = cv2.GaussianBlur(sp[..., 3], (0, 0), max(2.0, sp.shape[1] / 14)) * fuerza
    s = np.roll(s, dy, axis=0)
    return np.concatenate([np.zeros_like(sp[..., :3]), s[..., None]], -1)


def monton(base, rng, chicas, x0, x1, borde_y, abajo_y, tam=(34, 72)):
    """Crispetas acumuladas en el suelo: filas apretadas, más grandes y claras hacia la cámara."""
    filas = []
    y = borde_y
    while y < abajo_y + 40:
        t = (y - borde_y) / max(abajo_y - borde_y, 1)
        s = tam[0] + (tam[1] - tam[0]) * t
        filas.append((y, s))
        y += s * .38
    for y, s in filas:
        x = x0 - s
        while x < x1 + s:
            yy = y + rng.uniform(-s * .25, s * .25) + 18 * math.sin(x / 140 + y / 60)
            sp = transformar(rng.choice(chicas), s * rng.uniform(.85, 1.15), rng.uniform(0, 360), rng.random() < .5)
            t = (yy - borde_y) / max(abajo_y - borde_y, 1)
            sp = iluminar(sp, .62 + .3 * t)
            componer(base, sombra_contacto(sp, 5, .5), int(x - sp.shape[1] / 2), int(yy - sp.shape[0] / 2))
            componer(base, sp, int(x - sp.shape[1] / 2), int(yy - sp.shape[0] / 2))
            x += s * rng.uniform(.55, .8)


def lluvia(rng, x0, x1, n, capa, tam, evitar=()):
    out = []
    while len(out) < n:
        x, y = rng.uniform(x0, x1), rng.uniform(-40, H + 40)
        if any(a <= x <= c and b <= y <= d for a, b, c, d in evitar) and rng.random() < .8:
            continue
        out.append((x, y, rng.uniform(*tam), rng.uniform(0, 360), rng.random() < .5, capa))
    return out


DENSIDAD = {1: (40, 12), 2: (90, 26), 3: (120, 32), 4: (150, 40), 5: (130, 34), 6: (45, 12)}
CAJAS_TEXTO = {1: [(40, 240, 1060, 740)], 4: [(3260, 40, 4320, 460)]}
# Cercanas puestas a mano: (x, y, ancho, giro, espejo, fuente) — 'g1'…'g5' grandes, 'c' chica al azar
CERCANAS = {
    1: [(150, 1170, 220, 20, False, 'c'), (960, 1120, 330, -18, True, 'g2'), (820, 120, 120, 40, False, 'c'),
        (60, 470, 100, -24, False, 'c')],
    4: [(3430, 1190, 470, -10, False, 'g1'), (4060, 1060, 320, 24, True, 'g2'), (3300, 760, 170, -26, False, 'g5'),
        (4210, 600, 150, 30, False, 'c'), (3960, 520, 120, -18, False, 'c'), (4290, 1260, 300, 12, False, 'g3')],
}
MONTONES = {4: (3240, 3700, 1170, 1350)}   # tapan la calle (y el bus) en la lámina 4
# Zonas con ventanas que se encienden al anochecer (x0, y0, x1, y1, proporción encendida)
VENTANAS = {
    1: [(0, 1000, 760, 1350, .45)],
    4: [(3240, 620, 3640, 1260, .35), (3990, 800, 4320, 1300, .35)],
}


def encender_ventanas(ciudad, original, mask, zonas, rng):
    """Ventanas: huecos oscuros en las fachadas. Una parte se enciende con luz tibia."""
    luz = np.zeros(ciudad.shape[:2], np.float32)
    for x0, y0, x1, y1, prop in zonas:
        v = lum(original[y0:y1, x0:x1])
        media = cv2.blur(v, (21, 21))
        o = original[y0:y1, x0:x1]
        croma = o.max(-1) - o.min(-1)
        fachada = cv2.blur(((croma < .16) & (v > .45)).astype(np.float32), (25, 25)) > .45   # solo sobre fachadas claras
        hueco = (v < media * .80) & (mask[y0:y1, x0:x1] > .5) & fachada
        hueco = cv2.morphologyEx(hueco.astype(np.uint8), cv2.MORPH_OPEN, np.ones((2, 2), np.uint8))
        n, etq, st, _ = cv2.connectedComponentsWithStats(hueco, 8)
        for i in range(1, n):
            area, w, h = st[i, cv2.CC_STAT_AREA], st[i, cv2.CC_STAT_WIDTH], st[i, cv2.CC_STAT_HEIGHT]
            if 30 <= area <= 2500 and w < 90 and h < 160 and h > 4 and rng.random() < prop:
                luz[y0:y1, x0:x1][etq == i] = rng.uniform(.55, 1.0)
    luz = cv2.GaussianBlur(luz, (0, 0), .8)
    tibia = np.array([1.0, .70, .36], np.float32)
    ciudad[:] = ciudad * (1 - luz[..., None] * .85) + tibia * luz[..., None] * .85
    ciudad[:] = np.clip(ciudad + cv2.GaussianBlur(luz, (0, 0), 7)[..., None] * tibia * .35, 0, 1)


def main(laminas):
    rng = random.Random(SEMILLA)
    cielo, ciudad, mask, original = montar_fondo(laminas)
    for n in laminas:
        if n in VENTANAS:
            encender_ventanas(ciudad, original, mask, VENTANAS[n], rng)

    # Texto detrás de la ciudad: un poco de bruma y desenfoque de distancia
    t = leer_rgba(RAIZ / 'capas/texto-detras.png')[:H, :W]
    t = cv2.GaussianBlur(t, (0, 0), .6)
    bruma = cv2.GaussianBlur(cielo, (0, 0), 40)
    a = t[..., 3:]
    t = np.concatenate([t[..., :3] * .9 + bruma * a * .1, a], -1)
    sombra = np.concatenate([np.zeros_like(t[..., :3]), cv2.GaussianBlur(a, (0, 0), 14)[..., None] * .35], -1)
    componer(cielo, sombra, 0, 0)
    componer(cielo, t, 0, 0)

    base = cielo * (1 - mask[..., None]) + ciudad * mask[..., None]
    fondo_borroso = cv2.GaussianBlur(base, (0, 0), 30)
    chicas = [leer_rgba(p) for p in sorted((RAIZ / 'assets/recortes').glob('azul-*.png'))]
    grandes = [leer_rgba(p) for p in sorted((RAIZ / 'assets/recortes').glob('grande-*.png'))]

    gotas = []
    for n in laminas:
        lejos, medio = DENSIDAD[n]
        x0, x1 = (n - 1) * 1080 - 40, n * 1080 + 40
        gotas += lluvia(rng, x0, x1, lejos, 'lejos', (12, 30), CAJAS_TEXTO.get(n, ()))
        gotas += lluvia(rng, x0, x1, medio, 'medio', (36, 84), CAJAS_TEXTO.get(n, ()))
    for x, y, tam, giro, esp, capa in sorted(gotas, key=lambda g: g[2]):
        sp = transformar(rng.choice(chicas), tam, giro, esp)
        sp = iluminar(sp, .74 if capa == 'lejos' else .82)
        b = fondo_borroso[int(np.clip(y, 0, H - 1)), int(np.clip(x, 0, W - 1))]
        sp = profundidad(sp, capa, b, 3 if capa == 'medio' else 0)
        componer(base, sp, int(x - sp.shape[1] / 2), int(y - sp.shape[0] / 2))

    for n in laminas:
        if n in MONTONES:
            x0, x1, y0, y1 = MONTONES[n]
            monton(base, rng, chicas, x0, x1, y0, y1)

    componer(base, leer_rgba(RAIZ / 'capas/texto-delante.png')[:H, :W], 0, 0)

    if 4 in laminas or 5 in laminas:
        emp = leer_rgba(RAIZ.parent / 'assets/fotos/hd/paquete_dulcesysaladas.png')
        sp = transformar(emp, 620, -12)
        sp = iluminar(sp, .85)
        sp = profundidad(sp, 'cerca', None, 4)
        componer(base, sp, int(4430 - sp.shape[1] / 2), int(600 - sp.shape[0] / 2))

    for n in laminas:
        for x, y, tam, giro, esp, f in CERCANAS.get(n, []):
            src = grandes[int(f[1]) - 1] if f.startswith('g') else rng.choice(chicas)
            tam = min(tam, src.shape[1] * .95)
            sp = transformar(src, tam, giro, esp)
            sp = enfocar(iluminar(sp, 1.14 if f.startswith('g') else .95))
            sp = profundidad(sp, 'cerca', None, int(tam * .01))
            componer(base, sp, int(x - sp.shape[1] / 2), int(y - sp.shape[0] / 2))

    # Gradación común
    img = np.clip(base, 0, 1)
    brillo = np.clip(img - .72, 0, 1)
    img = np.clip(img + cv2.GaussianBlur(brillo, (0, 0), 24) * .5, 0, 1)
    yy = np.linspace(-1, 1, H, dtype=np.float32)[:, None, None]
    img = img * (1 - .16 * yy ** 4)                                    # viñeta arriba y abajo
    img = np.clip((img - .5) * 1.04 + .5, 0, 1)
    grano = np.random.default_rng(5).normal(0, .016, (H, W, 1)).astype(np.float32)
    img = np.clip(img + grano, 0, 1)
    out = (img * 255 + .5).astype(np.uint8)

    salida = RAIZ / 'final'
    salida.mkdir(exist_ok=True)
    if len(laminas) == 6:
        Image.fromarray(out).save(salida / 'tira-completa.png')
    for n in laminas:
        Image.fromarray(out[:, (n - 1) * 1080:n * 1080]).save(salida / f'lamina-{n}.png')
    print('listo:', laminas)


if __name__ == '__main__':
    main([int(a) for a in sys.argv[1:]] or [1, 2, 3, 4, 5, 6])
