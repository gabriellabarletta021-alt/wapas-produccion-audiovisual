"""Música y efectos del reel 08: python3 sonido/componer.py → pistas/musica.wav, mezcla.wav, efectos-solos.wav y guia-sincronizacion.csv
La melodía es siempre la misma (seis notas) y solo cambia lo que la rodea: armonía, instrumentos y peso. Es la misma idea de la foto.
Música y arreglo originales. Instrumentos reales grabados: VSCO 2 CE (CC0), en kit-sonoro/orquesta. Efectos: SFX Kit by Wyzowl (CC0) y síntesis propia."""
import csv, json, os, subprocess, sys, tempfile, numpy as np
from scipy import signal
from scipy.io import wavfile
A = os.path.dirname(os.path.abspath(__file__)); Q = json.load(open(A + '/../tiempos.json')); SR = 48000; D = Q['duracion']; N = int(D * SR); COLA = 4 * SR; B = 60 / Q['bpm']; rng = np.random.default_rng(8)
BIB = A + '/../../06-reel-diccionario-navidad/v2/sonido/biblioteca/'; T = lambda d: np.arange(int(d * SR)) / SR; db = lambda v: 10 ** (v / 20)
sys.path.insert(0, A + '/../../kit-sonoro'); from orquesta import Orquesta, midi, iglesia
O = Orquesta(D, 4); C = [0] + Q['cortes']; tmp = tempfile.mkdtemp()
def n(ins, w, b, d, alt, v, **k):                                                    # mundo w, tiempo b (negras), duración en negras; varias notas = acorde
    for q in (alt.split() if isinstance(alt, str) else [alt]): O.nota(ins, C[w] + b * B, d * B, q, v, **k)
# LA CRISPETA: seis notas que nunca cambian
MOTIVO = [(0, .5, 'D5'), (.5, .5, 'G5'), (1, .5, 'A5'), (1.5, 1, 'D6'), (2.5, .5, 'A5'), (3, 1, 'G5')]
def motivo(w, ins, v, oct=0, largo=1.0, solo=9):
    for b, d, a in MOTIVO[:solo]: n(ins, w, b, d * largo, midi(a) + 12 * oct, v * (1.12 if a == 'D6' else .9 if b % 1 else 1))
def arpa(w, notas, v, b0=0, paso=.5, crece=0):
    for i, a in enumerate(notas.split()): n('harp', w, b0 + i * paso, 1, a, v + crece * i)
