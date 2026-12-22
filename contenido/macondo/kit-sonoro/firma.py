"""Firma sonora de Macondo (PROPUESTA): pop de crispeta + tres notas de marimba (re, sol, si) + destello.
Escribe firma/*.wav y firma/firma-macondo.mid. Uso: python3 firma.py
Requiere fluidsynth, FluidR3_GM, ffmpeg y numpy, scipy, mido. Muestras: FluidR3 GM (MIT) y biblioteca CC0 del reel 06 v2.
"""
import os, subprocess, tempfile
import mido, numpy as np
from scipy.io import wavfile
A = os.path.dirname(os.path.abspath(__file__)); B = A + '/../06-reel-diccionario-navidad/v2/sonido/biblioteca/'; SR = 48000; PASO = .13; DUR = .95

def leer(f):
    x = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(x, np.float32).reshape(-1, 2).astype(float)

def marimba(notas, archivo=None):
    m = mido.MidiFile(ticks_per_beat=960); ev = []
    for canal, prog, sube, vel in ((0, 12, 0, 108), (1, 8, 12, 66)):            # marimba, y celesta una octava arriba
        ev += [(0, mido.Message('program_change', program=prog, channel=canal))]
        for i, n in enumerate(notas): ev += [(i * PASO + .005, mido.Message('note_on', note=n + sube, velocity=vel, channel=canal)), (i * PASO + .4, mido.Message('note_off', note=n + sube, channel=canal))]
    tr = mido.MidiTrack(); m.tracks.append(tr); tr.append(mido.MetaMessage('set_tempo', tempo=1000000)); a = 0
    for s, e in sorted(ev, key=lambda k: k[0]): k = round(s * 960); tr.append(e.copy(time=k - a)); a = k
    d = tempfile.mkdtemp(); m.save(d + '/a.mid')
    if archivo: m.save(archivo)
    subprocess.run(['fluidsynth', '-ni', '-q', '-R', '0', '-C', '0', '-g', '0.8', '-r', str(SR), '-F', d + '/a.wav', '/usr/share/sounds/sf2/FluidR3_GM.sf2', d + '/a.mid'], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    x = wavfile.read(d + '/a.wav')[1] / 32768; return x / abs(x).max()

def firma(nombre, notas, destello=True):
    y = np.zeros((int(DUR * SR), 2)); pon = lambda x, s, v: y.__setitem__(slice(int(s * SR), None), y[int(s * SR):] + np.pad(x, ((0, len(y)), (0, 0)))[:len(y) - int(s * SR)] * v)
    p = leer(B + 'pop-medium-bubble.flac'); pon(p / abs(p).max(), 0, .5); pon(marimba(notas, f'{A}/firma/{nombre}.mid'), .1, .8)
    if destello: q = leer(B + 'shimmer-short-soft.flac'); pon(q / abs(q).max(), .1 + 3 * PASO, .28)
    k = int(.3 * SR); y[-k:] *= np.cos(np.linspace(0, np.pi / 2, k))[:, None] ** 2; y *= .8 / abs(y).max()
    wavfile.write(f'{A}/firma/{nombre}.wav', SR, (y * 32767).astype(np.int16)); print(nombre, len(y) / SR, 's')

os.makedirs(A + '/firma', exist_ok=True)
firma('firma-macondo', [74, 79, 83])                              # re, sol, si: abre y cierra
firma('firma-macondo-remate', [71, 74, 79], destello=False)       # si, re, sol: cae sobre un remate sin distraer
firma('firma-macondo-pregunta', [66, 72, 74], destello=False)     # fa sostenido, do, re: queda abierta, invita a responder
