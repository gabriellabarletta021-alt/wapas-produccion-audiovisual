"""Montaje sonoro del reel 07: voces, música original y efectos. También calcula ../tiempos.json, que manda sobre la animación.

  python3 montar.py            → ../tiempos.json, pistas/ (voces, musica, efectos), mezcla.wav (con voces) y mezcla-sin-voces.wav

La voz manda: cada acción se calcula a partir de las líneas de ../guion.json. Si una línea existe en ../voz/definitivas/ usa esa; si no, la guía
(../voz/guia/, solo para medir tiempos) y, si tampoco hay guía, los tiempos guardados en ../voz/duraciones.json.
Música: parranda navideña original a 126 ppm (mi menor → sol mayor) con dos melodías de dominio público, «Carol of the Bells» (M. Leontovich, 1916) y «Deck the Halls» (galesa, s. XVI), con muestras de FluidR3 GM (MIT). Efectos: biblioteca CC0 del reel 06 y síntesis propia. Motor de sonido heredado del reel 06.
"""
import glob, json, os, re, subprocess, tempfile
from concurrent.futures import ThreadPoolExecutor
import mido, numpy as np
from scipy import signal
from scipy.io import wavfile

A = os.path.dirname(os.path.abspath(__file__)); V2 = os.path.dirname(A); BIBLIO = V2 + '/../06-reel-diccionario-navidad/v2/sonido'
G = json.load(open(V2 + '/guion.json')); SR = 48000; NEGRA = 60 / G['bpm']; COR = NEGRA / 2
rng = np.random.default_rng(24); T = lambda d: np.arange(int(d * SR)) / SR
banda = lambda x, a, b, n=2: signal.sosfilt(signal.butter(n, [a, b], 'band', fs=SR, output='sos'), x, axis=0)
db = lambda v: 10 ** (v / 20)

def leer(f, canales=1):
    r = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f, '-ac', str(canales), '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(r, np.float32).astype(np.float64); return x if canales == 1 else x.reshape(-1, 2)

# ================================================================ 1 · voces
def cargar(l):
    f = next((g for g in sorted(glob.glob(f"{V2}/voz/definitivas/{l['id']}.*")) if not g.endswith('.json')), None); tipo = 'definitiva' if f else 'guia'
    f = f or f"{V2}/voz/guia/{l['id']}.mp3"
    if not os.path.exists(f): d = json.load(open(V2 + '/voz/duraciones.json'))[l['id']]; return dict(l, tipo='sin voz', y=np.zeros(int(d['dur'] * SR)), dur=d['dur'], pal=d['pal'])
    x = leer(f); j = os.path.splitext(f)[0] + '.json'
    e = np.sqrt(signal.fftconvolve(x ** 2, np.ones(960) / 960, 'same').clip(0)); on = np.where(e > max(e) * .022)[0]; a, b = max(0, on[0] - 720), min(len(x), on[-1] + 3400)
    # palabras: con el segundo de cada letra si lo tenemos; si es una grabación propia, repartidas según su largo
    pal = []
    if os.path.exists(j):
        q = json.load(open(j)); ts = ''.join(q['letras']); lim = re.sub(r'\[[^\]]*\]', lambda m: ' ' * len(m[0]), ts)
        pal = [[m[0], q['inicio'][m.start()], q['fin'][m.end() - 1]] for m in re.finditer(r'\S+', lim)]
    else:
        w = l['texto'].split(); L = np.cumsum([0] + [len(k) + 2 for k in w]) / sum(len(k) + 2 for k in w) * (b - a) / SR + a / SR; pal = [[k, L[i], L[i + 1]] for i, k in enumerate(w)]
    # recorta silencios internos demasiado largos (la pausa cómica antes del golpe se respeta hasta 0,5 s)
    tope = l.get('tope', .5 if l.get('golpe') else .2); trozos, corte = [], []; k = a; bajo = e < max(e) * .022
    i = a
    while i < b:
        if bajo[i]:
            f2 = i
            while f2 < b and bajo[f2]: f2 += 1
            if (f2 - i) / SR > tope: trozos.append((k, i + int(tope * SR * .6))); k = f2 - int(tope * SR * .4); corte.append((i / SR, f2 / SR, (f2 - i) / SR - tope))
            i = f2
        else: i += 240
    trozos.append((k, b)); y = np.concatenate([x[p:q] for p, q in trozos]); fade = 240; y[:fade] *= np.linspace(0, 1, fade); y[-1400:] *= np.linspace(1, 0, 1400)
    mover = lambda s: s - a / SR - sum(c[2] for c in corte if s > c[0] + .1)
    r = l.get('ritmo', G.get('ritmo_guia', 1) if tipo == 'guia' else G['voces'][l['voz']].get('ritmo', 1))
    if r != 1:
        d = tempfile.mkdtemp(); wavfile.write(d + '/a.wav', SR, y.astype(np.float32)); y = np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', d + '/a.wav', '-af', f'atempo={r}', '-f', 'f32le', '-ac', '1', '-'], capture_output=True).stdout, np.float32).astype(np.float64)
    ev = np.sqrt(signal.fftconvolve(y ** 2, np.ones(5760) / 5760, 'same').clip(0)); ref = np.percentile(ev, 80); y = y * np.clip((ev / ref + .02) ** -.45, .8, 2.2)     # nivela: las sílabas finales no se pierden
    act = np.sqrt(signal.fftconvolve(y ** 2, np.ones(4800) / 4800, 'same').clip(0)); y = y / np.sqrt((y[act > act.max() * .25] ** 2).mean()) * db(-19)
    return dict(l, tipo=tipo, y=y, dur=len(y) / SR, pal=[[w, max(0, mover(p)) / r, min(len(y) / SR, mover(q) / r)] for w, p, q in pal])