largo = [(0, .25), (.35, 1), (.8, .9), (1, .55)]; crece = [(0, .08), (.6, .45), (1, 1)]; cae = [(0, 1), (.4, .7), (1, .3)]
# 1 · objeto. Marimba casi sola: se oye la madera
motivo(0, 'marimba', .82); n('celliPizz', 0, 0, 1.5, 'G2', .62); n('celliPizz', 0, 2, 1, 'D3', .42); n('triangle', 0, 1.5, 2, None, .3, variante='hit')
arpa(0, 'G3 B3 D4 E4 G4 A4 B4 D5', .3, 3, .125, .045)                              # el cielo se abre
# 2 · nube. Do mayor con aire: flauta larga, arpa que no pisa el suelo
motivo(1, 'flute', .62, 0, 1.15); motivo(1, 'marimba', .42); arpa(1, 'C3 G3 D4 E4 G4 E4 D4 G3', .5); n('violins', 1, 0, 4, 'E5 B5', .42, curva=largo); n('violas', 1, 0, 4, 'G4 D4', .4, curva=largo); n('basses', 1, 0, 3.6, 'C2', .4, curva=cae); n('violinsPizz', 1, 2, .5, 'G4 E5', .4); n('violinsPizz', 1, 3.5, .5, 'B4', .42); n('glockenspiel', 1, 1.5, 2, 'D6', .26)
n('timpaniRoll', 1, 2.6, 1.4, 'E3', .42, curva=crece)
# 3 · montaña. Mi menor ancho: cornos y chelos llevan la melodía una octava abajo
motivo(2, 'horn', .7, -1, 1.2); motivo(2, 'celli', .6, -2, 1.2); motivo(2, 'marimba', .4, -1); n('timpani', 2, 0, 3, 'E3', .62); n('bassdrum', 2, 0, 2, None, .5, variante='soft'); n('basses', 2, 0, 4, 'E2', .66, curva=[(0, 1), (1, .7)]); n('violins', 2, 0, 4, 'B4 G5', .5, curva=largo); n('violas', 2, 0, 4, 'E4', .5, curva=largo); arpa(2, 'E5 B5 F#5 D6 B5 E6', .34, 1, .5)
n('glockenspiel', 2, 2, 2, 'B6', .22); n('glockenspiel', 2, 2.75, 2, 'F#6', .18); n('cymbal', 2, 2.2, 1.8, None, .4, variante='swell'); n('celliPizz', 2, 3.5, .5, 'E3', .6)
# 4 · isla. Llega el cuerpo: tumbao de chelos punteados, clave 3-2, maracas. El clarinete contesta en los huecos de la melodía
motivo(3, 'marimba', .86); motivo(3, 'violinsPizz', .5, 0, .8)
for b, a, v in ((0, 'A2', .9), (1.5, 'E3', .74), (2, 'D2', .92), (3.5, 'A2', .74)): n('celliPizz', 3, b, .9, a, v); n('basses', 3, b, .42, a, v * .62)
for b, a in ((.5, 'C4 E4'), (1, 'C4 G4'), (2.5, 'C4 F#4'), (3, 'C4 E4'), (3.75, 'C4 E4')): n('marimba', 3, b, .4, a, .42)
for b, d, a in ((.75, .25, 'E4'), (1, .5, 'G4'), (2, .25, 'F#4'), (2.25, .25, 'G4'), (2.5, .5, 'A4'), (3.25, .25, 'C5'), (3.5, .5, 'B4')): n('clarinet', 3, b, d, a, .6)
for b in (0, .75, 1.5, 2.5, 3): n('woodblock', 3, b, .2, None, .44, variante='claves')
n('violas', 3, 0, 2, 'G4 C4', .3, curva=largo); n('violas', 3, 2, 2, 'F#4 C4', .3, curva=largo); n('triangle', 3, 2, .3, None, .26, variante='muted')
# 5 · oveja. En puntillas y muy seria. En el tiempo 2 la orquesta se calla y canta ella (el re de la melodía)
for b, a, v in ((0, 'G2', .82), (1, 'D3', .7), (3, 'B2', .74), (3.5, 'D3', .6)): n('bassoon', 4, b, .3, a, v); n('celliPizz', 4, b, .5, a, v * .85)
for b in (.5, 1.5, 3.25, 3.75): n('violinsPizz', 4, b, .3, 'B3 G4', .46)
for b, d, a in ((0, .3, 'D5'), (.5, .3, 'G5'), (1, .3, 'A5'), (2.75, .25, 'A5'), (3, .3, 'G5')): n('clarinet', 4, b, d, midi(a) - 12, .74); n('marimba', 4, b, .4, a, .5)
for b in (0, .5, 1, 3, 3.5): n('woodblock', 4, b, .2, None, .4, variante='hit')
be = lambda ini, fin: (lambda u: 3.4 * max(0, 1 - u / .07) * -1 - 1.6 * max(0, u - .3) / .3)
def oveja():                                                                         # oboe y fagot con temblor de balido
    d = .62; tr = [(k / 60, (.42 + .58 * (.5 + .5 * np.cos(2 * np.pi * 8.4 * d * k / 60))) * np.interp(k / 60, [0, .08, .7, 1], [.5, 1, .8, .1])) for k in range(61)]
    O.nota('oboe', C[4] + 2 * B, d, 'D5', .78, curva=tr, tono=be(0, 0), humano=0, pista='oveja'); O.nota('bassoon', C[4] + 2 * B, d, 'D4', .7, curva=tr, tono=be(0, 0), humano=0, pista='oveja')
