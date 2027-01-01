# Ficha 11 · Las 12 crispetas de la buena suerte

| Campo | Valor |
|---|---|
| ID y formato | 11 · reel de 10,7 s e historia interactiva de 12 s |
| Encargo | Brief de Gabriella, 31 dic 2026 (hora de Colombia), con dos tableros de inspiración |
| Estado | Gabriella decidió (1 ene 2027) publicar **solo la historia**, en su versión rápida. El reel queda terminado y sin publicar |
| Objetivo | Que alguien juegue, busque su número y se lo cuente a otra persona |
| Persona y momento | Quien mira el celular entre el 31 de diciembre y los primeros días de enero |
| Marca | Crispeta dorada de siempre (las dos crispetas de la foto que entregó Gabriella). La de gorra morada y la del parche, sin cambios, en el deseo 7 |
| Presencia de producto | La crispeta es el juego. No se vende nada ni hay precios |

## Idea

Una costumbre que todos conocen, las doce uvas, cambia de protagonista. Las uvas revientan como maíz y cada una se vuelve la hora de un reloj. El reloj se vuelve un juego: haces una captura y te toca un número. El número abre un deseo.

**Diferencia con lo anterior.** El reel 07 ya mostró un reloj de crispetas durante un momento. Aquí el reloj es abierto, tiene engranajes, números y luz por porciones, y es el escenario completo. No hay narrador, bola, diccionario ni mundos sobre la crispeta. El 10 emociona; este se juega.

**De las referencias**: se tomaron el racimo, el reloj a medianoche, la noche de Cali, el medallón y la tarjeta crema. Se cambiaron el tratamiento pintado, los marcos recargados, las crispetas genéricas y el óvalo con rayos. El medallón de la historia es el mismo reloj: la crispeta marca el puesto de tu número.

## Escenas

| Segundo | Qué pasa | Texto |
|---|---|---|
| 0–2,1 | 11:59:52. El racimo se mece, el reloj late y la uva de la punta no se aguanta | ¿Y si en vez de uvas…? |
| 2,1–4,8 | Pop. La cámara entra al reloj y las uvas revientan una por una. La crispeta 12 aterriza a medianoche. La ciudad se prende en doce ondas | Las 12 crispetas de la buena suerte |
| 4,8–8 | El juego: 12 números × 4 cuadros × 2 vueltas | Haz una captura. ¿Qué número te tocó? |
| 8–10,7 | La crispeta 12 sale. El reloj se abre, vuelve y la deja hecha uva | Tu deseo te espera en nuestras historias / Busca tu número en la descripción |

La historia hace 180 cambios en seco, de 2 cuadros cada uno, en orden revuelto.

## Decisiones

- **Música a 112,5 ppm**: un pulso dura 16 cuadros exactos, y así cada número cae en un cuarto de pulso con 4 cuadros. Por eso dura 10,7 s y no 10.
- **Cada número tiene una nota.** Suena al aterrizar, al encenderse en el reel y al aparecer su deseo en la historia.
- **La cuenta regresiva es real**: el segundero cuenta ocho pulsos, aunque cada pulso dura medio segundo.
- **Las doce posiciones son geometría**: 30° exactos. Nada sale de una ilustración generada.
- **Portada mostaza**: no repite el color de ninguna vecina. Es una portada aparte, no un cuadro del reel.
- No se dice que las doce uvas sean de origen colombiano: es una costumbre heredada de España. El juego no promete suerte; la ofrece como deseo.

## Versión 2 de la historia (1 ene 2027)

La primera mostraba dos deseos por segundo y en orden. Gabriella la encontró predecible: se alcanzaba a leer cada opción y a escoger dónde poner el dedo. Ahora:

