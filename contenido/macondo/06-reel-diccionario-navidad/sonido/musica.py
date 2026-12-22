"""Música y efectos del reel "El diccionario no oficial de la Navidad colombiana".

Tema original (compuesto para este video): cumbia decembrina en sol mayor, 100 pulsos por minuto.
Se toca con muestras de instrumentos reales grabados: FluidR3 GM (licencia MIT, Frank Wen).
Los efectos (hoja, puerta, llaves, cámara, lápiz…) se sintetizan aquí. Los momentos salen de ../tiempos.json.

Uso: python3 musica.py   → banda.wav (música + efectos, -14 LUFS)
Requiere: fluidsynth, fluid-soundfont-gm, ffmpeg y python3 con numpy, scipy y mido.
"""
import json, os, subprocess, tempfile
from concurrent.futures import ThreadPoolExecutor
import mido, numpy as np
from scipy import signal
from scipy.io import wavfile

AQUI = os.path.dirname(os.path.abspath(__file__))
Q = json.load(open(os.path.join(AQUI, '..', 'tiempos.json')))
SF, SR, BPM = '/usr/share/sounds/sf2/FluidR3_GM.sf2', 48000, Q['bpm']
NEGRA, DUR = 60 / BPM, Q['duracion']
N = int(SR * DUR)
rng = np.random.default_rng(24)
NOTA = {n: i for i, n in enumerate(['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'])}
midi = lambda s: NOTA[s[:-1]] + 12 * (int(s[-1]) + 1)

pistas = {}                    # nombre: (programa, volumen, paneo, reverberación, [(tiempo en negras, duración, nota, fuerza)])
def pista(n, prog, vol, pan, rev): pistas[n] = (prog, vol, pan, rev, []); return pistas[n][4]
acordeon = pista('acordeon', 21, .95, -.12, .16)
trompetas = pista('trompetas', 56, .50, .32, .24)
clarinete = pista('clarinete', 71, .62, -.38, .22)
marimba = pista('marimba', 12, .95, .25, .2)
campanas = pista('campanas', 9, .34, .1, .34)
guitarra = pista('guitarra', 25, .62, .42, .12)
tiple = pista('tiple', 24, .62, -.45, .12)
bajo = pista('bajo', 32, 1.15, 0, .03)
perc = pista('percusion', -1, .95, .06, .1)

# ---- armonía: dos compases por escena
ACORDES = ['G', 'D7', 'D7', 'G', 'C', 'G', 'D7', 'G', 'Em', 'C', 'G', 'D7']
VOZ = {'G': ['B3', 'D4', 'G4'], 'D7': ['A3', 'C4', 'F#4'], 'C': ['C4', 'E4', 'G4'], 'Em': ['B3', 'E4', 'G4']}
BAJO = {'G': ('G2', 'B2', 'D2'), 'D7': ('D2', 'F#2', 'A2'), 'C': ('C2', 'E2', 'G2'), 'Em': ('E2', 'G2', 'B2')}
# ---- melodía: (nota, duración en negras); '-' es silencio
MEL = [
    'D5 .5 G5 .5 G5 .5 A5 .5 B5 1 G5 1', 'A5 .5 B5 .5 A5 .5 F#5 .5 D5 1.5 - .5',
    'D5 .5 F#5 .5 F#5 .5 G5 .5 A5 1 F#5 1', 'G5 .5 A5 .5 G5 .5 E5 .5 D5 1.5 - .5',
    'E5 .5 G5 .5 C6 1 B5 .5 A5 .5 G5 1', 'D5 .5 G5 .5 B5 1 A5 .5 G5 .5 D5 1',
    'A5 .5 A5 .5 C6 .5 - 1.5 B5 .5 A5 .5', 'G5 .5 A5 .5 B5 .5 A5 .5 G5 1.5 - .5',
    'E5 .5 - .5 G5 .5 - .5 F#5 .5 E5 .5 B4 1', 'C5 .5 - .5 E5 .5 - .5 G5 .5 A5 .5 G5 1',
    'D5 .5 G5 .5 G5 .5 A5 .5 B5 .5 D6 1 B5 .5', 'A5 .5 C6 .5 B5 .5 A5 .5 F#5 .5 A5 .5 D5 1',
]
ESC = [midi(x + str(o)) for o in range(2, 8) for x in ['C', 'D', 'E', 'F#', 'G', 'A', 'B']]
abajo = lambda n, g: ESC[ESC.index(n) - g]
def melodia(c):
    v = MEL[c].split(); t = c * 4
    for n, d in zip(v[::2], v[1::2]):
        d = float(d)
        if n != '-': yield t, d, midi(n)
        t += d

