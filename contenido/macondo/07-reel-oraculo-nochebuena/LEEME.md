# Reel 07 · El oráculo de Macondo (Nochebuena)

Sin aprobar ni publicar. Decisiones y aprendizajes: [`FICHA.md`](FICHA.md). Guion, textos para las voces y descripción: [`guion.md`](guion.md).

| Archivo | Qué es |
|---|---|
| `reel-oraculo-nochebuena.mp4` | El reel **sin voces**: música, efectos y textos. La versión con voces se entregó por chat |
| `portada-feed-amarilla.png` (recomendada), `portada-feed-violeta.png` | Portadas con el lenguaje de las vecinas del perfil: rayos, bombillos, crispetas y título en el recorte 3:4 |
| `portada-morada.png`, `portada-azul.png` | Primeras portadas; `perfil-simulado.png` muestra la morada junto a las dos portadas posibles del diccionario |
| `revision.jpg` | Las composiciones, en orden |
| `historia/` | Video «mantén presionado» con su propia música (`python3 sonido/historia.py`, después de `recursos.js video`), diez predicciones y el fondo con la bola vacía |
| `recursos/` | Piezas sueltas en PNG: la adivina (cuatro gestos), el personaje sin turbante, la bola, el escenario limpio, el regalo, la comida, la lupa y el reloj |
| `sonido/pistas/` | Música y efectos por separado, alineados desde el segundo 0. `sonido/midi/`: cada instrumento, editable |
| `guion.json` | Lo que se dice. **Es lo que se edita** |
| `reel.html`, `motor.js`, `escenas.js`, `piezas.js` | La versión editable: dibujos y animación. Los dibujos vienen de `../kit-ilustracion/` |

```
python3 sonido/montar.py                 # tiempos.json, pistas y mezclas (necesita fluidsynth, fluid-soundfont-gm, mido, numpy, scipy)
node render.js                           # reel sin voces
node render.js --cuadros 0,8.4,17.5      # fotogramas sueltos
node recursos.js [portada sueltos historia video]
```

Con voces: ver `guion.md`. Las tomas y el video con voces no se suben a este repositorio, que es público.
