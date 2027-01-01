# Informe de calidad · Reel 12

Revisado el 1 de enero de 2027 sobre los MP4 terminados (`python3 verificar.py`).

| Prueba | Resultado |
|---|---|
| Formato | 1080 × 1920, 30 cuadros por segundo, H.264 y AAC a 48 kHz. 35,5 s, 1.064 de 1.064 cuadros, 48 MB |
| Duración pedida (28 a 34 s) | 1,5 s por encima: la firma del inicio y el sello del final, pedidos después |
| Sincronía del POP | Imagen y sonido en el mismo cuadro (18,93 s) |
| Silencio antes del POP | Silencio total en los últimos dos décimos de segundo |
| Sonoridad | Versión final: −14 LUFS. Sin música: −15 LUFS. Picos entre −1,7 y −1,4 dB |
| Voz sobre música y efectos | Por encima en las nueve líneas, de 6 a 25 dB |
| Cuadros | Ninguno negro. Nunca hay más de 3 cuadros seguidos casi iguales |
| Render repetible | 4 cuadros pintados dos veces en distinto orden: 3 idénticos y 1 con diferencia imperceptible |
| Compresión | A 2,5 Mbps, los subtítulos y los títulos se leen a 390 px de ancho |
| Zona segura | Textos entre y = 250 y 1.545. Los subtítulos quedan apenas bajo el límite recomendado de 1.500 |
| Sin sonido | Los subtítulos y los títulos llevan todo el guion |
| Ciencia | Cada paso tiene respaldo en `FUENTES.md`. Tres fuentes leídas; la hoja de ACS, no |
| Empaque | Imagen original de Dulces & Saladitas, sin editar y sin nada encima |
| Portada | Probada en una simulación del perfil con sus vecinas (`perfil-simulado.png`) |

## Lo que corregí antes de entregar

1. La voz guía daba 44,8 s. Se acortaron pausas, no texto.
2. El vapor parecía escaparse por el tubo y por encima del grano antes de la ruptura: error científico. Ahora queda adentro.
3. Toda el agua se volvía vapor, y el guion dice «parte». Ahora quedan gotas.
4. «¡POP!» era amarillo sobre amarillo.
5. El almidón aparecía desde un punto vacío. Ahora ya llena la cubierta y crece desde ahí.
6. La asistente salía aplastada en tres escenas.
7. La nube del enfriamiento tenía espirales gigantes y tapaba todo como una mancha.
8. El título final pisaba el empaque.
9. Un primer grupo de MP4 salió dañado porque tres exportaciones escribían el mismo archivo temporal. Se corrigió y se revisó de nuevo.

## Límites

- **No puedo oír.** El sonido está medido, no escuchado. Falta que alguien lo oiga completo, sobre todo el crujido y el POP.
- La licencia de la voz depende de que se haya generado con un plan de pago.
- La explosión tiene un cuadro de destello claro y fondo de alto contraste. Es un solo destello, no un parpadeo.
- El crujido es síntesis: un mordisco real grabado sonaría mejor.
