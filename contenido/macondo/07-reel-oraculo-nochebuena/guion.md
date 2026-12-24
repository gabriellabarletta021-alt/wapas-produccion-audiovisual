# Guion definitivo · El oráculo de Macondo, edición Nochebuena

Los segundos son los del video exportado (`tiempos.json`). La fuente que mueve todo es `guion.json`. En pantalla se lee exactamente lo que se dice.

| Entra | Quién | Dice (y se lee) | Qué se ve | Cómo se pasa a lo siguiente |
|---|---|---|---|---|
| 0,0 s | Narrador | En Colombia, para predecir el futuro… | Cali de noche, quieta. Una estrella fugaz | La cámara se aleja: todo estaba dentro de la bola de cristal |
| 2,2 s | Narrador | …no hace falta tener poderes. | La adivina nos sostiene la mirada. La mano se le va hacia la cinta del regalo; se da cuenta de que la vimos | La cámara entra a la bola y la bola es un plato |
| 4,1 s | Narrador | Esta noche, alguien dirá: | Un plato vacío |  |
| 5,5 s | Primo | «No tengo hambre» | La frase está escrita dentro del plato. Natilla, hojaldras, manjar y buñuelos la van tapando. Pausa. Y otro buñuelo, despacito | Ese buñuelo se vuelve el aro de la lupa |
| 8,8 s | Tía | ¿Y el novio? | La lupa busca entre las letras; el corazón se cambia de escondite hasta que lo pillan | ¡Pop! El corazón se vuelve crispeta |
| 10,3 s | Prima | «Ábrela, que yo no quiero» | La bolsa. Sale una sola crispeta, crujido, silencio… y se van todas | Las crispetas vuelan y se ordenan como las doce horas |
| 12,7 s | Narrador | Y faltando cinco minutos para las doce… | El reloj llega a las 11:55. Se aleja: es el de la sala. Sin música, solo el tictac, ella suelta el lazo | Los golpes del grito |
| 15,3 s | Tía, desde otro cuarto | ¡Espérense, que falta la foto! | Queda con la tapa en la mano. Mira hacia el grito, nos mira, se arregla y posa | Flash |
| 17,1 s | — | (instantánea: «Nochebuena») | Salió con los ojos cerrados y con el regalo todavía cerrado | La foto cae en la mesa |
| 17,7 s | Narrador | ¿Y a ti qué te espera esta noche? | La adivina acerca la bola; adentro pasan medias, plato, coca, corazón y reloj |  |
| 19,4 s | — | Descúbrelo en nuestras historias | El logo aparece dentro de la bola | La cámara entra a la bola: es el primer cuadro |

## Voces: lo que falta

El video entregado **no lleva voces**. No se reemplazaron con nada. Para grabarlas en la web de ElevenLabs (modelo v3, con plan de pago), con las mismas voces del diccionario:

| Línea | Voz | Texto para pegar |
|---|---|---|
| 01 | Juan Carlos | `[mysteriously] En Colombia, para predecir el futuro… [deadpan] no hace falta tener poderes.` |
| 02 | Juan Carlos | `[mysteriously] Esta noche, alguien dirá…` |
| 03 | La del primo | `[casually] No tengo hambre.` |
| 04 | Claudia Isabel | `[curious] ¿Y el novio?` |
| 05 | Marcela | `[casually] Ábrela, que yo no quiero.` |
| 06 | Juan Carlos | `[whispers] Y faltando cinco minutos para las doce…` |
| 07 | Claudia Isabel | `[shouting] ¡Espérense, que falta la foto!` |
| 08 | Juan Carlos | `[mysteriously] ¿Y a ti… qué te espera esta noche?` |

- **Ritmo**: ágil, sin pausas largas. En total son unos 14 segundos hablados. Las animaciones se vuelven a calcular con la duración real de cada toma.
- **Se puede mandar todo en un solo MP3, en este orden.** `voz/cortar.py` lo separa por los silencios.
- Montarlas: `python3 voz/cortar.py toma.mp3`, `python3 sonido/montar.py`, `node render.js --sonido mezcla.wav --video reel-oraculo-CON-VOCES.mp4`.

## Descripción lista para pegar

> La bola de cristal no falla en Nochebuena. Tampoco tu tía.
>
> Tenemos diez predicciones para esta noche. La tuya está en nuestras historias: mantén presionado y descúbrela.
>
> ¿Cuál se cumple primero en tu casa: la pregunta del novio, la foto o la despedida de 45 minutos?
>
> Magia sí. Cuento no.
>
> #Nochebuena #NavidadColombiana #Cali #HumorColombiano #MacondoSnacks #Delipop #Crispetas
