# Ficha de producción · El diccionario no oficial de la Navidad colombiana

Episodio piloto. Cubre el carrusel (05) y el reel (06, versiones 1 y 2). Índice en el [cerebro maestro](../../../docs/marca/CEREBRO_MACONDO_SNACKS.md), H7. Si algo aquí lo contradice, manda el cerebro.

| Campo | Estado al 22 dic 2026 |
|---|---|
| **Producción** | Reel v2 terminado con las voces que entregó Gabriella (22 dic). Falta su visto bueno |
| **Aprobación** | Concepto seleccionado (21 dic). Carrusel, reel v1 y reel v2: pendientes. Gabriella dijo que le gusta la dirección visual del reel v1; eso no aprueba la pieza |
| **Publicación** | No publicado |
| **Resultados** | Sin dato |

## Decisión creativa

- **Concepto**: en diciembre decimos una cosa y todos entendemos otra. Un diccionario mágico lo traduce.
- **Objetivo**: identificación, envíos a la familia y participación con frases propias. No vende.
- **Público potencial**: adultos de 20 a 45 años; anfitrión y comprador familiar (C1), en visitas y despedidas de diciembre.
- **Universo**: Colombia cotidiana × comedia cotidiana (C2).
- **Formato**: carrusel de 6 láminas (1080 × 1350) y reel vertical (1080 × 1920, 30 fps).
- **Personaje**: la de gorra morada.
- **Producto**: Delipop Dulces & Saladas, una sola escena. Papel: detonante y remate (C18).
- **Qué cambia frente a P01–P03**: habla de la vida de la gente, no del producto ni de los combos.

## Versiones

| Versión | Qué es | Dónde |
|---|---|---|
| Carrusel | 6 láminas ilustradas | `../05-carrusel-diccionario-navidad/` (`final/`, `revision.png`) |
| Reel v1 | 30 s, música y efectos, sin voces | Esta carpeta: `reel-diccionario-navidad.mp4` |
| Reel v2, prueba | 43,4 s, narrador, voces guía, música nueva, subtítulos y loop | `v2/reel-diccionario-navidad-v2-sin-voces.mp4` (misma prueba, sin voces) |
| **Reel v2, final** | 51,7 s, voces definitivas, cascabeles, cita de «Jingle Bells» y última página con la marca y el logo | Se rehace con `v2/`. El MP4 y las tomas de voz se entregaron por chat: no se suben a este repositorio público hasta confirmar su licencia comercial |

**Portada**: dos opciones para no repetir morado sobre «Volvimos» en el perfil, `v2/portada-amarilla.png` (recomendada) y `v2/portada-azul.png`. Se hacen con `node v2/portadas.js`. Por elegir.

## Guion

**Original** (carrusel y reel v1)

| Frase | Traducción |
|---|---|
| El diccionario no oficial de la Navidad colombiana | — |
| «No traigas nada» | Traducción: trae algo. |
| «Ya vamos llegando» | Todavía estamos buscando las llaves. |
| «Nos tomamos la fotico y nos vamos» | Falta una hora de despedida en la puerta. |
| «Dame una crispeta» | Déjame la bolsa acá un momentico. |
| Nos faltó una. | ¿Qué frase de tu familia debería estar en este diccionario? |

**Actualizado** (reel v2; fuente exacta en `v2/guion.json`). Los tiempos son los de la prueba con voces guía; los finales están en `v2/tiempos.json`. En la versión final el primo dice «¡Mamá, ¿usted vio las llaves?!» y se suma una última página: logo, «Macondo Snacks» y «Magia sí. Cuento no.».

| Entra | Voz | Qué pasa |
|---|---|---|
| 0,0 s | Narrador: «En Colombia, en diciembre, las palabras cambian de significado». | Suena la firma. Cali brota del libro; la crispeta se asoma y busca de dónde sale la voz |
| 4,1 s | Tía: «Ay, mi amor, no traigas nada». Narrador: «Traducción… trae algo». | Silencio incómodo, solo se mueven los ojos. El portón se abre y entra el regalo en «trae» |
| 9,3 s | Prima, en nota de voz: «Sí, sí, ya vamos llegando». Narrador: «Todavía están buscando las llaves». Primo, lejos: «¡Maaaa, ¿usted vio las llaves?!» | Camina sin avanzar. Caen las llaves. Oye el grito y se hace la que no es con ella |
| 16,6 s | Tía: «Bueno, nos tomamos la fotico y nos vamos». Narrador: «Aquí comienza la primera de siete despedidas». Tres despedidas encimadas | Flash y foto instantánea. El reloj corre y ella se va quedando sin pila, de la despedida 1 a la 7 |
| 25,9 s | Voz inocente: «¿Me das una crispeta?». Narrador: «En Colombia, la palabra una es una unidad de medida bastante… flexible». «¿Hay más?» | Recibe una, agarra la bolsa y la vacía a mordiscos cada vez más rápidos |
| 36,2 s | Narrador: «Este diccionario sigue en construcción… ¿Qué dice tu familia, y qué significa realmente?» | El lápiz se detiene y espera. La crispeta mira a quien ve. La última hoja cae sobre la primera página |

**Cambios de texto y motivo**: «Todavía **están** buscando», «**¿Me das** una crispeta?» y el cierre en forma de pregunta se ajustaron para que lo escrito coincida con lo que se oye. «Comienza la primera de siete despedidas» lo pidió Gabriella.

## Dirección artística

Macondo mágico (A8): papel impreso, luz cálida y un objeto protagonista por escena (regalo, llaves, foto con reloj, empaque, lápiz). Azul medianoche, crema y morado alternados. Las escenas son páginas de un libro que se pasan. Trazo que tiembla apenas, como calcado a mano. En la v2, resaltador amarillo sobre la palabra clave.