L = [cargar(l) for l in G['lineas']]
json.dump({l['id']: dict(dur=round(l['dur'], 3), pal=[[w, round(a, 3), round(z, 3)] for w, a, z in l['pal']]) for l in L}, open(V2 + '/voz/duraciones.json', 'w'), ensure_ascii=False)
limpia = lambda w: re.sub(r'[^\wáéíóúñ]', '', w.lower()); X = {l['id'][:2]: l for l in L}
q = lambda s: float(np.ceil(s / COR - .15) * COR)                                  # al pulso siguiente
def pal(n, w, z=1): return X[n]['t'] + next(p for p in X[n]['pal'] if limpia(p[0]) == w)[z]
def linea(n, t): X[n]['t'] = t; return t + X[n]['dur']

# ================================================================ 2 · acciones (las leen la animación y los efectos)
Q = dict(fps=G['fps'], bpm=G['bpm'])
f = linea('01', .12); Q['sale'] = pal('01', 'no') - .25; Q['mano'] = f - .1; Q['mira'] = Q['mano'] + .34; Q['entra'] = q(Q['mira'] + .3)
f = linea('02', Q['entra'] + .12); f = linea('03', f + .06); s = q(f - .12); caen, paso = [], COR
for i in range(8): caen.append(round(s, 3)); s += paso; paso = max(COR / 3, paso * .74)
Q['caen'] = caen; Q['ultimo'] = q(caen[-1] + .42); Q['lupa'] = Q['ultimo'] + .55
f = linea('04', Q['lupa'] + .16); Q['halla'] = q(f + .36); Q['pop'] = Q['halla'] + 1.5 * COR
f = linea('05', Q['pop'] + .24); Q['una'] = q(f - .2); Q['muerde'] = Q['una'] + .34; Q['todas'] = q(Q['muerde'] + .3); Q['reloj'] = Q['todas'] + .8
f = linea('06', Q['reloj'] - .2); Q['cuarto'] = f - .5; Q['tira'] = f + .15; Q['abre'] = Q['tira'] + .4
f = linea('07', q(Q['abre'] + .34)); Q['grito'] = X['07']['t']; Q['golpe2'] = pal('07', 'que'); Q['posa'] = f + .1; Q['flash'] = q(f + .42)
Q['cae'] = Q['flash'] + .4; f = linea('08', Q['flash'] + .6); Q['historias'] = f + .05; Q['logo'] = q(f + .3)
D = float(np.ceil((Q['logo'] + 2.7) / (2 * NEGRA) - .1) * 2 * NEGRA); D = round(D * G['fps']) / G['fps']; Q['duracion'] = D; Q['zoom'] = D - .55
N = int(round(D * SR))
Q['lineas'] = {l['id']: dict(t=round(l['t'], 3), dur=round(l['dur'], 3), voz=l['voz'], tipo=l['tipo'], texto=l['texto'], palabras=[[w, round(l['t'] + a, 3), round(l['t'] + z, 3)] for w, a, z in l['pal']]) for l in L}
json.dump(json.loads(json.dumps(Q), parse_float=lambda s: round(float(s), 4)), open(V2 + '/tiempos.json', 'w'), ensure_ascii=False, indent=1)

