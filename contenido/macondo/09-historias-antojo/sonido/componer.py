"""Música y efectos de las dos historias: python3 sonido/componer.py → historia-1.wav (6 s) y historia-2.wav (7 s)
Vuelve la melodía de seis notas del reel 08, con la misma orquesta (VSCO 2 CE, CC0). La primera se queda en pregunta (re); la segunda la contesta (sol).
Composición original. Efectos: SFX Kit by Wyzowl (CC0), de la biblioteca del reel 06, y síntesis propia."""
import os, subprocess, sys, tempfile, numpy as np
from scipy import signal
from scipy.io import wavfile
from scipy.ndimage import maximum_filter1d, uniform_filter1d
A = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, A + '/../../kit-sonoro'); from orquesta import Orquesta, midi, iglesia
SR = 48000; B = .5; BIB = A + '/../../06-reel-diccionario-navidad/v2/sonido/biblioteca/'; tmp = tempfile.mkdtemp(); db = lambda v: 10 ** (v / 20)
MOTIVO = [(0, .5, 'D5'), (.5, .5, 'G5'), (1, .5, 'A5'), (1.5, 1, 'D6'), (2.5, .5, 'A5'), (3, 1, 'G5')]; largo = [(0, .2), (.35, 1), (.8, .9), (1, .4)]; crece = [(0, .08), (.6, .45), (1, 1)]
def hacer(dur):
    O = Orquesta(dur, 3, semilla=9); fx = np.zeros((int((dur + 3) * SR), 2)); rng = np.random.default_rng(9)
    def n(ins, b, d, alt, v, **k): [O.nota(ins, b * B, d * B, q, v, **k) for q in (alt.split() if isinstance(alt, str) else [alt])]
    def mot(b0, ins, v, oct=0, solo=9, l=1.0): [n(ins, b0 + b, d * l, midi(a) + 12 * oct, v * (1.12 if a == 'D6' else 1)) for b, d, a in MOTIVO[:solo]]
    def poner(y, s, v, pan=0): y = np.asarray(y, float); y = y[:, None].repeat(2, 1) if y.ndim == 1 else y; y = y / (abs(y).max() + 1e-9) * v; p = np.full(len(y), pan) if np.ndim(pan) == 0 else pan; y = np.c_[y[:, 0] * (1 - np.clip(p, 0, 1)), y[:, 1] * (1 + np.clip(p, -1, 0))]; i = int(s * SR); m = min(len(y), len(fx) - i); fx[i:i + m] += y[:m]
    bib = lambda q: np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', BIB + q + '.flac', '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float).reshape(-1, 2)
    def barrido(d, a, b):
        y = rng.standard_normal(int(d * SR)); L = np.array([signal.sosfilt(signal.butter(2, [k * .7, k * 1.5], 'band', fs=SR, output='sos'), y) for k in np.geomspace(a, b, 20)]); w = np.linspace(0, 19, len(y)); i = np.clip(w.astype(int), 0, 18); r = np.arange(len(y)); return (L[i, r] * (1 - w + i) + L[i + 1, r] * (w - i)) * np.sin(np.pi * np.linspace(0, 1, len(y))) ** 1.5
    return O, n, mot, poner, bib, barrido, fx
