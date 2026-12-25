# Ficha de producción · El oráculo de Macondo, edición Nochebuena

Reel 07 e historia interactiva. Índice en el [cerebro maestro](../../../docs/marca/CEREBRO_MACONDO_SNACKS.md), H7. Si algo aquí lo contradice, manda el cerebro.

| Campo | Estado al 24 dic 2026 |
|---|---|
| **Producción** | Reel terminado, 26,7 s, con las voces que entregó Gabriella el 24 dic y música nueva. Hay versión sin voces |
| **Aprobación** | Pendiente de Gabriella |
| **Publicación** | No publicado |
| **Resultados** | Sin dato |

## Decisión creativa

- **Concepto**: hay cosas que ni la magia puede evitar. Una bola de cristal predice lo que todos ya sabemos que va a pasar.
- **Objetivo**: identificación, envíos a la familia el mismo 24 y paso a las historias. No vende.
- **Público potencial**: adultos de 20 a 45 años que pasan la noche en familia (C1).
- **Universo**: Colombia cotidiana × comedia cotidiana (C2).
- **Personaje**: la de gorra morada, con un turbante que se pone encima de la gorra. Papel: protagonista y testigo.
- **Producto**: Delipop Dulces & Saladas, una escena. Papel: remate (C18). «Yo no quiero» y la bolsa se vacía.
- **Lo imposible (uno solo)**: la bola.

## Qué cambia frente al diccionario

| | Diccionario (06) | Oráculo (07) |
|---|---|---|
| Estructura | Entradas independientes de un libro | Una sola historia que no se corta: ella quiere abrir su regalo |
| Transición | Pasar la página | Cada objeto se vuelve el siguiente: bola, plato, buñuelo, lupa, corazón, crispeta, reloj, sala, foto, bola |
| Cámara | Láminas con cámara en mano | Entra y sale de los objetos |
| Texto | Arriba, con resaltador | Dentro del plato, gigante detrás de la lupa, partido por la bolsa, caído con dos golpes |
| Humor | Traducir lo que se dice | Adivinar lo inevitable |
| Duración | 51,7 s | 26,7 s |
| Música | Cumbia, 116 ppm, «Jingle Bells» | Parranda, 126 ppm, «Carol of the Bells» y «Deck the Halls» |

El diccionario aparece una vez, cerrado, debajo de la bola: un guiño para quien ya lo vio.

## Cambios al guion y por qué

| Brief | Quedó | Motivo |
|---|---|---|
| «No tengo hambre» | «Yo quiero poquito» | Llegó así en la toma de Gabriella. El plato desbordado lo desmiente mejor |
| «Esta noche, alguien va a decir:» | «Esta noche, alguien dirá…» | Más corto y suena a profecía. El título de la escena ya no tapa el remate |
| «Dame una» / «Yo solo voy a probar» / «Ábrela, que yo no quiero» | «Ábrela, que yo no quiero» | Es la que más se contradice con la bolsa vacía, y no repite la «una» del diccionario |
| La escena del novio con narrador | Solo la tía | La pregunta se entiende sola |
| La foto | Sale con los ojos cerrados y el regalo cerrado | Remate para quien mira dos veces |
| ~15 a 20 s | 26,7 s | Las voces a ritmo natural, los silencios antes de los remates y tres segundos de cierre con la firma y el logo |
| — | El primer cuadro ya trae texto | En la primera versión el video arrancaba con el cielo vacío |

## Dirección artística

- Trazo, cuerpo, ojos, manos, sombras y grano: los mismos archivos del diccionario (`personajes.js`, `kit.js`). No se redibujó nada.
- **Nada más expresivo que el diccionario**: ojos, cejas y bocas ya existentes. Lo único nuevo es que mira más hacia un lado.
- Colores: sala azul cobalto con cortinas y mesa moradas; mantel de barro; noche; amarillo. El rojo es solo del regalo, por pedido de Gabriella para esta pieza.
- Las seis composiciones de referencia se usaron como inspiración. No se copió ni se recortó ninguna.
- Empaque: foto real, sin grano ni viñeta encima. Ninguna crispeta lo tapa.

## Dirección sonora

Parranda navideña a 126 pulsos por minuto, por pedido de Gabriella: festiva y distinta a la del diccionario. Acordeón, trompeta, marimba, clave, tambora y cascabel corrido. Para el misterio, el tema de cuatro notas de «Carol of the Bells» (M. Leontovich, 1916); para la comida y la bolsa, «Deck the Halls» (galesa, s. XVI). Las dos melodías son de dominio público; el arreglo es propio. La música calla antes de cada remate y desaparece cuando ella suelta el lazo: queda el tictac. En el cierre se calla otra vez, suena **sola la firma de Macondo** (D7) con el logo, y un «fa la la» de campanitas despide. −14 LUFS.