# ================================================================ 3 · mesa: todo lo que pasa del final vuelve al principio (loop)
COLA = 3; M = N + COLA * SR
def mesa(): return np.zeros((M, 2))
def poner(m, x, t, v=1, pan=0):
    if x.ndim == 1: x = np.stack([x * (1 - max(0, pan)), x * (1 + min(0, pan))], 1)
    i = int(round(t * SR))
    if i < 0: i += N
    x = x[:max(0, M - i)]; m[i:i + len(x)] += x * v
def cerrar(m): m[:COLA * SR] += m[N:N + COLA * SR]; return m[:N]
ir = np.stack([banda(rng.standard_normal(int(1.2 * SR)), 260, 5200) * np.exp(-T(1.2) * 5.6) for _ in range(2)], 1)
for a in (.011, .019, .027, .038): ir[int(a * SR), rng.integers(2)] += 6
ir /= np.sqrt((ir ** 2).sum(0)); sala = lambda x: signal.fftconvolve(x, ir, axes=0)[:len(x)]

# ---------------- voces
voces = mesa(); fondo = mesa()
for l in L:
    y, ef = l['y'], l.get('efecto')
    if l['voz'] == 'narrador': y = signal.sosfilt(signal.butter(2, 70, 'high', fs=SR, output='sos'), y); y = y + .22 * banda(y, 110, 260); v = 1.05
    elif ef == 'lejana': y = signal.sosfilt(signal.butter(2, 4200, 'low', fs=SR, output='sos'), y); v = .92
    else: v = .95
    poner(voces, y, l['t'], v, {'03': -.12, '04': .15, '05': -.1, '07': .3}.get(l['id'][:2], 0))
    if ef == 'lejana': poner(fondo, y, l['t'], v * .7)
voces = voces + sala(fondo)

