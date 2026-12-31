# Reel 10 · Que este año nos pasen muchas cosas pequeñas

Vertical, 1080 × 1920, 30 fps, 38,7 s. Por qué es así: [`FICHA.md`](FICHA.md).

| Archivo | Qué es |
|---|---|
| `reel-ano-nuevo-2027-FINAL.mp4` | Reel definitivo, con voz, música y efectos. Los videos no están en el repositorio |
| `reel-ano-nuevo-2027-sin-voz.mp4`, `-sin-musica.mp4` | El mismo reel sin voz, y sin música |
| `portada-guayaba.png` | Portada recomendada. `portada-noche.png` es la alternativa |
| `perfil-simulado.png` | La portada en la cuadrícula, sin y con el reel 08 al lado |
| `composiciones/`, `tablero.jpg` | Las diez composiciones finales. Se rehacen con `node exportar.js composiciones` |
| `GUION-SINCRONIZADO.md`, `guion.json` | Guion definitivo con tiempos |
| `recursos/` | 25 objetos sin fondo; `recursos/primer-pop/` es para el reel siguiente |
| `sonido/componer.py`, `*.mid` | Música, efectos y mezclas. `guia-sincronizacion.csv` dice qué suena en cada segundo |
| `sonido/mezcla-sin-voz.wav`, `sonido/pistas/` | Mezcla sin voz y pistas separadas de música y efectos |
| `fuente/` | Proyecto editable: un archivo por escena. Los objetos están en `../kit-ilustracion/objetos-ano-nuevo.js`. Usa el motor y la foto del reel 08 y el kit de ilustración, sin copiarlos |

## Cambiar la voz

1. Con un solo archivo: `python3 voz/alinear.py toma.mp3 voz/tramos.json` y `python3 voz/cortar.py toma.mp3 voz/tramos.json`. Hace falta la voz guía (`voz/guia/`, no se sube).
2. `python3 voz/tiempos.py`, después `python3 sonido/componer.py`.
3. `node render.js --sonido mezcla-definitivas.wav --video reel-ano-nuevo-2027-FINAL.mp4`

Imagen, música y efectos se acomodan solos a la voz. Después hay que volver a ver el video completo.

Requiere Node con Playwright, Python con numpy, scipy y mido, ffmpeg, fluidsynth y `FluidR3_GM.sf2`.