## Dificultades y cómo se resolvieron

| Qué pasó | Solución o lección |
|---|---|
| ElevenLabs no deja usar por API las voces elegidas con el plan de esta cuenta | Textos listos para pegar; Gabriella generó las tomas en la web y `voz/cortar.py` las separó |
| Al cortar por silencios se perdía la «Es» de «¡Espérense!»: la p también es un silencio corto | Volver a transcribir la mezcla final y comparar con el guion, palabra por palabra |
| La firma sonaba más bajita que la música del cierre | La música calla alrededor de la firma y el nivel de la firma sube |
| Al alejarse la cámara, dentro de la bola se veían los bordes del dibujo | Los mundos que van dentro de la bola son más anchos que la pantalla |
| Los brazos abrazando la bola se veían como aros | Brazos cortos y manos apoyadas en el vidrio. La posición se calcula con el tamaño de la bola |
| La mano que iba hacia la cinta no se notaba | Brazo dibujado por delante del regalo y mirada hacia ese lado |
| Los buñuelos parecían tener cara triste | La grieta se movió al borde. Revisar que la comida no forme caras |
| La letra de la portada salió distinta a la del reel | La portada usa el mismo ajuste de Fraunces |

## Las siete preguntas (hipótesis, no resultados)

1. **¿Qué detiene?** Una frase a medias sobre Cali de noche que resulta estar dentro de una bola.
2. **¿Qué sostiene?** Qué será el siguiente objeto, y si ella abre el regalo.
3. **¿Qué lleva al final?** El reloj que se acerca a las doce y el grito.
4. **¿Qué invita a repetir?** El final entra a la bola y vuelve al principio. Detalles: el diccionario, los ojos cerrados, la hora del reloj de la sala.
5. **¿Qué invita a compartir?** «¿Y el novio?» y «falta la foto» tienen dueño en cada familia.
6. **¿Qué recuerda a Macondo?** La crispeta, la luz, el papel y las crispetas hechas reloj.
7. **¿Qué da antojo?** El crujido solo, en silencio. Sigue siendo sintético: es lo más débil.

## Historia interactiva

`historia/historia-manten-presionado.mp4` (14 s): dentro de la bola pasan diez predicciones a cinco por segundo. Quien mantiene presionado congela la suya. En la carpeta hay además una imagen de cada predicción, para responder o compartir, y el fondo con la bola vacía.

- «Dieta mañana» quedó como «Vas a decir “mañana empiezo”. Con el plato lleno»: el chiste es el aplazamiento, no el cuerpo ni la comida (A6, C16).
- **Cómo montarla**: subir el video a historias; se le puede agregar encima un sticker de pregunta («¿Qué te salió?»). No lleva sonido.

## Aprendizajes (protocolo I4)

1. **Descubrimos** que un objeto que se transforma en el siguiente reemplaza el corte y sostiene la curiosidad sin mover más al personaje.
2. **Sobre nuestra identidad**: se puede cambiar estructura, cámara y ritmo, y seguir pareciendo Macondo si el trazo no se toca.
3. **Recursos nuevos**: turbante removible, doce objetos (`objetos-oraculo.js`), sala del oráculo, bola con cualquier mundo adentro, reloj de crispetas.
4. **Podría servir después**: la bola como marco para cualquier predicción.
5. **Errores por evitar**: los de la tabla.
6. **Posible serie**: El oráculo de Macondo (D9), sin aprobar.
7. **Se reutiliza**: `motor.js`, `piezas.js`, `sonido/montar.py`.
8. **Por investigar**: ¿la gente mantiene presionado? ¿Se reconocen los villancicos?
9. **Hipótesis**: las tres de H5.
10. **Pasó al cerebro**: A7, A8, C17, D1, D3, D9, E1, E2, G1, H1, H2, H5–H7.

| Descubrimiento | Clase |
|---|---|
| El trazo y la expresividad del diccionario son el límite | A |
| Continuidad no es repetir estructura; referencias que no actualizan el manual; reutilizar desde otra perspectiva; evitar la infantilización; objeto que se transforma | B |
| Historia «mantén presionado», música de villancico en parranda | C |
| El oráculo como serie; colección de objetos mágicos | D |
| Regalo rojo, turbante de oráculo, textos y tiempos | E |
| — (falta publicar) | F |
| Ninguno | G |

## Después de publicar

| Fecha | Enlace | Versión publicada | Ventana | Observado | Posible explicación | Comprobado |
|---|---|---|---|---|---|---|
| — | — | — | — | — | — | — |