# ---------------- música: qué suena en cada escena
NOTA = {n: i for i, n in enumerate(['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'])}; midi = lambda s: NOTA[s[:-1]] + 12 * (int(s[-1]) + 1)
PIS = {}
def pista(n, prog, vol, pan, rev): PIS[n] = (prog, vol, pan, rev, []); return PIS[n][4]
marimba = pista('marimba', 12, 1.0, .18, .22); clarinete = pista('clarinete', 71, .74, -.28, .26); pizz = pista('pizzicato', 45, 1.05, -.12, .24); bajo = pista('contrabajo', 32, 1.15, 0, .05)
piano = pista('piano', 0, .62, .3, .2); campanas = pista('campanitas', 9, .4, .1, .4); celesta = pista('celesta', 8, .6, .25, .36); perc = pista('percusion', -1, .8, .06, .12)
AC = {'G': 'G3 B3 D4', 'Bm': 'F#3 B3 D4', 'C': 'G3 C4 E4', 'D7': 'F#3 C4 D4', 'E7': 'G#3 B3 D4', 'Am': 'A3 C4 E4', 'Em': 'G3 B3 E4', 'B7': 'F#3 A3 D#4', 'A7': 'G3 C#4 E4', 'Cm': 'G3 C4 D#4'}
RA = {'G': 'G2 D2', 'Bm': 'B2 F#2', 'C': 'C2 G2', 'D7': 'D2 A2', 'E7': 'E2 B2', 'Am': 'A2 E2', 'Em': 'E2 B2', 'B7': 'B2 F#2', 'A7': 'A2 E2', 'Cm': 'C2 G2'}
# secciones: desde qué segundo, acordes por medio compás, melodía en corcheas ('.' silencio, '-' ligadura), quién toca, quién acompaña, cuánta percusión
AC.update({'F#o': 'F#3 A3 C4', 'Eb': 'G3 A#3 D#4'}); RA.update({'F#o': 'F#2 C3', 'Eb': 'D#2 A#2'})
cuerdas = pista('cuerdas', 44, .62, -.1, .4)                                       # trémolo: la expectativa
acordeon = pista('acordeon', 21, .5, -.25, .2); trompeta = pista('trompeta', 59, .42, .3, .28); tubulares = pista('campanas-tubulares', 14, .42, .12, .4)
SEC = [
    (0, 'Em G C Em', ['. . . .'], 'celesta', 'pizz', .5),
    (Q['entra'], 'G G D7 G', ['. . . .'], 'marimba', 'piano', 1.1),
    (Q['lupa'], 'Em C Em B7', ['. . . .'], 'pizz', 'pizz', .6),
    (Q['pop'], 'D7 G G D7 G G D7 G', ['. . . .'], 'marimba', 'piano pizz', 1.2),
    (Q['reloj'], 'Em Em F#o B7', ['. . . .'], 'celesta', '', .2),
    (Q['flash'], 'G G D7 G', ['. . . .'], 'marimba', 'piano pizz', 1.15),
    (Q['logo'], 'G D7 G', ['. . . .'], 'celesta', 'pizz', .7),
]
CAN = dict(marimba=marimba, clarinete=clarinete, pizz=pizz, piano=piano, campanas=campanas, celesta=celesta)
calla = [(Q['sale'] - .2, Q['sale'] + .28), (Q['caen'][-1] + .12, Q['ultimo']), (Q['ultimo'] + .12, Q['lupa'] - .08), (Q['halla'] + .15, Q['pop']), (Q['una'] - .03, Q['todas']), (Q['tira'] - .25, Q['flash'] - .001), (Q['logo'] - .24, Q['logo'] + .8)]     # silencios antes de los remates
libre = lambda s: not any(a <= s + .01 < z for a, z in calla)
mas = lambda c, s, d, n, v: c.append((s, d, midi(n) if isinstance(n, str) else n, v))
H = 2 * NEGRA; ini = [round(s[0] / H) for s in SEC] + [round(D / H)]
for (_, ac, mel, toca, con, z), h0, h1 in zip(SEC, ini, ini[1:]):
    ac, toca, con = ac.split(), toca.split(), con.split()
    for j, h in enumerate(range(h0, h1)):
        s0 = h * H; c = ac[j % len(ac)]; V = AC[c].split(); r1, r2 = RA[c].split()
        # parranda: bajo que se adelanta, clave, tambora y cascabel corrido. Sin güiro: nada de la cumbia del diccionario
        for s, no, v, d in [(0, r1, 96, 1.2 * COR), (1.5 * COR, r2, 82, 1.2 * COR), (3 * COR, r1, 88, .8 * COR)]:
            if libre(s0 + s) and (z > .3 or s == 0): mas(bajo, s0 + s, d, no, v if z > .3 else 70)
        for k in range(8):
            s = s0 + k * COR / 2
            if not libre(s): continue
            if k % 2 == 0 and z > .3: mas(perc, s, .2, 83, int((64 if k % 4 == 0 else 46) * min(1, z + .1)))        # cascabel de Navidad
            elif z > 1: mas(perc, s, .1, 83, 26)
            if z > .55: mas(perc, s, .1, 70, int((34 if k % 2 else 22) * z))
            if z > .55 and k in ((0, 3, 6) if h % 2 == 0 else (2, 4)): mas(perc, s, .1, 75, int(46 * z))            # clave
            if z >= 1 and k in (3, 6, 7): mas(perc, s, .2, 45 if k == 3 else 41, int((58 if k != 7 else 44) * z))   # tambora
            if k in ((2, 5) if h % 2 == 0 else (1, 4, 6)):
                for i, no in enumerate(V):
                    for w in con: mas(CAN[w], s + i * .008, .16, no, 60 if w == 'piano' else 62)
        ce = mel[j % len(mel)].split()
        for k, no in enumerate(ce):
            if no in '.-': continue
            lar = 1
            while k + lar < 4 and ce[k + lar] == '-': lar += 1
            s = s0 + k * COR
            if not libre(s): continue
            w = toca[(j // 2) % len(toca)]; mas(CAN[w], s, lar * COR * (.95 if w == 'clarinete' else .7), no, 84 if k % 2 == 0 else 74)
            if w == 'clarinete' and k == 0: mas(clarinete, s - .06, .06, midi(no) - 1, 54)
CAROL = 'G5:2 F#5:1 G5:1 E5:2 -:2'; CAROL_B = 'B5:2 A5:1 B5:1 G5:2 -:2'                      # el tema de cuatro notas, en compás de la parranda
DECK_A = 'D5:3 C5:1 B4:2 A4:2 G4:2 A4:2 B4:2 G4:2 A4:1 B4:1 C5:1 A4:1 B4:3 A4:1 G4:2 F#4:2 G4:4'; DECK_B = 'A4:3 B4:1 C5:2 A4:2 B4:3 C5:1 D5:2 A4:2 B4:1 C#5:1 D5:2 E5:1 F#5:1 G5:2 F#5:2 E5:2 D5:4'
def tema(s, hasta, txt, quien, v=84, oct=0, u=COR / 2):
    ns = [x.split(':') for x in txt.split()]; i = 0
    while s < hasta - .06:
        no, d = ns[i % len(ns)][0], float(ns[i % len(ns)][1]) * u
        if no != '-' and libre(s):
            for w in quien: mas(w, s, min(d * .92, hasta - s), midi(no) + oct, v)
        s += d; i += 1
en_h = lambda s: round(s / H) * H
tema(0, Q['entra'], CAROL, [celesta, campanas], 80); tema(2 * H, Q['entra'], CAROL, [tubulares, pizz], 66, -12)
tema(en_h(Q['entra']), Q['lupa'], DECK_A, [marimba, acordeon], 90); tema(en_h(Q['lupa']), Q['pop'], CAROL, [pizz, clarinete], 82, -12); tema(en_h(Q['lupa']) + H, Q['pop'], CAROL_B, [celesta], 66)
tema(en_h(Q['pop']), Q['reloj'], DECK_B + ' ' + DECK_A, [acordeon, trompeta], 88); tema(Q['reloj'] + .1, Q['tira'] - .25, CAROL, [celesta], 62, 0, COR)
tema(en_h(Q['flash']), Q['logo'] - .24, DECK_A, [marimba, acordeon, trompeta], 88)
tema(Q['logo'] + .86, 999, 'A5:1 B5:1 C6:1 A5:1 B5:3 A5:1 G5:2 F#5:2 G5:4 -:99', [celesta, marimba], 62)     # «fa la la»: la despedida
FIRMAS = []
def firma(s, notas, v=96, destello=True):                                          # pop de crispeta, tres notas de marimba y un destello
    for i, no in enumerate(notas.split()): mas(marimba, s + .1 + i * COR / 2, .3, no, v); mas(celesta, s + .1 + i * COR / 2, .3, midi(no) + 12, v - 34)
    FIRMAS.append((s, s + .1 + 3 * COR / 2, destello, v / 96))
for i, no in enumerate(['B5', 'E6', 'G6', 'B6']): mas(celesta, .04 + i * .07, .5, no, 70 - i * 6)      # el destello que abre
for i, s in enumerate(Q['caen']): mas(pizz, s, .15, 55 + [0, 4, 7, 9, 12, 14, 16, 19, 21][i], 84); mas(marimba, s, .15, 67 + [0, 4, 7, 9, 12, 14, 16, 19, 21][i], 66)       # el plato se llena subiendo la escala
mas(pizz, Q['ultimo'], .5, 'G3', 100); mas(marimba, Q['ultimo'], .4, 'G5', 96); mas(bajo, Q['ultimo'], .5, 'G2', 96)
for i, no in enumerate(['E5', 'G5', 'B5']): mas(pizz, Q['halla'] + i * .012, .3, no, 88)
firma(Q['pop'], 'D5 G5 B5', 100)
for i in range(14): mas(marimba, Q['todas'] + .85 * (i / 14) ** .8, .12, 60 + [0, 2, 4, 7, 9][i % 5] + 12 * (i // 5), 62 + i * 2)
for i, no in enumerate(AC['Em'].split() + ['B4']): mas(cuerdas, Q['reloj'], Q['tira'] - .25 - Q['reloj'], no, 58)
for i, no in enumerate(['F#4', 'A4', 'D#5']): mas(cuerdas, Q['tira'] + .1, Q['grito'] - Q['tira'] - .16, no, 50 + i * 4)
for s, a in [(Q['grito'], 'Em'), (Q['golpe2'], 'B7')]:                             # dos golpes: las letras caen con el grito
    for no in AC[a].split(): mas(pizz, s, .3, no, 104); mas(piano, s, .35, no, 92)
    mas(bajo, s, .5, RA[a].split()[0], 112); mas(perc, s, .4, 41, 100)
firma(Q['logo'], 'D5 G5 B5', 108)

def tocar(nombre):
    prog, vol, pan, rev, notas = PIS[nombre]; r = np.random.default_rng(sum(map(ord, nombre))); ca = 9 if prog < 0 else 0; ev = []
    for s, d, n, v in notas:
        s = max(0, s + r.normal(0, .006)); ev += [(s, 1, n, int(np.clip(v + r.normal(0, 5), 12, 122))), (s + max(.05, d), 0, n, 0)]
    ev.sort(key=lambda e: (e[0], e[1])); m = mido.MidiFile(ticks_per_beat=960); tr = mido.MidiTrack(); m.tracks.append(tr); tr.append(mido.MetaMessage('set_tempo', tempo=1000000))
    if prog >= 0: tr.append(mido.Message('program_change', program=prog, channel=ca))
    a = 0
    for s, on, n, w in ev: k = round(s * 960); tr.append(mido.Message('note_on' if on else 'note_off', note=int(n), velocity=w, channel=ca, time=max(0, k - a))); a = max(a, k)
    d = tempfile.mkdtemp(); m.save(d + '/x.mid'); os.makedirs(A + '/midi', exist_ok=True); m.save(f'{A}/midi/{nombre}.mid')
    subprocess.run(['fluidsynth', '-ni', '-q', '-R', '0', '-C', '0', '-g', '0.7', '-r', str(SR), '-F', d + '/x.wav', '/usr/share/sounds/sf2/FluidR3_GM.sf2', d + '/x.mid'], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    x = wavfile.read(d + '/x.wav')[1].astype(np.float64) / 32768; y = mesa(); k = min(M, len(x)); y[:k] = x[:k]
    if nombre not in ('contrabajo', 'percusion'): y = signal.sosfilt(signal.butter(2, 140, 'high', fs=SR, output='sos'), y, axis=0)
    if nombre == 'percusion': y = signal.sosfilt(signal.butter(1, 8500, 'low', fs=SR, output='sos'), y, axis=0)
    y *= vol; y[:, 0] *= 1 - max(0, pan); y[:, 1] *= 1 + min(0, pan); return y, rev
with ThreadPoolExecutor(4) as ex: st = dict(zip(PIS, ex.map(tocar, PIS)))
seco = sum(y for y, _ in st.values())
g = np.ones(M)                                                                     # los silencios callan también lo que venía sonando
for a, z in calla: i, k = int(a * SR), int(z * SR); f = int(.09 * SR); g[i:i + f] = np.minimum(g[i:i + f], np.linspace(1, 0, f)); g[i + f:k - 480] = 0; g[k - 480:k] = np.linspace(0, 1, 480)
musica = seco * g[:, None] + sala(sum(y * r for y, r in st.values()) * g[:, None]) * .9

# ---------------- efectos
fx, fxs = mesa(), mesa(); BIB = {os.path.basename(f)[:-5]: leer(f, 2) for f in glob.glob(BIBLIO + '/biblioteca/*.flac')}
def bib(n, s, v=1, pan=0, tono=1): x = BIB[n]; x = x / abs(x).max(); x = x if tono == 1 else signal.resample(x, int(len(x) / tono)); x = x * [1 - max(0, pan), 1 + min(0, pan)]; poner(fx, x, s, v)
propio = lambda pre: [leer(f) / 1 for f in sorted(glob.glob(f'{A}/foley/{pre}*.*')) if not f.endswith('.md')]
ruido = lambda d: rng.standard_normal(int(d * SR))
def crujido(fuerza=1):                                                             # mordida: muchas fracturas pequeñas, no un solo golpe
    d = .16 + .05 * rng.random(); y = np.zeros(int(d * SR))
    for k in range(int(16 * fuerza) + 6):
        p = int(rng.beta(1.1, 2.6) * (d - .02) * SR); n = int(rng.uniform(.002, .009) * SR); c = rng.uniform(900, 5200); gr = banda(rng.standard_normal(n + 200), c * .7, min(c * 1.7, 11000))[:n] * np.exp(-np.linspace(0, 5, n)); y[p:p + n] += gr * rng.uniform(.3, 1)
    return y / abs(y).max()
def bolsa(d):                                                                       # celofán: crepitar irregular en ráfagas
    y = np.zeros(int(d * SR)); s = 0
    while s < d - .03:
        s += rng.exponential(.012 if rng.random() < .8 else .06); n = int(rng.uniform(.0012, .005) * SR); p = int(s * SR)
        if p + n >= len(y): break
        y[p:p + n] += banda(rng.standard_normal(n + 200), rng.uniform(1800, 3500), rng.uniform(5500, 13000))[:n] * np.exp(-np.linspace(0, 5, n)) * rng.gamma(1.3, .4)
    return y / abs(y).max() * np.sin(np.pi * np.clip(np.linspace(0, 1, len(y)), 0, 1)) ** .4
def tintineo(d=.5):
    t = T(d); y = np.zeros_like(t)
    for f in rng.uniform(2500, 8800, 9): y += np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) * np.exp(-t * rng.uniform(16, 38)) * rng.uniform(.3, 1)
    return y / abs(y).max()
def bisagra(d): t = T(d); f = 140 + 90 * t / d + 22 * np.sin(2 * np.pi * 4.5 * t); x = signal.sawtooth(2 * np.pi * np.cumsum(f) / SR) * (.5 + .5 * signal.square(2 * np.pi * np.cumsum(13 + 26 * t / d) / SR, .3)); y = banda(x, 420, 2300) * np.sin(np.pi * t / d) ** .7; return y / abs(y).max()
cr = lambda i: crujido(.8 + .4 * rng.random())
def loza(d=.35, f0=1900):                                                          # plato: parciales cortos, sin timbre de campana
    t = T(d); y = sum(np.sin(2 * np.pi * f0 * k * t + k) * np.exp(-t * (15 + 9 * i)) / (i + 1) for i, k in enumerate((1, 1.52, 2.31, 3.17))); y[:40] *= np.linspace(0, 1, 40); return y / abs(y).max()
def cristal(d=1.4, f0=1180):                                                       # dedo sobre el vidrio
    t = T(d); y = sum(np.sin(2 * np.pi * f0 * k * t + .4 * np.sin(2 * np.pi * 5 * t)) / (i + 1) for i, k in enumerate((1, 2.02, 3.01))) * np.sin(np.pi * t / d) ** 1.4; return y / abs(y).max()
def aire(d, a, b):                                                                 # paso de cámara
    x = ruido(d); t = T(d); y = np.zeros(len(x)); n = 24; L0 = len(x) // n
    for i in range(n): f = a * (b / a) ** (i / n); y[i * L0:(i + 1) * L0] = banda(x, f * .7, f * 1.5)[i * L0:(i + 1) * L0]
    return y * np.sin(np.pi * np.linspace(0, 1, len(y))) ** 1.5 / (abs(y).max() + 1e-9)
def papel_regalo(d): y = bolsa(d); y = banda(y, 700, 5200); return y / abs(y).max()
for a, z, des, v in FIRMAS:
    bib('pop-medium-bubble', a, .42 * v)
    if des: bib('shimmer-medium-soft', z, .24 * v)
bib('shimmer-long-soft', .02, .3, .2); poner(fx, cristal(), .1, .05)
poner(fx, aire(.8, 1800, 300), Q['sale'], .22); bib('foley-wood-touch', Q['sale'] + .62, .2, -.3, .8)
poner(fx, papel_regalo(.28), Q['mano'] + .12, .16, .4)
poner(fx, cristal(1.1, 1480), Q['entra'] - .1, .1); poner(fx, aire(.75, 300, 2600), Q['entra'] - .05, .3); poner(fx, loza(.5, 1500), Q['entra'] + .6, .16)
for i, s in enumerate(Q['caen']): bib('foley-wood-touch', s, .34, (i % 3 - 1) * .3, .75 + .05 * i); poner(fx, loza(.2, 1700 + 90 * i), s, .09, (i % 3 - 1) * .3)
bib('foley-wood-touch', Q['ultimo'], .55, 0, .6); poner(fx, loza(.6, 1400), Q['ultimo'], .2)
poner(fx, aire(.5, 400, 2200), Q['lupa'] - .3, .26); bib('mechanical-lock-light', Q['lupa'], .25)
for k in range(3): bib('pop-small-bubble', Q['lupa'] + [.42, .95, 1.4][k], .16, [-.3, .4, -.2][k], 1.4 + .1 * k)       # el corazón se cambia de escondite
bib('shimmer-short-soft', Q['halla'], .2); poner(fx, bolsa(.32), Q['pop'] + .16, .3, .1)
bib('pop-small-bubble', Q['una'], .4, 0, 1.1); poner(fx, cr(0), Q['muerde'], .7)
poner(fx, bolsa(.8), Q['todas'] - .04, .6, .05); poner(fx, aire(.9, 500, 1900), Q['todas'], .28)
for i in range(11): poner(fx, cr(i + 1), Q['todas'] + .05 + .7 * (i / 11) ** .85, .4 + .02 * i, (i % 3 - 1) * .4)
for i in range(12): bib('pop-small-bubble', Q['reloj'] - .3 + i * .03, .09, (i % 5 - 2) * .2, 1 + i * .04)
s, i = Q['reloj'] + .1, 0
while s < Q['grito'] - .08: bib('writing-pencil-tick', s, (.34 if s < Q['tira'] else .6) * (1 if i % 2 else .8), .1, 1.45 if i % 2 else 1.2); s += .25; i += 1      # tictac
poner(fx, papel_regalo(.5), Q['tira'], .3, .35); bib('foley-paper-slide', Q['tira'] + .1, .22, .35, 1.2); poner(fx, bisagra(.3), Q['abre'], .05, .35); bib('shimmer-medium-soft', Q['abre'], .12, .3)
bib('foley-wood-touch', Q['grito'] + .12, .4, .3, .7)
bib('mechanical-shutter-heavy', Q['flash'], 1.0); bib('foley-paper-slide', Q['cae'], .4, .1, .8); bib('foley-wood-touch', Q['cae'] + .4, .4, .3, .6)
for i in range(6): bib('pop-small-bubble', Q['cae'] + .55 + i * .24, .07, 0, 1.3 + .08 * (i % 3))
poner(fx, aire(.6, 300, 2600), Q['zoom'], .22)
fx = fx + sala(fx) * .1

# ================================================================ 4 · mezcla: la voz manda
voces, musica, fx = cerrar(voces), cerrar(musica), cerrar(fx)
lufs = lambda x: float(re.findall(r'I:\s+(-?[\d.]+) LUFS', subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-af', 'ebur128=framelog=quiet', '-f', 'null', '-'], input=x.astype(np.float32).tobytes(), capture_output=True).stderr.decode())[-1])
musica *= db(-19 - lufs(musica)); fx *= .6
t = np.arange(len(musica)) / SR; g = (1 + 1.9 * np.interp(t, [Q['logo'] - .03, Q['logo'], Q['logo'] + .72, Q['logo'] + .86], [0, 1, 1, 0]))[:, None]; musica *= g; fx *= g      # la firma del logo es la protagonista del cierre
e = np.sqrt(signal.fftconvolve((voces ** 2).mean(1), np.ones(4800) / 4800, 'same').clip(0)); k = np.clip(e / db(-30), 0, 1)
k = signal.sosfiltfilt(signal.butter(1, 3.2, 'low', fs=SR, output='sos'), signal.convolve(k, np.ones(1), 'same')).clip(0, 1)
duck, duckfx = 10 ** (-12 * k / 20), 10 ** (-4 * k / 20); mus2 = musica * duck[:, None]; fx2 = fx * duckfx[:, None]
gol = np.zeros(N); [gol.__setitem__(slice(int(g * SR), int(g * SR) + int(.34 * SR)), 1) for g in (Q['ultimo'], Q['grito'], Q['golpe2'])]     # el golpe asoma un poco bajo la palabra
mus2 = mus2 * (1 + .75 * signal.fftconvolve(gol, np.hanning(960) / np.hanning(960).sum(), 'same').clip(0, 1))[:, None]
os.makedirs(A + '/pistas', exist_ok=True)
def maestro(x, f, meta=-14):
    gan = db(meta - lufs(x)); 
    for _ in range(3):
        y = x * gan; pico = db(-2); a = abs(y).max(1); need = np.maximum(1, a / pico); w = int(.004 * SR); from scipy.ndimage import maximum_filter1d, uniform_filter1d
        red = uniform_filter1d(maximum_filter1d(need, 2 * w + 1), w); y = y / red[:, None]; gan *= db(meta - lufs(y))
    wavfile.write(f, SR, (np.clip(y, -1, 1) * 32767).astype(np.int16)); return gan
gan = maestro(voces + mus2 + fx2, A + '/mezcla.wav'); maestro(musica + fx, A + '/mezcla-sin-voces.wav')
for n, x in (('voces', voces), ('musica', mus2), ('efectos', fx2)):
    y = x * gan * db(-3); wavfile.write(f'{A}/pistas/{n}.wav', SR, (np.clip(y, -1, 1) * 32767).astype(np.int16))
print(f"duración {D:.2f} s · voces: {', '.join(sorted(set(l['tipo'] for l in L)))}")
for l in L:
    i, z = int(l['t'] * SR), int((l['t'] + l['dur']) * SR); r = lambda x: 20 * np.log10(np.sqrt((x[i:z] ** 2).mean()) + 1e-9); print(f"  {l['t']:6.2f}  {l['id']:12s} {l['dur']:.2f} s   voz sobre música {r(voces) - r(mus2):5.1f} dB · sobre efectos {r(voces) - r(fx2):5.1f} dB")
print({k: v if isinstance(v, list) else round(float(v), 2) for k, v in Q.items() if k != 'lineas'})
