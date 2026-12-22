# Voces: guion de grabación y prompts

**Las voces que suenan hoy en la prueba son guías provisionales, no locuciones definitivas.** Salieron del plan gratuito de ElevenLabs: son voces de catálogo sin acento colombiano y sin licencia comercial. Sirven para montar y juzgar el ritmo. No se publican, y por eso sus audios no se guardan en este repositorio.

Hay dos caminos para la versión final, y se pueden mezclar:

1. **ElevenLabs con plan de pago** (licencia comercial y voces colombianas por API). Con el plan activo: `python3 voz/generar.py definitivas`. Para probar otra toma de una línea: `--solo 03-narrador --toma 2`. Para la otra voz candidata: `--alternativa`.
2. **Grabaciones propias.** Una nota de voz del celular en un cuarto callado sirve, sobre todo para la familia. Se deja en `voz/definitivas/` con el nombre de la línea (`02-tia.m4a`, `06-primo.wav`…). Quien preste la voz debe dar su permiso por escrito; ese permiso no se sube a este repositorio.

Después: `python3 sonido/montar.py && node render.js`. La música, los efectos, los textos y los gestos se reacomodan solos a la nueva interpretación.

## Quién habla

| Papel | Cómo suena | Voz candidata | Alternativa |
|---|---|---|---|
| Narrador omnisciente | Narrador omnisciente: colombiano, adulto, algo grave, elegante, irónico sin guiñar el ojo. Un investigador que documenta algo importantísimo. | Carlos - Colombian Spanish Narrator | Mauricio - Warm and Grounded |
| La tía que invita | La tía que invita. Cálida, 50 años, sin caricatura. | Claudia Isabel - Warm Colombian Narrator | Luisa - Warm and Chatty |
| La prima de la nota de voz | La prima de la nota de voz. Habla caminando y miente con toda tranquilidad. | Lina - Colombian Warm & Confident | Yuli - Warm, Natural |
| El que grita desde el cuarto del fondo | El que grita desde el cuarto del fondo. Adulto. | Robert - Colombian, Paisa | Andres Orozco - Chill |
| La voz inocente | La voz inocente: dulce y pequeña, pero adulta. Nunca infantil. | Marcela - Tender and Inviting | Lina - Colombian Warm & Confident |

Evitar en todas: tono de comercial, voz de niño, acento exagerado, risas puestas. El chiste es que hablan en serio.

## Líneas

El tiempo es el del montaje actual con las guías; cambia con las voces finales. Entre corchetes van las indicaciones para el modelo `eleven_v3`, no se leen.

| Línea | Entra | Texto con indicación |
|---|---|---|
| `01-narrador` | 0.2 s | [thoughtful] En Colombia, en diciembre… las palabras cambian de significado. |
| `02-tia` | 4.4 s | [warmly] Ay, mi amor, no traigas nada. |
| `03-narrador` | 6.6 s | [deadpan] Traducción… [pause] trae algo. |
| `04-prima` | 9.6 s | [casually] Sí, sí, ya vamos llegando. |
| `05-narrador` | 11.2 s | [deadpan] Todavía están buscando las llaves. |
| `06-primo` | 13.1 s | [shouting] ¡Maaaa! ¿Usted vio las llaves? |
| `07-tia` | 16.9 s | [cheerfully] Bueno, nos tomamos la fotico y nos vamos. |
| `08-narrador` | 20.2 s | [deadpan] Aquí comienza la primera… de siete despedidas. |
| `09a-despedida` | 23.1 s | [cheerfully] ¡Me saludas a tu mamá! |
| `09b-despedida` | 23.4 s | [casually] Avisan cuando lleguen. |
| `09c-despedida` | 23.9 s | [excited] ¡Ay, espera, que falta la del abuelo! |
| `10-crispeta` | 26.2 s | [softly] ¿Me das una crispeta? |
| `11-narrador` | 28.8 s | [thoughtful] En Colombia, la palabra «una»… es una unidad de medida bastante… [pause] flexible. |
| `12-crispeta` | 34.8 s | [softly] ¿Hay más? |
| `13-narrador` | 36.6 s | [warmly] Este diccionario sigue en construcción… |
| `14-narrador` | 38.9 s | [curious] ¿Qué dice tu familia… y qué significa realmente? |

## Notas de dirección

- **03**: «Traducción» se dice como quien lee un acta. Medio segundo de silencio. «Trae algo», sin subir la voz.
- **06**: grito de verdad, a unos metros del micrófono. El montaje ya lo aleja.
- **08**: seriedad de documental. La gracia está en «siete».
- **11**: buscar la palabra antes de decir «flexible», con diplomacia.
- **12**: bajito y sin pena.
- **14**: es una pregunta sincera; no suena a cierre de anuncio.
