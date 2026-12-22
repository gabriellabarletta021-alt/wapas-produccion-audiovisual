"""Montaje sonoro del reel: voces, música original y efectos. También calcula ../tiempos.json, que manda sobre la animación.

  python3 montar.py            → ../tiempos.json, pistas/ (voces, musica, efectos), mezcla.wav y mezcla-sin-voces.wav

Cómo decide los tiempos (nada se pone a mano):
  1. Toma cada línea de ../guion.json. Si existe en ../voz/definitivas/ usa esa; si no, la guía provisional.
  2. Encadena las líneas con sus pausas. Las palabras marcadas como «golpe» se corren hasta caer en el pulso de la música.
  3. Cada escena dura lo que duran sus voces más el gesto final, redondeado a medio compás.
Música original (sol mayor) con muestras de FluidR3 GM (MIT). Efectos: biblioteca/ (CC0) y síntesis propia.
Un efecto grabado de verdad en foley/ (bolsa.wav, crujido-1.wav, crujido-2.wav…, llaves.wav) reemplaza al sintetizado.
"""
import glob, json, os, re, subprocess, tempfile
from concurrent.futures import ThreadPoolExecutor
import mido, numpy as np
from scipy import signal
from scipy.io import wavfile

A = os.path.dirname(os.path.abspath(__file__)); V2 = os.path.dirname(A)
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
    f = f or f"{V2}/voz/guia/{l['id']}.mp3"; x = leer(f); j = os.path.splitext(f)[0] + '.json'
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
limpia = lambda w: re.sub(r'[^\wáéíóúñ]', '', w.lower())
ENTRA = [.25, .3, .3, .3, .3, .3]; SALE = [.05, .45, 1.15, .15, .4, .85]; MARCA = 5                 # aire antes y después de las voces de cada escena
esc, t = [], 0
for n in range(6):
    esc.append(t); u = t + ENTRA[n]
    for l in [l for l in L if l['escena'] == n]:
        u = u + l.get('pausa', 0) - l.get('encima', 0)
        if l.get('golpe'):
            w = next(p for p in l['pal'] if limpia(p[0]) == l['golpe']); g = u + w[1]; u += np.ceil(g / COR - 1e-6) * COR - g; l['tg'] = round(u + w[1], 3)
        l['t'] = u; u += l['dur']
    t = float(np.ceil((u + SALE[n]) / (2 * NEGRA) - .12) * 2 * NEGRA)
esc.append(t); t += MARCA * 2 * NEGRA                                                # última página: la marca, en medios compases
D = round(t * G['fps']) / G['fps']; N = int(round(D * SR)); X = {l['id'][:2] if l['id'][:2] != '09' else l['id'][:3]: l for l in L}

# ================================================================ 2 · acciones (las leen la animación y los efectos)
q = lambda s: float(np.round(s / COR) * COR)
Q = dict(fps=G['fps'], bpm=G['bpm'], duracion=D, escenas=esc, pagina=.8)
Q['asoma'] = .3; Q['luces'] = X['01']['t'] + next(p for p in X['01']['pal'] if limpia(p[0]) == 'diciembre')[1]; Q['tocan'] = X['02']['t'] - .3
Q['traduccion'] = X['03']['t']; Q['regalo'] = X['03']['tg']; Q['puerta'] = X['03']['t'] + .12
Q['nota'] = X['04']['t']; Q['llaves'] = X['05']['tg']; Q['grito'] = X['06']['t']; Q['descubre'] = q(X['06']['t'] + X['06']['dur'] + .3); Q['salta'] = Q['descubre'] + .45
Q['flash'] = q(X['07']['t'] + X['07']['dur'] + .22); Q['reloj'] = X['08']['tg']; Q['relojfin'] = X['09c']['t'] + X['09c']['dur'] + .15
Q['da'] = X['10']['t'] + X['10']['dur'] + .1; Q['agarra'] = Q['da'] + .72; Q['flexible'] = X['11']['tg']; Q['mas'] = X['12']['t']
bo, b, paso = [], Q['agarra'] + .5, .5
while b < Q['flexible'] - .5: bo.append(round(b, 3)); b += paso; paso = max(.105, paso * .875)
Q['bocados'] = bo
Q['escribe'] = X['13']['t'] - .1; Q['para'] = X['13']['t'] + X['13']['dur'] + .1; Q['mira'] = X['14']['t'] + X['14']['pal'][next(i for i, p in enumerate(X['14']['pal']) if limpia(p[0]) == 'y')][1]; Q['ceja'] = X['14']['t'] + X['14']['dur'] + .12
Q['marca'] = esc[6] + COR; Q['marcatxt'] = Q['marca'] + .4
Q['lineas'] = {l['id']: dict(t=round(l['t'], 3), dur=round(l['dur'], 3), voz=l['voz'], tipo=l['tipo'], texto=l['texto'], subtitulo=l.get('subtitulo'), globo=l.get('globo'), palabras=[[w, round(l['t'] + a, 3), round(l['t'] + z, 3)] for w, a, z in l['pal']]) for l in L}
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
PAN = {'09a-despedida': -.35, '09b-despedida': .4, '09c-despedida': -.1, '06-primo': -.25}
for l in L:
    y, ef = l['y'], l.get('efecto')
    if l['voz'] == 'narrador': y = signal.sosfilt(signal.butter(2, 70, 'high', fs=SR, output='sos'), y); y = y + .22 * banda(y, 110, 260); v = 1.05
    elif ef == 'nota de voz': y = np.tanh(banda(y, 330, 3300, 3) * 3.2) / 2.1; v = 1.02
    elif ef == 'lejana': y = signal.sosfilt(signal.butter(2, 3400, 'low', fs=SR, output='sos'), y); v = .62
    elif ef == 'fondo': v = .5
    else: v = .95
    poner(voces, y, l['t'], v, PAN.get(l['id'], 0))
    if ef in ('lejana', 'fondo'): poner(fondo, y, l['t'], v * (.95 if ef == 'lejana' else .4))
