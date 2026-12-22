# Post 4 del feed · Carrusel "El diccionario no oficial de la Navidad colombiana"

**Estado: piezas producidas (22 dic 2026), pendientes de aprobación. No está aprobado ni publicado.** Lo aprueba Gabriella.

Antes de empezar, lee el cerebro maestro, `docs/marca/CEREBRO_MACONDO_SNACKS.md`, sobre todo A6 (reglas), A7 (pandilla), A8 (estilo visual), C5 (dirección de arte), C13 (control de calidad) y D1 (este concepto). Si algo de este brief choca con el cerebro, manda el cerebro y lo anotas en tu entrega.

## Por qué existe este post

Es el **primer post de la nueva etapa** ("La vida entre crispetas"). Los tres anteriores presentaron la marca y los combos. Este no vende: entretiene. La meta es que alguien se reconozca ("¡eso dice mi tía!"), lo **mande a su familia o a su grupo** y **comente la frase de su casa**.

| Campo | Valor |
|---|---|
| Universo | Colombia cotidiana × comedia cotidiana |
| Persona y momento | El anfitrión y el comprador familiar, en las visitas y despedidas de diciembre |
| Observación humana | En diciembre decimos una cosa y todos entendemos otra |
| Emoción | Complicidad, nostalgia con risa |
| Objetivo y métrica | Envíos ÷ alcance y comentarios con frases nuevas |
| Nivel de Delipop | 2–3: aparece solo en la lámina 5, con una función real en el chiste |
| Diferencia con lo anterior | Antes hablábamos del producto y los combos; ahora de la vida de la gente. Sin combos, sin envíos, sin precios |
| Publicación ideal | 22 o 23 de diciembre (antes de Nochebuena) |

## Moodboard

`moodboard/moodboard-chatgpt.png` es un moodboard conceptual hecho con ChatGPT. **Es una referencia de ideas, no una pieza para copiar.** No uses sus píxeles: todo se redibuja en vector con el kit, al nivel del post 1. Abajo está qué se toma y qué se corrige.

### Lo que sí tomamos del moodboard

1. **El libro abierto como marco del carrusel.** Abre en la lámina 1 y cierra en la 6. Así el carrusel empieza y termina en el mismo diccionario.
2. **La guirnalda de luces como hilo conductor.** Cruza todas las láminas (`MK.guirnalda()` del kit). **Debe sentirse continua al deslizar**: sale por el borde derecho de una lámina a la misma altura a la que entra por el borde izquierdo de la siguiente. Anota esas alturas en `carrusel.html` para que coincidan.
3. **Un objeto protagonista por frase**, con un toque mágico (flota o brilla). Es el único elemento imposible de la lámina:
   - regalo (no traigas nada)
   - llaves (ya vamos llegando)
   - foto instantánea con reloj (la fotico)
   - empaque real (dame una crispeta)
   - lápiz (nos faltó una)
4. **Cali de noche, colonial y tropical.** Casas de San Antonio con teja de barro (`MK.casaColonial()`), buganvilias magenta, palmas (`MK.palma()`), cerros con las Tres Cruces (`MK.tresCruces()`), torre de iglesia (`MK.capillaSanAntonio()`), ventanas encendidas y faroles. Es nostalgia tropical, no postal turística.
5. **El portón colonial azul abierto** de la lámina 2: el umbral por donde llegan las visitas.
6. **La tipografía protagonista.**
   - La frase va entre comillas « » en Fraunces grande.
   - La traducción va en un texto pequeño debajo.
   - Una palabra de acento va en Pinyon Script amarillo.
   - Un trazo de pincel amarillo subraya la frase.
7. **La de gorra morada** asomada detrás del libro (lámina 1) y disfrutando sus crispetas (lámina 5).
8. **Ritmo de fondos oscuro/claro** y **textura de impresión** con grano.

### Lo que corregimos (obligatorio)

1. **Lámina 5: el empaque del moodboard es inventado** (una bolsa morada genérica). Debe ser el **empaque real de Dulces & Saladas**: `web/v2/img/empaque-dulces-y-saladas.webp`.
   - Logo, textos y sellos de advertencia intactos y visibles. Va integrado con la misma luz y una sombra suave.
   - La crispeta personaje va **al lado** del empaque, sacando crispetas o abrazándolo sin tapar sellos ni logo.
   - Al empaque nunca se le dibujan ojos, brazos ni boca.
2. **Lámina 4: el fondo lila no está en la paleta.** Usa **crema #FFF4E2**.
3. **Cali no se repite igual.** El moodboard pone el mismo horizonte en las láminas 1, 3, 4 y 6. Cambia el punto de vista en cada una:
   - Lámina 1: horizonte amplio con los cerros.
   - Lámina 3: calle cercana de San Antonio.
   - Lámina 4: el corredor dentro de la foto.
   - Lámina 6: el horizonte lejano y pequeño, desde la otra página del libro.
4. **Sin aspecto de IA.** Nada de letras deformadas, brillos plásticos, simetría perfecta, crispetas idénticas repetidas ni resplandor genérico.
5. **Personajes del kit**: `MKP.personaje(...)` de `kit-ilustracion/personajes/personajes.js` (o `web/v2/js/personajes.js`), la misma forma base del reel del cheddar y del post 3. Gorra y tenis morados, nunca rojos.
6. **Respeto**: las cruces y la iglesia son paisaje, nunca parte del chiste.

## Formato y entrega

- Carrusel de **6 láminas, 1080 × 1350 px (4:5)**.
- Todo va en esta carpeta, `contenido/macondo/05-carrusel-diccionario-navidad/`, con la misma estructura del post 3:
  - `carrusel.html` (fuente) y `render.js`
  - `revision.png`: hoja de contacto con las 6 juntas y la guirnalda alineada
  - `final/instagram/macondo-diccionario-navidad-1.png` … `6.png` (1080 × 1350, sRGB)
  - `final/alta-resolucion/` (2160 × 2700)
  - `final/instagram/descripcion.txt`
