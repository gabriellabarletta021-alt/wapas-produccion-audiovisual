# Arma las comparaciones ANTES / DESPUÉS (versión final actual vs. A vs. B).
# Uso: python3 comparar.py   (después de node render.js)
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

aqui = Path(__file__).parent
final = aqui.parent / 'final'
filas = [('ANTES · versión final actual', final / 'tira-completa.png', [final / f'lamina-{n}.png' for n in range(1, 7)]),
         ('VARIANTE A · morado cálido + dorado + alumbrados', aqui / 'exportado/variante-a/panoramica.png',
          [aqui / f'exportado/variante-a/lamina-{n}.png' for n in range(1, 7)]),
         ('VARIANTE B · igual a A, con un poco más de rojo navideño', aqui / 'exportado/variante-b/panoramica.png',
          [aqui / f'exportado/variante-b/lamina-{n}.png' for n in range(1, 7)])]
try:
    fuente = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 30)
except OSError:
    fuente = ImageFont.load_default(size=30)
FONDO, TEXTO = (24, 18, 30), (255, 241, 220)

# 1) panorámicas una encima de la otra
W = 3240; h = round(1350 * W / 6480); etiqueta = 56
lienzo = Image.new('RGB', (W, (h + etiqueta) * 3), FONDO)
d = ImageDraw.Draw(lienzo)
for i, (t, pano, _) in enumerate(filas):
    y = i * (h + etiqueta)
    d.text((16, y + 12), t, font=fuente, fill=TEXTO)
    lienzo.paste(Image.open(pano).convert('RGB').resize((W, h), Image.LANCZOS), (0, y + etiqueta))
lienzo.save(aqui / 'exportado/comparacion-panoramicas.png')

# 2) lámina por lámina (filas: antes, A, B; columnas: láminas 1–6)
w, hh = 540, 675
lienzo = Image.new('RGB', (w * 6, (hh + etiqueta) * 3), FONDO)
d = ImageDraw.Draw(lienzo)
for i, (t, _, laminas) in enumerate(filas):
    y = i * (hh + etiqueta)
    d.text((16, y + 12), t, font=fuente, fill=TEXTO)
    for n, f in enumerate(laminas):
        lienzo.paste(Image.open(f).convert('RGB').resize((w, hh), Image.LANCZOS), (n * w, y + etiqueta))
lienzo.save(aqui / 'exportado/comparacion-laminas.png')
print('listo')
