# Reel 08 · Una crispeta. Mil universos.

**Versión 2, aprobada; sin publicar.** Antes de publicar, Gabriella confirma que la crispeta de la foto es Delipop. Decisiones y aprendizajes: [`FICHA.md`](FICHA.md).

| Archivo | Qué es |
|---|---|
| `tablero.jpg` | Las ocho composiciones, para revisar |
| `composiciones/` | Las ocho en 1080 × 1920 |
| `portada-feed-turquesa.png` | **Portada recomendada para el perfil.** `portada-feed-guayaba.png` es la alternativa y `perfil-simulado.png` la muestra junto a las publicadas |
| `portada.png` | Primera portada propuesta, en crema |
| `descripcion.txt` | Descripción y hashtags para pegar |
| `historia/crispeta-limpia.png` | La crispeta sola, para una historia con caja de preguntas o para dibujar encima |
| `ilustraciones/` | Cada dibujo suelto, con fondo transparente |
| `foto/crispeta.png` | La crispeta recortada. La original (`IMG_2513`) no está en el repositorio, que es público, hasta confirmar sus derechos: para recortar de nuevo se guarda como `foto/original.png` |
| `foto.json` | **La única fuente de la foto**: archivo, recorte, tamaño, posición, giro |
| `tiempos.json` | Duración, tempo, cortes |
| `mundos/` | Un archivo por universo. Se pueden quitar, cambiar o agregar |
| `reel.js` | Orden, transiciones y portada |
| `crispeta.js` | Pose, luz ambiental, contorno real de la foto |
| `sonido/` | `componer.py`, música y efectos por separado, mezcla y `guia-sincronizacion.csv` |

Los dos videos (con música y solo con efectos) se entregaron por chat y no están en el repositorio. Se rehacen con los comandos de abajo.

## Cambiar la foto

1. Guardar la foto real y poner su ruta y recorte en `foto.json`.
2. `python3 foto/recortar.py`
3. Ajustar los puntos de apoyo: `ancla(u, v)` en `mundos/` (bandera, palmeras, patas, cabeza, tallo, mariposa). Son proporciones de la foto. La espuma y las aperturas se acomodan solas al nuevo contorno.
4. Si la foto es de prueba, `"temporal": true` pone un aviso en todos los cuadros.
5. Si la foto trae dos crispetas pegadas, `quitar` es el contorno de la que sobra.

## Rehacer

```bash
python3 sonido/componer.py     # música, efectos, mezcla y guía
node recursos.js               # composiciones, portada, historia, ilustraciones y tablero
node render.js --procesos 4    # video (cerca de minuto y medio)
```
Para la versión sin música: `ffmpeg -i reel-una-crispeta.mp4 -i sonido/efectos-solos.wav -map 0:v -map 1:a -c:v copy -c:a aac reel-una-crispeta-sin-musica.mp4`.
