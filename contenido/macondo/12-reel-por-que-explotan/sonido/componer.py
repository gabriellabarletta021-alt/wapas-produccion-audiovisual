"""Música, efectos, voz y mezclas del reel 12: python3 sonido/componer.py
Todo sale de ../tiempos.json y del mismo reloj del dibujo: si cambia la voz, primero voz/tiempos.py, después esto y después render.js.
Idea: un laboratorio diminuto en sol menor. El clarinete hace la pregunta (sol, si bemol, re, do sostenido, re = «¿y e-so por qué?»), cada etapa sube un escalón y nadie la responde hasta el POP, que abre a sol mayor.
Música y arreglo originales. Orquesta: VSCO 2 CE (CC0). Efectos: SFX Kit by Wyzowl (CC0) y síntesis propia. Firma: kit-sonoro/firma (propia)."""
import csv, json, os, subprocess, sys, tempfile, numpy as np
from scipy import signal
from scipy.io import wavfile
A = os.path.dirname(os.path.abspath(__file__)); Q = json.load(open(A + '/../tiempos.json')); SR = 48000; D = Q['duracion']; COLA = 4 * SR; N = int(round(D * SR)); P = 60 / Q['bpm']; rng = np.random.default_rng(12); tmp = tempfile.mkdtemp(); os.makedirs(A + '/pistas', exist_ok=True)
BIB = A + '/../../06-reel-diccionario-navidad/v2/sonido/biblioteca/'; sys.path.insert(0, A + '/../../kit-sonoro'); from orquesta import Orquesta, midi, iglesia
C, L = Q['cortes'], Q['lineas']; db = lambda v: 10 ** (v / 20); T = lambda d: np.arange(int(d * SR)) / SR; pal = lambda l, i: L[l]['palabras'][i][1]
B0 = {k: v / P for k, v in C.items()}; FIN = D / P; O = Orquesta(D, 4); SIL = L['05']['fin'] + .12
def n(ins, b, d, notas, v, **k):                                                      # b y d en negras; «D4 A4» es un acorde
    for q in (notas.split() if isinstance(notas, str) else [notas]): O.nota(ins, b * P, d * P, q, v, **k)
largo = [(0, .25), (.35, 1), (.8, .9), (1, .5)]; crece = [(0, .1), (.6, .5), (1, 1)]; cae = [(0, 1), (.25, .5), (1, .3)]
PREG = [(0, .45, 0), (.5, .45, 3), (1, .45, 7), (1.5, .45, 6), (2, .9, 7)]             # la pregunta, en semitonos desde la tónica
def pregunta(ins, b, base, v, d=1, hasta=99):
    for k, l, s in PREG:
        if b + k * d < hasta - .05: n(ins, b + k * d, l * d, midi(base) + s, v)
