# Kit de ilustración "Macondo mágico"

Kit reutilizable para todos los posts ilustrados de Macondo Snacks. Sigue el estilo definido en el cerebro maestro (`docs/marca/CEREBRO_MACONDO_SNACKS.md`, parte A8): vector editorial con volumen suave, 2 o 3 tonos por forma, sin contornos negros, grano fino y siempre una luz cálida.

- **Guía de estilo (1 lámina):** [`exportado/guia-estilo.png`](exportado/guia-estilo.png)
- **Catálogo de elementos:** [`exportado/catalogo.png`](exportado/catalogo.png)

## Archivos

| Archivo | Qué es |
|---|---|
| `kit.js` | Todos los elementos dibujados en SVG (`window.MK`) |
| `objetos.js` | Objetos que amplían `MK` (cargar después de `kit.js`): `libro`, `buganvilia`, `hojaPalma`, `matera`, `regalo`, `llaves`, `lapiz`, `relojBolsillo`, `farolPared`, `pincelada`, `embaldosado`, `corredor`, `porton`. Nacieron en el post 4 |
| `objetos-oraculo.js` | Objetos del reel 07 (cargar después de `objetos.js`): `bunuelo`, `natilla`, `hojaldra`, `manjar`, `platoArriba`, `lupa`, `corazon`, `medias`, `coca`, `regaloRojo`, `libroCerrado`, `baseBola`, `reflejosBola`. `regaloRojo` usa el degradado `calidaFuerte` de `motor.js` |
| `objetos-ano-nuevo.js` | Objetos del reel 10 (cargar después de `objetos.js` y del `motor.js` del reel 08): `cuenco`, `cuencoVolcado`, `cuencoArriba`, `platico`, `radio`, `dial`, `perilla`, `veranera`, `hojita`, `ficha`, `vasoArriba`, `lampara`, `sofa`, `cojin`, `manta`, `tarjeta`, `instantanea`. En PNG sin fondo: `../10-reel-ano-nuevo-2027/recursos/` |
| `objetos-laboratorio.js` | Laboratorio del reel 12. Cargar después de `motor.js` (reel 08), `base.js` (reel 10), `objetos-ano-nuevo.js`, `objetos-oraculo.js` y `personajes.js`; el orden está en `../12-reel-por-que-explotan/fuente/reel.html`. Dibujos: `granoEntero`, `granoCorte`, `gotaGrande`, `termometro`, `medidor`, `aguja`, `hornilla`, `pedestal`, `cartel`, `tablilla`, `noTocar`, `casco`, `lupita`, `libreta`, `lapicito`, `pano`, `sombrilla`. Animados: `humedad`, `almidon`, `nubecita`, `mercurio`, `llamas`, `ondaCalor`, `EXPL` (explosión) e `investigadora` (personaje con accesorios) |
| `kit.css` | Tipografías, grano y estilos de texto (`.mk-titular`, `.mk-script`, `.mk-apoyo`, `.mk-grano`, `.mk-noche`) |
| `fuentes/` | Fraunces, Pinyon Script, DM Sans y DM Mono |
| `marca/` | Logo de Macondo Tropical Foods sin fondo (solo como firma pequeña) |
| `productos/` | Empaque Dulces & Saladitas en alta resolución (no editar los sellos) |
| `catalogo.html`, `guia-estilo.html` | Fuentes de las dos hojas; se exportan con `node render.js` |

## Cómo usarlo en un post nuevo

```html
<link rel="stylesheet" href="../../kit-ilustracion/kit.css">
<svg id="escena" viewBox="0 0 1080 1350"></svg>
<script src="../../kit-ilustracion/kit.js"></script>
<script>
  MK.iniciar();                                   // degradados y filtros compartidos
  const s = document.getElementById('escena');
  MK.cielo(s, 1080, 1350);
  MK.estrellas(s, 0, 0, 1080, 500, 120, 3);
  MK.ermita(s, 540, 1250, .6);
  MK.crispetaEn(s, 300, 900, 80, 15, 2, 'cerca'); // x, y, radio, giro, variante 0–9, plano
</script>
```

La pieza de referencia completa es el primer post: `../02-carrusel-volvimos/version-b/carrusel-ilustrado.html`.

## Elementos

- **Crispetas:** `crispeta(p, x, y, r, giro, variante)` con el set fijo de 10 variantes; `crispetaEn(..., plano)` con `'lejos'`, `'medio'` o `'cerca'`; `nieve()` para techos y cornisas; `monton()` para el suelo.
- **Cielo:** `cielo()` (degradado de anochecer, opción `nocheHaciaDerecha`), `estrellas()`, `luna()`, `nube()`.
- **Relieve:** `perfil()` + `relieve()` (cordillera y cerros en 3 tonos).
- **Monumentos:** `ermita()` (la versión elegida: silueta clara, siempre asentada en el suelo de la escena), `ermitaDetallada()` (alternativa con más detalle), `cristoRey()`, `tresCruces()`, `capillaSanAntonio()`.
- **Ciudad:** `edificio()` (ventanas encendidas, luces de cornisa, nieve de crispeta, tanques, antenas), `casaColonial()` (San Antonio).
- **Vegetación y agua:** `saman()` (con luces navideñas opcionales), `palma()`, `rio()` (con reflejos).
- **Luces:** `guirnalda()` (alumbrado; acepta colores, tamaño de bombillo y un trazo SVG libre), `lucesCornisa()`, `farol()`.
- **Marca:** `mariposa()` (pocas y sutiles).
- **Paleta:** `MK.P` reúne todos los colores (noche, relieve, ciudad, luz, crispeta, monumentos, marca).

## Reglas

- No dibujar elementos nuevos desde cero si el kit ya los tiene: se reutilizan y, si hace falta algo nuevo, se agrega al kit.
- Un solo elemento imposible por pieza.
- Los textos van siempre por delante de los monumentos.
- Ningún precio, nada de "distribuidores", no escribir "Delipop" en los textos y sin personas reales (ver `CLAUDE.md`).

## Personajes (la pandilla de crispetas)

`personajes/personajes.js` (requiere `kit.js`) dibuja la pandilla con la misma forma base, cara y trazo:

```js
MKP.personaje(svg, x, y, escala, { sabor: 'protagonista' | 'parche', vista: 'frente' | 'perfil' | 'espalda',
  expresion: 'feliz' | 'emocionada' | 'guino' | 'sorprendida' | 'segura', brazos: ['saludo', 'pulgar'], piernas: 'paso' });
```

Para animar (reel 06), todo opcional: `parpado: true`, `boca: 'abierta' | 'sonrisa' | 'ladeada' | 'o' | 'cerrada'`, `ceja: 0–1`, `mira: [x, y]` de −1 a 1, `ojos: 'abierto' | 'sorpresa' | 'feliz' | 'entrecerrado'`, `pies: [[dx, dy], [dx, dy]]`, y brazos como `[[codo], [mano]]`. Qué gesto se arma con qué: parte A7 del cerebro.

Fichas: `personajes/personaje-protagonista.png` (la de gorra morada) y `personajes/personaje-la-del-parche.png` (Queso cheddar). Se regeneran con `node personajes/render.js`.
