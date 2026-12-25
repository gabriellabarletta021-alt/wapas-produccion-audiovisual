"""Música de la historia «mantén presionado» (14 s): python3 sonido/historia.py
A 150 ppm la corchea dura 0,2 s, lo mismo que cada predicción: la ruleta va con la música. Misterio hasta 1,6 s («Carol of the Bells»)
y parranda desde que la bola empieza a girar («Deck the Halls»). Melodías de dominio público, arreglo propio, muestras FluidR3 GM (MIT)."""
import os, re, subprocess, tempfile
import mido
A = os.path.dirname(os.path.abspath(__file__)); H = A + '/../historia/historia-manten-presionado.mp4'; C = .2; INI = 8; FIN = 68      # en corcheas
midi = lambda n: {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}[n[0]] + ('#' in n) + 12 * (int(n[-1]) + 1)
INS = dict(marimba=(0, 12, 112, 74), acordeon=(1, 21, 76, 44), trompeta=(2, 59, 66, 86), celesta=(3, 8, 96, 80), tubulares=(4, 14, 62, 64), pizz=(5, 45, 104, 52), bajo=(6, 32, 118, 64), piano=(7, 0, 70, 84), perc=(9, None, 96, 64))
EV = []
def mas(i, c, d, n, v): EV.append((c * C, 1, i, midi(n) if isinstance(n, str) else n, v)); EV.append(((c + d) * C - .01, 0, i, midi(n) if isinstance(n, str) else n, 0))
def tema(c, txt, quien, v):
    for x in txt.split():
        n, d = x.split(':'); d = int(d)
        for w in quien: mas(w, c, d * .92, n, v)
        c += d
tema(0, 'G5:2 F#5:1 G5:1 E5:2', ['celesta', 'pizz'], 84); mas('tubulares', 0, 6, 'E4', 74); mas('bajo', 0, 5, 'E2', 80)
for k in range(0, 6, 2): mas('perc', k, 1, 83, 50)
for i, n in enumerate(['D5', 'F#5', 'A5', 'C6']): mas('celesta', 6 + i * .5, .5, n, 80 + i * 6)                                 # la bola arranca
DECK = 'D5:3 C5:1 B4:2 A4:2 G4:2 A4:2 B4:2 G4:2 A4:1 B4:1 C5:1 A4:1 B4:3 A4:1 G4:2 F#4:2 '
tema(INI, DECK + 'G4:4', ['marimba', 'acordeon'], 96); tema(INI + 32, DECK + 'G4:2', ['marimba', 'acordeon', 'trompeta'], 98)
AC = dict(G=('G2', 'D2', 'G3 B3 D4'), D=('D2', 'A2', 'F#3 C4 D4'), C=('C2', 'G2', 'G3 C4 E4'))
VUELTA = 'G D G G D G D G'.split()
for h in range(15):                                                                                                        # medio compás = 4 corcheas
    s = INI + h * 4
    if s >= FIN - 2: break
    a, b, v = AC[VUELTA[h % 8]]; mas('bajo', s, 1.3, a, 104); mas('bajo', s + 2, 1.3, b, 92)
    for k in (1, 3):
        for n in v.split(): mas('piano', s + k, .6, n, 66); mas('pizz', s + k, .6, n, 60)
    for k in range(4): mas('perc', s + k, .5, 83, 74 if k % 2 == 0 else 44); mas('perc', s + k, .4, 70, 40 if k % 2 else 26)      # cascabel y maracas
    for k in ((0, 3) if h % 2 == 0 else (1, 2)): mas('perc', s + k, .4, 75, 58)                                             # clave
    mas('perc', s + 3, .8, 45 if h % 2 else 41, 70)                                                                       # tambora
for n in ('G2', 'G4', 'B4', 'D5', 'G5'): mas('marimba', FIN - 2, 2, n, 104)                                                  # remate
mas('bajo', FIN - 2, 2, 'G2', 108); mas('tubulares', FIN - 2, 3, 'G4', 84); mas('perc', FIN - 2, 1, 83, 100)
m = mido.MidiFile(ticks_per_beat=960); tr = mido.MidiTrack(); m.tracks.append(tr); tr.append(mido.MetaMessage('set_tempo', tempo=1000000))
for ch, pr, vol, pan in INS.values():
    if pr is not None: tr.append(mido.Message('program_change', channel=ch, program=pr))
    tr.append(mido.Message('control_change', channel=ch, control=7, value=vol)); tr.append(mido.Message('control_change', channel=ch, control=10, value=pan))
a = 0
for t, on, i, n, v in sorted(EV, key=lambda e: (e[0], e[1])): k = round(t * 960); tr.append(mido.Message('note_on' if on else 'note_off', channel=INS[i][0], note=n, velocity=v, time=k - a)); a = k
m.save(A + '/midi/historia.mid'); d = tempfile.mkdtemp(); X = lambda *q: subprocess.run(q, check=True, stdout=subprocess.DEVNULL)
X('fluidsynth', '-ni', '-q', '-g', '0.5', '-r', '48000', '-F', d + '/a.wav', '/usr/share/sounds/sf2/FluidR3_GM.sf2', A + '/midi/historia.mid')
GAN = -13.6 - float(re.findall(r'I:\s+(-[\d.]+) LUFS', subprocess.run(['ffmpeg', '-hide_banner', '-i', d + '/a.wav', '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr)[-1])
X('ffmpeg', '-y', '-loglevel', 'error', '-i', d + '/a.wav', '-af', 'highpass=f=45,volume={g}dB,alimiter=limit=.8:level=false:attack=3:release=60,apad,atrim=0:14,afade=t=out:st=13.7:d=0.3'.format(g=GAN), A + '/pistas/historia.wav')
X('ffmpeg', '-y', '-loglevel', 'error', '-i', H, '-i', A + '/pistas/historia.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '320k', '-t', '14', '-movflags', '+faststart', d + '/h.mp4'); os.replace(d + '/h.mp4', H) if os.stat(d).st_dev == os.stat(A).st_dev else X('cp', d + '/h.mp4', H)
