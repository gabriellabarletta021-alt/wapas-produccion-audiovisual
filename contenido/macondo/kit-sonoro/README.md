# Kit sonoro de Macondo

Inventario de sonidos y derechos. Desarrolla la propuesta D7 del [cerebro maestro](../../../docs/marca/CEREBRO_MACONDO_SNACKS.md). **La firma y la dirección musical son propuestas, todavía sin aprobar.**

**Regla**: nada entra a una pieza si no está en este inventario con su licencia.

## Firma sonora

Pop de crispeta + tres notas de marimba + destello. Cada archivo dura 0,95 s. Se rehacen con `python3 firma.py`.

| Archivo (`firma/`) | Notas | Para qué |
|---|---|---|
| `firma-macondo.wav` | re, sol, si + destello | Abrir, cerrar, presentar |
| `firma-macondo-remate.wav` | si, re, sol | Caer sobre un remate sin distraer |
| `firma-macondo-pregunta.wav` | fa sostenido, do, re | Quedar abierta e invitar a responder |

Hay un `.mid` de cada una para tocarla con otros instrumentos. En el reel 06 v2 la firma va integrada a la música y su destello dura un poco más que en estos archivos.

## Música

| Pieza | Origen y derechos | Archivos |
|---|---|---|
| Cumbia del reel 06 v1 (sol mayor, 100 ppm) | Original del proyecto. Muestras FluidR3 GM (licencia MIT) | `../06-reel-diccionario-navidad/sonido/` |
| Cumbia cinematográfica del reel 06 v2 (sol mayor, 116 ppm) | Original del proyecto. Muestras FluidR3 GM (licencia MIT). La página final cita «Jingle Bells» (J. Pierpont, 1857), de dominio público, en arreglo propio | `../06-reel-diccionario-navidad/v2/sonido/` (`pistas/musica.wav`, `midi/`) |
| Parranda de la historia «mantén presionado» (150 ppm, 14 s) | Arreglo original del proyecto, `sonido/historia.py`. Muestras FluidR3 GM (licencia MIT). Los mismos dos villancicos de dominio público del reel 07 | `../07-reel-oraculo-nochebuena/sonido/pistas/historia.wav` |
| Parranda navideña del reel 07 (mi menor a sol mayor, 126 ppm) | Arreglo original del proyecto. Muestras FluidR3 GM (licencia MIT). Cita «Carol of the Bells» (M. Leontovich, 1916; solo la melodía) y «Deck the Halls» (galesa, s. XVI), de dominio público | `../07-reel-oraculo-nochebuena/sonido/` (`pistas/musica.wav`, `midi/`) |
| «Una crispeta. Mil universos.», reel 08 (120 ppm, 17 s, sin Navidad) | Original del proyecto. Instrumentos reales grabados: VSCO 2 Community Edition, Versilian Studios, CC0 1.0 (uso comercial libre) | `../08-reel-una-crispeta/sonido/` (`componer.py`, `pistas/musica.wav`) |
| Historias del antojo, pieza 09 (120 ppm, 6 y 7 s) | Original del proyecto, con la melodía del reel 08. Instrumentos VSCO 2 CE, CC0 | `../09-historias-antojo/sonido/componer.py` |
| «Muchas cosas pequeñas», reel 10 (96 ppm, 39 s, re mayor) | Original del proyecto. Orquesta VSCO 2 CE (CC0); piano, bajo y percusión menor FluidR3 GM (MIT) | `../10-reel-ano-nuevo-2027/sonido/` (`componer.py`, `*.mid`) |
| «Las 12 crispetas», pieza 11 (reel 112,5 ppm, 10,7 s; historia 120 ppm, 12 s; sol mayor) | Original del proyecto. Instrumentos VSCO 2 CE, CC0. Cada número del 1 al 12 tiene su nota | `../11-las-12-crispetas/sonido/` (`componer.py`, `pistas/`) |
| «¿Y eso por qué?», reel 12 (112,5 ppm, 34 s, sol menor a sol mayor) | Original del proyecto. Instrumentos VSCO 2 CE, CC0. La pregunta del clarinete tiene cinco notas y puede volver en otros episodios (propuesta) | `../12-reel-por-que-explotan/sonido/` (`componer.py`, `pistas/`) |

### Orquesta de instrumentos reales