for c in range(12):
    ch, b, sig = ACORDES[c], c * 4, c in (8, 9)                      # compases 9 y 10: la escena de la bolsa, en puntas de pie
    for t, d, n in melodia(c):
        ac = 100 if (t % 1 == 0) else 86
        if sig:
            marimba.append((t, .3, n, ac)); marimba.append((t, .3, n - 12, ac - 18)); tiple.append((t, .2, n - 12, 70))
        else:
            if d >= 1: acordeon.append((t - .07, .07, abajo(n, 1), 62))          # apoyatura, como la digita un acordeonero
            acordeon.append((t, d * .9, n, ac)); acordeon.append((t, d * .86, abajo(n, 2), ac - 20))
        if c in (4, 5, 10, 11): trompetas.append((t, d * .72, n - 12 if n > 81 else n, ac - 6)); trompetas.append((t, d * .7, abajo(n, 2) - (12 if n > 81 else 0), ac - 16))
        if c in (0, 1, 10, 11) and t % 1 == 0: campanas.append((t, .8, n + 12, 74))
    # respuestas: clarinete y marimba contestan cuando la melodía descansa
    if c in (1, 3, 7): [marimba.append((b + 2.5 + i * .25, .3, midi(x), 84 + i * 3)) for i, x in enumerate(['D5', 'E5', 'F#5', 'G5', 'A5', 'B5'] if c != 1 else ['A4', 'C5', 'D5', 'F#5', 'A5', 'C6'])]
    if c in (2, 3, 6, 7): [clarinete.append((b + t, d, midi(VOZ[ch][k]) + 12, 70)) for t, d, k in [(0, 1.4, 0), (1.5, .4, 1), (2, 1.5, 2)]]
    # bajo de cumbia: uno largo y dos cortos
    f, te, q = BAJO[ch]
    for t, d, n, v in [(0, 1.6, f, 108), (2, .85, te, 92), (3, .85, q, 96)]: bajo.append((b + t, d if not sig else .4, midi(n), v))
    # guitarra y tiple al contratiempo
    for k in range(4):
        for i, x in enumerate(VOZ[ch]):
            guitarra.append((b + k + .5 + i * .012, .28, midi(x), 78 - 8 * (k % 2)))
            if not sig: tiple.append((b + k + .5 + (2 - i) * .014, .2, midi(x) + 12, 66)); tiple.append((b + k + .75 + i * .01, .16, midi(x) + 12, 48))
    # percusión: guacharaca, maracas, conga, bombo de tambora, palmas y cascabeles
    for k in range(4):
        perc.append((b + k, .4, 74, 74)); perc.append((b + k + .5, .1, 73, 60)); perc.append((b + k + .75, .1, 73, 68))
        for j in range(4): perc.append((b + k + j * .25, .1, 70, [54, 30, 62, 34][j]))
        perc.append((b + k + .5, .1, 83, 58)); perc.append((b + k, .1, 83, 40))
        if not sig: perc.append((b + k + .5, .2, 64 if k % 2 else 63, 84)); perc.append((b + k + .75, .2, 63, 62))
        if not sig and k in (1, 3): perc.append((b + k, .2, 39, 50))
    if not sig: perc += [(b, .4, 41, 92), (b + 1.5, .3, 45, 70), (b + 2, .4, 41, 80), (b + 3.5, .3, 43, 78)]
    else: perc += [(b + k, .1, 76 if k % 2 else 77, 70) for k in range(4)]
    if c in (1, 5, 7, 9): perc += [(b + 3 + i * .25, .1, n, 78 + i * 8) for i, n in enumerate([60, 60, 61, 60])]       # repique que abre la escena siguiente