AC = {'Gm': ('G2', 'D3', 'Bb3 D4 G4'), 'Cm': ('C3', 'G2', 'C4 Eb4 G4'), 'D': ('D3', 'A2', 'C4 D4 F#4'), 'Eb': ('Eb3', 'Bb2', 'Bb3 Eb4 G4'), 'Am': ('A2', 'E3', 'C4 E4 A4'), 'Bb': ('Bb2', 'F3', 'D4 F4 Bb4'), 'B': ('B2', 'F#3', 'D#4 F#4 B4'), 'G': ('G2', 'D3', 'B3 D4 G4'), 'C': ('C3', 'G2', 'C4 E4 G4'), 'D7': ('D3', 'A2', 'C4 F#4 A4')}
def paso(b, e, sec, v, palos=True):                                                   # bajo en los pulsos, marimba a contratiempo, palitos
    i = 0
    while b + i < e - .05:
        r, q, a = AC[sec[(i // 2) % len(sec)]]; x = b + i; n('celliPizz', x, .6, r if i % 2 == 0 else q, v); i % 2 == 0 and n('basses', x, .35, midi(r) - (12 if midi(r) > 40 else 0), v * .5)
        if x + .5 < e: n('marimba', x + .5, .3, a, v * .55); palos and n('woodblock', x + .5, .2, None, v * .3)
        if palos and x + .75 < e and i % 2: n('woodblock', x + .75, .2, None, v * .22)
        i += 1
# 1 · la pregunta
c = B0['corte']; n('celliPizz', .08, .5, 'G2 D3', .7); paso(2, c, ['Gm', 'Gm'], .6); pregunta('clarinet', 2, 'G4', .62, hasta=c); n('triangle', 2, 1, None, .25)
# 2 · por dentro: entra la lupa
k = B0['calor']; paso(c, k, ['Gm', 'Cm', 'D', 'Gm'], .62); n('harp', c, 1, 'G3 D4 G4 Bb4', .45)
for i, a in enumerate('D5 C#5 D5 Bb4 G4 A4 Bb4 C5 C#5 D5'.split()): n('clarinet', c + 1 + i * .5, .4, a, .42)
g_ = (pal('02', 8) - .08) / P
for i, a in enumerate('D6 Bb5 G6 D7'.split()): n('glockenspiel', g_ + i * .125, 1, a, .42); n('harp', g_ + i * .125, 1, midi(a) - 12, .5)
# 3 · el calor: la misma figura, un escalón más arriba cada vez
p = B0['presion']; paso(k, p, ['Gm', 'Am', 'Bb', 'B'], .7)
for i, t0 in enumerate(('G4', 'A4', 'Bb4')): pregunta('flute' if i % 2 else 'clarinet', k + .5 + i * 2.25, t0, .5 + .05 * i, .75, p)
n('violins', k + 2, p - k - 2, 'D4 G4', .4, curva=crece); n('violas', k + 3, p - k - 3, 'Bb3', .4, curva=crece)
v_ = (pal('03', 10) - .08) / P
for i, a in enumerate('D5 E5 F#5 G#5 A#5 C6 D6 E6'.split()): n('flute', v_ + i * .11, .14, a, .5)
# 4 · la presión: marcha pequeñita con metales
r = B0['grieta']; caida = (pal('04', 8) + 1.35) / P
for i in range(int(np.ceil(r - p))):
    x = p + i
    if x > caida: break
    y = ['G', 'G', 'Ab', 'G', 'G', 'A', 'Bb', 'B', 'C', 'C#'][min(i, 9)]
    low = {'Ab': 'Ab2', 'Bb': 'Bb2'}.get(y, y + '2'); n('tuba', x, .3, midi(low) - (12 if i % 2 else 0), .62); n('bassoon', x, .3, midi(low), .6); n('timpani', x, .5, 'G2' if i % 2 == 0 else 'D3', .35 + .035 * i)
    for h in (.5,): n('trombone', x + h, .2, midi(low) + 15, .42); n('horn', x + h, .2, midi(low) + 19, .42); n('snare', x + h, .2, None, .22 + .03 * i)
    if i > 4: n('woodblock', x + .25, .1, None, .4); n('woodblock', x + .75, .1, None, .4)
pregunta('trumpet', p + 1, 'G4', .42, hasta=caida); pregunta('trumpet', p + 4.5, 'Bb4', .5, hasta=caida)
n('violins', p + 4, caida - p - 4, 'D5 Eb5', .5, curva=crece)
n('bassoon', caida + .9, .4, 'D3', .6); n('bassoon', caida + 1.3, .6, 'C#3', .6)                          # el cartel se cayó: «oh-oh»
# 5 · la emergencia: nota repetida que sube y se corta en seco
s5 = SIL / P; i = 0; x = r
while x < s5 - .05:
    f = (x - r) / (s5 - r); z = int(f * 9); n('celli', x, .22, 43 + z, .45 + .45 * f); n('violas', x, .22, 55 + z, .4 + .45 * f); i % 2 == 0 and n('basses', x, .25, 31 + z, .6 + .3 * f); f > .35 and n('violins', x, .2, 67 + z, .35 + .5 * f); f > .5 and n('marimba', x, .2, 79 + z, .5 * f); i % 4 == 0 and n('timpani', x, .5, 'G2', .4 + .4 * f); x += .5 if f < .3 else .25; i += 1
n('timpaniRoll', s5 - 2.2, 2.2, 'D3', .6, curva=crece); n('cymbal', s5 - 2, 2, None, .5, variante='swell')
# 6 · ¡POP!: sol mayor, entero y breve
o = B0['pop']; l7 = B0['lento']
for ins, no, v in (('horn', 'G3 B3 D4 G4', .95), ('trumpet', 'B4 D5 G5', .85), ('trombone', 'G2 D3', .95), ('tuba', 'G1', .95), ('violins', 'B5 D5 G5', .85), ('violas', 'D4 B4', .8), ('celli', 'G2 D3', .9), ('basses', 'G2', .9)): n(ins, o, .7, no, v, curva=cae)
n('timpani', o, 2, 'G2', .95); n('bassdrum', o, 2, None, 1, variante='hit'); n('cymbal', o, 2.6, None, .6, variante='crash')
# 7 · otra vez, despacio: todo flota
m = B0['museo']; z = B0['crujido']; rr = (pal('07', 3) - .12) / P
for i, a in enumerate('B6 G6 D6 B5 G5 D5 B4 G4'.split()): n('harp', l7 + i * .11, 1, a, .42)
n('violins', l7 + .6, m - l7 - .6, 'D5 G5 B5', .46, curva=crece); n('violas', l7 + .6, m - l7 - .6, 'B3 F#4', .44, curva=crece); n('celli', rr, m - rr, 'G2 D3', .5, curva=crece); n('basses', rr, m - rr, 'G2', .45, curva=crece)
for i, a in enumerate('G4 B4 D5 F#5 A5 B5 D6 F#6 A6 B6 D7 F#6 D6 B5'.split()):
    if rr + i * .5 < m: n('glockenspiel', rr + i * .5, 1.5, a, .28); n('harp', rr + i * .5, 1.5, midi(a) - 12, .42)
for d_, dd, a in ((0, .75, 'D4'), (.75, .25, 'D4'), (1, 1.5, 'G4'), (2.5, .5, 'A4'), (3, 2, 'B4')):                                 # fanfarria de museo, muy digna
    n('horn', m + d_, dd, a, .62, curva=largo); n('trumpet', m + d_, dd, midi(a), .3)
for d_, dd, a, b_ in ((0, 2.4, 'G2 D3', 'B3 D4'), (2.5, 2.2, 'C3 G3', 'E4 G4')): n('celli', m + d_, dd, a, .5, curva=largo); n('violas', m + d_, dd, b_, .42, curva=largo); n('violins', m + d_, dd, midi(b_.split()[1]) + 12, .4, curva=largo)
n('timpani', m, 2, 'G2', .4); som = z - 1.05 / P
n('violins', m + 4.8, som - m - 4.8 + .2, 'D5 F#5', .4, curva=largo); n('celli', m + 4.8, som - m - 4.8 + .2, 'D3 A3', .45, curva=largo)
for i, a in enumerate(('G2', 'Ab2', 'A2', 'Bb2')): n('bassoon', som + i * .47, .35, a, .55 + .05 * i); n('basses', som + i * .47, .35, midi(a), .55)          # se acerca la sombra
# 8 · el remate
w9 = L['09']['t'] / P; n('bassoon', B0['migas'] + .1, .3, 'D3', .5); n('clarinet', B0['migas'] + .6, .35, 'C#4', .42)
q9 = L['09']['fin'] / P; n('celliPizz', q9 + .2, .4, 'G2', .55); n('celliPizz', q9 + .7, .4, 'D3', .5)
F = B0['final']
for ins, no, v in (('horn', 'B3 D4 G4', .72), ('trombone', 'G2 D3', .66), ('violins', 'D5 G5 B5', .7), ('violas', 'B3 D4', .6), ('celli', 'G2 D3', .7), ('tuba', 'G1', .6)): n(ins, F, .6, no, v, curva=cae)
n('timpani', F, 1.5, 'G2', .7); n('bassdrum', F, 1, None, .6, variante='hit'); n('cymbal', F, 2, None, .32, variante='crash'); paso(F, F + 4.6, ['G', 'D7', 'D7'], .85)
for d_, a in ((0, 'G4'), (.5, 'B4'), (1, 'D5'), (1.5, 'C#5'), (2, 'D5')): n('trumpet', F + d_, .45, a, .6); n('clarinet', F + d_, .45, midi(a) + 12, .55); n('marimba', F + d_, .4, midi(a) + 12, .6)                 # la pregunta, ahora en mayor: respondida
n('violins', F + 1, 1.9, 'D5 B4', .42, curva=largo); E_ = B0['sello']; tf = C['sello']
for d_, a in ((3, 'E5'), (3.5, 'D5'), (4, 'C5'), (4.5, 'A4')): n('clarinet', F + d_, .45, midi(a) + 12, .5); n('marimba', F + d_, .4, midi(a) + 12, .5)
n('violins', F + 3, 1.9, 'F#5 C5', .4, curva=crece); n('violas', F + 3, 1.9, 'A3 D4', .4, curva=crece)
n('timpani', E_, 1.5, 'G2', .5); n('celliPizz', E_, .6, 'G2 D3', .7)                                          # el sello: la orquesta se aparta y la firma responde
n('violins', E_, FIN - E_ - .1, 'G5 D5', .3, curva=[(0, .9), (1, 0)]); n('violas', E_, FIN - E_ - .1, 'B3 D4', .3, curva=[(0, .9), (1, 0)]); n('celli', E_, FIN - E_ - .1, 'G2 D3', .36, curva=[(0, 1), (1, 0)]); n('harp', E_ + .1, 2, 'G2 D3 G3', .45)
# ---- mezcla de la música
seco, sala = O.mezclar(dict(marimba=1.15, violins=.6, violas=.6, celli=.8, basses=.95, horn=.6, trumpet=.4, trombone=.48, tuba=.6, flute=.55, clarinet=.8, bassoon=.9, harp=.95, glockenspiel=.7, celliPizz=1.1, violinsPizz=.9, timpani=.65, timpaniRoll=.5, cymbal=.4, bassdrum=.85, woodblock=.5, snare=.4, triangle=.5)); musica = seco * 1 + sala * .9
t = np.arange(len(musica)) / SR; a_, b_ = SIL - .01, C['pop']; musica *= np.interp(t, [a_, a_ + .05, b_ - .012, b_ - .004], [1, 0, 0, 1])[:, None]      # silencio de verdad antes del POP
musica *= np.interp(t, [C['crujido'] - .06, C['crujido'] - .01, C['crujido'] + .5, C['crujido'] + .55], [1, 0, 0, 1])[:, None]                         # la música espera el mordisco
musica *= np.interp(t, [C['grieta'], C['grieta'] + .1, C['pop'] - .02, C['pop'] - .01, C['lento'] - .1, C['lento'] + .2], [1, .78, .78, 1.5, 1.5, 1])[:, None]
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

def golpecitos(d, cuantos, f=(1500, 7000), largo=90, seed=None):                       # crujidos: muchas roturas diminutas
    y = np.zeros(int(d * SR))
    for q in (rng.beta(1.2, 2.4, cuantos) * (d - .02) * SR).astype(int): k = min(700, len(y) - q); y[q:q + k] += rng.standard_normal(k) * np.exp(-np.arange(k) / rng.uniform(.3, 1.5) / largo) * rng.uniform(.15, 1)
    return ban(y, *f)
def mordida(d=.17): y = golpecitos(d, 46, (900, 9000), 80); u = T(d)[:len(y)]; return y / abs(y).max() + .5 * ban(ru(d), 180, 700)[:len(y)] * np.exp(-u * 26)
def vapor(d, f=5200): y = ban(ru(d), f * .55, min(f * 2, 15000)); return y * np.sin(np.pi * np.linspace(0, 1, len(y)) ** .5)
c, k, p, r, o, l7, m, z = (C[q] for q in ('corte', 'calor', 'presion', 'grieta', 'pop', 'lento', 'museo', 'crujido'))
e1 = pal('01', 2)
for i in range(16): poner(tono(bib('foley-wood-touch'), 1.9 + .2 * (i % 3)), e1 + i * .043, .17 * np.exp(-i / 9), (-1) ** i * .25, 'El grano tiembla' if i == 0 else None)
poner(bib('pop-small-bubble'), 1.6, .12, .5, 'La asistente se detiene')
poner(barrido(.45, 500, 3800, 1.6), c - .12, .22, 0, 'El corte recorre el grano'); poner(tono(bib('foley-wood-slide'), 1.2), c, .22, 0)
for i in range(9): poner(tono(bib('pop-small-bubble'), 1.3 + .12 * (i * 5 % 7)), c + .75 + i * .075, .06, (-1) ** i * .5, 'Aparece la humedad repartida' if i == 0 else None)
poner(tono(bib('foley-wood-slide'), .8), c + .45, .2, .4, 'La lupa entra rodando'); tA = pal('02', 8) - .08
for s in np.arange(c + .5, tA, .5): poner(bib('writing-pencil-write'), s, .05, -.6, 'La libreta: toma nota' if s < c + .6 else None)
u = T(.22); poner(np.sin(2 * np.pi * np.cumsum(520 + 900 * (u / .22) ** 2) / SR) * np.exp(-u * 13), tA, .24, 0, 'Gota de AGUA'); poner(tono(bib('pop-small-bubble'), .8), tA + .01, .2)
poner(bib('mechanical-latch-heavy'), k + .1, .2, 0, 'Se enciende la hornilla'); poner(barrido(.5, 160, 900, 1.2), k + .15, .24)
d_ = p - k - .1; y = ban(ru(d_), 90, 480) * (1 + .5 * ban(ru(d_), 2, 9) * 4); poner(y * np.interp(np.linspace(0, 1, len(y)), [0, .15, .85, 1], [0, .6, 1, 0]), k + .2, .1, 0, 'Fuego bajito')
poner(vapor(1.7), pal('03', 7), .07, .1, 'Parte del agua se vuelve vapor'); poner(vapor(.9, 6500), pal('03', 10) - .1, .11)
for i, s in enumerate(np.arange(k + 1.15, p - .2, .165)): poner(barrido(.13, 700, 1500, 1), s, .035, -.6, 'Se abanica con la libreta' if i == 0 else None)
poner(barrido(.5, 260, 1900, 2), p - .32, .24, 0, 'La cámara entra en la cubierta')
for i in range(3): poner(tono(bib('foley-wood-touch'), .9), pal('04', 2) + i * .449 + .1, .2, -.1, 'Toca la cubierta: está dura' if i == 0 else None)
poner(barrido(.7, 300, 1000, 1.4), pal('04', 6) - .1, .1, 0, 'Recorrido hasta el medidor'); ta = pal('04', 8)
for i, s in enumerate(ta + 1.5 * np.linspace(0, 1, 26) ** .8): poner(tono(bib('mechanical-lock-light'), 1.7 + i * .03), s, .1, 0, 'La aguja sube' if i == 0 else None)
poner(vapor(1.5, 4200), ta, .05, .2); cai = ta + 1.35
poner(tono(bib('foley-wood-slide'), .7), cai - .5, .16, .3, 'El cartel se inclina'); poner(tono(bib('foley-wood-touch'), .55), cai + .32, .5, .2, '«Todo bajo control» se cae'); poner(tono(bib('foley-wood-touch'), .7), cai + .46, .2, .2)
for i, s in enumerate(np.arange(pal('05', 4), SIL - .1, .4)): u = T(.11); poner(np.sign(np.sin(2 * np.pi * 880 * u)) * .3 * np.exp(-u * 20) + np.sin(2 * np.pi * 1174 * u) * np.exp(-u * 16), s, .05 + .008 * i, .5, 'Alarma discreta' if i == 0 else None)
poner(barrido(.25, 900, 2600), r - .02, .16); poner(bib('foley-plastic-touch'), pal('05', 6) + .2, .24, -.5, 'Se baja las gafas'); poner(barrido(.2, 400, 1600, .7), pal('05', 8) - .05, .22, 0, 'Abre la sombrilla'); poner(bib('foley-plastic-touch'), pal('05', 8) + .04, .22)
for j, (s, v) in enumerate(((pal('05', 4), .22), (pal('05', 6) - .05, .3), (pal('05', 8), .3), (pal('05', 10), .32), (L['05']['fin'] + .32, .34))): poner(golpecitos(.16, 14, (700, 6000), 110), s, v, .1, 'La grieta avanza' if j == 0 else 'Silencio. Un último crujido' if j == 4 else None)
u = T(1.3); gol = np.sin(2 * np.pi * np.cumsum(150 * np.exp(-u * 16) + 44) / SR) * np.exp(-u * 5) * 1.3 + ban(ru(1.3), 200, 7000)[:len(u)] * np.exp(-u * 15) * 1.3; poner(gol, o, .85, 0, '¡POP!'); poner(tono(bib('pop-medium-bubble'), .7), o, .8); poner(golpecitos(.35, 50), o, .4); poner(barrido(.9, 3600, 300, .6), o + .02, .22)
for i in range(13): poner(tono(bib('foley-wood-touch'), 1.5 + rng.uniform(0, 1)), o + .32 + i * .055, .1 * rng.uniform(.5, 1), rng.uniform(-.8, .8), 'Caen los pedazos' if i == 0 else None)
y = barrido(.55, 260, 3400, 1.3)[::-1]; poner(y, l7 - .05, .2, 0, 'Se devuelve'); poner(golpecitos(.18, 18)[::-1], l7 + .2, .12)
a7 = pal('07', 3) - .12; u = T(1.5); poner(np.sin(2 * np.pi * np.cumsum(90 * np.exp(-u * 5) + 40) / SR) * np.exp(-u * 3.2) + ban(ru(1.5), 120, 900)[:len(u)] * np.exp(-u * 4) * .5, a7, .34, 0, 'La ruptura, lenta y grave'); poner(barrido(2.2, 240, 1100, 1.3), a7, .1)
poner(vapor(1.3, 4800), m - .3, .13, 0, 'Se enfría'); poner(tono(bib('foley-wood-slide'), .55), m - .1, .2, 0, 'Sube el pedestal'); poner(bib('shimmer-medium-soft'), m + .35, .12)
poner(tono(bib('foley-plastic-touch'), .8), m + .62, .34, .6, 'El casco vuelve a su cabeza')
for i in range(6): poner(barrido(.12, 1600, 2600, 1), m + .9 + i * .21, .05, -.5, 'Limpia el pedestal' if i == 0 else None)
u = T(1.1); poner(np.sin(2 * np.pi * np.cumsum(64 - 18 * u) / SR) * np.interp(u, [0, .9, 1.1], [0, 1, 0]), z - 1.05, .2, 0, 'Se acerca una sombra')
for i, (s, v) in enumerate(((0, .78), (.2, .5), (.375, .4))): poner(mordida(), z + s, v, [0, .15, -.15][i], 'Crujido' if i == 0 else None)
for i in range(9): poner(tono(bib('foley-wood-touch'), 2.3 + .1 * (i % 4)), z + .24 + i * .045, .05, rng.uniform(-.5, .5), 'Caen las migas' if i == 0 else None)
poner(tono(bib('foley-wood-touch'), 1.1), z + .36, .2, -.1, 'El letrero «No tocar» queda colgando')
poner(barrido(.3, 1800, 300, .6), C['final'] - .28, .16); poner(bib('foley-plastic-touch'), C['final'], .4, 0, 'El empaque aterriza'); fm = leer(A + '/../../kit-sonoro/firma/firma-macondo.wav'); poner(fm, .04, .62, 0, 'Firma sonora de Macondo: abre'); poner(barrido(.3, 400, 2200, 1), tf - .2, .16); poner(fm, tf, .62, 0, 'Sello de Macondo, con la firma sonora')
fx = fx[:N] + signal.fftconvolve(fx, iglesia(.8), axes=0)[:N] * .09; musica = musica[:N] * np.interp(np.arange(N) / SR, [0, D - .3, D], [1, 1, 0])[:, None]; w_ = np.interp(np.arange(N) / SR, [SIL, SIL + .05, o - .01, o], [1, 0, 0, 1]); i0 = int((L['05']['fin'] + .3) * SR); w_[i0:int(o * SR)] = np.interp(np.arange(int(o * SR) - i0) / SR, [0, .01, .2, .26], [0, 1, 1, 0]); fx *= w_[:, None]; fx *= np.interp(np.arange(N) / SR, [C['pop'] - .01, C['pop'], C['pop'] + .5, C['pop'] + .7, C['crujido'] - .05, C['crujido'], C['crujido'] + .5, C['crujido'] + .7], [1.9, 1, 1, 1.4, 1.4, 1.25, 1.25, 1.5])[:, None]; fx *= np.interp(np.arange(N) / SR, [0, D - .1, D], [1, 1, 0])[:, None]
# ---- voz
voz = np.zeros(N); tipo = Q['voz']
for l, x in L.items():
    f = next((f'{A}/../voz/{tipo}/{l}.{e}' for e in ('wav', 'mp3', 'm4a') if os.path.exists(f'{A}/../voz/{tipo}/{l}.{e}')), None)
    if not f: tipo = None; break
    y = leer(f).mean(1)[int(x['desde'] * SR):int(x['hasta'] * SR)]; y = signal.sosfilt(signal.butter(2, 75, 'high', fs=SR, output='sos'), y); rm_ = np.sqrt((y[abs(y) > abs(y).max() * .05] ** 2).mean()); y /= rm_; y *= (rm_ / .1) ** .3; k = 600; y[:k] *= np.linspace(0, 1, k); y[-k:] *= np.linspace(1, 0, k); i = int(x['t'] * SR); m = min(len(y), N - i); voz[i:i + m] += y[:m] * .1
def lufs(x): wavfile.write(tmp + '/l.wav', SR, x.astype(np.float32)); e = subprocess.run(['ffmpeg', '-hide_banner', '-i', tmp + '/l.wav', '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr; return float(e.split('I:')[-1].split('LUFS')[0])
from scipy.ndimage import maximum_filter1d as mx, uniform_filter1d as un
def guardar(x, f, meta):
    x = x * db(meta - lufs(x))
    for _ in range(3): a = abs(x).max(1); x = x / un(mx(np.maximum(1, a / db(-2)), 385), 192)[:, None]; x *= min(db(meta - lufs(x)), db(-1.5) / abs(x).max() if _ == 2 else 9)
    wavfile.write(f, SR, (np.clip(x, -1, 1) * 32767).astype(np.int16)); print(os.path.basename(f), round(lufs(x), 1), 'LUFS · pico', round(20 * np.log10(abs(x).max()), 1))
musica *= db(-17 - lufs(musica)); q = un(mx(np.abs(musica).max(1), 9600), 9600); musica *= np.minimum(1, (.42 / np.maximum(q, 1e-6)) ** .45)[:, None]; musica *= db(-17 - lufs(musica))
if tipo:
    V = np.c_[voz, voz]; V = V + signal.fftconvolve(V, iglesia(.5), axes=0)[:N] * .035; V *= db(-15.5 - lufs(V)); hay = np.zeros(N); [hay.__setitem__(slice(max(0, int((x['t'] - .1) * SR)), int((x['fin'] + .05) * SR)), 1) for l, x in L.items()]; baja = 1 - (1 - db(-7.8)) * un(hay, int(.22 * SR)); baja2 = 1 - (1 - db(-6)) * un(hay, int(.2 * SR))
    z6 = np.interp(np.arange(N) / SR, [L['06']['t'] - .12, L['06']['t'] - .03, L['06']['fin'], L['06']['fin'] + .15], [1, db(-5), db(-5), 1]); baja *= z6; baja2 *= z6                  # el «¡Pop!» seco del narrador se oye después del golpe
    guardar(musica * baja[:, None] + fx * baja2[:, None] + V, A + f'/mezcla-{tipo}.wav', -14); guardar(V + fx * baja2[:, None], A + f'/mezcla-{tipo}-sin-musica.wav', -15); guardar(V, A + '/pistas/voz-' + tipo + '.wav', -16)
    r = lambda z, a, b: 20 * np.log10(np.sqrt((z[int(a * SR):int(b * SR)] ** 2).mean()) + 1e-9); print('voz sobre la música, por línea:', {l: round(r(V, x['t'], x['fin']) - r(musica * baja[:, None] + fx * baja2[:, None], x['t'], x['fin']), 1) for l, x in L.items()})
guardar(musica + fx, A + '/mezcla-sin-voz.wav', -14); guardar(musica, A + '/pistas/musica.wav', -16); guardar(fx, A + '/pistas/efectos.wav', -22)
K = [0] + sorted(C.values()) + [D]
for a, b in zip(K, K[1:]): r = lambda z: 20 * np.log10(np.sqrt((z[int(a * SR):int(b * SR)] ** 2).mean()) + 1e-9); print(f'{a:6.2f}-{b:<6.2f} música {r(musica):6.1f}  efectos {r(fx):6.1f}')
for s, t_ in ((0, 'Pizzicato y clarinete: la pregunta'), (C['corte'], 'Arpa, marimba y clarinete curioso'), (C['calor'], 'La misma figura sube un escalón por vez'), (C['presion'], 'Marcha pequeñita con metales; se corta cuando cae el cartel'), (C['grieta'], 'Nota repetida que sube'), (SIL, 'SILENCIO'), (C['pop'], 'Golpe de toda la orquesta en sol mayor'), (C['lento'], 'Arpa, carillón y cuerdas: cámara lenta'), (C['museo'], 'Fanfarria de museo'), (C['final'], 'La pregunta vuelve en mayor'), (C['sello'], 'La orquesta se aparta y responde la firma')): GUIA.append((round(s, 2), 'música', t_))
for l, x in L.items(): GUIA.append((x['t'], 'voz', next(q['texto'] for q in json.load(open(A + '/../guion.json'))['lineas'] if q['id'] == l)))
with open(A + '/guia-sincronizacion.csv', 'w', newline='') as f: w = csv.writer(f); w.writerow(['segundo', 'pista', 'qué suena']); w.writerows(sorted((round(float(a), 2), b, c) for a, b, c in GUIA))
