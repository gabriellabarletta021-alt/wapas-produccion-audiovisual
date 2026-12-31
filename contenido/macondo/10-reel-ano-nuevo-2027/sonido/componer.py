"""Música, efectos, voz y mezclas del reel 10: python3 sonido/componer.py
Todo sale de ../tiempos.json: si cambia la voz, primero voz/tiempos.py y después esto.
Idea: la orquesta entera toca «GRANDES» y se calla de golpe; lo pequeño lo toca un piano solo, con cuatro notas. Esas cuatro notas (la, re, mi, fa sostenido) van creciendo hasta el 2027.
Música y arreglo originales. Orquesta: VSCO 2 CE (CC0). Piano, bajo y percusión menor: FluidR3 GM (MIT). Efectos: SFX Kit by Wyzowl (CC0) y síntesis propia."""
import csv, json, os, subprocess, sys, tempfile, mido, numpy as np
from scipy import signal
from scipy.io import wavfile
A = os.path.dirname(os.path.abspath(__file__)); Q = json.load(open(A + '/../tiempos.json')); SR = 48000; D = Q['duracion']; COLA = 4 * SR; N = int(round(D * SR)); P = 60 / Q['bpm']; rng = np.random.default_rng(10); tmp = tempfile.mkdtemp()
BIB = A + '/../../06-reel-diccionario-navidad/v2/sonido/biblioteca/'; sys.path.insert(0, A + '/../../kit-sonoro'); from orquesta import Orquesta, midi, iglesia
C, L = Q['cortes'], Q['lineas']; db = lambda v: 10 ** (v / 20); T = lambda d: np.arange(int(d * SR)) / SR; pal = lambda l, i: L[l]['palabras'][i][1]
B0 = {k: v / P for k, v in C.items()}; FIN = D / P; O = Orquesta(D, 4)
tG = pal('01', 5) - .06; tMini = pal('02', 3) - .05; tR = pal('04', 5) - .06; tNota = L['06']['fin'] + .12; tg = pal('09', 7) - .1; ta = pal('10', 0) - .22; tc = L['11']['fin'] - .55; tPlan = pal('04', 0) - .05
def n(ins, b, d, notas, v, **k):                                                      # b y d en negras; «D4 A4» es un acorde
    for q in (notas.split() if isinstance(notas, str) else [notas]): O.nota(ins, b * P, d * P, q, v, **k)
# ---- piano, bajo y percusión menor (SoundFont): eventos (segundo, duración, nota, fuerza)
GM = {'piano': (0, 0, []), 'bajo': (1, 32, []), 'perc': (9, 0, [])}
def g(que, b, d, notas, v):
    for q in (notas.split() if isinstance(notas, str) else [notas]): GM[que][2].append((max(0, b * P + rng.normal(0, .005)), d * P, midi(q) if isinstance(q, str) else q, int(np.clip(v * 127 + rng.normal(0, 3), 8, 124))))
def tocar(que):
    can, prog, ev = GM[que]; m = mido.MidiFile(ticks_per_beat=960); tr = mido.MidiTrack(); m.tracks.append(tr); tr.append(mido.MetaMessage('set_tempo', tempo=500000)); tr.append(mido.Message('program_change', channel=can, program=prog)); e = []
    for t, d, q, v in ev: e += [(t, 1, q, v), (t + d, 0, q, 0)]
    a = 0
    for t, on, q, v in sorted(e, key=lambda x: (x[0], x[1])): k = int(t * 1920); tr.append(mido.Message('note_on' if on else 'note_off', channel=can, note=q, velocity=v, time=k - a)); a = k
    m.save(f'{A}/{que}.mid'); f = f'{tmp}/{que}.wav'; subprocess.run(['fluidsynth', '-ni', '-g', '.7', '-R', '0', '-C', '0', '-r', str(SR), '-F', f, '/usr/share/sounds/sf2/FluidR3_GM.sf2', f'{A}/{que}.mid'], capture_output=True, check=True)
    x = wavfile.read(f)[1].astype(float) / 32768; y = np.zeros((N + COLA, 2)); k = min(len(x), len(y)); y[:k] = x[:k]; return y
