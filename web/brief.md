# Brief · Página web de Macondo Snacks · Etapa 1 (urgente)

Antes de empezar, lee el cerebro maestro, `docs/marca/CEREBRO_MACONDO_SNACKS.md`: concepto, estilo "Macondo mágico", sistema de color, personajes, estándar de calidad y cuidados con los mensajes. Usa el kit de `contenido/macondo/kit-ilustracion/`.

## Objetivo

Una página **súper interactiva, divertida y con datos chéveres**, muy de la marca, que hace dos cosas:

1. **Vender los 3 packs** con un botón que abre WhatsApp con el pedido ya escrito.
2. **Explicarle el cambio a los seguidores viejos**: la cuenta de Instagram era de Papas Wapas y ahora es Macondo Snacks.

Casi todos llegan desde Instagram, en el celular: **se diseña primero para celular** (360–430 px de ancho) y luego se adapta a computador.

**Fecha: lo antes posible (hoy o mañana).** La etapa 1 es lo mínimo para empezar a vender, pero con calidad de marca: no un borrador.

## Datos

- **WhatsApp de pedidos**: +57 311 889 7559 → enlace `https://wa.me/573118897559?text=...` (en el celular abre la app; en computador, WhatsApp Web).
- **Instagram**: @macondosnacks.co (déjalo en una variable de configuración por si el usuario cambia).
- **Los 3 packs** (precios en una variable de configuración, para cambiarlos fácil):

| Pack | Crispetas | Para | Precio | Sale a (por crispeta) | Ahorro frente a sueltas a $3.500 |
|---|---|---|---|---|---|
| Combo Lunch | 7 | La semana, la lonchera, la oficina | **$21.900** | $3.129 | $2.600 |
| Combo Parche | 12 | El plan con amigos, la película | **$35.900** | $2.992 | $6.100 |
| Combo Fiesta | 19 | La reunión, la novena, la fiesta | **$53.900** | $2.837 | $12.600 |

  - Muestra el precio del pack bien grande y, debajo, "sale a $X por crispeta".
  - **El ahorro ("Ahorras $X") va detrás de una opción de configuración `mostrarAhorro`, apagada por defecto.** Solo se enciende si Gabriella confirma que de verdad vende crispetas sueltas a $3.500; si no, no se muestra (un precio de referencia que no existe se ve engañoso).
  - El costo del envío no está incluido: se confirma por WhatsApp.

- **Sabores** (color de su empaque): Dulces & Saladas (morado), Queso cheddar (naranja), Sal marina (azul), De película (negro y mantequilla), Dulce de caramelo (amarillo mostaza).
- **La web sí muestra precios** (decisión del 1 dic). En las publicaciones de Instagram siguen sin precios.

## Secciones de la etapa 1

1. **Portada**
   - Crispetas cayendo que **explotan o rebotan al tocarlas** (interacción ligera y fluida).
   - Titular grande: **"Magia sí. Cuento no."** · Subtítulo: *"Crispetas Delipop a domicilio en Cali."*
   - Botón: **"Ver los packs"** (baja a los packs).
   - Si la ficha de la de gorra morada ya está aprobada (`contenido/macondo/03-reel-queso-cheddar/personaje-protagonista.png` o el kit), úsala saludando; si no, crispetas y el empaque de Dulces & Saladas.

2. **"¿Venías por las papas?"** (para los seguidores viejos)
   - Texto, cálido y corto: *"Esta cuenta era Papas Wapas. Ahora somos Macondo Snacks: la casa de las crispetas Delipop. Y las papas Wapas vuelven pronto."*
   - Que se sienta como una buena noticia, no como una disculpa. Puede ser un bloque con una papa ilustrada que "le pasa la posta" a una crispeta.

3. **Los 3 packs** (el corazón de la página)
   - Una tarjeta por pack: nombre, número de crispetas, para qué plan, precio.
   - **Elige tus sabores (opcional)**: chips de los 5 sabores para tocar; lo elegido se agrega al mensaje de WhatsApp. Si no elige, el pedido dice "surtido".
   - Botón grande en cada tarjeta: **"Pedir por WhatsApp"**. Mensaje prellenado, por ejemplo:
     `Hola Macondo 👋 Quiero el Combo Parche (12 crispetas). Sabores: Queso cheddar, Dulces & Saladas. ¿Me ayudan con el pedido?`
   - El pack del medio (Parche) puede ir destacado como "el más pedido" **solo si es verdad**; si no, sin etiqueta.

4. **Los sabores**
   - Las 5 crispetas, cada una con el color de su empaque y una línea corta. Al tocar una, se ve su empaque (con los sellos intactos) y un dato.
   - Textos solo del catálogo: Queso cheddar "con queso cheddar rojo, sin colorantes ni sabores artificiales"; De película "con mantequilla de verdad"; Dulces & Saladas "las primeras dulces y saladas del país, hace 10 años"; Sal marina; Dulce de caramelo. Si falta un dato, no lo inventes.

5. **Sin cuento** (datos chéveres)
   - 3 o 4 datos grandes y animados al entrar en pantalla: *10 años* siendo pioneras del dulce y sal · *Ollas pequeñas*, recetas tradicionales · *Cheddar rojo y mantequilla de verdad* · *Sin tartrazina ni glutamato monosódico*.
   - Nada de "saludable" ni de "el mejor".

6. **Cómo funciona**
   - 3 pasos: *Elige tu pack* → *Escríbenos por WhatsApp* → *Te llega*.
   - *"Domicilio en Cali y envíos a otras ciudades. El costo del envío te lo confirmamos por WhatsApp."*

7. **Pie de página**
   - Instagram, WhatsApp, firma pequeña de Macondo Tropical Foods.
   - **Botón flotante de WhatsApp** visible siempre en el celular.

**Etapa 2 (después, no ahora):** los mundos de cada sabor al hacer scroll, el villano "el cuento" y el quiz "¿Qué crispeta eres?" para compartir en historias.

## Diseño

- Estilo "Macondo mágico": ilustración plana con volumen suave, grano, luz cálida, sin contornos negros. Tipografías del kit (serif contundente + manuscrita roja). Letras grandes.
- Fondo crema como base y el color de cada sabor donde aparece ese sabor.
- Animaciones suaves y rápidas; respeta `prefers-reduced-motion`.
- Botones grandes y fáciles de tocar con el pulgar.
- Los empaques aparecen tal cual, con sus sellos de advertencia. No se editan.
- Sin personas reales.

## Técnica

- Sitio estático: HTML, CSS y JavaScript, sin dependencias pesadas. Carpeta `web/`, con `web/index.html` como entrada, lista para publicar en Vercel o Netlify sin configuración.
- Carga rápida en datos móviles: imágenes optimizadas (WebP), peso total de la primera carga lo más bajo posible.
- Etiquetas para compartir el enlace: título, descripción, imagen de vista previa (Open Graph) para que el enlace se vea bonito en WhatsApp e Instagram, y favicon.
- No se recogen datos personales ni se usan cookies de seguimiento por ahora.
- Accesible: textos alternativos, contraste suficiente, se puede navegar con teclado.

## Control de calidad antes de entregar

- Revísala en 360, 390 y 430 px de ancho y en computador.
- Prueba cada botón de WhatsApp: el número y el mensaje tienen que salir bien.
- Compárala con el carrusel del post 1: si se ve más pobre, no está lista.
- Guarda todo en `web/`, súbelo al repositorio y muéstrame capturas en celular.
