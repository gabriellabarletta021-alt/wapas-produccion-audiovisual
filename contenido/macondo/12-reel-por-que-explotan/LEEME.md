# Reel 12 · ¿Por qué explotan las crispetas?

Piloto de la serie «¿Y eso por qué?». **Sin publicar.** Falta la aprobación final de Gabriella.

| Qué | Dónde |
|---|---|
| Ficha, decisiones y aprendizajes | `FICHA.md` |
| Guion sincronizado | `GUION-SINCRONIZADO.md` |
| Texto para grabar la voz | `voz/PARA-GRABAR.txt` |
| Ciencia y metáforas | `FUENTES.md` |
| Informe de calidad | `CALIDAD.md` |
| Las ocho escenas | `previsualizacion.png` |
| Portada, recorte 3:4 y prueba en el perfil | `portada.png`, `portada-cuadricula.png`, `perfil-simulado.png` |
| Elementos nuevos | `biblioteca.png` y `../kit-ilustracion/objetos-laboratorio.js` |
| Escenas y montaje | `fuente/escenas.js`, `fuente/reel.js` |
| Música, efectos y mezclas | `sonido/componer.py`, `sonido/pistas/` |

## Montar otra voz

Los MP4 y las voces no se suben al repositorio. Requiere Node con Playwright, Python con numpy, scipy y mido, y ffmpeg.

1. Guardar la toma en `voz/toma/`.
2. `python3 voz/cortar.py voz/toma/archivo.mp3` separa las líneas, `python3 voz/tiempos.py` recalcula los cortes. Para subtítulos exactos, antes se usa `voz/alinear.py` (necesita la voz guía).
3. `python3 sonido/componer.py` rehace la música y los efectos en los nuevos tiempos.
4. `node render.js --sonido mezcla-definitivas.wav --video reel-FINAL.mp4`
5. `python3 verificar.py`

`node render.js --tramos carpeta --de 5,9` repinta solo del segundo 5 al 9. `node exportar.js` rehace la portada y las láminas.

## Hacer otro episodio

Se cambian `guion.json`, `voz/tiempos.py` (cortes) y las escenas. Se conservan el encabezado con el nombre de la serie, los subtítulos, las etiquetas, las investigadoras, los accesorios y los instrumentos.
