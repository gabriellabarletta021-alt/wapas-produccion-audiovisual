"""Revisa los MP4 terminados: python3 verificar.py → formato, cuadros, sonoridad, sincronía del POP (imagen y sonido), silencio previo y cuadros negros o repetidos."""
import glob, json, os, subprocess, numpy as np
from concurrent.futures import ThreadPoolExecutor
A = os.path.dirname(os.path.abspath(__file__)); Q = json.load(open(A + '/tiempos.json')); C = Q['cortes']; SR = 48000
corre = lambda *c: subprocess.run(c, capture_output=True)
def uno(f):
    i = json.loads(corre('ffprobe', '-v', 'error', '-count_packets', '-show_entries', 'stream=codec_name,width,height,r_frame_rate,nb_read_packets,pix_fmt,sample_rate:format=duration,size', '-of', 'json', f).stdout); v, a = i['streams'][:2]
    x = np.frombuffer(corre('ffmpeg', '-loglevel', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-').stdout, np.float32); g = np.frombuffer(corre('ffmpeg', '-loglevel', 'error', '-i', f, '-vf', 'scale=54:96,format=gray', '-f', 'rawvideo', '-').stdout, np.uint8).reshape(-1, 96, 54).astype(float)
    e = corre('ffmpeg', '-hide_banner', '-i', f, '-af', 'ebur128=peak=true', '-vn', '-f', 'null', '-').stderr.decode().split('Summary')[-1]; lu = float(e.split('I:')[1].split('LUFS')[0]); pk = float(e.split('Peak:')[1].split('dBFS')[0])
    d = abs(np.diff(g, axis=0)).mean((1, 2)); k = round(C['pop'] * Q['fps']); iv = k - 6 + int(np.argmax(d[k - 7:k + 6])); s0 = int((C['pop'] - .25) * SR); w = abs(x[s0:s0 + int(.5 * SR)]); ia = C['pop'] - .25 + int(np.argmax(w > .35 * w.max())) / SR
    db = lambda a, b: 20 * np.log10(np.sqrt((x[int(a * SR):int(b * SR)] ** 2).mean()) + 1e-9)
    quietos = max((len(r) for r in ''.join('1' if z < .02 else '0' for z in d).split('0')), default=0)
    return f"{os.path.basename(f)}\n  {v['codec_name']} {v['width']}×{v['height']} {v['r_frame_rate']} {v['pix_fmt']} · {v['nb_read_packets']} cuadros (deben ser {round(Q['duracion'] * 30)}) · {a['codec_name']} {a['sample_rate']} · {float(i['format']['duration']):.2f} s · {int(i['format']['size']) / 1e6:.0f} MB\n  {lu} LUFS · pico {pk} dB · POP imagen {iv / 30:.3f} s, sonido {ia:.3f} s (diferencia {abs(iv / 30 - ia) * 1000:.0f} ms)\n  nivel antes del POP: {db(C['pop'] - .2, C['pop'] - .02):.0f} dB · en el POP: {db(C['pop'], C['pop'] + .3):.0f} dB · máximo de cuadros casi iguales seguidos: {quietos} · cuadro más oscuro: {g.mean((1, 2)).min():.0f}/255"
with ThreadPoolExecutor(3) as h: print('\n'.join(h.map(uno, sorted(glob.glob(A + '/*.mp4')))))
