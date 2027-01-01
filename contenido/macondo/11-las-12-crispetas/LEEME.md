# Pieza 11 · Las 12 crispetas de la buena suerte

Reel de 10,7 s e historia de 12 s. Vertical, 1080 × 1920, 30 fps. Por qué son así y qué se verificó: [`FICHA.md`](FICHA.md).

| Archivo | Qué es |
|---|---|
| `reel-las-12-crispetas.mp4` | Reel. Cierra con «Tu deseo te espera en nuestras historias» |
| `reel-las-12-crispetas-cierre-permanente.mp4` | El mismo, con «Busca tu número en la descripción» |
| `historia-tu-deseo-2027-rapida.mp4` | Historia «mantén presionado», 15 deseos por segundo en orden revuelto (`orden.json`, `orden.py`). **Es la única pieza que se va a publicar.** Los videos no están en el repositorio |
| `portada-mostaza.png` | Portada recomendada. `portada-noche.png` es la alternativa; `perfil-simulado.png` muestra la cuadrícula |
| `descripcion.txt` | Descripción con los doce deseos |
| `tarjetas/` | Las doce tarjetas completas |
| `tablero.jpg` | Previsualización. Los PNG de `composiciones/` no se suben: salen de `node exportar.js composiciones` |
| `recursos/` | Dibujos sin fondo: reloj, doce números encendidos, engranajes, uvas, ciudad y los doce medallones |
| `sonido/` | Mezclas, pistas separadas y `guia-sincronizacion.csv` |
| `fuente/`, `tiempos.json`, `deseos.json` | Proyecto editable |

## Hacer otra edición (cumpleaños, vacaciones, fin de semana)

1. Cambiar los textos en `deseos.json` y los dibujos en `fuente/deseos.js`.
2. `python3 sonido/componer.py`
3. `node render.js --pieza reel`, `--pieza reel-descripcion` y `--pieza historia`
4. `node exportar.js` y después `python3 verificar.py`

Usa el motor y la foto del reel 08, la segunda crispeta de la pieza 09, la base del reel 10 y los kits, sin copiarlos. Requiere Node con Playwright, Python con numpy, scipy y Pillow, y ffmpeg.