oveja()
# 6 · flor. Todo se detiene: un chelo sube como el tallo, el arpa abre las hojas
motivo(5, 'glockenspiel', .32); motivo(5, 'harp', .52); [n('celli', 5, b, d, a, .56, curva=largo) for b, d, a in ((0, 1.1, 'Bb2'), (1, 1.1, 'F3'), (2, 1.1, 'C4'), (3, 1.2, 'D4'))]; n('violins', 5, 0, 4, 'A4', .3, curva=largo); n('violas', 5, 0, 4, 'D4 F4', .34, curva=largo); arpa(5, 'Bb2 F3 A3 D4 F4', .42, 0, .12); n('clarinet', 5, 1.75, 2.1, 'F4', .34, curva=largo)
arpa(5, 'G4 A4 Bb4 D5 Eb5 G5 A5 D6', .3, 3, .125, .055); n('cymbal', 5, 2, 2, None, .62, variante='swell'); n('timpaniRoll', 5, 2.5, 1.5, 'Bb2', .5, curva=crece); n('violins', 5, 3, 1, 'D5 G5', .5, curva=crece)
# 7 · planeta. Mi bemol lidio, toda la orquesta: el único fuerte del reel
for ins, v, o in (('violins', .86, 0), ('flute', .7, 0), ('glockenspiel', .42, 0), ('marimba', .72, 0), ('horn', .72, -1)): motivo(6, ins, v, o, 1.25)
n('basses', 6, 0, 3.8, 'Eb2', .84, curva=cae); n('celli', 6, 0, 3.8, 'Eb3 Bb2', .74, curva=[(0, .9), (1, .6)]); n('violas', 6, 0, 3.8, 'G4 Bb3', .66, curva=[(0, .9), (1, .6)]); n('violins', 6, 0, 3.6, 'D4', .5); n('timpani', 6, 0, 3, 'Eb3', .74); n('bassdrum', 6, 0, 2, None, .72, variante='hit'); n('cymbal', 6, 0, 4, None, .5, variante='soft'); n('triangle', 6, 1.5, 2, None, .4, variante='hit')
arpa(6, 'Eb3 Bb3 D4 G4 A4 D5 Eb5 G5 A5 G5 D5 A4 G4 D4', .56, 0, .25)
# 8 · vuelve a quedar sola. La melodía empieza y no termina: la pregunta la hace la firma, con la misma marimba
motivo(7, 'marimba', .8, solo=3); n('celliPizz', 7, 0, 1.5, 'G2', .56); n('violins', 7, .2, 5.2, 'D5 G4', .3, curva=[(0, .2), (.3, .9), (.75, .7), (1, 0)]); n('violas', 7, .2, 5.2, 'A3 C4', .3, curva=[(0, .2), (.3, .9), (.75, .7), (1, 0)])
for i, a in enumerate((66, 72, 74)): O.nota('marimba', 15.4 + i * .13, 1, a, .92, humano=0); O.nota('glockenspiel', 15.4 + i * .13, 2, a + 12, .34, humano=0)
n('harp', 7, 3.34, 2, 'G3 D4', .4); n('celliPizz', 7, 3.34, 1.5, 'D2', .5)
# el avión también lo toca la orquesta: chelo y contrabajo con motor de hélice y caída de tono al alejarse
heli = [(k / 160, (.45 + .55 * abs(np.sin(np.pi * 11 * 1.7 * k / 160))) * np.interp(k / 160, [0, .55, .85, 1], [0, .7, 1, 0])) for k in range(161)]
O.nota('celli', 2.35, 1.7, 'C3', .5, curva=heli, tono=lambda u: np.interp(u, [0, 1, 1.7], [.35, 0, -2.2]), humano=0, pista='avion')
def leer(f): r = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout; return np.frombuffer(r, np.float32).astype(float).reshape(-1, 2)
mesa = lambda: np.zeros((N + COLA, 2)); oveja_, avion_ = O.pistas.pop('oveja'), O.pistas.pop('avion')
seco, sala = O.mezclar(dict(marimba=1.25, violins=.62, violas=.6, celli=.8, basses=.95, horn=.62, flute=.62, clarinet=.72, bassoon=.95, harp=.95, glockenspiel=.8, celliPizz=1.15, violinsPizz=.95, timpani=.7, timpaniRoll=.5, cymbal=.42, bassdrum=.75, woodblock=.75, triangle=.5)); musica = seco + sala; fx = mesa()
rm = np.random.default_rng(2)                                                        # maracas: semillas, no ruido parejo
def maraca(d, v): t = np.arange(int(.12 * SR)) / SR; y = signal.sosfilt(signal.butter(2, [4200, 11000], 'band', fs=SR, output='sos'), rm.standard_normal(len(t)) * (rm.random(len(t)) > .75)); return y * np.interp(t, [0, d, d + .05, .12], [0, 1, .12, 0]) * v
for k in range(16): p = int((C[3] + k * B / 4 + rm.normal(0, .003)) * SR); y = maraca(.012 if k % 4 == 0 else .02, [.13, .045, .085, .05][k % 4]); musica[p:p + len(y)] += y[:, None] * [.65, 1]; GUIA = []
def poner(y, s, v, pan=0, nombre=None, m=None):
    y = np.asarray(y, float); y = y[:, None].repeat(2, 1) if y.ndim == 1 else y; y = y / (abs(y).max() + 1e-9) * v
    p = pan if np.ndim(pan) else np.full(len(y), pan); y = np.c_[y[:, 0] * (1 - np.clip(p, 0, 1)), y[:, 1] * (1 + np.clip(p, -1, 0))]; i = int((s % D) * SR); z = fx if m is None else m; z[i:i + len(y)] += y[:len(z) - i]
    if nombre: GUIA.append((round(s, 2), 'efecto', nombre))
