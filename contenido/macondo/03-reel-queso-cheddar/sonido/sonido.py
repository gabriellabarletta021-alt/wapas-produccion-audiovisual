"""Ambiente y efectos de sonido del reel "¿Te pintas?", sintetizados (sin bibliotecas de terceros ni créditos).
Uso: python3 sonido.py  → sonido/efectos.wav (24,5 s, 48 kHz, estéreo) y sonido/reel-audio.wav (voz + efectos)
Los momentos de cada efecto siguen la línea de tiempo de animacion-v2.html.
"""
from pathlib import Path
import subprocess
import numpy as np

SR = 48000
DUR = 24.5
N = int(SR * DUR)
AQUI = Path(__file__).resolve().parent
rng = np.random.default_rng(7)
L = np.zeros(N); R = np.zeros(N)


def t_(d):
    return np.arange(int(d * SR)) / SR


def env(n, a=.005, r=.1, forma=2.0):
    e = np.ones(n)
    na, nr = int(a * SR), int(r * SR)
    if na: e[:na] = np.linspace(0, 1, na)
    if nr: e[-nr:] *= np.linspace(1, 0, nr) ** forma
    return e


def lp(x, fc):          # pasa bajos de un polo
    a = np.exp(-2 * np.pi * fc / SR); y = np.empty_like(x); s = 0.0
    for i in range(len(x)): s = (1 - a) * x[i] + a * s; y[i] = s
    return y


def lp_var(x, fc):      # pasa bajos con frecuencia de corte variable (fc es un arreglo)
    y = np.empty_like(x); s = 0.0
    a = np.exp(-2 * np.pi * np.clip(fc, 20, 20000) / SR)
    for i in range(len(x)): s = (1 - a[i]) * x[i] + a[i] * s; y[i] = s
    return y


def poner(x, t0, vol=1.0, pan=0.0):
    i = int(t0 * SR); x = x[: max(0, N - i)]
    L[i:i + len(x)] += x * vol * (1 - max(0, pan)); R[i:i + len(x)] += x * vol * (1 + min(0, pan))


def pop(f=900, d=.09):        # burbuja de comentario
    t = t_(d); fr = f * (1 + 1.2 * np.exp(-t * 60))
    return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 38)


def tic(d=.03):
    return lp(rng.standard_normal(int(d * SR)), 4000) * np.exp(-t_(d) * 160)


def chasquido():
    t = t_(.08); x = rng.standard_normal(len(t)) * np.exp(-t * 90)
    return lp(x - lp(x, 1500), 9000) * 1.6


def brillo(d=.9, f0=1300, notas=6):      # destello mágico: arpegio de campanitas que sube
    out = np.zeros(int(d * SR))
    for k in range(notas):
        f = f0 * 2 ** (k * 4 / 12) ; t0 = k * d / (notas + 2)
        t = t_(d - t0)
        tono = (np.sin(2 * np.pi * f * t) + .4 * np.sin(2 * np.pi * f * 2.76 * t)) * np.exp(-t * 7)
        i = int(t0 * SR); out[i:i + len(tono)] += tono[: len(out) - i] * .5
    return out


def soplo(d=.8, f1=400, f2=5000, sube=True):    # whoosh: ruido filtrado que barre
    t = t_(d); x = rng.standard_normal(len(t))
    fc = np.geomspace(f1, f2, len(t)) if sube else np.geomspace(f2, f1, len(t))
    y = lp_var(x, fc) - lp_var(x, fc / 4)
    return y * np.sin(np.pi * t / d) ** 1.5 * 2.2


def olas(d, fuerza=1.0, periodo=3.2):          # ambiente de mar: rumor con vaivén
    t = t_(d); x = rng.standard_normal(len(t))
    vaiven = .55 + .45 * np.sin(2 * np.pi * t / periodo) ** 2
    y = lp(x, 700) * vaiven + lp(x, 2500) * .25 * vaiven ** 3
    return y * fuerza