def avion(O, t, d, v, curva, tono): O.nota('celli', t, d, 'C3', v, curva=[(k / 160, (.45 + .55 * abs(np.sin(np.pi * 18.7 * d / 1.7 * k / 160))) * np.interp(k / 160, *zip(*curva))) for k in range(161)], tono=lambda u: np.interp(u / d, *zip(*tono)), humano=0, pista='avion')
def cerrar(O, fx, dur, f):
    av = O.pistas.pop('avion', None); seco, sala = O.mezclar(dict(marimba=1.25, violins=.62, violas=.6, celli=.8, basses=.95, clarinet=.72, flute=.62, harp=.95, glockenspiel=.8, celliPizz=1.15, violinsPizz=.95, woodblock=.7, triangle=.5, cymbal=.4, timpani=.6)); x = seco + sala + fx * .6
    if av is not None: x += (av / abs(av).max() * .07)[:, None]
    n = int(dur * SR); x = x[:n]; q = int(.35 * SR); x[-q:] *= np.cos(np.linspace(0, np.pi / 2, q))[:, None] ** 1.2
    def lufs(z): wavfile.write(tmp + '/l.wav', SR, z.astype(np.float32)); e = subprocess.run(['ffmpeg', '-hide_banner', '-i', tmp + '/l.wav', '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr; return float(e.split('I:')[-1].split('LUFS')[0])
    x *= db(-14 - lufs(x))
    for _ in range(4): x = x / uniform_filter1d(maximum_filter1d(np.maximum(1, abs(x).max(1) / db(-2)), 385), 192)[:, None]; x *= db(min(0, -14 - lufs(x)))
    wavfile.write(f, SR, (np.clip(x, -1, 1) * 32767).astype(np.int16)); r = lambda a, b: round(20 * np.log10(np.sqrt((x[int(a * SR):int(b * SR)] ** 2).mean()) + 1e-9), 1); print(os.path.basename(f), 'LUFS', round(lufs(x), 1), 'pico', round(20 * np.log10(abs(x).max()), 1), 'por segundo', [r(i, i + 1) for i in range(int(dur))])
# 1 · el antojo: marimba sola, entra el arpa con las palmeras y la frase se queda abierta
O, n, mot, poner, bib, barrido, fx = hacer(6)
mot(0, 'marimba', .82); n('celliPizz', 0, 1.5, 'G2', .6); n('celliPizz', 2, 1, 'D3', .45); [n('harp', 3 + i * .125, 3, a, .3 + .04 * i) for i, a in enumerate('G3 B3 D4 E4 G4 A4 B4 D5'.split())]
mot(4, 'marimba', .74); mot(4, 'flute', .5, l=1.15); n('violins', 4, 4, 'E5 B4', .4, curva=largo); n('violas', 4, 4, 'G4', .4, curva=largo); [n('celliPizz', b, 1, a, .6) for b, a in ((4, 'C3'), (6, 'G3'), (8, 'A2'), (10, 'D3'))]; [n('harp', 4 + i * .5, 2, a, .42) for i, a in enumerate('C3 G3 D4 E4 G4 E4 D4 G3 A3 E4 G4 C5'.split())]
mot(8, 'marimba', .78, solo=3); mot(8, 'violinsPizz', .5, solo=3); n('marimba', 9.5, 2, 'D5', .72); n('violins', 8, 4, 'E5 C5', .4, curva=[(0, .5), (.5, 1), (1, .5)]); n('violas', 8, 4, 'G4 D4', .4, curva=largo); n('glockenspiel', 5.5, 2, 'D6', .26); n('glockenspiel', 10, 2, 'A6', .24); n('triangle', 3.5, 2, None, .3, variante='hit')
poner(bib('pop-medium-bubble'), .04, .5); poner(bib('pop-small-bubble'), 1.5, .22, -.1); poner(bib('pop-small-bubble'), 1.68, .16, .2); poner(barrido(1.0, 500, 2200), 1.75, .13, np.linspace(-.6, .6, 48000)); avion(O, 2.5, 3.5, .5, [(0, 0), (.4, .7), (.8, .9), (1, .6)], [(0, .35), (.7, 0), (1, -.5)]); cerrar(O, fx, 6, A + '/historia-1.wav')
# 2 · el sabor: el avión pasa, salta la crispeta y entra el tumbao; al final la frase sí termina
O, n, mot, poner, bib, barrido, fx = hacer(7)
avion(O, 0, 1.4, .5, [(0, .7), (.3, 1), (1, 0)], [(0, 0), (.4, -.4), (1, -2.4)]); poner(barrido(1.2, 380, 1500), 0, .2, np.linspace(-.7, .7, int(1.2 * SR))); n('harp', 0, 2, 'D3 A3', .5); [n('harp', .5 + i * .125, 2, a, .3 + .05 * i) for i, a in enumerate('A3 C4 D4 F#4 A4 C5 D5 F#5'.split())]; n('cymbal', 0, 1.7, None, .4, variante='swell')
G0 = 2; mot(G0, 'marimba', .86); mot(G0, 'violinsPizz', .5, l=.8); mot(G0 + 4, 'marimba', .84); mot(G0 + 4, 'flute', .56, l=1.15); mot(G0 + 4, 'violinsPizz', .46, l=.8)
for w, (a, b, ac1, ac2) in enumerate((('G2', 'D3', 'B3 D4', 'B3 E4'), ('C3', 'D3', 'C4 E4', 'C4 F#4'))):
    for q, z, v in ((0, a, .9), (1.5, b if w == 0 else 'G2', .7), (2, a if w == 0 else b, .86), (3.5, b, .7)): n('celliPizz', G0 + 4 * w + q, .9, z, v); n('basses', G0 + 4 * w + q, .42, z, v * .6)
    for q, z in ((.5, ac1), (1, ac1), (2.5, ac2), (3, ac2), (3.75, ac2)): n('marimba', G0 + 4 * w + q, .4, z, .42)
    for q in (0, .75, 1.5, 2.5, 3): n('woodblock', G0 + 4 * w + q, .2, None, .42, variante='claves')
    n('violas', G0 + 4 * w, 4, ac1, .32, curva=largo)
for q, d, a in ((4.75, .25, 'E4'), (5, .5, 'G4'), (6.25, .25, 'G4'), (6.5, .5, 'A4'), (7.25, .25, 'C5'), (7.5, .5, 'A4')): n('clarinet', G0 + q, d, a, .55)
F = G0 + 8; n('marimba', F, 3, 'G4 D5 G5', .84); n('celliPizz', F, 3, 'G2 D3', .8); n('harp', F, 3, 'G3 B3 D4 A4', .6); n('violins', F, 3.6, 'B4 D5', .42, curva=[(0, 1), (1, .1)]); n('violas', F, 3.6, 'G4', .4, curva=[(0, 1), (1, .1)]); [O.nota('marimba', F * B + .55 + i * .13, 1, a, .8, humano=0) for i, a in enumerate((74, 78, 79))]; n('glockenspiel', F + 1.62, 2, 'G6', .3); n('triangle', G0, 2, None, .34, variante='hit')
poner(bib('pop-medium-bubble'), .62, .3); [poner(bib('pop-small-bubble'), s, v, p) for s, v, p in ((.8, .3, 0), (.98, .26, -.5), (1.12, .26, .5))]; [poner(bib('foley-wood-touch'), s + .34, .09, p) for s, p in ((1.35, .3), (1.5, .4), (1.62, -.7), (1.7, .7))]; cerrar(O, fx, 7, A + '/historia-2.wav')
