"""Corta las dos tomas de voz elegidas por Gabriella (ElevenLabs, 22 dic 2026) en las líneas de ../guion.json.

  python3 cortar.py apertura.mp3 resto.mp3   → voz/definitivas/<línea>.wav y .json (segundo de cada letra)
Los segundos salen de una transcripción automática, ajustada a mano con el nivel del audio.
Cada línea: archivo, inicio, fin y el segundo en que empieza cada palabra.
"""
import json, os, subprocess, sys
A = os.path.dirname(os.path.abspath(__file__)); os.makedirs(A + '/definitivas', exist_ok=True)
C = {
    '01-narrador': (0, .0, 4.30, 'En .06 Colombia, .20 en 1.00 diciembre, 1.14 las 2.38 palabras 2.52 cambian 3.02 de 3.36 significado. 3.46'),
    '03-narrador': (1, .06, 2.95, 'Traducción… .14 trae 1.75 algo. 2.12'),
    '05-narrador': (1, 3.04, 4.86, 'Todavía 3.12 están 3.46 buscando 3.68 las 4.08 llaves. 4.24'),
    '02-tia': (1, 4.92, 7.42, 'Ay, 4.98 mi 5.38 amor, 5.54 no 6.23 traigas 6.38 nada. 6.76'),
    '04-prima': (1, 7.54, 9.34, 'Sí, 7.60 sí, 7.90 ya 8.28 vamos 8.44 llegando. 8.68'),
    '06-primo': (1, 9.40, 11.66, '¡Mamá, 9.46 ¿usted 10.34 vio 10.62 las 10.80 llaves?! 10.98'),
    '07-tia': (1, 11.70, 14.52, 'Bueno, 11.76 nos 12.27 tomamos 12.42 la 12.80 fotico 12.92 y 13.46 nos 13.74 vamos. 13.92'),
    '08-narrador': (1, 14.68, 18.45, 'Aquí 14.73 comienza 14.98 la 15.38 primera 15.52 de 15.98 siete 16.80 despedidas. 17.34'),
    '09a-despedida': (1, 18.52, 19.95, '¡Me 18.59 saludas 18.72 a 19.10 tu 19.18 mamá! 19.30'),
    '09b-despedida': (1, 19.99, 21.24, 'Avisan 20.05 cuando 20.42 lleguen. 20.62'),
    '09c-despedida': (1, 21.28, 23.70, 'Ay, 21.34 espera, 21.62 que 22.04 falta 22.30 la 22.62 del 22.80 abuelo. 22.96'),
    '10-crispeta': (1, 23.74, 25.12, '¿Me 23.80 das 23.96 una 24.12 crispeta? 24.32'),
    '11-narrador': (1, 25.24, 31.16, 'En 25.31 Colombia, 25.42 la 26.00 palabra 26.20 una 26.60 es 26.89 una 27.66 unidad 27.92 de 28.26 medida 28.42 bastante… 28.90 flexible. 30.31'),
    '12-crispeta': (1, 31.19, 31.95, '¿Hay 31.25 más? 31.44'),
    '13-narrador': (1, 32.20, 34.40, 'Este 32.27 diccionario 32.48 sigue 33.10 en 33.42 construcción… 33.58'),
    '14-narrador': (1, 34.66, 37.95, '¿Qué 34.74 dice 34.86 tu 35.06 familia, 35.18 y 36.13 qué 36.28 significa 36.48 realmente? 37.06'),
}
for id, (f, a, b, w) in C.items():
    w = w.split(); W = [(w[i], float(w[i + 1])) for i in range(0, len(w), 2)]; L, I, F = [], [], []
    for i, (p, t) in enumerate(W):
        z = min(W[i + 1][1] if i + 1 < len(W) else b - .12, t + .095 * len(p) + .1); n = len(p)
        for k, c in enumerate(p): L.append(c); I.append(round(t - a + (z - t) * k / n, 3)); F.append(round(t - a + (z - t) * (k + 1) / n, 3))
        if i + 1 < len(W): L.append(' '); I.append(F[-1]); F.append(round(W[i + 1][1] - a, 3))
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', str(a), '-to', str(b), '-i', sys.argv[1 + f], '-ac', '1', '-ar', '48000', f'{A}/definitivas/{id}.wav'], check=True)
    json.dump({'voz': 'toma de Gabriella', 'letras': L, 'inicio': I, 'fin': F}, open(f'{A}/definitivas/{id}.json', 'w'), ensure_ascii=False)
print(len(C), 'líneas')
