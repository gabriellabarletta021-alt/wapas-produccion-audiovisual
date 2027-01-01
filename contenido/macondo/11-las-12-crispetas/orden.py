"""python3 orden.py → mide el parpadeo de la historia. python3 orden.py nuevo → además vuelve a revolver orden.json.
180 cambios: 15 tandas de los 12 deseos; entre dos apariciones del mismo hay al menos 4 distintos, también cuando la historia vuelve a empezar.
Parpadeo: un punto de la pantalla cambia de claro a oscuro y vuelve (10 % de luminancia o más, según WCAG 2.3.1). Se cuenta cuántas veces por segundo y en cuánta pantalla."""
import random, sys
import glob, json, numpy as np
from PIL import Image
def lum(im): a = np.asarray(im.convert('RGB').resize((108, 192), Image.LANCZOS), float) / 255; a = np.where(a <= .04045, a / 12.92, ((a + .055) / 1.055) ** 2.4); return a @ [.2126, .7152, .0722]
def giros(S):
    """S: cuadros × puntos. Devuelve en qué cuadro cada punto cambió de sentido (con histéresis de 0,1)."""
    lo = S[0].copy(); hi = S[0].copy(); d = np.zeros(S.shape[1], int); R = np.zeros(S.shape, bool)
    for i, s in enumerate(S):
        sube = (s - lo >= .1) & (lo < .8) & (d <= 0); baja = (hi - s >= .1) & (s < .8) & (d >= 0) & ~sube; R[i] = sube | baja
        d = np.where(sube, 1, np.where(baja, -1, d)); hi = np.where(sube | (d >= 0), np.maximum(np.where(sube, s, hi), s), hi); lo = np.where(baja | (d <= 0), np.minimum(np.where(baja, s, lo), s), lo); hi = np.where(baja, s, hi); lo = np.where(sube, s, lo)
    return R
def parpadeo(S, fps):
    """(destellos por segundo promedio en el medallón, % de pantalla con más de 3 por segundo en el peor segundo)"""
    c = np.vstack([np.zeros((1, S.shape[1]), int), giros(S).cumsum(0)]); w = int(fps); v = (c[w:] - c[:-w]) / 2; return float(v.mean() * S.shape[1] / (S.shape[1] * .135)), float((v > 3).mean(1).max() * 100)
if __name__ == '__main__':
    L = np.stack([lum(Image.open(f)).ravel() for f in sorted(glob.glob('tarjetas/*.png'))])
    if 'nuevo' in sys.argv:
        r, G = random.Random(), 4; ok = lambda w: all(w[i] not in w[max(0, i - G):i] for i in range(len(w))); o = []
        while not o or not ok(o + o[:G]):
            o = []
            for _ in range(15):
                q = r.sample(range(1, 13), 12)
                while not ok(o[-G:] + q): q = r.sample(range(1, 13), 12)
                o += q
        json.dump(o, open('orden.json', 'w'))
    o = json.load(open('orden.json')); a, b = parpadeo(L[np.array(o) - 1], 15); print(f'destellos por segundo en el medallón: {a:.1f} · pantalla con más de 3 por segundo: {b:.1f} % · veces por deseo:', np.bincount(o)[1:].tolist())
