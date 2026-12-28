"""Música y efectos del reel 08: python3 sonido/componer.py → pistas/musica.wav, pistas/efectos.wav, mezcla.wav, efectos-solos.wav y guia-sincronizacion.csv
La melodía es siempre la misma (seis notas) y solo cambia lo que la rodea: armonía e instrumentos. Es la misma idea de la foto.
Música y arreglo originales. Muestras FluidR3 GM (MIT). Efectos: SFX Kit by Wyzowl (CC0), ya inventariado, y síntesis propia."""
import csv, json, os, subprocess, tempfile, mido, numpy as np
from scipy import signal
from scipy.io import wavfile
A = os.path.dirname(os.path.abspath(__file__)); Q = json.load(open(A + '/../tiempos.json')); SR = 48000; D = Q['duracion']; N = int(D * SR); COLA = 4 * SR; B = 60 / Q['bpm']; rng = np.random.default_rng(8)
BIB = A + '/../../06-reel-diccionario-navidad/v2/sonido/biblioteca/'; T = lambda d: np.arange(int(d * SR)) / SR; db = lambda v: 10 ** (v / 20)
midi = lambda n: {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}[n[0]] + (n[1] == '#') - (n[1] == 'b') + 12 * (int(n[-1]) + 1)
INS = dict(marimba=(0, 12, 104, 70), pizz=(1, 45, 96, 50), piano=(2, 0, 78, 84), clarinete=(3, 71, 74, 44), bajo=(4, 32, 112, 64), celesta=(5, 8, 84, 88), cuerdas=(6, 49, 58, 64), kalimba=(7, 108, 96, 78), flauta=(8, 73, 60, 40), perc=(9, None, 74, 64))
EV = []
def mas(i, s, d, n, v):
    for q in n.split() if isinstance(n, str) else [n]: q = midi(q) if isinstance(q, str) else q; EV.append((s, 1, i, q, int(np.clip(v + rng.normal(0, 3), 10, 120)))); EV.append((s + d, 0, i, q, 0))
MOTIVO = [(0, .5, 'D5'), (.5, .5, 'G5'), (1, .75, 'A5'), (2, .75, 'D6'), (3, .5, 'A5'), (3.5, .5, 'G5')]              # la crispeta: nunca cambia
def motivo(s, quien, v, oct=0, hasta=99):
    for b, d, n in MOTIVO:
        if s + b * B < hasta: [mas(q, s + b * B, d * B * 1.5, midi(n) + oct, v - (6 if b % 1 else 0)) for q in quien]