def rugido(d):                                   # la ola que crece: grave en crescendo
    t = t_(d); x = rng.standard_normal(len(t))
    y = lp_var(x, np.geomspace(120, 1800, len(t)))
    return y * (t / d) ** 2 * 3


def plof():                                      # aterrizaje suave
    t = t_(.25); f = 160 * np.exp(-t * 9) + 60
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 14) * 1.2 + lp(rng.standard_normal(len(t)), 900) * np.exp(-t * 30) * .5


def gotitas(d=.6, n=9):
    out = np.zeros(int(d * SR))
    for k in range(n):
        g = pop(f=rng.uniform(1400, 2600), d=.05) * .35
        i = int(rng.uniform(0, d - .06) * SR); out[i:i + len(g)] += g
    return out


# ---------------------------------------------------------------- ambiente (sin silencios muertos)
mar = olas(DUR)
amb = np.ones(N) * .55
amb[int(10.4 * SR):int(15.2 * SR)] = 1.6           # dentro del tubo, el agua suena más
amb = lp(amb, 3)                                     # transiciones suaves de volumen
poner(mar * amb, 0, vol=.16, pan=-.2)
poner(olas(DUR, periodo=4.1) * amb, 0, vol=.16, pan=.2)

# ---------------------------------------------------------------- efectos en su momento
for t0, f in [(.2, 950), (.7, 1100), (1.15, 1250), (19.0, 1100)]:   # comentarios que aparecen
    poner(pop(f), t0, vol=.22, pan=-.3); poner(tic(), t0 + .01, vol=.08)
poner(soplo(.4, 1500, 6000), 2.95, vol=.05)                       # se baja las gafas
poner(chasquido(), 8.35, vol=.35, pan=.25)                         # chasquea los dedos
poner(brillo(.9, 1400), 8.38, vol=.12, pan=.25)
poner(rugido(1.6), 8.4, vol=.09)                                   # la ola crece
poner(soplo(.9, 300, 4000), 9.95, vol=.16)                         # cortina de cheddar
poner(soplo(.9, 300, 4000, sube=False), 14.75, vol=.16)
poner(soplo(1.2, 500, 3000) * .6, 11.2, vol=.07, pan=-.4)          # spray al surfear
poner(soplo(1.2, 500, 3000) * .6, 13.3, vol=.07, pan=.4)
poner(plof(), 15.72, vol=.28)                                      # aterriza
poner(gotitas(), 15.9, vol=.25)                                    # se sacude el cheddar
poner(soplo(.35, 1500, 6000, sube=False), 15.95, vol=.05)          # se sube las gafas
poner(brillo(.6, 2000, 3), 17.75, vol=.1, pan=.2)                  # guiño
poner(pop(800, .07), 20.2, vol=.15, pan=.2)                        # señala
poner(brillo(1.4, 1100, 7), 22.4, vol=.12)                         # aparece la firma

# ---------------------------------------------------------------- salida
est = np.stack([L, R], 1)
est /= max(1e-9, np.abs(est).max()) / .5
import wave
def guardar(ruta, x):
    x = (np.clip(x, -1, 1) * 32767).astype(np.int16)
    with wave.open(str(ruta), 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(x.tobytes())
guardar(AQUI / 'efectos.wav', est)
# mezcla con la voz: la voz manda; los efectos quedan ~12 dB por debajo (VOLEF se calcula para eso)
import re
med = subprocess.run(['ffmpeg', '-i', str(AQUI / 'efectos.wav'), '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
lufs = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', med)[-1])
VOLEF = 10 ** ((-28 - lufs) / 20)                  # efectos y ambiente a -28 LUFS, 12 dB debajo de la voz
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(AQUI.parent / 'voz/v2/mezcla.wav'), '-i', str(AQUI / 'efectos.wav'),
    '-filter_complex', f'[1]volume={VOLEF:.3f}[e];[0][e]amix=inputs=2:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000',
    '-t', str(DUR), str(AQUI / 'reel-audio.wav')], check=True)
print('listo')