# final: acorde de todos
for x in ['G4', 'B4', 'D5', 'G5']: acordeon.append((48, 1.1, midi(x), 104)); trompetas.append((48, .5, midi(x), 98)); guitarra.append((48 + .01, 1.6, midi(x) - 12, 92)); tiple.append((48 + .03, 1.6, midi(x), 88))
for x in ['G5', 'B5', 'D6', 'G6']: campanas.append((48.5 + ['G5', 'B5', 'D6', 'G6'].index(x) * .25, 1.2, midi(x) + 12, 74))
bajo.append((48, 1.4, midi('G2'), 112)); perc += [(48, .5, 41, 108), (48, .5, 49, 66), (48, .4, 39, 80), (48, .1, 83, 90)]


def tocar(nombre):
    prog, vol, pan, rev, notas = pistas[nombre]
    r = np.random.default_rng(sum(map(ord, nombre)))
    canal = 9 if prog < 0 else 0
    ev = []
    for t, d, n, v in notas:                                         # pulso humano: nadie toca clavado en la rejilla
        s = max(0, t * NEGRA + r.normal(0, .006 if canal == 9 else .009)); w = int(np.clip(v + r.normal(0, 6), 20, 124))
        ev += [(s, 1, n, w), (s + max(.05, d * NEGRA), 0, n, 0)]
    ev.sort(key=lambda e: (e[0], e[1]))
    m = mido.MidiFile(ticks_per_beat=960); tr = mido.MidiTrack(); m.tracks.append(tr)
    tr.append(mido.MetaMessage('set_tempo', tempo=1000000))
    if prog >= 0: tr.append(mido.Message('program_change', program=prog, channel=canal))
    a = 0
    for s, on, n, w in ev:
        k = round(s * 960); tr.append(mido.Message('note_on' if on else 'note_off', note=int(n), velocity=w, channel=canal, time=max(0, k - a))); a = max(a, k)
    d = tempfile.mkdtemp(); m.save(d + '/x.mid')
    subprocess.run(['fluidsynth', '-ni', '-q', '-R', '0', '-C', '0', '-g', '0.7', '-r', str(SR), '-F', d + '/x.wav', SF, d + '/x.mid'], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    x = wavfile.read(d + '/x.wav')[1].astype(np.float64) / 32768
    y = np.zeros((N, 2)); k = min(N, len(x)); y[:k] = x[:k]
    if nombre == 'acordeon': y = signal.sosfilt(signal.butter(2, 6500, 'low', fs=SR, output='sos'), y, axis=0)          # menos filo digital
    if nombre not in ('bajo', 'percusion'): y = signal.sosfilt(signal.butter(2, 150, 'high', fs=SR, output='sos'), y, axis=0)
    y *= vol; y[:, 0] *= 1 - max(0, pan); y[:, 1] *= 1 + min(0, pan)
    return y, rev


# ---------------- efectos
fx = np.zeros((N, 2))
def poner(x, t, v=1, pan=0):
    i = int(t * SR); x = x[:max(0, N - i)]; fx[i:i + len(x), 0] += x * v * (1 - max(0, pan)); fx[i:i + len(x), 1] += x * v * (1 + min(0, pan))
T = lambda d: np.arange(int(d * SR)) / SR
banda = lambda x, a, b: signal.sosfilt(signal.butter(2, [a, b], 'band', fs=SR, output='sos'), x)
ruido = lambda d: rng.standard_normal(int(d * SR))
def hoja():
    t = T(.62); e = np.exp(-((t - .2) / .12) ** 2) + .7 * np.exp(-((t - .47) / .045) ** 2); x = ruido(.62)
    return (banda(x, 700, 3200) + .5 * banda(x, 3500, 9000) * (1 + np.sin(2 * np.pi * 34 * t))) * e * .5
def pop(f=620): t = T(.09); return np.sin(2 * np.pi * np.cumsum(f * (1 + 1.1 * np.exp(-t * 70))) / SR) * np.exp(-t * 42)
def crisp(): t = T(.05); return banda(ruido(.05), 900, 5200) * np.exp(-t * 130) + .5 * np.sin(2 * np.pi * 420 * t) * np.exp(-t * 90)
def tintineo(d=.5):
    t = T(d); y = np.zeros_like(t)
    for f in rng.uniform(2600, 9200, 9): y += np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) * np.exp(-t * rng.uniform(14, 34)) * rng.uniform(.3, 1)
    return y / 6