MOT = [(0, .5, 'A4'), (.5, .5, 'D5'), (1, .5, 'E5'), (1.5, 1.5, 'F#5')]
largo = [(0, .25), (.35, 1), (.8, .9), (1, .5)]; crece = [(0, .08), (.6, .45), (1, 1)]; cae = [(0, 1), (.25, .5), (1, .32)]
# 1 · grandes cosas
for b in (.2, 1.2): n('celliPizz', b, .5, 'D3', .55); n('violinsPizz', b + .5, .4, 'A4 F#5', .42)
bG = tG / P; dG = C['pequenas'] / P - bG - .06
for ins, no, v in (('horn', 'D3 A3 D4 F#4', .95), ('trumpet', 'A4 D5 F#5', .8), ('trombone', 'D3 A3', .95), ('tuba', 'D2', .95), ('violins', 'D5 A5 F#5', .8), ('violas', 'D4 A4', .8), ('celli', 'D3', .9), ('basses', 'D2', .9)): n(ins, bG, dG, no, v, curva=cae)
n('timpani', bG, 3, 'D3', .95); n('bassdrum', bG, 2, None, .95, variante='hit'); n('cymbal', bG, dG, None, .55, variante='crash')
# 2 · cosas pequeñas: un piano solo
b = B0['pequenas']; Ls = B0['domingo'] - b; g('piano', b + .55, 2, 'F#6', .34); n('glockenspiel', b + .55, 2, 'F#6', .22)
for k, d, a in MOT: g('piano', b + 1.5 + k, d * 1.6, a, .46)
g('piano', b + 1.5, 2, 'D3 A3', .3); g('piano', b + 3, 2.6, 'G2 D3', .32); g('piano', b + 4.5, 1.2, 'B4 D5', .36); n('celli', b + 3, Ls - 3, 'G3', .3, curva=largo); n('violas', b + 3, Ls - 3, 'D4 B4', .26, curva=largo)
for i, a in enumerate('D5 E5 F#5 A5 B5 D6 E6 F#6 A6 B6 D7'.split()): O.nota('marimba' if i < 8 else 'glockenspiel', tMini + i * .105, .5, a, .5, humano=.3)
for i, a in enumerate('A3 D4 E4 F#4 A4 B4 D5 E5 F#5 A5 B5 D6'.split()): O.nota('harp', C['domingo'] - .3 + i * .045, 1, a, .32 + i * .02)
# 3 · domingo: sin afán
b = B0['domingo']; Ls = B0['planes'] - b; m = Ls / 2
n('violins', b + .3, m, 'F#4 B4', .34, curva=largo); n('violas', b + .3, m, 'D4', .34, curva=largo); n('celli', b + .3, m, 'G2 B2', .34, curva=largo); n('violins', b + m, m, 'E4 A4', .32, curva=largo); n('violas', b + m, m, 'C#4', .32, curva=largo); n('celli', b + m, m, 'F#2 A2', .34, curva=largo)
for i in range(int(Ls * 2)): a = ('G2 D3 B3 F#4 A4 F#4'.split() if i < Ls else 'A2 E3 C#4 G4 B4 G4'.split())[i % 6]; g('piano', b + .3 + i * .5, 1.6, a, .27 + .05 * (i % 2 == 0))
for k, d, a in ((1, 1.2, 'D5'), (2.2, .9, 'B4'), (3.1, 1.5, 'A4')): n('clarinet', b + k, d, a, .42, curva=largo)
# 4 · planes: el grupo se arma sobre la marcha
CON, CONB, CONT, GUI, GUIL, MAR, CLA = 63, 64, 62, 73, 74, 70, 75
def ritmo(b0, b1, v, guiro=True):
    b = b0
    while b < b1 - .05:
        k = round((b - b0) * 4) % 8
        g('perc', b, .2, MAR, v * [.62, .3, .5, .32][k % 4])
        if k in (0, 3, 6): g('perc', b, .2, CLA, v * .62)
        if k in (2, 3): g('perc', b, .2, CON, v * .72)
        if k == 6: g('perc', b, .2, CONB, v * .8)
        if k == 7: g('perc', b, .2, CONB, v * .62)
        if k in (0, 4): g('perc', b, .2, CONT, v * .5)
        if guiro and k in (0, 4): g('perc', b, .3, GUIL, v * .5)
        if guiro and k in (2, 3, 6, 7): g('perc', b, .1, GUI, v * .4)
        b += .25
