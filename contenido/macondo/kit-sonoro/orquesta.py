"""Orquesta de Macondo: toca partituras con instrumentos reales grabados (VSCO 2 CE, CC0, carpeta orquesta/).
    from orquesta import Orquesta;  o = Orquesta(17);  o.nota('marimba', 0.0, 1.0, 'G4', .8);  seco, sala = o.mezclar()
Cada nota: instrumento, segundo, duración en segundos, altura ('G4' o número MIDI), fuerza 0-1. Las alturas y los tiempos se humanizan muy poco, siempre igual."""
import json, os, subprocess, numpy as np
from scipy import signal
A = os.path.dirname(os.path.abspath(__file__)) + '/orquesta/'; SR = 48000; M = json.load(open(A + 'manifest.json'))['instruments']
midi = lambda n: n if not isinstance(n, str) else {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}[n[0]] + (n[1] == '#') - (n[1] == 'b') + 12 * (int(n[-1]) + 1)
# dónde se sienta cada uno (−1 izquierda, 1 derecha) y qué tan lejos está (0 cerca, 1 al fondo)
SILLA = dict(marimba=(-.12, .12), harp=(-.45, .4), violins=(-.5, .55), violas=(.15, .55), celli=(.4, .5), basses=(.5, .5), violinsPizz=(-.4, .32), celliPizz=(.28, .28), flute=(-.2, .42), oboe=(.12, .42), clarinet=(.22, .3), bassoon=(.35, .3), horn=(-.4, .7), glockenspiel=(.42, .5), timpani=(.2, .7), timpaniRoll=(.2, .75), triangle=(.5, .5), cymbal=(-.3, .7), bassdrum=(0, .55), woodblock=(.34, .3))
_c = {}
def leer(f):
    if f not in _c: _c[f] = np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
    return _c[f]
def iglesia(t60=1.5, pre=.018, d=2.2, brillo=5200):                               # sala de madera: primeras reflexiones y cola que se oscurece
    g = np.random.default_rng(3); n = int(d * SR); t = np.arange(n) / SR; y = np.zeros((n, 2))
    for c in (0, 1):
        x = g.standard_normal(n); a = signal.sosfilt(signal.butter(2, [180, 1500], 'band', fs=SR, output='sos'), x) * np.exp(-6.9 * t / t60); b = signal.sosfilt(signal.butter(2, [1500, brillo], 'band', fs=SR, output='sos'), x) * np.exp(-6.9 * t / (t60 * .55)); y[:, c] = (a + .6 * b) * np.minimum(1, t / .03)
        for k in range(9): p = int((.007 + .052 * g.random()) * SR); y[p, c] += g.choice([-1, 1]) * 2.2 * (1 - k / 14)
    y = np.vstack([np.zeros((int(pre * SR), 2)), y]); return y / np.sqrt((y ** 2).sum(0))
class Orquesta:
    def __init__(s, dur, cola=4, semilla=8): s.n = int((dur + cola) * SR); s.rng = np.random.default_rng(semilla); s.pistas = {}; s.vuelta = {}
    def nota(s, ins, t, d, alt=None, v=.7, variante=None, humano=1, curva=None, tono=None, pista=None):
        """curva: [(fracción, volumen), …] para crecer o apagarse. tono: función(segundos) → semitonos, para glissandos."""
        I = M[ins]; L = [x for x in I['samples'] if variante is None or x.get('variant') == variante]
        if not I['pitched'] and variante is None: L = [x for x in L if x.get('variant') == I.get('defaultVariant')]
        r = s.rng; alt = None if alt is None else midi(alt)
        if I['pitched']: q = min(abs(x['midi'] - alt) for x in L); L = [x for x in L if abs(x['midi'] - alt) == q]; L.sort(key=lambda x: x.get('vel', 1)); x = L[0] if v < .5 else L[-1]
        else: k = s.vuelta[ins] = s.vuelta.get(ins, -1) + 1; x = L[k % len(L)]
        w = leer(A + x['file']); sem = (alt - x['midi'] - x.get('tune', 0) / 100 + r.normal(0, .025) * humano) if I['pitched'] else r.normal(0, .15) * humano; paso = 2 ** (sem / 12)
        t = max(0, t + r.normal(0, .006) * humano); rel = I['release']; sosten = I['sustain'] or I.get('damp'); total = d + rel if sosten else x['duration'] / paso; n = int(total * SR); u = np.arange(n) / SR
        pos = np.cumsum(np.full(n, paso) * (2 ** (np.array([tono(a) for a in u[::64]]).repeat(64)[:n] / 12) if tono else 1)) / SR
        if I['sustain'] and 'loopStart' in x: a, b = x['loopStart'], x['loopEnd']; pos = np.where(pos < b, pos, a + np.mod(pos - a, b - a))
        y = np.interp((pos + x['offset']) * SR, np.arange(len(w)), w, right=0)
        if sosten: y *= np.where(u < d, 1, np.cos(np.clip((u - d) / rel, 0, 1) * np.pi / 2) ** 2)
        else: y[-600:] *= np.linspace(1, 0, len(y[-600:]))
        if curva: y *= np.interp(u / d, *zip(*curva))
        f = float(np.clip(v * (1 + r.normal(0, .05) * humano), .03, 1)); y = signal.sosfilt(signal.butter(1, min(20000, 1500 + 17000 * f ** 1.25), fs=SR, output='sos'), y)     # más suave = más oscuro, no solo más bajo
        y *= f ** 1.5 * I['gain'] * x.get('gain', 1); i = int(t * SR); z = s.pistas.setdefault(pista or ins, np.zeros(s.n)); m = min(len(y), s.n - i); z[i:i + m] += y[:m]
    def mezclar(s, niveles={}, ir=None):
        ir = iglesia() if ir is None else ir; seco = np.zeros((s.n, 2)); env = np.zeros((s.n, 2))
        for k, z in s.pistas.items():
            p, lejos = SILLA.get(k, (0, .4)); z = z * niveles.get(k, 1); g = np.array([np.cos((p + 1) * np.pi / 4), np.sin((p + 1) * np.pi / 4)]) * 1.41
            seco += z[:, None] * g * (1 - .45 * lejos); env += z[:, None] * (g * .5 + .5) * (.22 + .55 * lejos)
        return seco, signal.fftconvolve(env, ir, axes=0)[:s.n]