voces = voces + sala(fondo)

# ---------------- música: qué suena en cada escena
NOTA = {n: i for i, n in enumerate(['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'])}; midi = lambda s: NOTA[s[:-1]] + 12 * (int(s[-1]) + 1)
PIS = {}
def pista(n, prog, vol, pan, rev): PIS[n] = (prog, vol, pan, rev, []); return PIS[n][4]
marimba = pista('marimba', 12, 1.0, .18, .22); clarinete = pista('clarinete', 71, .74, -.28, .26); pizz = pista('pizzicato', 45, 1.05, -.12, .24); bajo = pista('contrabajo', 32, 1.15, 0, .05)
piano = pista('piano', 0, .62, .3, .2); campanas = pista('campanitas', 9, .4, .1, .4); celesta = pista('celesta', 8, .6, .25, .36); perc = pista('percusion', -1, .8, .06, .12)
AC = {'G': 'G3 B3 D4', 'Bm': 'F#3 B3 D4', 'C': 'G3 C4 E4', 'D7': 'F#3 C4 D4', 'E7': 'G#3 B3 D4', 'Am': 'A3 C4 E4', 'Em': 'G3 B3 E4', 'B7': 'F#3 A3 D#4', 'A7': 'G3 C#4 E4', 'Cm': 'G3 C4 D#4'}
RA = {'G': 'G2 D2', 'Bm': 'B2 F#2', 'C': 'C2 G2', 'D7': 'D2 A2', 'E7': 'E2 B2', 'Am': 'A2 E2', 'Em': 'E2 B2', 'B7': 'B2 F#2', 'A7': 'A2 E2', 'Cm': 'C2 G2'}
# cada escena: acordes por medio compás y melodía en corcheas ('.' silencio, '-' ligadura)
ESC = [
    dict(ac='G Bm C D7 G E7 Am D7', mel=['. . D5 G5', 'F#5 - D5 B4', 'C5 . E5 G5', 'F#5 - A5 .', 'B5 - G5 D5', 'E5 G#5 B5 -', 'A5 . G5 E5', 'F#5 - . .'], toca='celesta marimba', con='piano pizz', ritmo=1),
    dict(ac='Em B7 Em A7 G G C D7', mel=['E4 . G4 .', 'F#4 . D#4 .', 'E4 G4 B4 .', 'C#5 . A4 .', 'D5 G5 B5 .', 'A5 G5 D5 .', 'E5 . G5 .', 'F#5 . . .'], toca='pizz clarinete', con='pizz', ritmo=.6),
    dict(ac='Am D7 G E7 Am D7 G G', mel=['C5 . B4 C5', 'D5 . C5 A4', 'B4 . A4 B4', 'D5 . B4 G#4', 'A4 C5 E5 .', 'D5 C5 A4 F#4', 'G4 . B4 .', 'D5 . . .'], toca='clarinete marimba', con='pizz piano', ritmo=.9),
    dict(ac='C G D7 G C Cm G D7', mel=['E5 G5 . E5', 'D5 G5 B5 .', 'A5 . F#5 D5', 'G5 . D5 B4', 'E5 G5 C6 .', 'D#5 G5 C6 .', 'B5 . G5 D5', 'A5 F#5 D5 .'], toca='marimba clarinete campanas', con='piano pizz', ritmo=1.15),
    dict(ac='Em C Am B7 Em A7 D7 D7', mel=['E4 . B4 .', 'C5 . G4 .', 'A4 . E5 .', 'D#5 . B4 .', 'E5 . B4 .', 'C#5 . E5 .', 'D5 . F#5 .', 'A5 . . .'], toca='pizz marimba', con='pizz', ritmo=.7),
    dict(ac='C G Am D7 C Bm Am D7', mel=['E5 - - G5', 'D5 - - .', 'C5 - E5 A5', 'F#5 - - .', 'G5 - E5 -', 'D5 - F#5 -', 'E5 - C5 -', 'D5 - - .'], toca='clarinete celesta', con='piano', ritmo=.75),
    # la marca: después de la firma, «Jingle Bells» (J. Pierpont, 1857, dominio público) a ritmo de cumbia
    dict(ac='G G C G G', mel=['. . . .', 'B4 B4 B4 -', 'B4 B4 B4 -', 'B4 D5 G4 A4', 'B4 - - -'], toca='marimba', con='piano pizz', ritmo=1.2, junto='campanas clarinete'),
]
CAN = dict(marimba=marimba, clarinete=clarinete, pizz=pizz, piano=piano, campanas=campanas, celesta=celesta)
fin = lambda l, w: X[l]['t'] + next(p for p in X[l]['pal'] if limpia(p[0]) == w)[2]
calla = [(Q['traduccion'] - .05, Q['regalo']), (fin('05', 'buscando') - .12, Q['llaves']), (fin('08', 'primera') - .25, Q['reloj']), (X['06']['t'] - .02, Q['salta']), (Q['flash'] - .03, Q['flash'] + 2 * COR), (X['11']['t'] + X['11']['pal'][-2][2] - .02, Q['flexible']), (Q['flexible'] + 3 * COR, X['12']['t'] + X['12']['dur'] + .1), (Q['ceja'] - .1, Q['ceja'] + .45)]     # silencios antes de los remates
libre = lambda s: not any(a <= s + .01 < z for a, z in calla)
mas = lambda c, s, d, n, v: c.append((s, d, midi(n) if isinstance(n, str) else n, v))
esc2 = esc + [D]
for n, E in enumerate(ESC):
    ac = E['ac'].split(); toca = E['toca'].split(); con = E['con'].split(); H = 2 * NEGRA; m = int(round((esc2[n + 1] - esc[n]) / H))
    for h in range(m):
        s0 = esc[n] + h * H; c = ac[h % len(ac)] if h < m - 1 or n == 6 else 'D7'
        V = AC[c].split(); r1, r2 = RA[c].split()
        for s, no, v, d in [(0, r1, 96, 1.4 * COR), (3 * COR if h % 2 else 2 * COR, r2, 80, .8 * COR)]:
            if libre(s0 + s): mas(bajo, s0 + s, d, no, v)
        for k in range(4):                                                        # acompañamiento al contratiempo
            s = s0 + k * COR
            if not libre(s): continue
            if k % 2:
                for i, no in enumerate(V):
                    for w in con: mas(CAN[w], s + i * .009, .2, no, 62 if w == 'piano' else 66)
            z = E['ritmo']
            mas(perc, s, .2, 83, int((40 if k % 2 else 58) * min(1, z + .15)))                       # cascabel: la Navidad se oye en todas las páginas
            if z > .65: mas(perc, s, .1, 70, int((44 if k % 2 else 30) * z)); mas(perc, s + COR / 2, .1, 70, int(22 * z))
            if k % 2 == 0: mas(perc, s, .3, 74, int(48 * z))
            else: mas(perc, s, .1, 73, int(42 * z)); mas(perc, s + COR / 2, .1, 73, int(34 * z))
            if z > .85 and k in (1, 3): mas(perc, s, .2, 64 if k == 3 else 63, int(56 * z))
            if z >= 1 and k == 0: mas(perc, s, .3, 41, int(54 * z))
        ce = E['mel'][h % len(E['mel'])].split()
        for k, no in enumerate(ce):
            if no in '.-': continue
            lar = 1
            while k + lar < 4 and ce[k + lar] == '-': lar += 1
            s = s0 + k * COR
            if not libre(s) or (n == 0 and h == 0): continue
            w = toca[(h // 2) % len(toca)]; v = 84 if k % 2 == 0 else 74
            mas(CAN[w], s, lar * COR * (.95 if w == 'clarinete' else .7), no, v)
            if w == 'clarinete' and k == 0: mas(clarinete, s - .06, .06, midi(no) - 1, 54)       # apoyatura con picardía
            for w2 in E.get('junto', '').split(): mas(CAN[w2], s, lar * COR * .85, midi(no) + 12 * (w2 == 'campanas'), v - 8)
            if n == 3 and h >= m // 2: mas(campanas, s, .4, midi(no) + 12, 52); mas(marimba, s + COR / 2, .15, midi(no), 58)     # la despedida se va enredando
# firma sonora de Macondo: pop de crispeta, tres notas de marimba y un destello
def firma(s, notas, v=96, destello=True):
    for i, no in enumerate(notas.split()): mas(marimba, s + .1 + i * COR / 2, .3, no, v); mas(celesta, s + .1 + i * COR / 2, .3, midi(no) + 12, v - 34)
    FIRMAS.append((s, s + .1 + 3 * COR / 2, destello, v / 96))
FIRMAS = []
firma(.04, 'D5 G5 B5', 104); firma(Q['marca'], 'D5 G5 B5', 112)
for s, a, no in [(Q['regalo'], 'G', 'D5 G5 B5'), (Q['llaves'], 'G', 'B4 D5 G5'), (Q['reloj'], 'C', 'E5 G5 C6'), (Q['flexible'], 'D7', 'F#4 C5 D5')]:
    for i, x in enumerate(AC[a].split()): mas(pizz, s, .4, x, 100); mas(piano, s, .5, x, 84)
    mas(bajo, s, .7, RA[a].split()[0], 108); firma(s, no, 84, s == Q['regalo'])
for i, x in enumerate(['G5', 'F#5', 'E5', 'D5']): mas(pizz, Q['salta'] + i * COR / 2, .2, x, 80)
for i, s in enumerate(bo): mas(pizz, s, .1, 64 + min(i, 14), 66); mas(marimba, s, .1, 52 + min(i, 14), 60)              # cada bocado sube medio tono
for i, no in enumerate(['B4', 'D5', 'G5', 'A5', 'B5', 'D6']): mas(celesta, D - 6 * COR / 2 + i * COR / 2, .3, no, 62 + i * 3)                # sube y resuelve en el primer compás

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
fx, fxs = mesa(), mesa(); BIB = {os.path.basename(f)[:-5]: leer(f, 2) for f in glob.glob(A + '/biblioteca/*.flac')}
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
FB, FC, FL = propio('bolsa'), propio('crujido'), propio('llaves')
nb = lambda d: (FB[0][:int(d * SR)] / abs(FB[0]).max()) if FB else bolsa(d); cr = lambda i: (FC[i % len(FC)] / abs(FC[i % len(FC)]).max()) if FC else crujido(.8 + .4 * rng.random())
for e in esc[1:] + [D - .4]: bib('props-page-turn', e - .3, .5)                     # la última página termina de caer justo en el fotograma 0
for a, z, des, v in FIRMAS:
    bib('pop-medium-bubble', a, .42 * v)
    if des: bib('shimmer-medium-soft', z, .24 * v)
bib('mechanical-latch-heavy', Q['luces'] - .02, .16, -.3, 1.5)                          # se prende el alumbrado
for i in range(6): bib('pop-small-bubble', .22 + i * .13, .1, (i % 3 - 1) * .4, .85 + i * .06)
bib('pop-medium-bubble', Q['asoma'], .2, -.2, .8)
for k in (0, .19): bib('foley-wood-touch', Q['tocan'] - .32 + k, .5, .2, .8)
bib('mechanical-latch-heavy', Q['puerta'] - .06, .3, .2); poner(fx, bisagra(max(.5, Q['regalo'] - Q['puerta'] - .1)), Q['puerta'], .13, .15)
bib('pop-small-bubble', Q['nota'] - .22, .3, -.3, 1.3)
for d, v in ((0, .5), (.28, .34), (.55, .26), (.9, .16)): poner(fx, FL[0] / abs(FL[0]).max() if FL and d == 0 else tintineo(), Q['llaves'] + d, .32 * v / .5, .35)
for d in (.1, .34, .62): poner(fx, tintineo(.4), Q['descubre'] + d - .1, .13, .35)
for d in (0, .3): bib('foley-wood-touch', Q['salta'] + .44 + d, .2, -.2, .7)
bib('mechanical-shutter-heavy', Q['flash'], 1.0); bib('foley-paper-slide', Q['flash'] + .22, .4, -.1, .8); bib('foley-wood-touch', Q['flash'] + .56, .3, -.1, .6)
s, p, i = Q['reloj'] + .1, .3, 0
while s < Q['relojfin']: bib('writing-pencil-tick', s, .3 if i % 2 else .42, .4, 1.5 if i % 2 else 1.25); s += p; p = max(.075, p * .93); i += 1
Q['tictac'] = [Q['reloj'] + .1, Q['relojfin']]
for k in range(7): bib('writing-pencil-tick', Q['reloj'] + .15 + (Q['relojfin'] - Q['reloj'] - .4) * (k / 6) ** .8, .5, -.2, .8)
bib('pop-small-bubble', Q['da'] + .32, .3)
poner(fx, nb(.55), Q['agarra'] - .05, .62, .1); poner(fx, cr(0), Q['agarra'] + .5, .6, -.25)
for i, b in enumerate(bo): k = i / len(bo); poner(fx, cr(i + 1), b, .62 + .5 * k, -.25 + .1 * (i % 3)); poner(fx, nb(.12 + .08 * rng.random()), b - .12, .2 + .34 * k, .15)
poner(fx, nb(.3), Q['flexible'] + .5, .16, .1)
w = BIB['writing-pencil-write']
s = Q['escribe']
while s < Q['para'] - .25: d = min(.5, Q['para'] - s); x = w[:int(d * SR)] / abs(w).max(); x = x * np.minimum(1, np.minimum(np.arange(len(x)), np.arange(len(x))[::-1]) / 900)[:, None]; poner(fx, x, s, .3, .25); s += d + .12
bib('foley-wood-touch', Q['marca'] + .9, .2, .1, .8); bib('writing-pencil-tick', Q['para'], .4, .25); bib('pop-small-bubble', Q['ceja'], .26, -.2, 1.15)
fx = fx + sala(fx) * .1

# ================================================================ 4 · mezcla: la voz manda
voces, musica, fx = cerrar(voces), cerrar(musica), cerrar(fx)
lufs = lambda x: float(re.findall(r'I:\s+(-?[\d.]+) LUFS', subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-af', 'ebur128=framelog=quiet', '-f', 'null', '-'], input=x.astype(np.float32).tobytes(), capture_output=True).stderr.decode())[-1])
musica *= db(-19 - lufs(musica)); fx *= .6
e = np.sqrt(signal.fftconvolve((voces ** 2).mean(1), np.ones(4800) / 4800, 'same').clip(0)); k = np.clip(e / db(-30), 0, 1)
k = signal.sosfiltfilt(signal.butter(1, 3.2, 'low', fs=SR, output='sos'), signal.convolve(k, np.ones(1), 'same')).clip(0, 1)
duck, duckfx = 10 ** (-12 * k / 20), 10 ** (-4 * k / 20); mus2 = musica * duck[:, None]; fx2 = fx * duckfx[:, None]
gol = np.zeros(N); [gol.__setitem__(slice(int(g * SR), int(g * SR) + int(.34 * SR)), 1) for g in (Q['regalo'], Q['llaves'], Q['reloj'], Q['flexible'])]     # el golpe asoma un poco bajo la palabra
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
print(f"duración {D:.2f} s · escenas {[round(float(x), 2) for x in esc]} · voces: {', '.join(sorted(set(l['tipo'] for l in L)))}")
for l in L:                                                                          # inteligibilidad: cuánto sobresale la voz donde habla
    i, z = int(l['t'] * SR), int((l['t'] + l['dur']) * SR); r = lambda x: 20 * np.log10(np.sqrt((x[i:z] ** 2).mean()) + 1e-9); print(f"  {l['t']:6.2f}  {l['id']:14s} {l['dur']:.2f} s   voz sobre música {r(voces) - r(mus2):5.1f} dB · sobre efectos {r(voces) - r(fx2):5.1f} dB")
print({k: [round(float(x), 2) for x in v] if isinstance(v, list) else round(float(v), 2) for k, v in Q.items() if k not in ('lineas', 'escenas')})
