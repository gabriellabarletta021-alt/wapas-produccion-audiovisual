/* =====================================================================
   Objetos del oráculo (requiere kit.js y objetos.js). Amplía window.MK.
   Nacieron en el reel 07 (El oráculo de Macondo, Nochebuena 2026):
     bunuelo, natilla, hojaldra, manjar, platoArriba, lupa, corazon, medias, coca,
     regaloRojo (se desata y se abre), libroCerrado, baseBola, reflejosBola
   Mismo estilo del kit: 2–3 tonos por forma, sin contornos negros, luz de arriba a la izquierda.
   ===================================================================== */
(function () {
  const { P, O, el, azar, entre, poli, linea } = MK;
  const G = (p, x, y, k, a) => el('g', { transform: `translate(${x} ${y}) rotate(${a || 0}) scale(${k || 1})` }, p);
  let uid = 0;

  function bunuelo(p, x, y, r, giro = 0, semilla = 1) {                       // r = radio
    const g = G(p, x, y, r / 100, giro), q = azar(semilla), id = 'mkor' + uid++;
    el('circle', { cx: 6, cy: 9, r: 98, fill: '#8F4A17' }, g); el('circle', { r: 97, fill: '#C9762B' }, g); el('circle', { r: 97 }, el('clipPath', { id }, g));
    const d = el('g', { 'clip-path': `url(#${id})` }, g); el('circle', { cx: -14, cy: -16, r: 88, fill: '#DE933E' }, d); el('circle', { cx: -30, cy: -34, r: 56, fill: '#EDAE58' }, d);
    for (let i = 0; i < 15; i++) { const a = q() * 6.28, s = Math.sqrt(q()) * 82; el('ellipse', { cx: Math.cos(a) * s, cy: Math.sin(a) * s, rx: 4 + q() * 6, ry: 3 + q() * 3, fill: i % 3 ? '#B5641F' : '#F6C77C', opacity: .7 }, d); }
    el('path', { d: 'M92,4 Q62,14 58,34 Q50,48 26,50 M58,34 Q66,52 58,72', stroke: '#9C5119', 'stroke-width': 7, fill: 'none', 'stroke-linecap': 'round' }, d); el('path', { d: 'M88,13 Q68,20 64,37 M50,53 Q40,57 28,57', stroke: '#F6D49A', 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round' }, d);
    el('ellipse', { cx: -42, cy: -50, rx: 20, ry: 10, fill: '#FFE3AE', opacity: .9, transform: 'rotate(-38 -42 -50)' }, g); return g;
  }
  function natilla(p, x, y, k = 1, giro = 0, semilla = 1) {                    // porción vista desde arriba, con canela
    const g = G(p, x, y, k, giro), q = azar(semilla);
    poli(g, [[-104, -48], [84, -66], [112, 40], [-86, 74]], '#A9713C', { stroke: '#A9713C', 'stroke-width': 16, 'stroke-linejoin': 'round', transform: 'translate(8 14)' });
    poli(g, [[-104, -48], [84, -66], [112, 40], [-86, 74]], '#D9A66B', { stroke: '#D9A66B', 'stroke-width': 16, 'stroke-linejoin': 'round' });
    poli(g, [[-100, -50], [80, -66], [102, 22], [-88, 54]], '#EBC592', { stroke: '#EBC592', 'stroke-width': 10, 'stroke-linejoin': 'round' });
    for (let i = 0; i < 34; i++) el('circle', { cx: entre(q, -70, 74), cy: entre(q, -44, 34), r: entre(q, 1.6, 4.2), fill: q() < .5 ? '#8A4A22' : '#A9622F', opacity: .8 }, g);
    linea(g, [[-88, -44], [20, -54]], '#FBE3BC', 7, { opacity: .8 }); return g;
  }
  function hojaldra(p, x, y, k = 1, giro = 0, semilla = 1) {                   // hojaldra frita con azúcar
    const g = G(p, x, y, k, giro), q = azar(semilla), n = 14, b = Array.from({ length: n }, (_, i) => { const a = i / n * 6.283, r = 96 + entre(q, -13, 13); return [Math.cos(a) * r * 1.15, Math.sin(a) * r * .86]; });
    const via = (e, dx, dy) => 'M' + b.map((c, i) => { const d = b[(i + 1) % n]; return `${i ? '' : `${(c[0] + d[0]) / 2 * e + dx},${(c[1] + d[1]) / 2 * e + dy} `}Q${d[0] * e + dx},${d[1] * e + dy} ${(d[0] + b[(i + 2) % n][0]) / 2 * e + dx},${(d[1] + b[(i + 2) % n][1]) / 2 * e + dy}`; }).join(' ') + 'Z';
    el('path', { d: via(1, 7, 10), fill: '#A8621F' }, g); el('path', { d: via(1, 0, 0), fill: '#E0A04A' }, g); el('path', { d: via(.84, -4, -5), fill: '#F0BE6C' }, g);
    [[-40, -20, 20], [30, 16, 24], [42, -34, 15], [-26, 36, 16]].forEach(([a, c, r]) => { el('ellipse', { cx: a + 2, cy: c + 3, rx: r, ry: r * .7, fill: '#C98534' }, g); el('ellipse', { cx: a - 1, cy: c - 2, rx: r * .86, ry: r * .56, fill: '#F8D48E' }, g); });
    for (let i = 0; i < 26; i++) el('circle', { cx: entre(q, -80, 80), cy: entre(q, -54, 54), r: entre(q, 1.6, 3.2), fill: '#FFFBF0', opacity: .95 }, g); return g;
  }
  function manjar(p, x, y, k = 1, giro = 0) {                                  // manjar blanco en su mate
    const g = G(p, x, y, k, giro); el('circle', { cx: 7, cy: 10, r: 88, fill: '#5A2F18' }, g); el('circle', { r: 88, fill: '#8A5230' }, g); el('circle', { r: 76, fill: '#6B3B20' }, g); el('circle', { cx: 2, cy: 3, r: 70, fill: '#C08045' }, g); el('circle', { cx: -6, cy: -6, r: 58, fill: '#D59A5C' }, g);
    el('path', { d: 'M-34,-6 C-30,-36 26,-38 30,-6 C32,22 -14,24 -12,2 C-10,-12 10,-12 10,0', stroke: '#F0C48C', 'stroke-width': 9, fill: 'none', 'stroke-linecap': 'round' }, g); el('path', { d: 'M-80,-22 A82,82 0 0 1 -26,-78', stroke: '#B57A4C', 'stroke-width': 7, fill: 'none', 'stroke-linecap': 'round' }, g); return g;
  }
  function platoArriba(p, x, y, r) {                                           // loza azul y blanca, desde arriba
    const g = G(p, x, y, r / 100);
    el('circle', { cx: 2.5, cy: 5, r: 101, fill: '#5B2A28', opacity: .4 }, g); el('circle', { r: 100, fill: '#E3D2B8' }, g); el('circle', { cx: -.7, cy: -1, r: 99, fill: '#FFF8EA' }, g); el('circle', { r: 93, fill: 'none', stroke: O.azul, 'stroke-width': 1.6 }, g);
    for (let i = 0; i < 20; i++) { const h = el('g', { transform: `rotate(${i * 18}) translate(0 -84.5)` }, g); el('path', { d: 'M0,-5 C4,-2 4,3 0,6 C-4,3 -4,-2 0,-5 Z', fill: O.azul }, h); el('path', { d: 'M-4,3 Q-9,1 -10,-4 M4,3 Q9,1 10,-4', stroke: O.azulLuz, 'stroke-width': 1.7, fill: 'none', 'stroke-linecap': 'round' }, h); el('circle', { cx: 13.3, cy: 0, r: 1.5, fill: O.azulLuz }, h); }
    el('circle', { r: 75, fill: '#EBDCC2' }, g); el('circle', { cx: .8, cy: 1.2, r: 73.6, fill: '#FFF8EA' }, g); return g;
  }
  function lupa(p, r = 100) {                                                  // aro centrado en 0,0; el vidrio queda libre
    const g = el('g', {}, p), m = el('g', { transform: 'rotate(38)' }, g);
    el('rect', { x: -r * .11, y: r * .98, width: r * .22, height: r * .3, fill: O.oroSombra }, m); el('rect', { x: -r * .11, y: r * .98, width: r * .1, height: r * .3, fill: O.oroLuz }, m);
    el('rect', { x: -r * .17, y: r * 1.24, width: r * .34, height: r * 1.32, rx: r * .15, fill: O.moradoOsc }, m); el('rect', { x: -r * .17, y: r * 1.24, width: r * .22, height: r * 1.32, rx: r * .11, fill: O.morado }, m); el('rect', { x: -r * .12, y: r * 1.4, width: r * .055, height: r * .9, rx: r * .03, fill: O.moradoLuz }, m);
    el('rect', { x: -r * .19, y: r * 1.22, width: r * .38, height: r * .12, rx: r * .04, fill: O.oro }, m); el('rect', { x: -r * .19, y: r * 2.42, width: r * .38, height: r * .16, rx: r * .06, fill: O.oro }, m);
    el('circle', { cx: 4, cy: 6, r: r * 1.03, fill: 'none', stroke: O.oroSombra, 'stroke-width': r * .13 }, g); el('circle', { r: r * 1.03, fill: 'none', stroke: O.oro, 'stroke-width': r * .11 }, g);
    el('path', { d: `M${-r * 1.03},${r * .1} A${r * 1.035},${r * 1.035} 0 0 1 ${r * .3},${-r * .99}`, stroke: O.oroBrillo, 'stroke-width': r * .035, fill: 'none', 'stroke-linecap': 'round' }, g); return g;
  }
  function corazon(p, x, y, k = 1, giro = 0) {
    const g = G(p, x, y, k, giro), d = 'M0,74 C-34,46 -92,10 -86,-38 C-80,-82 -22,-88 0,-44 C22,-88 80,-82 86,-38 C92,10 34,46 0,74 Z';
    el('path', { d, fill: '#8E1F63', transform: 'translate(6 8)' }, g); el('path', { d, fill: '#C93A97' }, g); el('path', { d: 'M0,56 C-34,32 -76,4 -72,-36 C-66,-70 -20,-72 -2,-30 C14,-62 50,-68 60,-40 C64,4 26,34 0,56 Z', fill: '#DE5CB0' }, g); el('ellipse', { cx: -46, cy: -46, rx: 17, ry: 9, fill: '#F8B9DF', transform: 'rotate(-40 -46 -46)' }, g); return g;
  }
  function medias(p, x, y, k = 1, giro = 0) {                                  // el par de medias de todos los años
    const g = G(p, x, y, k, giro);
    [[30, 8, 8, O.azulOsc, O.azul], [-22, 0, -5, O.azul, O.azulLuz]].forEach(([a, b, r, s, c]) => { const m = el('g', { transform: `translate(${a} ${b}) rotate(${r})` }, g), d = 'M-34,-92 L34,-92 L34,18 C36,40 62,46 74,62 C84,82 66,98 40,96 C4,94 -34,76 -34,34 Z'; el('path', { d, fill: s, transform: 'translate(5 6)' }, m); el('path', { d, fill: c }, m);
      el('path', { d: 'M42,95 C70,98 84,82 74,62 C66,52 54,46 46,40 C40,58 38,76 42,95 Z', fill: P.amarillo }, m); el('path', { d: 'M-34,28 C-34,60 -20,76 0,85 C6,60 -10,34 -34,28 Z', fill: P.amarillo }, m); [-52, -28, -4].forEach(v => el('path', { d: `M-34,${v} l11,-10 l11,10 l12,-10 l12,10 l11,-10 l11,10`, stroke: '#FFF4E2', 'stroke-width': 6, fill: 'none', 'stroke-linejoin': 'round' }, m)); el('rect', { x: -38, y: -104, width: 76, height: 26, rx: 9, fill: '#FFF4E2' }, m); el('rect', { x: 4, y: -104, width: 34, height: 26, rx: 9, fill: '#E8D6BC' }, m); }); return g;
  }
  function coca(p, x, y, k = 1, giro = 0) {                                    // recipiente con comida para llevar
    const g = G(p, x, y, k, giro); bunuelo(g, -52, -34, 38, 0, 3); bunuelo(g, 44, -38, 40, 30, 5); bunuelo(g, -4, -54, 40, 60, 8);
    poli(g, [[-104, -22], [104, -22], [84, 84], [-84, 84]], '#C9A9D6', { stroke: '#C9A9D6', 'stroke-width': 12, 'stroke-linejoin': 'round' }); poli(g, [[30, -22], [104, -22], [84, 84], [22, 84]], '#A985BC', { opacity: .7 }); el('rect', { x: -116, y: -36, width: 232, height: 24, rx: 11, fill: '#F1E1F5' }, g); poli(g, [[-86, 2], [-66, 2], [-58, 64], [-72, 64]], '#F1E1F5', { opacity: .8 }); return g;
  }
  // regalo rojo con cinta dorada. lazo: 0 atado … 1 suelto · tapa: 0 cerrada … 1 entreabierta
  function regaloRojo(p, x, y, k = 1, giro = 0, m = {}) {
    const g = G(p, x, y, k, giro), lazo = m.lazo || 0, tapa = m.tapa || 0, A = O.oro, AS = O.oroSombra, AL = O.oroLuz, R = '#C2362F', RS = '#93242A', RL = '#D9544A';
    if (tapa > .02) el('ellipse', { cx: 6, cy: -84, rx: 150, ry: 70 * tapa + 20, fill: 'url(#calidaFuerte)', opacity: Math.min(1, tapa * 1.6) }, g);
    poli(g, [[-140, -60], [52, -30], [52, 138], [-128, 98]], R); poli(g, [[52, -30], [146, -78], [138, 78], [52, 138]], RS);
    poli(g, [[-62, -48], [-22, -42], [-20, 122], [-56, 114]], A); poli(g, [[90, -50], [114, -62], [110, 98], [88, 113]], AS); poli(g, [[-140, -60], [52, -30], [52, -4], [-138, -36]], '#6E1A22', { opacity: .45 });
    const t = el('g', { transform: `translate(0 ${-26 * tapa}) rotate(${-9 * tapa} 150 -90)` }, g);
    poli(t, [[-152, -98], [60, -66], [60, -22], [-150, -52]], RL); poli(t, [[60, -66], [158, -116], [156, -74], [60, -22]], '#A42B2E'); poli(t, [[-152, -98], [-44, -142], [158, -116], [60, -66]], '#E5776A');
    poli(t, [[-70, -86], [-26, -79], [-26, -35], [-70, -41]], A); poli(t, [[-70, -86], [32, -132], [70, -127], [-26, -79]], AL); poli(t, [[96, -84], [122, -97], [121, -55], [96, -42]], AS); poli(t, [[-110, -115], [122, -97], [96, -84], [-128, -108]], A);
    [[-1, -8], [1, 6]].forEach(([s, a]) => { const e = 1 - .62 * lazo, w = el('g', { transform: `translate(4 -106) rotate(${a + s * 34 * lazo}) scale(${s * (s < 0 ? 1.08 : .96)} ${e})` }, t);
      el('path', { d: `M0,0 C16,44 40,${58 + 40 * lazo} ${74 + 40 * lazo},${52 + 60 * lazo} L${58 + 40 * lazo},${36 + 50 * lazo} L${84 + 44 * lazo},${28 + 44 * lazo} C50,30 26,16 0,0 Z`, fill: AS }, w); el('path', { d: 'M0,0 C12,-66 76,-98 104,-66 C122,-36 62,4 0,0 Z', fill: A }, w); el('path', { d: 'M10,-8 C28,-48 68,-66 84,-52 C92,-34 48,-10 10,-8 Z', fill: AS }, w); el('path', { d: 'M16,-34 C34,-66 70,-82 92,-68', stroke: AL, 'stroke-width': 8, 'stroke-linecap': 'round', fill: 'none' }, w); });
    el('ellipse', { cx: 4, cy: -108, rx: 19, ry: 17, fill: A }, t); el('ellipse', { cx: 0, cy: -113, rx: 9, ry: 6, fill: AL }, t); linea(g, [[-126, 74], [-118, -20]], '#EE8E82', 5, { opacity: .7 }); return g;
  }
  function libroCerrado(p, x, y, k = 1, giro = 0) {                            // el diccionario, acostado; (x, y) = centro de la base
    const g = G(p, x, y, k, giro); poli(g, [[-170, -14], [160, -14], [170, 0], [-172, 0]], O.moradoNoche, { stroke: O.moradoNoche, 'stroke-width': 8, 'stroke-linejoin': 'round' }); poli(g, [[-160, -58], [156, -58], [156, -14], [-160, -14]], O.papelSombra); [-48, -39, -30, -22].forEach((v, i) => linea(g, [[-150 + i * 6, v], [150, v]], '#C99E62', 2));
    poli(g, [[-150, -94], [140, -94], [172, -62], [-172, -62]], O.morado, { stroke: O.morado, 'stroke-width': 10, 'stroke-linejoin': 'round' }); poli(g, [[-172, -62], [172, -62], [172, -54], [-172, -54]], O.moradoOsc, { stroke: O.moradoOsc, 'stroke-width': 8, 'stroke-linejoin': 'round' }); poli(g, [[-174, -64], [-154, -64], [-154, -6], [-174, -6]], O.moradoOsc, { stroke: O.moradoOsc, 'stroke-width': 8, 'stroke-linejoin': 'round' });
    linea(g, [[-126, -86], [122, -86], [142, -70], [-142, -70], [-126, -86]], O.oro, 3.5); poli(g, [[96, -58], [114, -58], [118, 20], [107, 10], [98, 22]], P.amarillo); return g;
  }
  function baseBola(p, x, y, k = 1) {                                          // soporte dorado; (x, y) = donde apoya la bola de radio 100·k
    const g = G(p, x, y, k); el('ellipse', { cx: 6, cy: 42, rx: 96, ry: 13, fill: '#120A28', opacity: .35 }, g); el('path', { d: 'M-58,-14 C-54,10 -66,20 -86,30 Q-90,44 -74,44 L74,44 Q90,44 86,30 C66,20 54,10 58,-14 Z', fill: O.oro }, g); el('path', { d: 'M12,-14 L58,-14 C54,10 66,20 86,30 Q90,44 74,44 L30,44 C34,20 12,10 12,-14 Z', fill: O.oroSombra, opacity: .75 }, g); el('path', { d: 'M-74,34 Q0,42 74,34', stroke: O.oroHondo, 'stroke-width': 3, fill: 'none' }, g); el('path', { d: 'M-52,-6 C-50,10 -58,20 -72,27', stroke: O.oroBrillo, 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round' }, g); el('ellipse', { cy: -12, rx: 62, ry: 12, fill: O.oroLuz }, g); return g;
  }
  function reflejosBola(p, r) {                                                // vidrio: borde, luz y dos brillos, sin plástico
    const g = el('g', {}, p), id = 'mkor' + uid++, d = el('radialGradient', { id, cx: .46, cy: .42, r: .56 }, el('defs', {}, g)); [[0, '#C9A2E8', 0], [.72, '#8C5BC0', .05], [.9, '#4E2C86', .38], [1, '#241552', .8]].forEach(([o, c, a]) => el('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, d));
    el('circle', { r, fill: `url(#${id})` }, g); const arco = (q, a, b) => { const f = v => `${Math.cos(v) * q},${Math.sin(v) * q}`; return `M${f(a)} A${q},${q} 0 0 1 ${f(b)}`; };
    el('path', { d: arco(r * .86, 3.45, 4.25), stroke: '#FFF8EA', 'stroke-width': r * .055, fill: 'none', 'stroke-linecap': 'round', opacity: .75 }, g); el('path', { d: arco(r * .86, 4.42, 4.55), stroke: '#FFF8EA', 'stroke-width': r * .05, fill: 'none', 'stroke-linecap': 'round', opacity: .7 }, g); el('path', { d: arco(r * .93, .35, 1.35), stroke: '#FFD98C', 'stroke-width': r * .03, fill: 'none', 'stroke-linecap': 'round', opacity: .5 }, g); return g;
  }
  Object.assign(MK, { bunuelo, natilla, hojaldra, manjar, platoArriba, lupa, corazon, medias, coca, regaloRojo, libroCerrado, baseBola, reflejosBola });
})();
