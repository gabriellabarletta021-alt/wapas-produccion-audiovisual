# Primer post · "Volvimos. Y no venimos solos." (versión B ilustrada)

Publicación del **1 de diciembre de 2026**. Carrusel de 6 láminas sobre una Cali ilustrada de noche con lluvia de crispetas, en el estilo "Macondo mágico".

## Para publicar

Todo está en `final/`:

- `lamina-1.png` … `lamina-6.png` (1080 × 1350), en orden.
- `descripcion.txt`: texto del post.
- `tira-completa.png`: la panorámica entera (6480 × 1350), para revisar la continuidad.

## Las láminas

1. **"Volvimos." / "y no venimos solos."**: el sol acaba de ponerse; Cristo Rey iluminado; caen las primeras crispetas.
2. **"Diciembre en Cali tiene sus rituales."**: las Tres Cruces y el alumbrado sobre el río.
3. **"Las novenas, las películas en casa, las reuniones que se alargan…"**: San Antonio con nieve de crispeta en los techos.
4. **"…y ese antojo…"**: La Ermita asentada en la ciudad; la palabra va detrás y la punta de la aguja solo roza la unión entre la "o" y la "j".
5. **"Para los planes que valen la pena."**: el empaque protagonista, con resplandor y crispetas saliendo; logo de Macondo pequeño como firma.
6. **"Tus crispetas favoritas vuelven a estar cerca."** + botón *Lee la descripción 👇* + *Magia sí. Cuento no.*

## Cómo está hecho

- `carrusel-ilustrado.html`: la escena completa, dibujada con el kit de `../../kit-ilustracion/` (`kit.js` y `kit.css`).
- `render.js`: exporta a `final/` → `node render.js` (o `node render.js 1 4` para solo esas láminas).
- Con `carrusel-ilustrado.html?guias` en el navegador se ven las líneas de corte.
- `fotomontaje-descartado/`: la prueba con fotos reales que se descartó (se conserva como referencia).