ban = lambda y, a, b, n=2: signal.sosfilt(signal.butter(n, [a, b], 'band', fs=SR, output='sos'), y); ru = lambda d: rng.standard_normal(int(d * SR)); env = lambda d, p=1.5: np.sin(np.pi * np.linspace(0, 1, int(d * SR))) ** p; bib = lambda n: leer(BIB + n + '.flac')
def barrido(d, a, b): y = ru(d); f = np.geomspace(a, b, 20); L = [ban(y, k * .7, k * 1.5) for k in f]; w = np.linspace(0, 19, len(y)); i = np.clip(w.astype(int), 0, 18); q = w - i; L = np.array(L); r = np.arange(len(y)); return (L[i, r] * (1 - q) + L[i + 1, r] * q) * env(d)
poner(bib('pop-medium-bubble'), .1, .5, 0, 'Pop de crispeta')
poner(barrido(1.5, 420, 1100), 1.8, .16, 0, 'Aire: el cielo sale del contorno')
poner(avion_[int(2.35 * SR):int(4.4 * SR)], 2.35, .13, np.linspace(-.8, .8, int(4.4 * SR) - int(2.35 * SR)), 'Avión distante, tocado por un chelo')
t = T(1.1); ba = ban(ru(1.1), 160, 1500)[:len(t)] * (np.clip(np.sin(2 * np.pi * 4.3 * t + .8 * np.sin(5 * t)), 0, 1) ** 3) * np.interp(t, [0, .1, .7, 1.1], [0, 1, .6, 0]); poner(ba, 4.32, .2, .35, 'Bandera al viento')
poner(barrido(.95, 500, 2600), 5.3, .24, np.linspace(-.7, .5, int(.95 * SR)), 'Ráfaga de nieve que se vuelve espuma')
t = T(2.1); ol = (ban(ru(2.1), 260, 3800) * np.interp(t, [0, .35, .9, 1.35, 2.1], [0, 1, .28, .7, 0]))[:len(t)]; poner(ol, 5.95, .22, 0, 'Oleaje')
z = oveja_[int(9 * SR):int(10.1 * SR)]; poner(z, 9.0, .3, .15, 'Oveja: la tocan un oboe y un fagot. La orquesta se calla para dejarla cantar')
for i, s in enumerate((8.78, 9.0, 9.2, 9.42)): poner(bib('foley-wood-touch'), s, .1, -.2 + .1 * i)
poner(barrido(.7, 240, 900), 9.6, .14, 0, 'El tallo crece'); y = np.zeros(int(.5 * SR)); [np.add.at(y, np.arange(p, p + 500), ban(ru(.03), 2200, 6500)[200:700] * np.exp(-np.linspace(0, 5, 500))) for p in (rng.beta(1.6, 2, 26) * .46 * SR).astype(int)]; poner(y, 10.1, .11, 0, 'Hojas que se abren')
def aleteo(d): t = T(d); return ban(ru(d), 300, 1700)[:len(t)] * np.clip(np.sin(2 * np.pi * 13 * t), 0, 1) ** 2 * env(d, .6)
poner(aleteo(.75), 10.35, .07, -.4, 'Aleteo: llega la mariposa'); poner(aleteo(1.0), 11.52, .1, np.sin(np.linspace(-1.5, 4.7, int(1.0 * SR))) * .8, 'Aleteo: la vuelta que dibuja el anillo')
poner(bib('shimmer-long-soft'), 12.0, .24, 0, 'Destello espacial'); poner(barrido(1.1, 1500, 300), 11.7, .13)
poner(barrido(.7, 1800, 260), 13.7, .2, 0, 'El universo se recoge en la crispeta'); poner(bib('pop-small-bubble'), 14.36, .26, 0, 'Pop pequeño: queda sola')
poner(bib('pop-medium-bubble'), 15.3, .4, 0, 'Firma sonora de Macondo, versión pregunta (propuesta D7), con la marimba de la pieza')
def cerrar(z): z = z.copy(); z[:COLA] += z[N:N + COLA]; return z[:N]
musica, fx = cerrar(musica), cerrar(fx)
def lufs(x): wavfile.write(tmp + '/l.wav', SR, x.astype(np.float32)); e = subprocess.run(['ffmpeg', '-hide_banner', '-i', tmp + '/l.wav', '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr; return float(e.split('I:')[-1].split('LUFS')[0])
musica *= db(-17 - lufs(musica)); sal = signal.fftconvolve(fx, iglesia(1.1), axes=0)[:N]; fx = fx + sal * .12       # los efectos suenan en la misma sala
def guardar(x, f, meta): 
    x = x * db(meta - lufs(x))
    for _ in range(3): a = abs(x).max(1); from scipy.ndimage import maximum_filter1d as mx, uniform_filter1d as un; x = x / un(mx(np.maximum(1, a / db(-2)), 385), 192)[:, None]; x *= db(meta - lufs(x))
    wavfile.write(f, SR, (np.clip(x, -1, 1) * 32767).astype(np.int16)); print(os.path.basename(f), round(lufs(x), 1), 'LUFS · pico', round(20 * np.log10(abs(x).max()), 1))
guardar(musica + fx, A + '/mezcla.wav', -14); guardar(musica, A + '/pistas/musica.wav', -16); guardar(fx, A + '/efectos-solos.wav', -22)
for i, (s, n) in enumerate(zip(C, ['Objeto: marimba sola, sol mayor', 'Nube: flauta y arpa, do mayor', 'Montaña: cornos, chelos y timbal, mi menor', 'Isla: tumbao, clave, maracas y clarinete, la menor y re', 'Oveja: fagot y pizzicato en puntillas, sol mayor', 'Flor: chelo que sube, arpa y campanas, si bemol', 'Planeta: toda la orquesta, mi bemol lidio', 'Descubrimiento: marimba que no termina la frase'])): GUIA.append((s, 'música', n))
with open(A + '/guia-sincronizacion.csv', 'w', newline='') as f: w = csv.writer(f); w.writerow(['segundo', 'pista', 'qué suena']); w.writerows(sorted(GUIA))
r = lambda z, a, b: 20 * np.log10(np.sqrt((z[int(a * SR):int(b * SR)] ** 2).mean()) + 1e-9)
for a, b in zip(C, C[1:] + [D]): print(f'{a:>3}-{b:<3} música {r(musica, a, b):6.1f}  efectos {r(fx, a, b):6.1f}')
print('oveja', round(r(fx, 9.0, 9.6) - r(musica, 9.0, 9.6), 1), 'dB sobre la música · firma', round(r(musica, 15.4, 16.2), 1))
