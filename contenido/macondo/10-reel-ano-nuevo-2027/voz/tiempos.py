"""La voz manda: mide las tomas y escribe ../tiempos.json (la única fuente de tiempos de la imagen, la música y los efectos).
  python3 voz/tiempos.py        usa voz/definitivas/ si están las once líneas; si no, voz/guia/
Los cortes caen en el pulso (96 por minuto). Nunca se acelera la voz: si la toma es más larga, crece el reel."""
import json, os, re, subprocess, wave, numpy as np
A = os.path.dirname(os.path.abspath(__file__)); G = json.load(open(A + '/../guion.json')); SR = 48000; BPM = 96; P = 60 / BPM
def ruta(i):
    for d in ('definitivas', 'guia'):
        for e in ('wav', 'mp3', 'm4a'):
            f = f'{A}/{d}/{i}.{e}'
            if os.path.exists(f): return d, f
tipos = {ruta(l['id'])[0] for l in G['lineas']}; tipo = 'definitivas' if tipos == {'definitivas'} else 'guia'
def leer(l):
    f = next(f'{A}/{tipo}/{l["id"]}.{e}' for e in ('wav', 'mp3', 'm4a') if os.path.exists(f'{A}/{tipo}/{l["id"]}.{e}'))
    x = np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout, np.float32).astype(float)
    e = np.sqrt(np.convolve(x ** 2, np.ones(960) / 960, 'same')); v = np.where(e > e.max() * .025)[0]; a, b = max(0, v[0] - 600) / SR, min(len(x), v[-1] + 2400) / SR
    d = json.load(open(f'{A}/{tipo}/{l["id"]}.json')); s = ''.join(d['letras']); s2 = re.sub(r'\[[^\]]*\]', lambda m: ' ' * len(m.group()), s)
    pal = [[m.group(), max(a, d['inicio'][m.start()])] for m in re.finditer(r'\S+', s2)]
    return a, b, pal
ANTES = {'01': .12, '02': .2, '03': .42, '04': .25, '05': .35, '06': .5, '07': .4, '08': .25, '09': .3, '10': .28, '11': .2}     # del corte (o de la línea anterior) a la voz
CORTE = {'02': ('pequenas', 0), '03': ('domingo', .12), '04': ('planes', .3), '05': ('cancion', .2), '06': ('ultima', .7), '07': ('ciudad', 1.35), '09': ('cielo', .25)}       # escena que empieza y respiro mínimo después de la línea anterior
t, L, C = 0., {}, {}
for l in G['lineas']:
    i = l['id']; a, b, pal = leer(l); antes = ANTES[i]
    if i in CORTE: n, r = CORTE[i]; m = t + r; t = float(np.ceil(m / P - .12) * P); C[n] = round(t, 3); antes = max(.1, antes - max(0, t - m))
    t += antes; off = float(t - a); L[i] = {'t': round(t, 3), 'desde': round(float(a), 3), 'hasta': round(float(b), 3), 'fin': round(off + float(b), 3), 'palabras': [[w, round(off + float(q), 3)] for w, q in pal]}; t = off + float(b)
dur = np.ceil((t + 1) * 30) / 30
Q = {'fps': 30, 'bpm': BPM, 'duracion': round(float(dur), 4), 'voz': tipo, 'cortes': C, 'lineas': L}
json.dump(Q, open(A + '/../tiempos.json', 'w'), ensure_ascii=False, indent=1)
print(tipo, Q['duracion'], C); [print(i, x['t'], x['fin'], x['palabras']) for i, x in L.items()]