C = [0] + Q['cortes']
# 1 · objeto: casi nada
motivo(C[0] + .0, ['marimba'], 98, 0, 1.9); mas('piano', .02, 1.7, 'G3 D4', 62)
# 2 · nube: aire
motivo(C[1], ['marimba', 'flauta'], 74); mas('piano', C[1], 1.9, 'C3 G3 E4', 56); mas('cuerdas', C[1], 1.95, 'E4 G4 B4', 46); [mas('pizz', C[1] + b * B, .2, n, 62) for b, n in ((1, 'E4'), (2.5, 'G4'), (3, 'E4'))]
# 3 · montaña: grave y ancho
motivo(C[2], ['marimba', 'clarinete'], 76, -12); mas('cuerdas', C[2], 1.95, 'E3 B3 G4', 60); mas('bajo', C[2], 1.6, 'E2', 92); mas('celesta', C[2] + 2 * B, .8, 'D6', 60); mas('piano', C[2] + 2 * B, .9, 'E3 B3', 54)
# 4 · isla: el tumbao llega con el agua
motivo(C[3], ['kalimba', 'marimba'], 82); [mas('bajo', C[3] + b * B, .4, n, 96) for b, n in ((0, 'A2'), (1.5, 'E2'), (2, 'D2'), (3.5, 'A2'))]; [mas('piano', C[3] + b * B, .16, n, 60) for b, n in ((.5, 'A3 C4 G4'), (1.5, 'A3 C4 G4'), (2.5, 'F#3 C4 E4'), (3, 'F#3 C4 E4'))]
# 5 · oveja: seria, con paso corto
motivo(C[4], ['clarinete', 'pizz'], 82, -12); [mas('bajo', C[4] + b * B, .2, n, 94) for b, n in ((0, 'G2'), (1, 'D2'), (2, 'G2'), (3, 'B2'))]; [mas('pizz', C[4] + b * B, .14, 'B3 D4', 66) for b in (.5, 1.5, 2.5, 3.5)]
# 6 · flor: se detiene
motivo(C[5], ['celesta', 'marimba'], 72); mas('piano', C[5], 1.9, 'Bb2 F3 D4', 60); mas('cuerdas', C[5], 1.95, 'D4 F4 A4', 52); mas('piano', C[5] + 2 * B, .9, 'F4 A4', 50)
# 7 · planeta: el asombro
motivo(C[6], ['celesta', 'marimba', 'flauta'], 84); mas('bajo', C[6], 1.8, 'Eb2', 100); mas('cuerdas', C[6] - .05, 2.0, 'Eb3 Bb3 D4 G4', 74); [mas('piano', C[6] + i * B / 2, .7, n, 58) for i, n in enumerate(['Eb4', 'Bb4', 'D5', 'G5', 'A5', 'G5', 'D5', 'Bb4'])]
# 8 · descubrimiento: vuelve a quedar sola. La pregunta la hace la firma
motivo(C[7], ['marimba'], 98, 0, C[7] + 1.2); mas('piano', C[7], 1.25, 'D3 G3 C4', 68); mas('cuerdas', C[7], 1.2, 'G3 C4 D4', 44)
# percusión orgánica: maracas y madera, solo del cielo al planeta
for w in range(1, 6):
    for k in range(8):
        s = C[w] + k * B / 2
        if w in (1, 5): (k % 4 == 2) and mas('perc', s, .1, 70, 30)
        else: mas('perc', s, .1, 70, 40 if k % 2 else 26); (k in ((0, 3, 6) if w == 3 else (2, 6))) and mas('perc', s, .1, 76 if w != 3 else 75, 46)
    if w == 3: [mas('perc', C[w] + b * B, .1, n, 52) for b, n in ((1, 61), (1.5, 60), (3, 61), (3.5, 60))]
m = mido.MidiFile(ticks_per_beat=960); tr = mido.MidiTrack(); m.tracks.append(tr); tr.append(mido.MetaMessage('set_tempo', tempo=1000000))
for ch, pr, vol, pan in INS.values(): pr is not None and tr.append(mido.Message('program_change', channel=ch, program=pr)); tr.append(mido.Message('control_change', channel=ch, control=7, value=vol)); tr.append(mido.Message('control_change', channel=ch, control=10, value=pan)); tr.append(mido.Message('control_change', channel=ch, control=91, value=52))
a = 0
for s, on, i, n, v in sorted(EV, key=lambda e: (e[0], e[1])): k = max(a, round(max(0, s) * 960)); tr.append(mido.Message('note_on' if on else 'note_off', channel=INS[i][0], note=n, velocity=v, time=k - a)); a = k
m.save(A + '/musica.mid'); tmp = tempfile.mkdtemp(); subprocess.run(['fluidsynth', '-ni', '-q', '-C', '0', '-g', '0.6', '-r', str(SR), '-F', tmp + '/m.wav', '/usr/share/sounds/sf2/FluidR3_GM.sf2', A + '/musica.mid'], check=True, stdout=subprocess.DEVNULL)
def leer(f): r = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout; return np.frombuffer(r, np.float32).astype(float).reshape(-1, 2)
mesa = lambda: np.zeros((N + COLA, 2)); musica = mesa(); x = leer(tmp + '/m.wav')[:N + COLA]; musica[:len(x)] = x; fx = mesa(); GUIA = []
def poner(y, s, v, pan=0, nombre=None, m=None):
    y = np.asarray(y, float); y = y[:, None].repeat(2, 1) if y.ndim == 1 else y; y = y / (abs(y).max() + 1e-9) * v
    p = pan if np.ndim(pan) else np.full(len(y), pan); y = np.c_[y[:, 0] * (1 - np.clip(p, 0, 1)), y[:, 1] * (1 + np.clip(p, -1, 0))]; i = int((s % D) * SR); z = fx if m is None else m; z[i:i + len(y)] += y[:len(z) - i]
    if nombre: GUIA.append((round(s, 2), 'efecto', nombre))
