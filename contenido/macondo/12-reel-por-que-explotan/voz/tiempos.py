"""La voz manda: mide las tomas y escribe ../tiempos.json (la única fuente de tiempos de la imagen, la música y los efectos).
  python3 voz/tiempos.py        usa voz/definitivas/ si están las nueve líneas; si no, voz/guia/
Los cortes y el POP caen en el pulso (112,5 por minuto: 16 cuadros exactos). Nunca se acelera la voz: si la toma es más larga, crece el reel."""
import json, os, re, subprocess, numpy as np
A = os.path.dirname(os.path.abspath(__file__)); G = json.load(open(A + '/../guion.json')); SR = 48000; BPM = 112.5; P = 60 / BPM
EXT = ('wav', 'mp3', 'm4a'); hay = lambda d, i: next((f for e in EXT if os.path.exists(f := f'{A}/{d}/{i}.{e}')), None)
tipo = 'definitivas' if all(hay('definitivas', l['id']) for l in G['lineas']) else 'guia'
def leer(l):
    x = np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', hay(tipo, l['id']), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout, np.float32).astype(float)
    e = np.sqrt(np.convolve(x ** 2, np.ones(960) / 960, 'same')); v = np.where(e > e.max() * .025)[0]; a, b = max(0, v[0] - 600) / SR, min(len(x), v[-1] + 2400) / SR
    d = json.load(open(f'{A}/{tipo}/{l["id"]}.json')); s2 = re.sub(r'\[[^\]]*\]', lambda m: ' ' * len(m.group()), ''.join(d['letras']))
    return a, b, [[m.group(), max(a, d['inicio'][m.start()])] for m in re.finditer(r'\S+', s2)]
# antes: del corte (o de la línea anterior) a la voz. corte: escena que empieza y respiro mínimo después de la línea anterior
ANTES = {'01': .68, '02': .16, '03': .12, '04': .1, '05': .1, '06': .42, '07': .1, '08': .22, '09': .16}
CORTE = {'02': ('corte', .16), '03': ('calor', .16), '04': ('presion', .14), '05': ('grieta', .75), '06': ('pop', .7), '07': ('lento', .3), '09': ('migas', 1.0)}
t, L, C = 0., {}, {}
for l in G['lineas']:
    i = l['id']; a, b, pal = leer(l); antes = ANTES[i]
    if i in CORTE: n, r = CORTE[i]; t = float(np.ceil((t + r) / P * 2 - .2) * P / 2); C[n] = round(t, 4)
    t += antes; off = float(t - a); L[i] = {'t': round(t, 3), 'desde': round(float(a), 3), 'hasta': round(float(b), 3), 'fin': round(off + float(b), 3), 'palabras': [[w, round(off + float(q), 3)] for w, q in pal]}; t = off + float(b)
W = lambda l, i: L[l]['palabras'][i][1]
C['museo'] = round(round((next(t for w, t in L['07']['palabras'] if w.startswith('enfr')) - .1) * 30) / 30, 4)      # «se enfría»: el vapor se va y queda la crispeta de verdad
C['crujido'] = round(C['migas'] - P, 4)                                            # un pulso antes de ver las migas
C['final'] = round(float(np.ceil((t + .4) / P * 2) * P / 2), 4); C['sello'] = round(C['final'] + 5 * P, 4); dur = C['sello'] + 4.5 * P      # 01: antes de la voz suena la firma. sello: el logo, con la firma otra vez
Q = {'fps': 30, 'bpm': BPM, 'duracion': round(dur, 4), 'voz': tipo, 'cortes': C, 'lineas': L}
json.dump(Q, open(A + '/../tiempos.json', 'w'), ensure_ascii=False, indent=1)
print(tipo, Q['duracion'], C); [print(i, x['t'], x['fin'], ' '.join(f'{w}@{t}' for w, t in x['palabras'])) for i, x in L.items()]
