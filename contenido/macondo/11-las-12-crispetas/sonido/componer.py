"""Sonido de «Las 12 crispetas de la buena suerte»: python3 sonido/componer.py
Todo sale de ../tiempos.json. Idea: cada número del 1 al 12 tiene una nota. Suena cuando la crispeta aterriza, cuando el número se enciende en el reel y cuando aparece su deseo en la historia.
Original del proyecto. Instrumentos: VSCO 2 CE (CC0). Pops, pestillo y destellos: SFX Kit by Wyzowl (CC0). Tic tac, campana de las doce y maraca: síntesis propia."""
import csv, json, os, subprocess, sys, numpy as np
from scipy import signal
from scipy.io import wavfile
A = os.path.dirname(os.path.abspath(__file__)); J = json.load(open(A + '/../tiempos.json')); SR = 48000; BIB = A + '/../../06-reel-diccionario-navidad/v2/sonido/biblioteca/'; sys.path.insert(0, A + '/../../kit-sonoro'); from orquesta import Orquesta, midi, iglesia
ESC = 'D4 G4 A4 B4 D5 E5 G5 A5 B5 D6 E6 G6'.split(); db = lambda v: 10 ** (v / 20); rng = np.random.default_rng(11); IR = iglesia(1.3); os.makedirs(A + '/pistas', exist_ok=True)
def leer(f): return np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', BIB + f + '.flac', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
def recorta(x): i = np.argmax(abs(x) > abs(x).max() * .12); return x[max(0, i - 48):] / abs(x).max()
POPS = [recorta(leer('pop-small-bubble')), recorta(leer('pop-medium-bubble'))]; PEST = recorta(leer('mechanical-lock-light')); BRI = [leer('shimmer-short-soft'), leer('shimmer-medium-soft'), leer('shimmer-long-soft')]; BRI = [b / abs(b).max() for b in BRI]
def tono(x, sem): k = 2 ** (sem / 12); n = int(len(x) / k); return np.interp(np.arange(n) * k, np.arange(len(x)), x)
def tic(alto): t = np.arange(int(.07 * SR)) / SR; x = np.sin(6.283 * (2900 if alto else 2150) * t) * np.exp(-t * 95) + .55 * np.sin(6.283 * (5200 if alto else 4100) * t) * np.exp(-t * 190) + .35 * rng.standard_normal(len(t)) * np.exp(-t * 700); return x / abs(x).max()
def campana(f0, d=5):                                                                # parciales de campana fundida: zumbido, prima, tercera menor, quinta, nominal
    t = np.arange(int(d * SR)) / SR; x = sum(a * np.sin(6.283 * f0 * r * t + i) * np.exp(-t * z) for i, (r, a, z) in enumerate([(.5, .55, .7), (1, .8, 1.0), (1.19, .5, 1.5), (1.5, .3, 1.9), (2, .9, 1.6), (2.52, .3, 2.6), (3.01, .25, 3.2), (4.1, .18, 4.5)])); x += .25 * signal.sosfilt(signal.butter(2, [900, 5000], 'band', fs=SR, output='sos'), rng.standard_normal(len(t))) * np.exp(-t * 60); return x / abs(x).max()
def maraca(v): t = np.arange(int(.06 * SR)) / SR; return signal.sosfilt(signal.butter(2, 5200, 'high', fs=SR, output='sos'), rng.standard_normal(len(t))) * np.sin(np.pi * np.clip(t / .05, 0, 1)) ** 2 * v * .3
class Pieza:
    def __init__(s, dur, ppm): s.D = dur; s.P = 60 / ppm; s.N = int(round(dur * SR)); s.T = s.N + 4 * SR; s.o = Orquesta(dur, 4); s.fx = np.zeros((s.T, 2)); s.guia = []
    def n(s, ins, b, d, notas, v, **k):
        for q in (notas.split() if isinstance(notas, str) else [notas]): s.o.nota(ins, b * s.P, d * s.P, q, v, **k)
    def e(s, b, x, v, pan=0, que=None):
        i = int(round(b * s.P * SR)); m = min(len(x), s.T - i); s.fx[i:i + m] += x[:m, None] * v * np.array([np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)]) * 1.41
        if que: s.guia.append((round(b * s.P, 3), que))
    def cierra(s, nombre, niveles, bucle=True):
        seco, sala = s.o.mezclar(niveles, IR); mus = seco + sala * .8; fx = s.fx + signal.fftconvolve(s.fx, IR, axes=0)[:s.T] * .22
        def corta(x): y = x[:s.N].copy(); z = x[s.N:]; m = min(len(z), s.N); y[:m] += z[:m] * (.7 if bucle else 0); return y if bucle else y * np.minimum(1, (s.N - np.arange(s.N)) / (.25 * SR))[:, None]
        mus, fx = corta(mus), corta(fx); mus *= db(-17) / np.sqrt((mus ** 2).mean()); fx *= db(-21) / np.sqrt((fx ** 2).mean()); guardar(mus + fx, f'{A}/mezcla-{nombre}.wav', -14); guardar(mus, f'{A}/pistas/{nombre}-musica.wav', -16); guardar(fx, f'{A}/pistas/{nombre}-efectos.wav', -20); return mus, fx