`orquesta/` tiene 25 instrumentos grabados (marimba, arpa, cuerdas, maderas, metales y percusión) de VSCO 2 CE, CC0, en la selección del paquete `tiny-orchestra` 0.2.0, también CC0. Licencia y créditos en la misma carpeta. Se toca con `orquesta.py`: `o.nota('marimba', segundo, duración, 'G4', fuerza)`. Suena más natural que FluidR3 y conviene usarla en la música nueva.

## Efectos

| Grupo | Origen y derechos | Archivos |
|---|---|---|
| Página, obturador, madera, papel, plástico, lápiz, pops y destellos | SFX Kit by Wyzowl, CC0 1.0 (uso comercial libre) | `../06-reel-diccionario-navidad/v2/sonido/biblioteca/`, con su licencia |
| Cristal, loza y paso de cámara (reel 07) | Síntesis propia, en `montar.py`. El resto de efectos del reel 07 sale de los dos grupos de esta tabla | `../07-reel-oraculo-nochebuena/sonido/pistas/efectos.wav` (mezclados) |
| Bandera, ráfaga, oleaje, hojas, aleteo (reel 08) | Síntesis propia, en `componer.py`. La oveja y el avión los toca la orquesta (CC0). **Provisionales**: falta que alguien los escuche | `../08-reel-una-crispeta/sonido/efectos-solos.wav` (mezclados) |
| Crujido, bolsa, llaves, bisagra | Síntesis propia, en `montar.py`. **Provisionales**: conviene grabarlos | `../06-reel-diccionario-navidad/v2/sonido/pistas/efectos.wav` (mezclados) |
| Lluvia, vasos, dial, grillos y ciudad, fuegos lejanos, aire (reel 10) | Síntesis propia, en `componer.py`. El resto sale de Wyzowl (CC0). **Provisionales**: falta que alguien los escuche | `../10-reel-ano-nuevo-2027/sonido/componer.py` |
| Tic tac, campana de medianoche y maraca (pieza 11) | Síntesis propia, en `componer.py`. El resto sale de Wyzowl (CC0). **Provisionales**: falta que alguien los escuche | `../11-las-12-crispetas/sonido/pistas/` |
| POP, mordisco, grieta, vapor, fuego, alarma y sombra (reel 12) | Síntesis propia, en `componer.py`. El resto sale de Wyzowl (CC0). Música original. **Provisionales**: falta que alguien los escuche | `../12-reel-por-que-explotan/sonido/componer.py` |

## Ambientes

Sin entradas todavía.

## Voces

| Voz | Papel | Derechos | Estado |
|---|---|---|---|
| Guías del reel 06 v2 | Todos los papeles | Plan gratuito de ElevenLabs: **sin uso comercial** | Solo para montar. No se guardan aquí ni se publican |
| Tomas del reel 06 v2 (Juan Carlos, narrador; Claudia Isabel, tía; Marcela, prima; las demás, por anotar) | Todos | ElevenLabs. **Confirmar que se generaron con un plan de pago** antes de publicar | Montadas en la versión final. No se guardan aquí |
| Tomas del reel 07 | Narrador, tía, prima y primo | Entregadas por Gabriella el 24 dic 2026. **Confirmar que salieron de un plan de pago** | Montadas. No se guardan aquí |
| Toma del reel 10 | Narrador | Entregada por Gabriella el 31 dic 2026 (ElevenLabs). **Confirmar que salió de un plan de pago** | Montada. No se guarda aquí |
| Toma del reel 12 | Narrador | Entregada por Gabriella el 1 ene 2027 (ElevenLabs). **Confirmar que salió de un plan de pago** | Montada. No se guarda aquí |
| Carlos, Colombian Spanish Narrator | Candidata a narrador (D6) | Requiere plan de pago de ElevenLabs | Sin elegir |
| Guía del reel 10 (voz de catálogo «George») | Solo para medir tiempos | Plan gratuito de ElevenLabs: **sin uso comercial** | No se publica ni se guarda aquí |
| Guía del reel 12 (voz de catálogo «George») | Solo para medir tiempos | Plan gratuito de ElevenLabs: **sin uso comercial** | No se publica ni se guarda aquí |
| Grabaciones propias | Familia | Requieren permiso escrito. El permiso no se sube a este repositorio | Sin grabar |

## Por hacer

- Grabar bolsa, mordiscos y llaves reales (instrucciones en `../06-reel-diccionario-navidad/v2/sonido/foley/LEEME.md`).
- Escuchar y aprobar o corregir la firma.
- Una versión de la música sin Navidad: la primera es la del reel 08, por aprobar.