## Dirección sonora

Cumbia instrumental original con marimba, clarinete, pizzicato, contrabajo, piano, campanitas, celesta y percusión suave (sol mayor, 116 pulsos por minuto). La música calla antes de los remates. Firma sonora al abrir y, variada, en los golpes. Mezcla a −14 LUFS. Inventario y derechos: [`kit-sonoro/README.md`](../kit-sonoro/README.md).

## Recursos y archivos fuente

- Dibujos: `../kit-ilustracion/` (`kit.js`, `objetos.js`, `personajes/personajes.js`).
- Animación: `v2/reel.html`, `v2/motor.js`, `v2/escenas.js`, `v2/render.js`.
- Sonido: `v2/sonido/montar.py`, `v2/sonido/pistas/`, `v2/sonido/midi/`, `v2/sonido/biblioteca/`.
- Voces: `v2/guion.json`, `v2/voz/GUION-Y-PROMPTS.md`, `v2/voz/generar.py`.
- Empaque: foto real, `../05-carrusel-diccionario-navidad/assets/empaque-dulces-y-saladas.png`.

## Dificultades y cómo se resolvieron

| Qué pasó | Solución o lección |
|---|---|
| ElevenLabs no permitió crear música ni efectos con esta cuenta | Música compuesta por código y muestras libres; efectos CC0 y síntesis propia |
| El plan gratuito no deja usar por API las voces colombianas | Voces guía solo para medir el ritmo; guion y prompts listos para las definitivas |
| El primer montaje duró 55 s | Se recortaron pausas y silencios hasta 43 s sin tocar los remates |
| La foto tapaba la traducción y los globos tapaban el contador | Revisar cada texto en el momento en que entra algo nuevo, no solo en el fotograma bonito |
| Al alargar la escena de la bolsa, la cámara retrocedió y aparecieron franjas vacías | El movimiento de cámara ahora depende de la duración real de cada escena |
| El video se movió de lugar antes de terminar de exportarse | `render.js` ahora entrega el archivo solo cuando está completo |
| Las luces de la portada no se encendían desde la prueba: faltaba su tiempo en `tiempos.json` y nada avisaba | Corregido: se prenden en «diciembre». Revisar la portada en tamaño real, no solo en miniatura |
| Las tomas llegaron en un solo audio y en otro orden | Se transcribieron por dentro, se cortaron y cada línea volvió a su escena (`v2/voz/cortar.py`) |
| Con las voces reales el reel pasó a 56 s | Narrador 8 % más ágil y menos aire entre escenas: 51,7 s |
| Las pausas antes de «llaves» y «siete» faltaban, y los crujidos quedaron muy bajos | Medir el nivel de cada remate, no solo el volumen general |

## Las siete preguntas (hipótesis, no resultados)

1. **¿Qué detiene?** Un título que promete algo reconocible y una ciudad que brota de un libro.
2. **¿Qué sostiene?** Cada frase abre una pregunta: ¿qué significa de verdad?
3. **¿Qué lleva al final?** Las situaciones escalan hasta la bolsa vacía.
4. **¿Qué invita a repetir?** El final empata con el comienzo; hay detalles pequeños (el contador de despedidas, los ojos).
5. **¿Qué invita a compartir?** «Esto lo dice mi tía».
6. **¿Qué recuerda a Macondo?** La crispeta de gorra morada, el libro, la luz y la firma sonora.
7. **¿Qué da antojo?** Los mordiscos y el «¿Hay más?». Es el punto más débil mientras los crujidos sean sintéticos: conviene grabar una bolsa real.

## Aprendizajes (protocolo I4)

1. **Descubrimos** que la voz debe mandar sobre los tiempos y que el silencio es el mejor efecto antes de un remate.
2. **Sobre nuestra identidad**: la seriedad aplicada a lo cotidiano combina con «Magia sí. Cuento no.»: el tono es serio, la magia es visible y nadie intenta venderte nada.
3. **Recursos nuevos**: mirada y microexpresiones de la pandilla, resaltador de palabra clave, globos, tira de subtítulo, nota de voz, paso de página y firma sonora.
4. **Podría servir después**: la forma «frase, silencio, traducción, reacción».
5. **Errores por evitar**: los de la tabla de dificultades.
6. **Posible serie**: el diccionario (D8).
7. **Se reutiliza**: todo `v2/`, cambiando guion y escenas.
8. **Por investigar**: ¿qué voz de narrador elegimos? ¿Se entiende la expresión fuera de Colombia? ¿La firma suena demasiado?
9. **Hipótesis**: las cinco de H5.
10. **Pasó al cerebro**: A7, A9, C13, C16–C18, D6–D8, H2, H5–H7 e I4.

| Descubrimiento | Clase |
|---|---|
| Objetivo de ser reconocibles antes del logo; protocolo de aprendizaje; siete preguntas de control | A |
| Voz primero, silencio antes del remate, reacción después, microexpresiones, papeles del producto | B |
| Cumbia cinematográfica, resaltador, loop, duración de 43 s | C |
| Narrador, firma sonora, serie, libro como objeto recurrente | D |
| Estética navideña, siete despedidas, textos y tiempos de este episodio | E |
| — (falta publicar) | F |
| Ninguno en esta producción | G |

## Después de publicar

Llenar con datos reales (lista en I4, paso 4). Lo que no se tenga queda en «sin dato».

| Fecha | Enlace | Versión publicada | Ventana | Observado | Posible explicación | Comprobado |
|---|---|---|---|---|---|---|
| — | — | — | — | — | — | — |
