# Ficha de producción · Historias del antojo

Pieza 09: dos historias animadas, continuación comercial del reel 08. Índice en el [cerebro maestro](../../../docs/marca/CEREBRO_MACONDO_SNACKS.md), H7. Si algo aquí lo contradice, manda el cerebro.

| Campo | Estado al 29 dic 2026 |
|---|---|
| **Producción** | Terminadas: 6 s y 7 s, 1080 × 1920, 30 fps, con música original |
| **Aprobación** | Pendiente de Gabriella |
| **Por confirmar** | Que la crispeta de la foto es Delipop y se puede usar (la misma duda del reel 08); existencias de los tres sabores |
| **Publicación** | No publicado. Van al día siguiente del reel, porque dicen «Ayer vimos mil universos» |
| **Resultados** | Sin dato |

## Concepto

1. **El antojo** (6 s): la crispeta del reel, con palmeras, anillo y avión. «Ayer vimos mil universos.» · «¿A alguien más se le antojaron unas crispetas?». Objetivo: respuestas a la encuesta.
2. **El sabor** (7 s): «¿De qué sabor es tu antojo?» · «Arma tu combo Delipop con tus sabores favoritos.» · «Cali, Colombia». Objetivo: toques en el enlace.

**Cómo se conectan**: el avión sale por la derecha de la primera y entra por la izquierda de la segunda, a la misma altura. Trae consigo el fondo dorado. La segunda abre con la crispeta en el mismo sitio; salta y se vuelve una más junto a los empaques, con sus palmeras. La melodía queda en pregunta en la primera y termina en la segunda.

## Decisiones

- **Empaques**: los originales de `04-carrusel-que-combo-eres/assets/`. Solo cambian de lugar, tamaño y giro. La referencia los mostraba abiertos y encimados; aquí van cerrados y separados, para no alterar el diseño ni tapar sellos, logos o textos. El anillo pasa completo por detrás.
- **Sabores**: Sal marina, Dulces & Saladitas y De película, como en la referencia. Queso cheddar no está; se agrega si hay existencias.
- **Foto de producto**: las dos crispetas de la foto que entregó Gabriella. No se usó la foto del tazón del carrusel 02 porque no tiene origen ni licencia anotados.
- **Stickers**: no están dibujados. El espacio libre y su sitio están en `guia-stickers-1.png` y `guia-stickers-2.png`, que son de trabajo y no se publican.
- **Zonas**: todo el texto queda entre y 250 y 1670.

## Descubrimientos

- Una historia puede entregarle a la siguiente un objeto, un fondo y una frase musical (B).
- Los empaques de Sal marina y De película solo existen en 272 y 415 px de ancho: sirven a este tamaño, no más grandes. Hacen falta originales en alta (G1).

## Archivos

`fuente/` (dibujo y exportación), `sonido/componer.py`, `foto/` (la segunda crispeta), las dos versiones fijas y las guías. Los videos se entregan por chat. El reel 08 solo se lee: no se modificó.

```bash
python3 sonido/componer.py
node fuente/render.js --video --fijas
```

Música y arreglo originales, instrumentos VSCO 2 CE (CC0). Efectos: SFX Kit by Wyzowl (CC0) y síntesis propia.