ban = lambda y, a, b, n=2: signal.sosfilt(signal.butter(n, [a, b], 'band', fs=SR, output='sos'), y); ru = lambda d: rng.standard_normal(int(d * SR)); env = lambda d, p=1.5: np.sin(np.pi * np.linspace(0, 1, int(d * SR))) ** p; bib = lambda n: leer(BIB + n + '.flac')
def barrido(d, a, b): y = ru(d); f = np.geomspace(a, b, 20); L = [ban(y, k * .7, k * 1.5) for k in f]; w = np.linspace(0, 19, len(y)); i = np.clip(w.astype(int), 0, 18); q = w - i; L = np.array(L); r = np.arange(len(y)); return (L[i, r] * (1 - q) + L[i + 1, r] * q) * env(d)
def oveja(d=.62):                                                                    # balido corto: garganta con temblor y dos resonancias
    t = T(d); f = 395 * (1 + .06 * np.sin(np.pi * t / d)) * (1 + .035 * np.sin(2 * np.pi * 8.6 * t)); g = signal.sawtooth(2 * np.pi * np.cumsum(f) / SR) + .16 * ru(d)[:len(t)]; y = ban(g, 560, 980) * 1.1 + ban(g, 1500, 2200) * .75 + ban(g, 2700, 3500) * .3
    return y * (.62 + .38 * np.sin(2 * np.pi * 8.6 * t)) * np.minimum(1, t / .04) * np.minimum(1, (d - t) / .16)