b = B0['planes']; e = tR / P; ritmo(b, e, .8, False); sec = ['D', 'G', 'A', 'D']; ac = {'D': ('D3', 'A2', 'F#4 A4 D5'), 'G': ('G2', 'D3', 'G4 B4 D5'), 'A': ('A2', 'E3', 'G4 A4 C#5'), 'Bm': ('B2', 'F#3', 'F#4 B4 D5')}
def grupo(b, e, sec, v, cada=1.0):
    i = 0
    while b + i * cada < e - .05:
        r, q, a = ac[sec[i % len(sec)]]; x = b + i * cada
        for d, no, w in ((0, r, 1), (.75, q, .8)): 
            if x + d < e: g('bajo', x + d, .5, midi(no) - 12, v * .95 * w); n('celliPizz', x + d, .5, no, v * .85 * w)
        for d in (.5, 1) if cada > 1 else (.5,): 
            if x + d < e: n('marimba', x + d, .3, a, v * .5); g('piano', x + d, .25, a, v * .42)
        i += 1
grupo(b, e, sec, .8)
for k, d, a in ((.5, .25, 'A5'), (.75, .25, 'B5'), (1, .5, 'D6'), (1.75, .25, 'B5'), (2, .25, 'A5'), (2.25, .25, 'F#5'), (2.5, .6, 'E5')):
    if b + k < e: n('flute', b + k, d, a, .6); n('violinsPizz', b + k, .3, a, .42)
