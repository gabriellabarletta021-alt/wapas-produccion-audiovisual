# Post 1 · v2 navidad (propuesta, dic 2026)

Corrección puntual del post 1 aprobado ("Volvimos. Y no venimos solos."): se veía triste. Esta versión lo pasa a
**morado cálido de diciembre**, con **letras manuscritas doradas**, alumbrados, La Ermita iluminada y crispetas con
forma real sobre los techos. La versión aprobada sigue intacta en `../final/` y `../carrusel-ilustrado.html`.

## Para revisar

- `exportado/comparacion-panoramicas.png`: ANTES / A / B, una encima de la otra.
- `exportado/comparacion-laminas.png`: las 6 láminas de cada versión.
- `exportado/variante-a/` y `exportado/variante-b/`: `lamina-1.png` … `lamina-6.png` (1080 × 1350) y `panoramica.png` (6480 × 1350).

**A**: morado cálido + dorado + alumbrados, rojo solo en 1 de cada 5 bombillos y el moño de la corona de La Ermita.
**B**: igual, con 2 de cada 5 bombillos rojos y moños pequeños en los postes de las guirnaldas.

## Cómo está hecho

- `carrusel-navidad.html`: copia de la escena aprobada (misma composición, textos, tipografías y posiciones). `?v=a` o `?v=b`.
- `navidad.js`: la capa navideña sobre el kit (paleta cálida, cielo, estrellas, luces, crispetas de los techos, La Ermita, reflejos dorados). No modifica `kit.js`.
- `render.js`: `node render.js` exporta A y B. Antes de exportar mide qué crispetas tocan una letra: quita las de la lluvia de atrás y avisa si alguna de adelante pisa un texto.
- `comparar.py`: `python3 comparar.py` arma las comparaciones.