poner(bib('pop-medium-bubble'), .1, .5, 0, 'Pop de crispeta')
poner(barrido(1.5, 420, 1100), 1.8, .16, 0, 'Aire: el cielo sale del contorno')
t = T(1.9); f = np.interp(t, [0, 1, 1.9], [104, 100, 78]); av = signal.sawtooth(2 * np.pi * np.cumsum(f) / SR) * (.7 + .3 * np.sin(2 * np.pi * np.cumsum(f / 4) / SR)); poner(ban(av, 90, 700) * np.interp(t, [0, 1.1, 1.65, 1.9], [0, .75, 1, 0]), 2.35, .13, np.interp(t, [0, 1.9], [-.8, .8]), 'Avión distante, de izquierda a derecha')
t = T(1.1); ba = ban(ru(1.1), 160, 1500)[:len(t)] * (np.clip(np.sin(2 * np.pi * 4.3 * t + .8 * np.sin(5 * t)), 0, 1) ** 3) * np.interp(t, [0, .1, .7, 1.1], [0, 1, .6, 0]); poner(ba, 4.32, .2, .35, 'Bandera al viento')
poner(barrido(.95, 500, 2600), 5.3, .24, np.linspace(-.7, .5, int(.95 * SR)), 'Ráfaga de nieve que se vuelve espuma')
t = T(2.1); ol = (ban(ru(2.1), 260, 3800) * np.interp(t, [0, .35, .9, 1.35, 2.1], [0, 1, .28, .7, 0]))[:len(t)]; poner(ol, 5.95, .22, 0, 'Oleaje')
poner(oveja(), 9.0, .46, .2, 'Oveja (el único sonido que se permite el chiste)')
for i, s in enumerate((8.78, 9.0, 9.2, 9.42)): poner(bib('foley-wood-touch'), s, .1, -.2 + .1 * i)
poner(barrido(.7, 240, 900), 9.6, .14, 0, 'El tallo crece'); y = np.zeros(int(.5 * SR)); [np.add.at(y, np.arange(p, p + 500), ban(ru(.03), 2200, 6500)[200:700] * np.exp(-np.linspace(0, 5, 500))) for p in (rng.beta(1.6, 2, 26) * .46 * SR).astype(int)]; poner(y, 10.1, .11, 0, 'Hojas que se abren')
def aleteo(d): t = T(d); return ban(ru(d), 300, 1700)[:len(t)] * np.clip(np.sin(2 * np.pi * 13 * t), 0, 1) ** 2 * env(d, .6)
poner(aleteo(.75), 10.35, .07, -.4, 'Aleteo: llega la mariposa'); poner(aleteo(1.0), 11.52, .1, np.sin(np.linspace(-1.5, 4.7, int(1.0 * SR))) * .8, 'Aleteo: la vuelta que dibuja el anillo')
poner(bib('shimmer-long-soft'), 12.0, .24, 0, 'Destello espacial'); poner(barrido(1.1, 1500, 300), 11.7, .13)
poner(barrido(.7, 1800, 260), 13.7, .2, 0, 'El universo se recoge en la crispeta'); poner(bib('pop-small-bubble'), 14.36, .26, 0, 'Pop pequeño: queda sola')
firma = leer(A + '/../../kit-sonoro/firma/firma-macondo-pregunta.wav'); poner(firma, 15.3, .62, 0, 'Firma sonora de Macondo, versión pregunta (propuesta D7)')
def cerrar(z): z = z.copy(); z[:COLA] += z[N:N + COLA]; return z[:N]
musica, fx = cerrar(musica), cerrar(fx); t = np.arange(N) / SR; musica *= np.interp(t, [0, 15.0, 15.28, 16.5, 17], [1, 1, .22, .22, 1])[:, None]            # la música se aparta para la firma
def lufs(x): wavfile.write(tmp + '/l.wav', SR, x.astype(np.float32)); e = subprocess.run(['ffmpeg', '-hide_banner', '-i', tmp + '/l.wav', '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr; return float(e.split('I:')[-1].split('LUFS')[0])
musica *= db(-18 - lufs(musica)); fx *= 1.0
def guardar(x, f, meta): 
    x = x * db(meta - lufs(x))
    for _ in range(3): a = abs(x).max(1); from scipy.ndimage import maximum_filter1d as mx, uniform_filter1d as un; x = x / un(mx(np.maximum(1, a / db(-2)), 385), 192)[:, None]; x *= db(meta - lufs(x))
    wavfile.write(f, SR, (np.clip(x, -1, 1) * 32767).astype(np.int16)); print(os.path.basename(f), round(lufs(x), 1), 'LUFS · pico', round(20 * np.log10(abs(x).max()), 1))
guardar(musica + fx, A + '/mezcla.wav', -14); guardar(musica, A + '/pistas/musica.wav', -16); guardar(fx, A + '/efectos-solos.wav', -22)
for i, (s, n) in enumerate(zip(C, ['Objeto: marimba sola, sol', 'Nube: flauta y piano, do', 'Montaña: clarinete grave y cuerdas, mi menor', 'Isla: kalimba y tumbao, la menor y re', 'Oveja: clarinete y pizzicato, sol', 'Flor: celesta, si bemol', 'Planeta: celesta, flauta y cuerdas, mi bemol lidio', 'Descubrimiento: marimba sola, re suspendido'])): GUIA.append((s, 'música', n))
with open(A + '/guia-sincronizacion.csv', 'w', newline='') as f: w = csv.writer(f); w.writerow(['segundo', 'pista', 'qué suena']); w.writerows(sorted(GUIA))
r = lambda z, a, b: 20 * np.log10(np.sqrt((z[int(a * SR):int(b * SR)] ** 2).mean()) + 1e-9)
for a, b in zip(C, C[1:] + [D]): print(f'{a:>3}-{b:<3} música {r(musica, a, b):6.1f}  efectos {r(fx, a, b):6.1f}')
print('oveja', round(r(fx, 9.0, 9.6) - r(musica, 9.0, 9.6), 1), 'dB sobre la música · firma', round(r(fx, 15.3, 16) - r(musica, 15.3, 16), 1))