g('piano', e + .55, 3, 'G3 D4 A4 B4', .36); n('harp', e + .6, 3, 'G2 D3 A3 B3 D4', .36); n('glockenspiel', e + 1.1, 2, 'F#6', .2); n('violins', e + .5, B0['cancion'] - e - .5, 'B4 D5', .24, curva=largo)
# 5 · la canción
b = B0['cancion']; e = B0['ultima'] + .6; ritmo(b + .25, e, 1.0); grupo(b, e, ['D', 'Bm', 'G', 'A', 'D', 'D'], 1.0)
CAN = [(0, .5, 'A4'), (.5, .5, 'D5'), (1, .5, 'E5'), (1.5, .75, 'F#5'), (2.25, .25, 'G5'), (2.5, .5, 'F#5'), (3, .5, 'E5'), (3.5, .5, 'D5'), (4, .5, 'E5'), (4.5, 1.2, 'D5')]
for k, d, a in CAN: n('trumpet', b + k, d * .9, a, .74); n('violins', b + k, d, midi(a) + 12, .52); n('marimba', b + k, d, a, .6)
for k, d, a in ((1.75, .25, 'B4'), (2, .25, 'D5'), (3.75, .25, 'C#5'), (4.25, .25, 'A4')): n('clarinet', b + k, d, a, .6)
n('trombone', b + 1.5, .3, 'D3 F#3', .6); n('trombone', b + 3.5, .3, 'C#3 G3', .6); n('violas', b, 2, 'F#4', .4, curva=largo); n('violas', b + 2, 3, 'G4', .4, curva=largo)
# 6 · la última crispeta: casi nada
b = B0['ultima'] + 1; tN = tNota / P; g('piano', b, 3, 'B2 F#3', .24); g('piano', b + .9, 2.5, 'D5', .3); g('piano', b + 2.3, 2, 'C#5', .24); n('celli', b, tN - b + .3, 'B2', .24, curva=[(0, .1), (.4, 1), (1, .15)])
for k, a in ((0, 'A4'), (.55, 'D5'), (1.1, 'F#5')): g('piano', tN + .1 + k, 3, a, .33)
g('piano', tN + .1, 3, 'G2 D3', .26); n('glockenspiel', tN + 1.2, 2, 'F#6', .16)
n('cymbal', B0['ciudad'] - 1, 1.1, None, .36, variante='swell'); n('timpaniRoll', B0['ciudad'] - .9, 1, 'D3', .3, curva=crece)
# 7 · qué bueno estar aquí
b = B0['ciudad']; e = B0['cielo']; h = pal('08', 0) / P
n('violins', b, h - b, 'B4 F#5 A5', .52, curva=[(0, .8), (.4, .75), (1, .9)]); n('violas', b, h - b, 'D4 G4', .5, curva=largo); n('celli', b, h - b, 'G2 D3', .58); n('basses', b, h - b, 'G2', .5); n('horn', b, h - b, 'D4 B3', .4, curva=largo); n('timpani', b, 2, 'G3', .4)
for i, a in enumerate('G2 D3 A3 B3 D4 F#4 A4 B4 D5 F#5 A5 B5'.split()): n('harp', b + i * .25, 1.5, a, .4 + .01 * i)
for k, d, a in MOT: n('oboe', b + .8 + k * 1, d, a, .4)
n('violins', h, e - h, 'A4 D5 F#5', .55, curva=[(0, .9), (.5, 1), (1, .5)]); n('violas', h, e - h, 'F#4 A4', .5, curva=largo); n('celli', h, e - h, 'D3 A3', .6); n('basses', h, e - h, 'D2', .55); n('horn', h, e - h, 'A3 F#4', .48, curva=largo); n('timpani', h, 2, 'D3', .38)
for k, a in ((0, 'D4'), (.33, 'A4'), (.66, 'D5'), (1, 'F#5'), (1.5, 'A5'), (2, 'D6')): g('piano', h + k, 2, a, .4)
# 8 · grandes, otra vez, pero hecho de cosas pequeñas
b = B0['cielo']; G1 = round(tg / P); G2 = round((ta + .4) / P)
for i in range(int((G1 - b) * 4)): n('marimba', b + i * .25, .3, 'D5 A4 E5 A4 F#5 A4 E5 B4'.split()[i % 8], .22 + .3 * i / ((G1 - b) * 4)); (i % 2 == 0) and g('piano', b + i * .25, .5, 'D4 F#4 A4 F#4'.split()[i // 2 % 4], .28 + .16 * i / ((G1 - b) * 4))
n('celli', b, 2, 'B2 F#3', .42, curva=largo); n('celli', b + 2, G1 - b - 2, 'G2 D3', .55, curva=crece); n('violas', b, G1 - b, 'D4 F#4', .42, curva=crece); n('violins', b + 1, G1 - b - 1, 'A4 D5', .5, curva=crece); n('timpaniRoll', G1 - 1, 1, 'A2', .42, curva=crece)
f = G2 - G1
for ins, no, v in (('horn', 'D4 B3 G3', .72), ('trombone', 'G2 D3', .66), ('violins', 'B4 D5 G5', .7), ('violas', 'G4', .62), ('celli', 'G2 D3', .72), ('basses', 'G2', .7)): n(ins, G1, f - 1, no, v, curva=[(0, 1), (1, .7)])
for ins, no, v in (('horn', 'A3 C#4 E4', .74), ('trombone', 'A2 E3', .68), ('violins', 'A4 C#5 E5', .7), ('violas', 'G4', .62), ('celli', 'A2 E3', .74), ('basses', 'A2', .7)): n(ins, G2 - 1, 1, no, v, curva=[(0, .8), (1, 1)])
n('timpani', G1, 2, 'G3', .7); n('bassdrum', G1, 2, None, .6, variante='soft'); n('timpaniRoll', G2 - 1, 1, 'A2', .55, curva=crece); n('cymbal', G2 - 1.6, 1.7, None, .5, variante='swell')
h = round(L['11']['t'] / P); e = tc / P
for ins, no, v in (('horn', 'D3 A3 D4 F#4', .8), ('trombone', 'D3 A3', .74), ('tuba', 'D2', .7), ('violins', 'D5 A5', .72), ('violas', 'F#4 A4', .66), ('celli', 'D3 A3', .76), ('basses', 'D2', .74)): n(ins, G2, h - G2 + .5, no, v, curva=[(0, 1), (.7, .8), (1, .25)])
n('timpani', G2, 2, 'D3', .8); n('bassdrum', G2, 2, None, .7, variante='hit'); n('cymbal', G2, 3, None, .42, variante='crash'); ritmo(G2, h, .72); grupo(G2, h, ['D', 'G', 'A', 'D'], .72)
for k, d, a in MOT: n('trumpet', G2 + k * .75, d, a, .7); n('violins', G2 + k * .75, d, midi(a) + 12, .62); n('glockenspiel', G2 + k * .75, 1, midi(a) + 24, .34)
for i in range(8): n('harp', G2 + i * .125, 1, 'D4 F#4 A4 D5 F#5 A5 D6 F#6'.split()[i], .5)
n('violins', h, FIN - h - .2, 'F#5 D5', .34, curva=[(0, .7), (.4, .8), (1, 0)]); n('violas', h, FIN - h - .2, 'A4', .32, curva=[(0, .7), (1, 0)]); n('celli', h, FIN - h - .2, 'D3 A3', .4, curva=[(0, .8), (1, 0)]); g('piano', h, 3, 'G2 D3 B3', .36); g('piano', h + 1.5, 3, 'A2 E3 C#4', .33); n('clarinet', h + .2, 1.2, 'B4', .34, curva=largo); n('clarinet', h + 1.5, 1.3, 'A4', .34, curva=largo)
for (k, d, a), x in zip(MOT, (0, .5, 1, 1.5)): O.nota('marimba', tc - 3 * .3 + x * .6, 1, a, .5, humano=.3); g('piano', (tc - .9 + x * .6) / P, 2.4, a, .4)
g('piano', tc / P, 3, 'D2 A2 D3', .34); O.nota('harp', tc, 2, 'D3', .42); O.nota('harp', tc, 2, 'A3', .36); O.nota('glockenspiel', tc + .02, 2, 'F#6', .24)
# ---- mezcla de la música
seco, sala = O.mezclar(dict(marimba=1.2, violins=.62, violas=.6, celli=.8, basses=.95, horn=.62, trumpet=.42, trombone=.5, tuba=.6, flute=.6, clarinet=.72, oboe=.6, harp=.95, glockenspiel=.75, celliPizz=1.0, violinsPizz=.9, timpani=.7, timpaniRoll=.5, cymbal=.4, bassdrum=.8)); orq = seco + sala
ref = np.sqrt((orq[int(C['cancion'] * SR):int(C['ultima'] * SR)] ** 2).mean()); musica = orq.copy(); ir = iglesia(1.3)
for q, gan in (('piano', 1.0), ('bajo', .8), ('perc', .62)):
    y = tocar(q)[:len(orq)]; r = np.sqrt((y[int(C['cancion'] * SR):int(C['ultima'] * SR)] ** 2).mean()); y *= ref / r * gan * {'piano': .62, 'bajo': .5, 'perc': .42}[q]; musica += y + signal.fftconvolve(y.mean(1)[:, None].repeat(2, 1), ir, axes=0)[:len(y)] * .16
t = np.arange(len(musica)) / SR
def mezclar_en(a, b, w): return a * (1 - w[:, None]) + b * w[:, None]
corte = np.ones(len(t)); i = int((C['pequenas'] - .02) * SR); corte[i:i + 2400] = np.linspace(1, .0, 2400); corte[i + 2400:i + 2400 + int(.32 * SR)] = np.linspace(.0, 1, int(.32 * SR)) ** 3                # el golpe de «grandes» se corta en seco
i = int(tR * SR); corte[i:i + 1200] = np.linspace(1, .04, 1200); corte[i + 1200:i + 1200 + int(.25 * SR)] = np.linspace(.04, 1, int(.25 * SR)) ** 2; musica *= corte[:, None]
rad = signal.sosfilt(signal.butter(2, [420, 2600], 'band', fs=SR, output='sos'), musica.mean(1))[:, None].repeat(2, 1) * 1.5; musica = mezclar_en(musica, rad, np.interp(t, [C['cancion'] - .02, C['cancion'], C['cancion'] + .35, C['cancion'] + .8], [0, 1, 1, 0]))       # suena por el parlante y se abre a todo el cuarto
lej = signal.sosfilt(signal.butter(2, 620, fs=SR, output='sos'), musica, axis=0); u = C['ultima']; w = np.interp(t, [u - .4, u + .15, u + .7, u + .75], [0, 1, 1, 0]); musica = mezclar_en(musica, lej * .8, w) * np.interp(t, [u - .1, u + .55, u + .62, u + .7], [1, .0, .0, 1])[:, None]                             # se queda en el otro cuarto
# ---- efectos
fx = np.zeros((N + COLA, 2)); GUIA = []
def leer(f): r = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout; return np.frombuffer(r, np.float32).astype(float).reshape(-1, 2)
bib = lambda n: leer(BIB + n + '.flac'); ban = lambda y, a, b, k=2: signal.sosfilt(signal.butter(k, [a, b], 'band', fs=SR, output='sos'), y); ru = lambda d: rng.standard_normal(int(d * SR))
def tono(y, k): j = np.arange(0, len(y) - 1, k); return np.c_[np.interp(j, np.arange(len(y)), y[:, 0]), np.interp(j, np.arange(len(y)), y[:, 1])]
def poner(y, s, v, pan=0, nombre=None):
    y = np.asarray(y, float); y = y[:, None].repeat(2, 1) if y.ndim == 1 else y; y = y / (abs(y).max() + 1e-9) * v; y = y * [1 - max(0, pan), 1 + min(0, pan)]; i = max(0, int(s * SR)); m = min(len(y), len(fx) - i); fx[i:i + m] += y[:m]
    if nombre: GUIA.append((round(s, 2), 'efecto', nombre))
def barrido(d, a, b, p=1.5): y = ru(d); f = np.geomspace(a, b, 16); Y = np.array([ban(y, k * .7, k * 1.5) for k in f]); w = np.linspace(0, 14.999, len(y)); i = w.astype(int); q = w - i; r = np.arange(len(y)); return (Y[i, r] * (1 - q) + Y[i + 1, r] * q) * np.sin(np.pi * np.linspace(0, 1, len(y))) ** p
def vidrio(f, d=.7): u = T(d); return sum(a * np.sin(2 * np.pi * f * k * u) * np.exp(-u * z) for k, a, z in ((1, 1, 9), (2.32, .6, 13), (4.25, .35, 20), (6.63, .18, 30)))
poner(bib('pop-small-bubble'), .12, .3, 0, 'Cae una crispeta pequeña'); poner(bib('pop-small-bubble'), tG + .28, .16, .1); poner(barrido(.55, 200, 2400, 2.2), tG + .2, .34, 0, 'La palabra se come la pantalla'); poner(barrido(.5, 3000, 260, .9), C['pequenas'] - .04, .3, 0, 'Todo se encoge de golpe'); poner(bib('pop-medium-bubble'), C['pequenas'] + .42, .42, 0, 'Pop: aparece lo pequeño')
for i in range(11): poner(tono(bib('pop-small-bubble'), 1 + i * .06), tMini + i * .105, .11, (-1) ** i * .4, 'Brotan las miniaturas' if i == 0 else None)
d0 = C['domingo']; poner(barrido(.6, 1800, 240), d0 - .3, .16, .3, 'El mundo dorado entra al bombillo'); poner(bib('mechanical-lock-light'), d0 + .2, .34, .45, 'Se prende la lámpara')
dl = C['planes'] - d0 + .3; y = ban(ru(dl), 900, 7000) * .5 + ban(ru(dl), 250, 900) * .35; z = np.zeros(len(y)); 
for p in rng.integers(0, len(y) - 2000, int(dl * 60)): z[p:p + 700] += np.sin(2 * np.pi * rng.uniform(1100, 3600) * np.arange(700) / SR) * np.exp(-np.arange(700) / 110) * rng.uniform(.2, 1) * 2
poner((y + z) * np.interp(np.linspace(0, dl, len(y)), [0, .4, dl - .4, dl], [0, 1, 1, 0]), d0 - .1, .17, 0, 'Lluvia contra el vidrio')
p0 = C['planes']; poner(barrido(.6, 300, 1400, 1.2) * (1 + .5 * np.sin(np.linspace(0, 60, int(.6 * SR)))), p0 - .3, .3, 0, 'La manta sube y es el mantel'); poner(bib('foley-wood-touch'), p0 + .26, .26, 0, 'El cuenco en la mesa')
for i in range(12): poner(tono(bib('foley-wood-touch'), 1.5 + (i % 3) * .12), tPlan + .2 + i * .058, .19, -.6 + i * .11, 'Fichas de dominó: «improvisados»' if i == 0 else None)
for i in range(9): poner(tono(bib('foley-wood-touch'), 1.8 + (i % 2) * .15), tPlan + .78 + i * .085, .14, -.5 + i * .12)
for i, (s, f) in enumerate(((.62, 1900), (.8, 2250), (.94, 2050))): poner(vidrio(f), p0 + s, .07, [-.6, .6, .6][i], 'Vasos con hielo' if i == 0 else None)
poner(bib('mechanical-shutter-heavy'), tR - .03, .5, 0, 'La foto'); poner(tono(bib('foley-paper-slide'), .9), tR + .32, .26, 0, 'Sale la instantánea'); poner(bib('foley-paper-slide'), C['cancion'] - .32, .22, -.4, 'La foto se va para la pared')
c0 = C['cancion']; poner(tono(bib('foley-wood-touch'), .7), c0 - .06, .32, .1, 'El radio en la repisa'); poner(bib('mechanical-latch-heavy'), c0 + .06, .26, -.2, 'Clic: se prende el radio'); y = ban(ru(.6), 700, 3600) * np.interp(np.linspace(0, .6, int(.6 * SR)), [0, .05, .35, .6], [0, 1, .5, 0]); u = T(.6); y[:len(u)] += np.sin(2 * np.pi * np.cumsum(1500 - 900 * u / .6) / SR)[:len(y)] * .35 * np.exp(-u * 5); poner(y, c0 + .08, .1, 0, 'Se busca la emisora')
for i in range(7): y = ban(ru(.16), 2400, 8000) * np.exp(-np.linspace(0, 6, int(.16 * SR))); poner(y, c0 + .85 + i * P / 2, .045, (-1) ** i * .6, 'Brotan las veraneras' if i == 0 else None)
u0 = C['ultima']; poner(barrido(1.0, 700, 260), u0 - .5, .1, -.2, 'Cae una flor'); poner(vidrio(2600, .9) * .8, u0 + .5, .05, 0, 'Loza'); y = ru(.05) * np.exp(-np.linspace(0, 9, int(.05 * SR))); poner(ban(y, 500, 3000), u0 + .74, .05, -.5)
poner(bib('shimmer-short-soft'), tNota, .12, .4, 'La luz encuentra la nota'); poner(barrido(1.0, 300, 1600, 2.2), C['ciudad'] - .75, .18, 0, 'El brillo de la crispeta crece')
v0 = C['ciudad']; dl = D - v0; y = ban(ru(dl), 120, 700) * .5; u = np.arange(len(y)) / SR; gri = np.sin(2 * np.pi * 4200 * u) * (np.sin(2 * np.pi * 17 * u) > .1) * (np.sin(2 * np.pi * .85 * u) > .15) * .1 + np.sin(2 * np.pi * 3650 * u) * (np.sin(2 * np.pi * 21 * u) > .3) * (np.sin(2 * np.pi * .6 * u + 1) > .3) * .06
poner((y + gri) * np.interp(u, [0, 1.6, 4.4, 6, dl - .3, dl], [0, 1, 1, .45, .45, 0]), v0, .05, 0, 'Noche en Cali: ciudad lejos y grillos')
poner(barrido(1.6, 260, 900), C['cielo'] - .1, .1, 0, 'La mirada sube'); poner(bib('shimmer-long-soft'), C['cielo'] + .5, .16, 0, 'Suben las luces pequeñas'); poner(bib('shimmer-medium-soft'), tg, .16, 0, 'Se juntan'); poner(barrido(.8, 900, 3400), ta - .1, .1); poner(bib('shimmer-medium-soft'), ta + .3, .18, 0, '2027')
for i, (dt, pan, vv) in enumerate(((.62, -.6, .3), (1.05, .6, .3), (1.75, -.6, .2), (2.3, .6, .18), (3.0, 0, .16))):                       # fuegos lejanos: un golpe blando y crepitar de maíz
    u = T(.9); y = np.sin(2 * np.pi * np.cumsum(95 * np.exp(-u * 5) + 42) / SR) * np.exp(-u * 7) * 1.2 + ban(ru(.9), 120, 900)[:len(u)] * np.exp(-u * 9) * 2
    for p in (rng.beta(1.3, 2.6, 26) * .8 * SR).astype(int): q = min(300, len(y) - p); y[p:p + q] += rng.standard_normal(q) * np.exp(-np.arange(q) / 45) * rng.uniform(.1, .5)
    poner(y, ta + dt, vv, pan, 'Fuegos lejanos que crepitan como maíz' if i == 0 else None); poner(barrido(.45, 700, 2200), ta + dt - .45, vv * .12, pan)
poner(bib('pop-small-bubble'), tc, .3, 0, 'Queda una crispeta dorada')
for i, s in enumerate(np.cumsum([0, .07, .06, .055, .05, .045])): poner(tono(bib('foley-wood-touch'), 2.6), D - .42 + s, .05 + .012 * i, 0, 'Tiembla: está a punto…' if i == 0 else None)
fx = fx[:N] + signal.fftconvolve(fx, iglesia(1.0), axes=0)[:N] * .1; musica = musica[:N] * np.interp(np.arange(N) / SR, [0, D - .25, D], [1, 1, 0])[:, None]
# ---- voz
voz = np.zeros(N); tipo = Q['voz']
for l, x in L.items():
    f = next((f'{A}/../voz/{tipo}/{l}.{e}' for e in ('wav', 'mp3', 'm4a') if os.path.exists(f'{A}/../voz/{tipo}/{l}.{e}')), None)
    if not f: tipo = None; break
    y = leer(f).mean(1)[int(x['desde'] * SR):int(x['hasta'] * SR)]; y = signal.sosfilt(signal.butter(2, 75, 'high', fs=SR, output='sos'), y); rm_ = np.sqrt((y[abs(y) > abs(y).max() * .05] ** 2).mean()); y /= rm_; y *= (rm_ / .1) ** .3 * (1.15 if l == '08' else 1); k = 600; y[:k] *= np.linspace(0, 1, k); y[-k:] *= np.linspace(1, 0, k); i = int(x['t'] * SR); m = min(len(y), N - i); voz[i:i + m] += y[:m] * .1
def lufs(x): wavfile.write(tmp + '/l.wav', SR, x.astype(np.float32)); e = subprocess.run(['ffmpeg', '-hide_banner', '-i', tmp + '/l.wav', '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr; return float(e.split('I:')[-1].split('LUFS')[0])
from scipy.ndimage import maximum_filter1d as mx, uniform_filter1d as un
def guardar(x, f, meta):
    x = x * db(meta - lufs(x))
    for _ in range(3): a = abs(x).max(1); x = x / un(mx(np.maximum(1, a / db(-2)), 385), 192)[:, None]; x *= min(db(meta - lufs(x)), db(-1.5) / abs(x).max() if _ == 2 else 9)
    wavfile.write(f, SR, (np.clip(x, -1, 1) * 32767).astype(np.int16)); print(os.path.basename(f), round(lufs(x), 1), 'LUFS · pico', round(20 * np.log10(abs(x).max()), 1))
musica *= db(-17 - lufs(musica)); q = un(mx(np.abs(musica).max(1), 9600), 9600); musica *= np.minimum(1, (.42 / np.maximum(q, 1e-6)) ** .45)[:, None]; musica *= db(-17 - lufs(musica))
if tipo:
    V = np.c_[voz, voz]; V = V + signal.fftconvolve(V, iglesia(.5), axes=0)[:N] * .035; V *= db(-15.5 - lufs(V)); hay = np.zeros(N); [hay.__setitem__(slice(max(0, int((x['t'] - .1) * SR)), int((x['fin'] + .05) * SR)), {'08': 1.15, '10': 1.25, '11': 1.15}.get(l, 1)) for l, x in L.items()]; baja = 1 - (1 - db(-7.8)) * un(hay, int(.22 * SR)); baja2 = 1 - (1 - db(-4)) * un(hay, int(.2 * SR))
    guardar(musica * baja[:, None] + fx * baja2[:, None] + V, A + f'/mezcla-{tipo}.wav', -14); guardar(V + fx * baja2[:, None], A + f'/mezcla-{tipo}-sin-musica.wav', -15); guardar(V, A + '/pistas/voz-' + tipo + '.wav', -16)
    r = lambda z, a, b: 20 * np.log10(np.sqrt((z[int(a * SR):int(b * SR)] ** 2).mean()) + 1e-9); print('voz sobre la música, por línea:', {l: round(r(V, x['t'], x['fin']) - r(musica * baja[:, None] + fx * baja2[:, None], x['t'], x['fin']), 1) for l, x in L.items()})
guardar(musica + fx, A + '/mezcla-sin-voz.wav', -14); guardar(musica, A + '/pistas/musica.wav', -16); guardar(fx, A + '/pistas/efectos.wav', -22)
K = [0] + list(C.values()) + [D]
for a, b in zip(K, K[1:]): r = lambda z: 20 * np.log10(np.sqrt((z[int(a * SR):int(b * SR)] ** 2).mean()) + 1e-9); print(f'{a:6.2f}-{b:<6.2f} música {r(musica):6.1f}  efectos {r(fx):6.1f}')
for s, t_ in ((0, 'Pizzicato curioso; en «grandes», la orquesta entera'), (C['pequenas'], 'Corte en seco; piano solo con las cuatro notas'), (C['domingo'], 'Cuerdas, piano y clarinete, sin afán'), (C['planes'], 'Tumbao, claves, marimba y flauta; se calla con la foto'), (C['cancion'], 'La canción: suena por el parlante y se abre'), (C['ultima'], 'La música se queda en el otro cuarto; piano y silencio'), (C['ciudad'], 'Cuerdas, arpa y oboe'), (C['cielo'], 'Crece hasta «grandes» y 2027; termina con las cuatro notas')): GUIA.append((s, 'música', t_))
for l, x in L.items(): GUIA.append((x['t'], 'voz', next(q['texto'] for q in json.load(open(A + '/../guion.json'))['lineas'] if q['id'] == l)))
with open(A + '/guia-sincronizacion.csv', 'w', newline='') as f: w = csv.writer(f); w.writerow(['segundo', 'pista', 'qué suena']); w.writerows(sorted(GUIA))