def sonoridad(x): f = '/tmp/_l.wav'; wavfile.write(f, SR, x.astype(np.float32)); r = subprocess.run(['ffmpeg', '-hide_banner', '-i', f, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr; return float(r.split('I:')[-1].split('LUFS')[0])
def guardar(x, f, meta):
    for _ in range(4):
        x = x * db(meta - sonoridad(x)); e = np.maximum(abs(x).max(1), 1e-9); g = np.minimum(1, db(-2.2) / e); g = signal.filtfilt(*signal.butter(1, 60, fs=SR), -signal.order_filter(-g, np.ones(193), 192)) if g.min() < 1 else g; x = x * np.minimum(g, 1)[:, None]; x = np.clip(x, -db(-2), db(-2))
    wavfile.write(f, SR, (x * 32767).astype(np.int16)); print(os.path.basename(f), round(sonoridad(x), 1), 'LUFS  pico', round(20 * np.log10(abs(x).max()), 1))
sube = [(0, .15), (.7, .6), (1, 1)]; cae = [(0, 1), (.4, .6), (1, .15)]; largo = [(0, .3), (.3, 1), (.8, .9), (1, .4)]
# =================================================================== REEL
r = Pieza(J['duracion'], J['bpm']); S = J['pulsos']
for i in range(18): r.e(i * .5, tic(i % 2 == 0), (.62 if i < 8 else .34) * (1 if i % 2 == 0 else .7), (-.25, .25)[i % 2], 'tic tac' if i == 0 else None)
# gancho: pizzicato en puntas de pie; la uva que no se aguanta
for b, a, v in ((0, 'G2', .62), (.75, 'D3', .46), (1.5, 'G2', .5), (2, 'E2', .6), (2.75, 'B2', .46), (3.5, 'D3', .5)): r.n('celliPizz', b, .5, a, v)
for b, a, v in ((.5, 'B4 D5', .36), (1, 'B4', .3), (1.5, 'D5', .4), (2.5, 'B4 E5', .38), (3, 'C5', .34), (3.25, 'D5', .4), (3.5, 'E5', .46), (3.75, 'F#5', .52)): r.n('violinsPizz', b, .3, a, v)
for b in (1, 2, 3): r.e(b + .02, tono(POPS[0], 7 + b), .1 + .04 * b, .4)
r.n('violins', 2.5, 1.5, 'F#5', .22, curva=sube)
# pops: uno por uva; aterrizajes: la escalera de doce notas
for k, (a, b) in enumerate(zip(J['pops'], J['llegadas'])):
    r.e(a, tono(POPS[1 if k == 0 else 0], 0 if k == 0 else -3 + k * .7), 1.25 if k == 0 else .85, (-.5, .5)[k % 2] * .6, f'pop de la uva {k + 1}'); q = ESC[k]; r.n('marimba', b, .6, q, .62 + .02 * k, humano=.3); r.n('violinsPizz', b, .3, q if midi(q) >= 55 else 'G4', .4 + .02 * k, humano=.3); (k > 5) and r.n('glockenspiel', b, .8, midi(q) if midi(q) >= 79 else midi(q) + 12, .2, humano=.3); r.guia.append((round(b * r.P, 3), f'llega la crispeta {k + 1}: {q}'))
r.e(4, BRI[0], .3); r.n('harp', 4, 1, 'G3 D4 G4 B4', .5); r.n('celliPizz', 4, .5, 'G2', .7)
for i, a in enumerate('G2 B2 D3 E2 G2 B2 C3 D3'.split()): r.n('celliPizz', 5 + i * .375, .4, a, .5 + .03 * i)
r.n('violas', 5, 3, 'D4 G4', .4, curva=sube); r.n('violins', 5.5, 2.5, 'A4 C5', .42, curva=sube); r.n('timpaniRoll', 6.5, 1.5, 'D3', .42, curva=sube); r.n('cymbal', 6.6, 1.4, None, .4, variante='swell')
# medianoche
r.e(8, campana(392), .5, 0, 'campanada de medianoche'); r.e(8, PEST, .25); r.e(8.05, BRI[2], .32)
for ins, a, v in (('horn', 'G3 D4 B4', .66), ('violins', 'B4 D5 G5', .62), ('violas', 'D4 G4', .55), ('celli', 'G2 D3', .68), ('basses', 'G2', .62), ('trombone', 'G2 D3', .5)): r.n(ins, 8, 1, a, v, curva=cae)
r.n('timpani', 8, 1.5, 'G2', .68); r.n('bassdrum', 8, 1, None, .5, variante='hit')
# juego: cada número, su nota; dos vueltas
g0 = S['juego']
for i in range(24):
    b = g0 + i * .25; q = ESC[i % 12]; r.n('marimba', b, .3, q, .5 + .1 * (i % 4 == 0) + .006 * i, humano=.2); r.e(b, maraca(1 if i % 4 == 0 else .6), .9, .3); i % 2 == 0 and r.e(b, tic(i % 4 == 0), .2, -.2); i > 11 and r.n('violinsPizz', b, .2, q if midi(q) >= 55 else 'G4', .36, humano=.2)
    if i < 12: r.guia.append((round(b * r.P, 3), f'se enciende el {i + 1}: {q}'))
for b, a in ((0, 'G2'), (.75, 'D3'), (1.5, 'E2'), (2.25, 'B2'), (3, 'C3'), (3.75, 'G2'), (4.5, 'D3'), (5.25, 'D3')): r.n('celliPizz', g0 + b, .5, a, .66); r.n('woodblock', g0 + b + .5, .2, None, .3)
for b, a in ((0, 'B3 D4'), (1.5, 'G3 B3'), (3, 'C4 E4'), (4.5, 'C4 F#4')): r.n('violas', g0 + b, 1.4, a, .34, curva=largo); r.n('clarinet', g0 + b + .5, .25, a.split()[1], .4)
r.n('snareRoll', g0 + 4.75, 1.2, None, .18, curva=sube) if 0 else None; r.n('cymbal', g0 + 4.8, 1.2, None, .3, variante='swell')
# cierre: una sola crispeta; firma de Macondo (pop, re-sol-si, destello)
c = S['cierre']; r.e(c, POPS[1], .7, 0, 'sale la crispeta 12'); r.n('harp', c, 1, 'G2 D3 G3 B3', .5)
for i, a in enumerate('D4 E4 G4 A4 B4 D5 E5 G5'.split()): r.n('harp', c + i * .125, 1, a, .4)
for ins, a, v in (('violins', 'D5 G5', .46), ('violas', 'B3 D4', .42), ('celli', 'G2 D3', .5), ('horn', 'G3 B3', .36)): r.n(ins, c, 3.4, a, v, curva=[(0, .6), (.3, 1), (1, .1)])
for b, a in ((1.5, 'D5'), (1.75, 'G5'), (2, 'B5')): r.n('marimba', c + b, 1, a, .62, humano=.3); r.n('glockenspiel', c + b, 1, midi(a) + 12, .24, humano=.3)
r.e(c + 2.02, BRI[1], .3, 0, 'firma: re, sol, si y destello'); r.e(c + 1.47, POPS[0], .3)
for i in range(10): r.e(c + i * .5, tic(i % 2 == 0), .12 + .05 * max(0, i - 4), (-.25, .25)[i % 2])
r.e(19.42, tono(POPS[1], 3), .6, .4, 'la crispeta vuelve a ser uva'); r.n('violinsPizz', 19, .3, 'D5', .36); r.n('violinsPizz', 19.5, .3, 'F#5', .42); r.n('celliPizz', 19, .5, 'D3', .5)
NIV = dict(marimba=1.25, violins=.6, violas=.6, celli=.75, basses=.85, horn=.6, trombone=.45, clarinet=.6, harp=.95, glockenspiel=.7, celliPizz=1.05, violinsPizz=.95, timpani=.7, timpaniRoll=.45, cymbal=.35, bassdrum=.75, woodblock=.35)
m1, f1 = r.cierra('reel', NIV)
# =================================================================== HISTORIA: ruleta. 150 ppm en 3/4; 1 pulso = 12 cuadros = 6 deseos, así que la rueda y la música van juntas
h = Pieza(12, 150); ORD = json.load(open(A + '/../orden.json'))
def diente(v): t = np.arange(int(.03 * SR)) / SR; x = np.sin(6.283 * 1750 * 2 ** (v / 12) * t) * np.exp(-t * 260) + .4 * np.sin(6.283 * 3900 * t) * np.exp(-t * 420); return x / abs(x).max()
DI = [diente(v) for v in (0, 2, 4)]
for i, k in enumerate(ORD): h.e(i / 6, DI[i % 3 and 1 + i % 2], (.3 if i % 6 == 0 else .17 if i % 2 == 0 else .1), (-.35, .35)[i % 2], 'la rueda: 15 deseos por segundo' if i == 0 else None)
AC = [('G2', 'D3', 'G4 B4 D5 G5'), ('E2', 'B2', 'G4 B4 E5 G5'), ('C3', 'G2', 'G4 C5 E5 G5'), ('D3', 'A2', 'F#4 A4 D5 F#5'), ('G2', 'D3', 'G4 B4 D5 G5'), ('E2', 'B2', 'G4 B4 E5 B5'), ('C3', 'G2', 'A4 C5 E5 A5'), ('A2', 'E3', 'A4 C5 E5 A5'), ('D3', 'A2', 'A4 D5 F#5 A5'), ('D3', 'F#3', 'A4 C5 F#5 D6')]
for c, (x, y, z) in enumerate(AC):
    b = c * 3; z = z.split(); h.n('celliPizz', b, .8, x, .66); [h.n('celliPizz', b + u, .4, y, .36) for u in (1, 2)]; [h.n('violinsPizz', b + u, .3, ' '.join(z[1:3]), .32) for u in (1, 2)]
    for i, q in enumerate((0, 1, 2, 3, 2, 1, 2, 3, 2)): h.n('marimba', b + i / 3, .3, z[q], .5 + .1 * (i % 3 == 0) + .012 * c, humano=.15)
    h.n('violas', b, 2.9, z[0], .24 + .012 * c, curva=largo); c > 4 and h.n('violins', b, 2.9, z[2], .26 + .012 * c, curva=largo); c % 2 == 0 and h.n('glockenspiel', b, 1, midi(z[3]) + (12 if midi(z[3]) < 79 else 0), .22)
    [h.e(b + u, maraca(.8 if u == 0 else .45), .55, .3) for u in (0, 1, 2)]
h.e(0, POPS[1], .5, 0, 'pop: empieza a girar'); h.e(0, BRI[0], .2); h.n('cymbal', 28, 2, None, .22, variante='swell')
m2, f2 = h.cierra('historia', NIV)
with open(A + '/guia-sincronizacion.csv', 'w', newline='') as f: w = csv.writer(f); w.writerow(['pieza', 'segundo', 'qué suena']); [w.writerow([n, *x]) for n, p in (('reel', r), ('historia', h)) for x in sorted(p.guia)]
L = lambda z, a, b: round(20 * np.log10(np.sqrt((z[int(a * r.P * SR):int(b * r.P * SR)] ** 2).mean()) + 1e-9), 1)
for a, b, q in ((0, 4, 'gancho'), (4, 8, 'pops'), (8, 9, 'medianoche'), (9, 15, 'juego'), (15, 20, 'cierre')): print(q, 'música', L(m1, a, b), 'efectos', L(f1, a, b))
