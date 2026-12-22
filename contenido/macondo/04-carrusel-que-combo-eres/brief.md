# Post 3 del feed · Carrusel "¿Qué combo eres esta Navidad?"

Antes de empezar, lee el cerebro maestro, `docs/marca/CEREBRO_MACONDO_SNACKS.md`. Este brief manda sobre el plan viejo de 9 posts.

## Por qué existe este post

Los dos primeros posts contaron la marca. Este le habla **a la persona que compra**: cada lámina es alguien que se reconoce ("ese soy yo", "ese es mi primo") y su combo. La meta es que lo **compartan y lo guarden**, y que entren al link a pedir.

Para quién es (en orden de importancia):
1. **El que lleva algo a la novena o al plan** (18–35 años, Cali): quiere quedar bien sin esfuerzo → Combo Parche.
2. **El del antojo de la semana**: oficina, lonchera, sofá → Combo Lunch.
3. **El que tiene familia o amigos en otra ciudad** y quiere mandarles algo en Navidad → Combo Parche con envío gratis a Bogotá, Medellín y Barranquilla.

## Formato

- Carrusel de **6 láminas**, **1080 × 1350 px** (4:5), PNG.
- Guarda todo en `contenido/macondo/04-carrusel-que-combo-eres/` (láminas `01.png` … `06.png` y una hoja de contacto `revision.png` con las 6 juntas).
- Estilo **"Macondo mágico"** del cerebro, con el kit de `contenido/macondo/kit-ilustracion/`: plano con 2–3 tonos, sin contornos negros, grano, luz cálida, un elemento mágico por lámina.
- **Fondo dominante crema** (#FFF4E2). Cada lámina de personaje lleva un acento del color de su empaque. Ver la tabla.
- Tipografía de la marca: Fraunces para titulares (grandes y contundentes), Pinyon Script para una palabra de acento, DM Sans para textos pequeños. Las fuentes están en `web/v2/fuentes/`.
- **Empaques reales** en `web/v2/img/`: `empaque-queso-cheddar.webp`, `empaque-dulces-y-saladas.webp`, `empaque-sal-marina.webp`, `empaque-de-pelicula.webp`. Se integran con la misma luz, con sombra suave y con los sellos intactos.
- La protagonista es **la de gorra morada** (`web/v2/js/personajes.js`, `MKP.personaje`), que reacciona en cada lámina: guiño, pulgar arriba, brazos arriba.

## Textos exactos (no cambiar palabras)

| # | Acento | Titular (Fraunces, grande) | Texto pequeño | Visual |
|---|---|---|---|---|
| 1 | Crema + los 4 colores | ¿Qué **combo** eres esta Navidad? | Desliza y encuéntrate → | Los 4 empaques en abanico, la de gorra morada al frente señalando hacia la derecha y crispetas flotando. |
| 2 | Naranja (cheddar) | El que dice "solo una" y se come **seis**. | **Combo Lunch** · 6 crispetas · Envío gratis en Cali. Para la oficina, la lonchera o el sofá. | Un escritorio u oficina ilustrado; seis crispetas en fila "desapareciendo" una por una; empaque de Queso cheddar. Sello "6" grande. |
| 3 | Morado (Dulces & Saladas) | El que siempre llega a la **novena** con algo. | **Combo Parche** · 13 crispetas · Envío gratis a Cali, Bogotá, Medellín y Barranquilla. | Mesa de novena con velitas y luces navideñas; la gente no aparece, solo la mesa; crispetas flotando sobre la mesa; empaque Dulces & Saladas. Sello "13". |
| 4 | Azul (Sal marina) | El que está **lejos** y manda antojo a casa. | **Combo Parche** con envío gratis a Bogotá, Medellín y Barranquilla. Un regalo que sí se comen. | Un mapa ilustrado de Colombia con una línea punteada que sale de Cali hacia Bogotá, Medellín y Barranquilla; un empaque de Sal marina "volando" con alas de mariposa amarilla. |
| 5 | Negro + mantequilla (De película) | Y los sabores… los **escoges tú**. | Dulces & Saladas · Queso cheddar · Sal marina · De película | Los 4 empaques en fila, como en la cartelera de un cine, con luces de marquesina. |
| 6 | Crema | Arma tu combo en **1 minuto**. | 1. Entra al link del perfil · 2. Elige tu combo y tus sabores · 3. Te lleva a WhatsApp con tu pedido listo. Abajo, en grande: **macondosnacks.pages.dev**. Firma: "Magia sí. Cuento no." + logo Macondo pequeño. | La de gorra morada con el pulgar arriba al lado de un celular ilustrado con el botón verde de WhatsApp (logo real en `web/v2/img/whatsapp.png`). |

En cada lámina, la palabra en negrita del titular va en Pinyon Script, en rojo (#E1402B) sobre los fondos claros o en amarillo (#FFC93C) sobre los oscuros.

## Reglas que no se rompen

- **Sin precios.** Sí se dice el número de crispetas y el envío gratis.
- No decir "distribuidores". No decir "saludable".
- No mostrar personas reales (ni manos con cara). Las escenas muestran lugares y objetos.
- No editar ni tapar los sellos de los empaques. El logo Delipop sí se ve.
- Solo 4 sabores: Dulce de caramelo no se vende por ahora.

## Estándar de calidad

El nivel mínimo es el carrusel del post 1: capas y profundidad, luz que une la escena, crispetas variadas (nunca la misma forma repetida), jerarquía clara de texto. El titular se tiene que leer en el celular sin hacer zoom (mínimo 80 px de alto). Si una lámina se ve más pobre que el post 1, no está lista.

Antes de entregar, revisa `revision.png` a tamaño celular y corrige textos cortados, empaques tapados o crispetas que tapen palabras.

## Descripción sugerida (para publicar)

¿Cuál eres tú? 👀 Cuéntanos en los comentarios: ¿Lunch o Parche?

🍿 Combo Lunch: 6 crispetas, envío gratis en Cali.
🎉 Combo Parche: 13 crispetas, envío gratis a Cali, Bogotá, Medellín y Barranquilla.

Tú escoges los sabores: Dulces & Saladas, Queso cheddar, Sal marina o De película.

📲 Entra al link de nuestro perfil, arma tu combo y te llega el pedido listo por WhatsApp.

👉 Mándaselo a quien siempre llega a la novena con las manos vacías.

Magia sí. Cuento no. ✨

#CrispetasDelipop #NovenaDeAguinaldos #RegalosDeNavidad #CaliColombia