- **15 deseos por segundo.** Solo se lee al pausar. Dos cuadros por deseo, y no uno, para que la pausa caiga en una tarjeta nítida.
- **Orden revuelto**, distinto en cada tanda. Cada deseo sale 15 veces y no vuelve antes de otros cuatro.
- **Sin gesto en el dibujo**: cada cuadro es una tarjeta completa y quieta.
- **Sonido de ruleta**: un clic por deseo, y música a 150 ppm para que 6 deseos quepan exactos en un pulso. Las doce notas por número quedan solo en el reel.
- **Parpadeo**: el medallón, que ocupa cerca del 13 % de la pantalla, da unos 6 destellos por segundo. Supera el límite estricto de WCAG 2.3.1 (3 por segundo en un área grande). El resto de la pantalla queda fijo.

## Las siete preguntas (hipótesis)

1. Detenerse: una pregunta a medias y una uva a punto de explotar.
2. Seguir: faltan ocho segundos para las doce.
3. Llegar al final: falta saber qué número te tocó y qué significa.
4. Volver a verla: repetir la captura si no te gustó el número.
5. Compartirla: mandar tu número y preguntar el del otro.
6. Recordar a Macondo: las uvas que se volvieron crispetas.
7. Antojo: doce crispetas doradas y un pop por cada una.

## Verificación

Medido en los MP4 finales con `verificar.py`, y repetido con una copia recomprimida a 720p y 2,5 Mbps para imitar a Instagram.

| Revisión | Resultado |
|---|---|
| Formato | 1080 × 1920, 30 fps, H.264 y AAC. Reel 320 cuadros; historia 360 cuadros y 12 s exactos. Sin errores al decodificar |
| Número correcto en cada cuadro del juego | 96 de 96 |
| Oportunidad de cada número | 8 cuadros cada uno, iguales |
| Deseo correcto en cada cuadro de la historia | 360 de 360, 30 por deseo. Ninguno vacío ni mezclado. Igual a 2,5 y a 1,5 Mbps |
| Cambio de brillo de la pantalla entre cuadros del juego | 0,8 % como máximo |
| Pops y campanada frente a la imagen | 1 ms o menos en la pista de efectos |
| Volumen | −14 LUFS en las tres piezas |
| Textos | Ortografía y correspondencia de los doce deseos revisadas contra el brief, la historia y la descripción |
| Zona segura | Textos del reel entre y 250 y 600. En la historia, entre y 190 y 1710 |

**No se pudo comprobar**: cómo suena (se midió, nadie lo ha escuchado) y cómo se comporta dentro de Instagram en un teléfono. Las capturas del iPhone y de Android pueden incluir los botones de la aplicación.

## Música, efectos y derechos

Composición original, sin voz. Instrumentos VSCO 2 CE (CC0). Pops, pestillo y destellos: SFX Kit by Wyzowl (CC0). Tic tac, campana y maraca: síntesis propia. El cierre lleva la firma propuesta en D7 (re, sol, si y destello).

## Aprendizajes

| Descubrimiento | Clase | Dónde quedó |
|---|---|---|
| Una costumbre conocida se vuelve propia si el producto ocupa el lugar del objeto original y cumple la misma función | B | H5 |
| Para un juego de captura: cambio en seco, un solo número grande, igual cantidad de cuadros para todos y tempo que dé cuadros enteros | B | H5 |
| Las historias de pausa funcionan técnicamente si solo cambia el centro y se fuerza un cuadro completo en cada cambio | B | H5 |
| El número conecta reel, historia y descripción, y la descripción sigue sirviendo cuando la historia expira | B | H5 |
| Una foto repetida doce veces se nota menos con dos tomas, ángulos propios y espejo | B | H5 |
| En una historia de pausa, si se alcanza a leer, se puede escoger y se acaba la sorpresa. Corrección de Gabriella: que pase rápido y se lea solo al pausar | A, para este formato | D12, H5 |
| Las crispetas de la suerte como formato | D | D12 |

## Pendiente

- Gabriella: escuchar y aprobar la historia rápida, y confirmar que la crispeta de la foto es Delipop.
- Después de publicar: respuestas a la historia, compartidos y toques hacia atrás.