def puerta():
    t = T(.75); f = 150 + 90 * t + 26 * np.sin(2 * np.pi * 5 * t); x = signal.sawtooth(2 * np.pi * np.cumsum(f) / SR) * (.5 + .5 * signal.square(2 * np.pi * np.cumsum(16 + 26 * t) / SR, .3))
    return banda(x, 400, 2400) * np.sin(np.pi * np.clip(t / .75, 0, 1)) ** .7
def golpe(f=90): t = T(.22); return np.sin(2 * np.pi * np.cumsum(f * (1 + np.exp(-t * 40))) / SR) * np.exp(-t * 20) + .3 * banda(ruido(.22), 200, 1500) * np.exp(-t * 60)
def camara():
    y = np.zeros(int(.35 * SR))
    for a, v in ((0, 1), (.075, .8), (.11, .4)): c = banda(ruido(.03), 1500, 8000) * np.exp(-T(.03) * 200); i = int(a * SR); y[i:i + len(c)] += c * v
    return y
def raya(d): t = T(d); return banda(ruido(d), 1800, 6000) * (.35 + .65 * np.abs(np.sin(2 * np.pi * 4.6 * t)) ** 1.6) * np.minimum(1, np.minimum(t * 40, (d - t) * 20))
for e in Q['escenas'][1:]: poner(hoja(), e - .22, .34)
for i in range(7): poner(pop(480 + i * 60), .35 + i * .3, .1, (i % 3 - 1) * .4)                    # Cali brota del libro
poner(pop(700), Q['asoma'], .16)
poner(puerta(), Q['puerta'] - .05, .11); poner(golpe(), Q['puerta'] + .62, .3)
poner(tintineo(.6), Q['regalo'], .22)
for d in (0, .3, .62, .9, 1.2, 1.8): poner(tintineo(), Q['llaves'] + d, .24 * np.exp(-d * .7), .3)
poner(camara(), Q['flash'], .85); poner(golpe(120), Q['flash'] + .5, .16)
for i in range(14): poner(crisp(), Q['reloj'] + i * .11, .12 if i % 2 else .18, .4)                 # el reloj se adelanta una hora
for d in (0, .3, .6, .9, 1.2, 1.5, 1.8, 2.1): poner(golpe(130), Q['arrastra'] + d, .13)              # pasitos
for i in range(16): poner(crisp(), Q['agarra'] + rng.uniform(0, 2.4), rng.uniform(.1, .22), rng.uniform(-.6, .6))
poner(raya(1.5), Q['escribe'], .1, .25)
poner(tintineo(.6), Q['guino'], .16)

if __name__ == '__main__':
    with ThreadPoolExecutor(4) as ex: st = dict(zip(pistas, ex.map(tocar, pistas)))
    # sala pequeña de casa: reflexiones tempranas y cola corta y cálida
    t = T(1.1); ir = np.stack([banda(rng.standard_normal(len(t)), 250, 5500) * np.exp(-t * 6.2) for _ in range(2)], 1)
    for a in (.011, .019, .027, .038): ir[int(a * SR), rng.integers(2)] += 6
    ir /= np.sqrt((ir ** 2).sum(0))
    seco = sum(y for y, _ in st.values()); env = sum(y * r for y, r in st.values()) + fx * .12
    mus = seco + signal.fftconvolve(env, ir, axes=0)[:N] * .9
    for nom, (y, _) in st.items(): print(f'{nom:10s} RMS {20 * np.log10(np.sqrt((y ** 2).mean()) + 1e-9):6.1f} dB  pico {20 * np.log10(abs(y).max() + 1e-9):6.1f}')
    print(f'efectos    pico {20 * np.log10(abs(fx).max()):.1f}')
    # la cámara necesita un respiro en la música
    g = np.ones(N); i = int(Q['flash'] * SR); k = int(.3 * SR); g[i:i + k] = .35 + .65 * np.linspace(0, 1, k) ** 2; mus *= g[:, None]
    y = mus / np.abs(mus).max() * .8 + fx * .8
    y = np.tanh(y * 1.25) / np.tanh(1.25); fin = int(.6 * SR); y[-fin:] *= np.linspace(1, 0, fin)[:, None] ** 1.5
    tmp = os.path.join(tempfile.mkdtemp(), 'm.wav'); wavfile.write(tmp, SR, (y / abs(y).max() * .9 * 32767).astype(np.int16))
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', tmp, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=9', '-ar', str(SR), os.path.join(AQUI, 'banda.wav')], check=True)
    print('listo: banda.wav')
