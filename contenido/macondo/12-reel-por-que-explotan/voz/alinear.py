"""Saca el segundo de cada palabra de una toma entregada, comparándola con la voz guía (mismo guion, tiempos exactos por letra).
  python3 voz/alinear.py toma.mp3 tramos.json [corte1,corte2,…]     ocho puntos de corte, en el silencio entre líneas; sin ellos (o con «-»), los busca
  aire: 02=5.27,08=28.78 dice dónde empieza la primera palabra si antes hay un suspiro o una respiración
Después: python3 voz/cortar.py toma.mp3 tramos.json"""
import json, os, re, sys, numpy as np, librosa
A = os.path.dirname(os.path.abspath(__file__)); G = json.load(open(A + '/../guion.json'))['lineas']; SR = 16000; H = 160
def leer(f): return librosa.load(f, sr=SR, mono=True)[0]
def rasgos(y):
    m = librosa.feature.mfcc(y=y / (abs(y).max() + 1e-9), sr=SR, n_mfcc=20, hop_length=H, n_fft=512, n_mels=40, fmin=80)[1:]; m = np.vstack([m, librosa.feature.delta(m)]); return (m - m.mean(1, keepdims=True)) / (m.std(1, keepdims=True) + 1e-6)
def voz(y, u=.03): e = np.sqrt(np.convolve(y ** 2, np.ones(320) / 320, 'same')); v = np.where(e > e.max() * u)[0]; return v[0] / SR, v[-1] / SR
def alinear(a, b): D, w = librosa.sequence.dtw(rasgos(a), rasgos(b), metric='cosine'); return D[-1, -1] / len(w), w[::-1]
y = leer(sys.argv[1]); dur = len(y) / SR
AIRE = dict((k, float(v)) for k, v in (x.split('=') for x in sys.argv[4].split(','))) if len(sys.argv) > 4 else {}
if len(sys.argv) > 3 and sys.argv[3] != '-': K = list(map(float, sys.argv[3].split(',')))
else:
    e = np.sqrt(np.convolve(y ** 2, np.ones(480) / 480, 'same')); q = e < e.max() * .02; d = np.diff(np.r_[0, q, 0]); R = [(b - a, (a + b) / 2 / SR) for a, b in zip(np.where(d > 0)[0], np.where(d < 0)[0]) if a > 0 and b < len(y)]; K = sorted(c for _, c in sorted(R)[-(len(G) - 1):])
K = [0] + K + [dur]; T, GU = [], []
for a, b in zip(K, K[1:]): p, q = voz(y[int(a * SR):int(b * SR)]); T.append((max(a, a + p - .06), min(b, a + q + .12)))
T = [(AIRE.get(g['id'], a), b) for g, (a, b) in zip(G, T)]; sal = {}
for g, (a, b) in zip(G, T):
    J = json.load(open(f"{A}/guia/{g['id']}.json")); z = leer(f"{A}/guia/{g['id']}.mp3"); s = re.sub(r'\[[^\]]*\]', lambda m: ' ' * len(m.group()), ''.join(J['letras'])); p, q = voz(z); GU.append((z[int(p * SR):int(q * SR)], p, [(m.group(), J['inicio'][m.start()]) for m in re.finditer(r'\S+', s)]))
seg = [y[int(a * SR):int(b * SR)] for a, b in T]; M = np.array([[alinear(z, x)[0] for z, _, _ in GU] for x in seg]); print('costo propio y mejor ajeno:', [(round(M[i, i], 2), round(np.delete(M[i], i).min(), 2)) for i in range(len(G))])
for g, (a, b), x, (z, p, W) in zip(G, T, seg, GU):
    c, w = alinear(z, x); P = [(k, a + float(np.median(w[w[:, 0] == min(max(0, int((t - p) * SR / H)), w[:, 0].max()), 1])) * H / SR) for k, t in W]; assert ' '.join(k for k, _ in P) == g.get('dicho', g['texto']), P
    P[0] = (P[0][0], a + .06); sal[g['id']] = [round(a, 3), round(b, 3), ' '.join(f'{k} {t:.3f}' for k, t in P)]; print(g['id'], *sal[g['id']])
json.dump(sal, open(sys.argv[2], 'w'), ensure_ascii=False, indent=1)
