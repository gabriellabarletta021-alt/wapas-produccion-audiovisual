# Carrusel 01 · "Volvimos" (Macondo Tropical Foods)

Primer carrusel de la cuenta, dirección **realismo mágico**: papel crema con grano, letras protagonistas, fotos de producto nítidas, ilustración de trazo limpio, mariposas amarillas, la forma amarilla del logo y crispetas recortadas que cruzan entre láminas.

## Para publicar

Todo está en `final/`:

- `lamina-1.png` … `lamina-6.png`: 1080 × 1350, en orden.
- `descripcion.txt`: texto del post.
- `tira-completa.png`: la panorámica entera, para revisar la continuidad.
- `sistema-visual.png`: guía para los siguientes posts.

## Cómo está hecho

- `carrusel.html`: lienzo panorámico de 6480 × 1350 px que se corta en 6. Los textos, posiciones y tamaños están en el `<style>`. Las crispetas recortadas están en la lista `CRISPETAS` del script (archivo, posición, tamaño, giro, desenfoque, capa).
- `sistema-visual.html`: la guía de 1 lámina.
- `render.js`: exporta todo a `final/` → `node render.js`.
- Con `carrusel.html?guias` en el navegador se ven las líneas de corte entre láminas.

## Imágenes

- `assets/fotos/originales/`: fotos tal como llegaron (bowl de crispetas, crispetas flotando, empaque).
- `assets/fotos/hd/`: fotos reescaladas con super-resolución (EDSR) para que se vean nítidas: `python3 herramientas/reescalar.py RUTA_MODELOS` (necesita `opencv-contrib-python-headless<5` y los modelos `EDSR_x2.pb` / `EDSR_x3.pb`).
- `assets/fotos/recortes/`: crispetas recortadas de la foto HD con fondo negro, con el color ajustado. Se regeneran con `python3 herramientas/recortar_crispetas.py` (necesita `numpy`, `scipy` y `Pillow`).
- `assets/logo/`: logo original y versión sin fondo.
- `direcciones/`: las 3 direcciones que se propusieron antes de elegir esta.
