# Web de Macondo Snacks · Etapa 1

Sitio estático (HTML, CSS y JavaScript, sin dependencias). Entrada: `index.html`. Se publica tal cual en Vercel o Netlify apuntando a esta carpeta `web/`, sin configuración.

## Cambiar datos

Todo está en `js/config.js`:

- `whatsapp` / `whatsappVisible`: número de pedidos.
- `instagram`: usuario sin @.
- `packs`: nombre, crispetas, para qué plan, precio y `destacado` (etiqueta tipo "El más pedido"; déjalo en `null` si no es verdad).
- `mostrarAhorro`: **apagado** (`false`). Muestra "Ahorras $X" frente a `precioSuelta`; solo se enciende si de verdad se venden crispetas sueltas a ese precio.
- `sabores`: nombre, color del empaque, línea corta, dato del catálogo e imagen del empaque (`null` mientras no tengamos la imagen).

## Estructura

- `index.html`, `estilos.css`
- `js/config.js` (datos), `js/kit.js` (copia del kit de ilustración "Macondo mágico"), `js/app.js` (interacción)
- `assets/fuentes/`: Fraunces, DM Sans y Pinyon Script, recortadas al alfabeto latino (≈108 KB en total)
- `assets/img/`: empaques (WebP, sin editar sus sellos) y logo
- `og-imagen.jpg`, `favicon.svg`, `favicon-32.png`, `apple-touch-icon.png`; sus fuentes están en `fuente-imagenes/` (`node fuente-imagenes/exportar.js` con un servidor local en `web/`)

## Pendiente al publicar

- Cuando haya dominio, poner la URL completa en `og:image` (algunas apps no leen rutas relativas) y agregar `og:url`.
- Empaques de Sal marina, De película y Dulce de caramelo: mientras no estén, esos sabores muestran su crispeta en lugar del empaque.

## Probar en local

```bash
cd web && python3 -m http.server 8000
```
