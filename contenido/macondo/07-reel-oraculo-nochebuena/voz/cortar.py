"""Separa un solo MP3 con las ocho líneas, en el orden de ../guion.json, y las deja en definitivas/.

  python3 cortar.py toma.mp3                    busca los silencios y corta
  python3 cortar.py toma.mp3 0-3.4,3.9-5.2,…    con los segundos a mano (ocho tramos), si los silencios no bastan
El segundo de cada palabra se reparte según su largo. Es aproximado: hay que mirar el resultado y oírlo.
"""
import json, os, re, subprocess, sys
A = os.path.dirname(os.path.abspath(__file__)); G = json.load(open(A + '/../guion.json'))['lineas']; F = sys.argv[1]; os.makedirs(A + '/definitivas', exist_ok=True)
if len(sys.argv) > 2: T = [tuple(map(float, x.split('-'))) for x in sys.argv[2].split(',')]
else:
    e = subprocess.run(['ffmpeg', '-hide_banner', '-i', F, '-af', 'silencedetect=n=-38dB:d=0.12', '-f', 'null', '-'], capture_output=True, text=True).stderr
    h, m, s = re.search(r'Duration: (\d+):(\d+):([\d.]+)', e).groups(); dur = int(h) * 3600 + int(m) * 60 + float(s)
    ini = [float(x) for x in re.findall(r'silence_start: (-?[\d.]+)', e)]; fin = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', e)]
    if len(fin) < len(ini): fin.append(dur)
    P, a = [], 0.
    for i, f in zip(ini, fin):
        if i - a > .08: P.append([a, i])
        a = f
    if dur - a > .08: P.append([a, dur])
    # hay más tramos que líneas (pausas dentro de una frase): se unen para que la duración de cada línea se parezca al largo de su texto
    n, L = len(G), len(P); assert L >= n, f'Solo se distinguen {L} tramos y hacen falta {n}: pásalos a mano'
    pes = [len(g['texto']) + 4 for g in G]; k = sum(b - a for a, b in P) / sum(pes); from functools import lru_cache
    @lru_cache(None)
    def mejor(i, j):                                   # líneas i… con los tramos j…
        if i == n: return (0, ()) if j == L else (1e9, ())
        return min(((lambda r: (r[0] + ((P[q][1] - P[j][0]) / (k * pes[i]) - 1) ** 2 + 6 * sum(P[z + 1][0] - P[z][1] for z in range(j, q)), ((j, q),) + r[1]))(mejor(i + 1, q + 1)) for q in range(j, L)), default=(1e9, ()))
    T = [(max(0, P[a][0] - .05), min(dur, P[b][1] + .1)) for a, b in mejor(0, 0)[1]]
assert len(T) == len(G), 'Hacen falta ocho tramos'
for g, (a, b) in zip(G, T):
    s, d = g['texto'], b - a - .15; n = len(s)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', str(a), '-to', str(b), '-i', F, '-ac', '1', '-ar', '48000', f"{A}/definitivas/{g['id']}.wav"], check=True)
    json.dump({'voz': 'toma entregada', 'letras': list(s), 'inicio': [round(.05 + d * i / n, 3) for i in range(n)], 'fin': [round(.05 + d * (i + 1) / n, 3) for i in range(n)]}, open(f"{A}/definitivas/{g['id']}.json", 'w'), ensure_ascii=False)
    print(f"{g['id']:12s} {a:6.2f} – {b:6.2f}  {s}")
