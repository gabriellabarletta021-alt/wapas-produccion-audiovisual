# Reel · El diccionario no oficial de la Navidad colombiana

> Esta es la **versión 1**, guardada sin cambios. La versión 2, con narrador, voces y estructura de serie, está en [`v2/`](v2/LEEME.md).

**Estado: piloto, pendiente de aprobación (22 dic 2026). No se ha publicado.**

Versión en video del carrusel `../05-carrusel-diccionario-navidad/`: mismas frases y mismos dibujos. 1080 × 1920, 30 s, 30 fps, con música.

El video es un diccionario al que se le pasan las hojas. Cada frase es una página y cada página tiene su chiste actuado:

| Segundo | Página | Qué pasa |
|---|---|---|
| 0 | Portada | Cali brota del libro, la de gorra morada se asoma y se prenden las luces |
| 4,8 | «No traigas nada» | Tocan, se abre el portón y entra un regalo |
| 9,6 | «Ya vamos llegando» | Busca las llaves por todos lados, menos arriba |
| 14,4 | «Nos tomamos la fotico y nos vamos» | Posa, flash, cae la foto… y en la foto se sigue despidiendo mientras el reloj corre una hora |
| 19,2 | «Dame una crispeta» | Recibe una y se va llevando la bolsa a pasitos |
| 24 | Nos faltó una. | El lápiz escribe, se asoma y guiña el ojo |

## Archivos

- `reel-diccionario-navidad.mp4`: el video.
- `tiempos.json`: única fuente de tiempos; la leen la música y la animación.
- `escenas.js` (las seis páginas) y `motor.js` (capas, cámara, texto, paso de página, papel), en `reel.html`.
- `sonido/musica.py` → `sonido/banda.wav`.

Para rehacerlo: `python3 sonido/musica.py` y `node render.js`. Para ver instantes sueltos: `node render.js --cuadros 3,12.5 --salida carpeta`.

## Música y derechos

Cumbia decembrina original, compuesta para este video (sol mayor, 100 pulsos por minuto): no usa ninguna canción existente. Suena con muestras de instrumentos de FluidR3 GM (Frank Wen, licencia MIT). Los efectos se sintetizan en `musica.py`. Mezcla a −14 LUFS.

## Empaque

Es la foto real (`../05-carrusel-diccionario-navidad/assets/`). Solo se traslada y se inclina: no se deforma, nada pasa por delante de los sellos y el acabado de papel no la toca.
