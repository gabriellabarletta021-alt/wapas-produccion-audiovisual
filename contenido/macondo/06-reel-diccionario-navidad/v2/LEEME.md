# Reel del diccionario, versión 2 · episodio piloto de una posible serie

Un investigador muy serio documenta lo que dicen las familias colombianas en diciembre; la familia habla; la crispeta reacciona. **Piloto sin aprobar ni publicar.** La versión 1 sigue intacta en la carpeta de arriba. Historia, decisiones y aprendizajes: [`../FICHA.md`](../FICHA.md).

## Qué está listo y qué no

| | Estado |
|---|---|
| Animación, textos, subtítulos, loop | Listo para revisar |
| Música y firma sonora | Original, compuesta en `sonido/montar.py`. Muestras FluidR3 GM (licencia MIT) |
| Efectos | Biblioteca CC0 (`sonido/biblioteca/`, SFX Kit by Wyzowl) y síntesis propia. Bolsa, crujidos, llaves y bisagra son sintéticos: conviene grabarlos (`sonido/foley/LEEME.md`) |
| **Voces** | Definitivas, entregadas por Gabriella (22 dic 2026). No están en el repositorio: `python3 voz/cortar.py apertura.mp3 resto.mp3` las corta y las pone en su sitio |

`reel-diccionario-navidad-v2-sin-voces.mp4` lleva música, efectos y textos, sin ninguna voz. Es de la prueba anterior (43 s), sin la página de la marca.

## Cómo está armado

- `guion.json`: lo que se dice, quién, con qué pausa y qué palabra es el golpe. **Es lo que se edita.**
- `sonido/montar.py`: mide las voces, calcula los tiempos, compone y mezcla. Escribe `tiempos.json`, `sonido/pistas/` (voces, música y efectos por separado, alineadas desde el segundo 0) y `sonido/midi/` (cada instrumento editable).
- `reel.html`, `motor.js`, `escenas.js`: los dibujos. Leen `tiempos.json`; cada palabra escrita aparece cuando se dice.
- `render.js`: exporta el MP4 (1080 × 1920, 30 fps, H.264 y AAC).

```
apt-get install fluidsynth fluid-soundfont-gm ffmpeg; pip install mido numpy scipy
python3 voz/generar.py guia          # solo si faltan las guías (o «definitivas» con plan de pago)
python3 sonido/montar.py
node render.js                       # --sonido mezcla-sin-voces.wav --video otro.mp4
```

## La estructura de la serie

Cada capítulo repite la forma y cambia las frases. Quien ya vio uno reconoce el siguiente por el sonido.

1. **Apertura** (4 s): firma sonora, el diccionario se abre, el narrador declara el fenómeno.
2. **Entradas** (tres o cuatro): alguien de la familia dice la frase, en serio. Silencio de la música. El narrador traduce y la palabra clave cae en el pulso, con resaltador amarillo. La crispeta reacciona **después** del remate.
3. **La entrada de Delipop**: el producto causa la situación, no la patrocina.
4. **Cierre**: el diccionario queda abierto, el lápiz espera, se pregunta una sola cosa.
5. **La marca**: última página en crema con el logo original, el nombre y el lema, sobre la firma sonora.
6. **Loop**: la última hoja cae sobre la primera página. El fotograma final es igual al inicial y la cola de la música suena bajo el comienzo.

**Firma sonora de Macondo**: pop de crispeta, tres notas de marimba (re, sol, si) y destello. Abre el capítulo y vuelve, variada, en cada remate. Función `firma()`.

**Para otra edición** (Día de la Madre, vacaciones, el paseo): copiar la carpeta, escribir `guion.json`, cambiar los textos de `reel.html` (`data-voz` dice qué línea los trae, `<b>` marca la palabra clave) y dibujar las escenas nuevas en `escenas.js`. Voces, música, mezcla, subtítulos, globos, páginas y loop ya funcionan.

## Zona segura

Textos entre y = 250 y y = 1650, y a la izquierda de x = 1020. El empaque es la foto real: se mueve y se inclina, nada tapa sus textos ni sus sellos.
