"""python3 verificar.py [carpeta con versiones -ig.mp4] → revisa los MP4 finales cuadro por cuadro."""
import json, subprocess, sys, numpy as np
from PIL import Image
J = json.load(open('tiempos.json')); N = ['viaje', 'tiempo', 'noticia', 'amistad', 'sueno', 'brindar', 'risas', 'amor', 'paz', 'puerta', 'aventura', 'todos']
def video(f, w=270, h=480): return np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f, '-vf', f'scale={w}:{h}', '-pix_fmt', 'gray', '-f', 'rawvideo', '-'], capture_output=True).stdout, np.uint8).reshape(-1, h, w).astype(float)
def z(a): a = a - a.mean((-2, -1), keepdims=True); return a / np.sqrt((a ** 2).sum((-2, -1), keepdims=True))
def reconoce(V, R): q = z(V)[:, None] * z(R)[None]; s = q.sum((-2, -1)); o = np.sort(s, 1); return s.argmax(1) + 1, (o[:, -1] - o[:, -2]).min()
dirs = [('', '.mp4')] + ([(sys.argv[1] + '/', '-ig.mp4')] if len(sys.argv) > 1 else [])
g = J['juego']; a = g['cuadro_inicial']; n = 12 * g['vueltas'] * g['cuadros_por_numero']
caja = (slice(235, 289), slice(105, 165))                                            # número grande del centro
def reloj(k): im = Image.new('RGB', (1080, 1920), '#171A57'); p = Image.open(f'recursos/reloj-numero-{k}.png').convert('RGBA'); im.paste(p, (70, 578), p); return np.asarray(im.convert('L').resize((270, 480), Image.LANCZOS), float)
RR = np.stack([reloj(k)[caja] for k in range(1, 13)]); RH = np.stack([np.asarray(Image.open(f'tarjetas/{k + 1:02d}-{N[k]}.png').convert('L').resize((270, 480), Image.LANCZOS), float)[115:385, 40:230] for k in range(12)])
for d, s in dirs:
    V = video(d + 'reel-las-12-crispetas' + s); q, m = reconoce(V[a:a + n][(slice(None),) + caja], RR); espera = np.arange(n) // g['cuadros_por_numero'] % 12 + 1
    print('REEL', s, len(V), 'cuadros · número correcto en', int((q == espera).sum()), 'de', n, '· cuadros por número', np.bincount(q)[1:].tolist(), '· margen mínimo', round(m, 3), '· brillo medio máx. entre cuadros del juego', round(abs(np.diff(V[a:a + n].mean((1, 2)))).max() / 2.55, 2), '%')
    print('  bucle: último→primero', round(abs(V[-1] - V[0]).mean(), 2), '· cuadro vecino típico', round(np.median(abs(np.diff(V, axis=0)).mean((1, 2))), 2), '· cambio de brillo máximo en todo el reel', round(abs(np.diff(V.mean((1, 2)))).max() / 2.55, 2), '%')
    H = video(d + 'historia-tu-deseo-2027-rapida' + s); q, m = reconoce(H[:, 115:385, 40:230], RH); e = np.repeat(json.load(open('orden.json')), J['historia']['cuadros_por_deseo']); fijo = H[:, 40:112, 60:210]
    print('HISTORIA', s, len(H), 'cuadros · deseo correcto en', int((q == e).sum()), 'de', len(H), '· por deseo', np.bincount(q)[1:].tolist(), '· margen mínimo', round(m, 3), '· brillo máx. entre cuadros', round(abs(np.diff(H.mean((1, 2)))).max() / 2.55, 2), '% · título: diferencia máxima', round(abs(fijo - fijo[0]).mean((1, 2)).max(), 2), 'de 255')
