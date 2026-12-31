# Reel 10 · Que este año nos pasen muchas cosas pequeñas

Vertical, 1080 × 1920, 30 fps, 34,1 s. Por qué es así: [`FICHA.md`](FICHA.md).

| Archivo | Qué es |
|---|---|
| `reel-ano-nuevo-2027.mp4` | Reel con música y efectos, sin voz. Todo el guion se lee en pantalla. No está en el repositorio por peso |
| `reel-ano-nuevo-2027-PRUEBA-voz-guia*.mp4` | Con voz provisional, con y sin música. **No se publican**: la voz no tiene licencia comercial. No están en el repositorio |
| `portada-guayaba.png` | Portada recomendada. `portada-noche.png` es la alternativa |
| `composiciones/`, `tablero.jpg` | Las diez composiciones finales. Se rehacen con `node exportar.js composiciones` |
| `GUION-SINCRONIZADO.md`, `guion.json` | Guion definitivo con tiempos |
| `recursos/` | 25 objetos sin fondo; `recursos/primer-pop/` es para el reel siguiente |
| `sonido/componer.py`, `*.mid` | Música, efectos y mezclas. `guia-sincronizacion.csv` dice qué suena en cada segundo |
| `sonido/mezcla-sin-voz.wav`, `sonido/pistas/` | Mezcla sin voz y pistas separadas de música y efectos |
| `fuente/` | Proyecto editable: un archivo por escena. Los objetos están en `../kit-ilustracion/objetos-ano-nuevo.js`. Usa el motor y la foto del reel 08 y el kit de ilustración, sin copiarlos |

## Poner la voz definitiva

1. Deja las once tomas en `voz/definitivas/` (`01.mp3` a `11.mp3`), o separa un solo archivo con `python3 voz/cortar.py archivo.mp3`.
2. `python3 voz/tiempos.py`, después `python3 sonido/componer.py`.
3. `node render.js --sonido mezcla-definitivas.wav --video reel-ano-nuevo-2027-voz.mp4`

Imagen, música y efectos se acomodan solos a la voz. Después hay que volver a ver el video completo.

Requiere Node con Playwright, Python con numpy, scipy y mido, ffmpeg, fluidsynth y `FluidR3_GM.sf2`.