- **Acabado**: puedes reutilizar `pintar.py` y `exportar-instagram.py` del post 3 (`04-carrusel-que-combo-eres/`). El acabado pintado nunca toca los textos ni el empaque real: se pegan nítidos al final.
- **Tipografías**: Fraunces, Pinyon Script y DM Sans, en `web/v2/fuentes/` o `kit-ilustracion/fuentes/`.
- **Paleta**:
  - Fondos: azul medianoche (el azul noche del kit, `MK.P`), crema #FFF4E2 y morado de Dulces & Saladas.
  - Acentos: amarillo mantequilla/#FFC93C y tinta oscura.
  - Nada de rojo y verde navideños: la Navidad se cuenta con luces, velas y objetos.

## Textos exactos (no cambiar palabras ni signos)

| # | Fondo | Titular (Fraunces, grande) | Texto pequeño | Objeto y escena |
|---|---|---|---|---|
| 1 | Azul medianoche | El diccionario no oficial de la **Navidad** *colombiana* | (sin texto pequeño) | Libro abierto grande abajo. Del libro sale, como si brotara de las páginas, Cali de noche en horizonte amplio (cerros, Tres Cruces, casas de teja, torre, palmas, buganvilias). La de gorra morada se asoma por encima del libro, sonriendo. Crispetas flotando como estrellas. Guirnalda que sale por la derecha. "colombiana" en Pinyon Script amarillo con subrayado de pincel |
| 2 | Crema | «No traigas nada» | Traducción: trae algo. | Fachada colonial con portón azul abierto. Por el portón se ve la noche; un regalo envuelto en morado con moño amarillo flota saliendo, con un brillo. Matera de talavera azul con una planta, buganvilia en la esquina. Guirnalda continua |
| 3 | Azul medianoche | «Ya vamos llegando» | Todavía estamos buscando las llaves. | Unas llaves doradas grandes flotando en primer plano. Calle cercana de San Antonio: casas de teja, balcón, ventanas encendidas, palmas y cerro al fondo. Guirnalda continua |
| 4 | Crema | «Nos tomamos la fotico y nos vamos» | Falta una hora de despedida en la puerta. | Una foto instantánea ligeramente inclinada; dentro, un corredor colonial de arcos con faroles que se repite hacia el fondo (la despedida que no termina). Al lado, un reloj dorado que marca una hora más tarde. Buganvilias. Guirnalda continua |
| 5 | Morado | «Dame una crispeta» | Déjame la bolsa acá un momentico. | **Empaque real de Dulces & Saladas** en primer plano, desbordando crispetas. La de gorra morada al lado, feliz, abrazando el empaque sin taparle sellos ni logo, con un paso de "ya me lo llevo". Crispetas saltando. Guirnalda continua |
| 6 | Azul medianoche | Nos faltó **una**. | ¿Qué frase de tu familia debería estar en este diccionario? | El mismo libro abierto de la lámina 1, ahora con una página en blanco. Un lápiz amarillo grande escribiendo (con brillo en la punta). Horizonte lejano y pequeño de Cali. La guirnalda termina aquí: entra por la izquierda y se apoya en el libro |

- La palabra en negrita del titular va en Pinyon Script amarillo #FFC93C sobre fondos oscuros. Sobre crema, la frase va en tinta oscura y el subrayado de pincel en amarillo.
- La lámina 1 lleva "colombiana" en Pinyon Script.
- **Sin logo de Macondo, sin web y sin precios** en ninguna lámina. Es un post de entretenimiento: el cierre es la pregunta.
- El titular se tiene que leer en el celular sin zoom (mínimo 80 px de alto en la lámina de 1080). Los textos van siempre por delante de casas y monumentos.

## Estándar de calidad

El nivel mínimo es el carrusel del post 1 (`02-carrusel-volvimos/version-b/`):
- capas y profundidad;
- luz cálida que une cada escena;
- crispetas variadas (nunca la misma forma repetida);
- jerarquía clara de texto.

Si una lámina se ve más pobre que el post 1 o que el moodboard, no está lista.

Antes de entregar, revisa `revision.png` a tamaño de celular y comprueba:

- [ ] La guirnalda continúa de una lámina a otra sin saltos.
- [ ] Ningún texto está cortado, deformado ni tapado.
- [ ] El empaque de la lámina 5 es el real, con sellos intactos.
- [ ] Hay un solo elemento mágico por lámina.
- [ ] Cali no se repite igual en dos láminas.
- [ ] Sin personas reales, sin precios, sin "distribuidores", sin rojo y verde.
- [ ] Ningún rastro de aspecto de IA (señales del cerebro, C5).
- [ ] Junto al post 3 (crema) en el feed, la portada azul medianoche se distingue.

## Descripción sugerida (borrador para que Gabriella la apruebe)

```
En diciembre decimos una cosa y todos entendemos otra 🎄

Desliza y dinos cuál te ha tocado traducir este año 👀

Nos faltó una: déjanos en los comentarios la frase de tu familia que debería estar en este diccionario 📖✨
```

Opcional, si Gabriella quiere una puerta suave a la compra (nivel 3, sin precio): agregar al final "Y si eres de los que sí traen algo, ya sabes dónde encontrarnos: link del perfil 🍿".

## Después de publicar

Anotar en el cerebro (H1): fecha, enlace, versión final y resultado a 7 días (envíos ÷ alcance, guardados, comentarios con frases). Las frases que manden en los comentarios van a H4 (voz del consumidor, sin nombres) y pueden alimentar una segunda parte.
