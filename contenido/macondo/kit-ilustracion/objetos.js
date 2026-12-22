/* =====================================================================
   Objetos del kit "Macondo mágico" (requiere kit.js). Amplía window.MK.
   Nacieron en el post 4 (diccionario navideño) y se reutilizan en otros posts:
     libro, buganvilia, matera, hojaPalma, regalo, llaves, lapiz, relojBolsillo,
     farolPared, corredor, porton, pincelada, embaldosado
   Mismo estilo: 2–3 tonos por forma, sin contornos negros, luz cálida.
   ===================================================================== */
(function () {
  const { P, el, azar, entre } = MK;
  const O = {
    morado: '#8C449C', moradoOsc: '#6A2F7A', moradoNoche: '#4E2160', moradoLuz: '#B070C0',
    oro: '#E9A93A', oroLuz: '#FFD66B', oroBrillo: '#FFF0B8', oroSombra: '#B8742A', oroHondo: '#8A4F1D',
    azul: '#2257A8', azulLuz: '#3B78CF', azulOsc: '#183F80', azulHondo: '#102C5E',
    magenta: ['#C93A97', '#B02A83', '#DE5CB0', '#96226F'],
    hoja: ['#1F4A4C', '#2B6260', '#3F7F74'],
    papel: '#FFF4E2', papelSombra: '#EBD3AC', papelBorde: '#D9B67F', tinta: '#2A1E44',
  };
  let uid = 0;
  const pts = a => 'M' + a.map(q => q.map(v => (+v).toFixed(1)).join(',')).join(' L');
  const poli = (p, a, fill, m = {}) => el('path', { d: pts(a) + ' Z', fill, ...m }, p);
  const linea = (p, a, color, w, m = {}) => el('path', { d: pts(a), fill: 'none', stroke: color, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', ...m }, p);

  // ------------------------------------------------------------ LIBRO ABIERTO
  /* cx = centro del lomo · y = borde lejano de la hoja en el lomo · w = ancho de cada página
     fondo = cuánto se ve de la hoja (perspectiva) · alza = curva de la hoja
     renglones: [izquierda, derecha] true = página escrita, false = página en blanco */
  function libro(p, cx, y, opc = {}) {
    const w = opc.w || 480, D = opc.fondo || 170, H = opc.alza || 62, G = opc.grosor || 46;
    const ren = opc.renglones || [true, true];
    const g = el('g', {}, p);
    const curva = t => Math.sqrt(t) * (1 - t) * 2.6;
    const pt = (sd, t, s, baja = 0) => [cx + sd * t * w * (.87 + .13 * s), y + s * D - H * curva(t) + baja * Math.min(1, .35 + t) + t * 10 * s];
    const T = Array.from({ length: 41 }, (_, i) => i / 40);
    el('ellipse', { cx, cy: y + D + G + 26, rx: w * 1.06, ry: 26, fill: '#070618', opacity: .45 }, g);
    // tapa morada
    [-1, 1].forEach(sd => {
      const a = [pt(sd, 0, 0), [cx + sd * w * .93, y - 14], [cx + sd * w * 1.055, y + D + G + 6], [cx + sd * w * .5, y + D + G + 22], [cx, y + D + G + 20]];
      poli(g, a, sd < 0 ? O.morado : O.moradoOsc, { stroke: sd < 0 ? O.morado : O.moradoOsc, 'stroke-width': 10, 'stroke-linejoin': 'round' });
      linea(g, [[cx + sd * w * 1.055, y + D + G + 9], [cx + sd * w * .5, y + D + G + 25], [cx, y + D + G + 23]], O.moradoNoche, 7);
    });
    el('path', { d: `M${cx - 34},${y + D + G + 14} Q${cx},${y + D + G - 6} ${cx + 34},${y + D + G + 14} L${cx + 30},${y + D + G + 30} Q${cx},${y + D + G + 38} ${cx - 30},${y + D + G + 30} Z`, fill: O.moradoNoche }, g);
    [-1, 1].forEach((sd, k) => {
      // canto de las hojas
      poli(g, [...T.map(t => pt(sd, t, 1)), ...T.slice().reverse().map(t => pt(sd, t, 1, G))], O.papelSombra);
      poli(g, [pt(sd, 1, 0), pt(sd, 1, 1), pt(sd, 1, 1, G), pt(sd, 1, 0, G * .8)], O.papelBorde);
      const r = azar(k + 5);
      for (let i = 1; i < 7; i++) { const b = G * i / 7, t0 = r() * .15, t1 = 1 - r() * .12; linea(g, T.filter(t => t >= t0 && t <= t1).map(t => pt(sd, t, 1, b)), '#C99E62', 1.8, { opacity: .75 }); }
      // hoja
      const id = 'mko-l' + uid++;
      const gr = el('linearGradient', { id, x1: sd < 0 ? 1 : 0, x2: sd < 0 ? 0 : 1, y1: 0, y2: 0 }, el('defs', {}, g));
      [[0, '#D8B380'], [.07, '#F1DBB6'], [.24, '#FFF8EA'], [.7, '#FFF1DA'], [1, '#F0DBB8']].forEach(([o, c]) => el('stop', { offset: o, 'stop-color': c }, gr));
      poli(g, [...T.map(t => pt(sd, t, 0)), ...T.slice().reverse().map(t => pt(sd, t, 1))], `url(#${id})`);
      if (opc.luz !== false) linea(g, T.slice(2).map(t => pt(sd, t, 0)), '#FFFDF4', 3);
      // renglones: cada entrada empieza con una palabra marcada, como en un diccionario
      if (ren[k]) {
        const nl = Math.max(5, Math.round(D / 24)), col = [[.13, .5], [.56, .93]];
        col.forEach(([a, b], c) => {
          for (let i = 0; i < nl; i++) {
            const s = .13 + .76 * i / (nl - 1), ent = (i + c) % 3 === 0;
            let [t0, t1] = sd < 0 ? [b, a] : [a, b];            // se lee de izquierda a derecha en las dos páginas
            const dir = Math.sign(t1 - t0), lar = Math.abs(t1 - t0);
            const seg = (u0, u1, color, gw) => linea(g, Array.from({ length: 9 }, (_, q) => pt(sd, t0 + dir * lar * (u0 + (u1 - u0) * q / 8), s)), color, gw);
            const f = .75 + s * .4;
            if (ent) { const m = .26 + r() * .16; seg(0, m, O.tinta, 7 * f); seg(m + .1, .86 + r() * .1, '#B49A84', 3.6 * f); }
            else seg(.08, (i + c) % 3 === 2 ? .45 + r() * .3 : .93, '#B49A84', 3.6 * f);
          }
        });
      }
    });
    // uñeros del diccionario (pestañas de color en el canto derecho)
    if (opc.uneros !== false) for (let i = 0; i < 4; i++) {
      const [x0, y0] = pt(1, 1, .1 + i * .22), [x1, y1] = pt(1, 1, .24 + i * .22);
      poli(g, [[x0 - 4, y0], [x0 + 16, y0 + 2], [x1 + 16, y1 + 2], [x1 - 4, y1]], [P.amarillo, O.moradoLuz, '#FFE3A0', O.morado][i], { stroke: 'none' });
    }
    // cinta separadora
    if (opc.cinta !== false) {
      const y1 = y + D;
      el('path', { d: `M${cx + 6},${y + 20} Q${cx + 34},${y + D * .6} ${cx + 26},${y1 + 4} Q${cx + 20},${y1 + G} ${cx + 44},${y1 + G + 58} L${cx + 58},${y1 + G + 44} L${cx + 66},${y1 + G + 58} Q${cx + 44},${y1 + G} ${cx + 46},${y1 + 2} Q${cx + 50},${y + D * .55} ${cx + 14},${y + 18} Z`, fill: P.amarillo }, g);
      el('path', { d: `M${cx + 26},${y1 + 4} Q${cx + 20},${y1 + G} ${cx + 44},${y1 + G + 58} L${cx + 58},${y1 + G + 44} L${cx + 66},${y1 + G + 58} Q${cx + 44},${y1 + G} ${cx + 46},${y1 + 2} Z`, fill: '#E5A62B' }, g);
    }
    g.punto = pt;
    return g;
  }

  // ------------------------------------------------------------ BUGANVILIA
  // camino: lista de puntos [x, y, ancho]; reparte hojas y brácteas magenta a su alrededor
  function buganvilia(p, camino, n = 60, semilla = 1, opc = {}) {
    const r = azar(semilla), g = el('g', {}, p), k = opc.tam || 1;
    const en = u => { const f = u * (camino.length - 1), i = Math.min(camino.length - 2, Math.floor(f)), t = f - i; return camino[i].map((v, j) => v + (camino[i + 1][j] - v) * t); };
    linea(g, Array.from({ length: 20 }, (_, i) => en(i / 19).slice(0, 2)), '#4A2E3E', 7 * k);
    const hoja = (x, y, L, a, c) => {
      const h = el('g', { transform: `translate(${x} ${y}) rotate(${a}) scale(${L / 30})` }, g);
      el('path', { d: 'M0,0 C8,-16 26,-14 34,0 C26,14 8,16 0,0 Z', fill: O.hoja[c] }, h);
      el('path', { d: 'M3,0 L29,0', stroke: O.hoja[(c + 1) % 3], 'stroke-width': 2, 'stroke-linecap': 'round' }, h);
    };
    const flor = (x, y, L, a, c) => {
      const h = el('g', { transform: `translate(${x} ${y}) rotate(${a}) scale(${L / 24})` }, g);
      const claro = O.magenta[(c + 2) % 4];
      [0, 1, 2].forEach(i => {
        const q = el('g', { transform: `rotate(${i * 120 + (r() - .5) * 22}) scale(${.88 + r() * .24})` }, h);
        el('path', { d: 'M0,2 C-17,-4 -15,-22 0,-29 C15,-22 17,-4 0,2 Z', fill: O.magenta[c] }, q);
        el('path', { d: 'M0,0 C-9,-6 -9,-19 0,-27 C-2,-18 -2,-8 0,0 Z', fill: claro, opacity: .75 }, q);
      });
      el('circle', { r: 3.4, fill: '#FFF0CF' }, h);
      el('circle', { cx: 5, cy: 3, r: 2.2, fill: '#FFE1A0' }, h);
    };
    const donde = () => { const [x, y, a] = en(r()); const d = Math.sqrt(r()) * a, t = r() * 6.283; return [x + Math.cos(t) * d, y + Math.sin(t) * d]; };
    for (let i = 0; i < n * .9; i++) { const [x, y] = donde(); hoja(x, y, entre(r, 26, 46) * k, entre(r, 0, 360), i % 3); }
    for (let i = 0; i < n; i++) { const [x, y] = donde(); flor(x, y, entre(r, 15, 27) * k, entre(r, 0, 360), i < n * .35 ? 3 : i % 3); if (i % 5 === 0) { const [a, b] = donde(); hoja(a, b, entre(r, 20, 34) * k, entre(r, 0, 360), 2); } }
    return g;
  }

  // ------------------------------------------------------------ HOJAS Y MATERA
  function hojaPalma(p, x, y, L, ang, tonos = O.hoja, n = 13) {
    const g = el('g', { transform: `translate(${x} ${y}) rotate(${ang})` }, p);
    const c = t => [L * t, -L * .2 * Math.sin(t * Math.PI * .8) + L * .16 * t * t];
    for (const sd of [1, -1]) for (let i = 0; i < n; i++) {
      const t = .14 + .84 * i / (n - 1), [a, b] = c(t), l = L * .34 * Math.sin(Math.PI * (.16 + t * .74)), an = sd * (1.08 - t * .55) + .12;
      const ex = a + Math.cos(an) * l, ey = b + Math.sin(an) * l, nx = -Math.sin(an) * l * .11, ny = Math.cos(an) * l * .11;
      el('path', { d: `M${a},${b} Q${(a + ex) / 2 + nx},${(b + ey) / 2 + ny} ${ex},${ey} Q${(a + ex) / 2 - nx},${(b + ey) / 2 - ny} ${a},${b} Z`, fill: sd > 0 ? tonos[i % 2] : tonos[1 + i % 2] }, g);
    }
    linea(g, Array.from({ length: 12 }, (_, i) => c(i / 11)), tonos[2], L * .018);
    return g;
  }
  // matera de talavera azul con palma de interior (x = centro, base = suelo)
  function matera(p, x, base, k = 1) {
    const g = el('g', { transform: `translate(${x} ${base}) scale(${k})` }, p);
    el('ellipse', { cx: 14, cy: -4, rx: 122, ry: 17, fill: '#6B4028', opacity: .32 }, g);
    [[-168, 210], [-14, 215], [-140, 270], [-42, 262], [-116, 300], [-66, 292], [-92, 325]].forEach(([a, L], i) => hojaPalma(g, (i % 3 - 1) * 14, -196, L, a, i % 2 ? O.hoja : ['#245553', '#33706A', '#4C8E80']));
    const cuerpo = 'M-88,-200 C-124,-140 -112,-46 -62,-6 L62,-6 C112,-46 124,-140 88,-200 Z';
    const id = 'mko-m' + uid++; el('path', { d: cuerpo }, el('clipPath', { id }, g));
    el('path', { d: cuerpo, fill: '#FFF8EC' }, g);
    const q = el('g', { 'clip-path': `url(#${id})` }, g);
    el('rect', { x: -130, y: -190, width: 260, height: 16, fill: O.azul }, q);
    el('rect', { x: -130, y: -40, width: 260, height: 12, fill: O.azul }, q);
    el('rect', { x: -130, y: -22, width: 260, height: 20, fill: O.azulOsc }, q);
    for (let i = -3; i <= 3; i++) {                                             // flores de talavera, un poco irregulares
      const fx = i * 52 * (1 - Math.abs(i) * .05), fy = -106 + (i % 2) * 6, f = el('g', { transform: `translate(${fx} ${fy}) scale(${1 - Math.abs(i) * .13} 1) rotate(${i * 9})` }, q);
      for (let a = 0; a < 6; a++) el('ellipse', { cx: 0, cy: -19, rx: 8.5, ry: 14, fill: a % 2 ? O.azul : O.azulLuz, transform: `rotate(${a * 60})` }, f);
      el('circle', { r: 7.5, fill: P.amarillo }, f);
      if (i < 3) { el('path', { d: `M${fx + 26},${-164} q10,22 0,40 q-10,-18 0,-40`, fill: O.azulOsc }, q); el('path', { d: `M${fx + 26},${-84} q9,16 0,32 q-9,-16 0,-32`, fill: O.azulLuz }, q); }
    }
    el('path', { d: 'M40,-200 C70,-130 62,-50 20,-6 L130,0 L130,-200 Z', fill: '#4A3A6E', opacity: .2 }, q);
    el('path', { d: 'M-84,-168 C-100,-130 -96,-90 -84,-62', stroke: '#fff', 'stroke-width': 9, 'stroke-linecap': 'round', fill: 'none', opacity: .75 }, q);
    el('rect', { x: -100, y: -216, width: 200, height: 24, rx: 10, fill: O.azul }, g);
    el('rect', { x: -92, y: -213, width: 110, height: 7, rx: 3.5, fill: O.azulLuz }, g);
    return g;
  }

  // ------------------------------------------------------------ REGALO (centro en x, y)
  function regalo(p, x, y, k = 1, giro = -12) {
    const g = el('g', { transform: `translate(${x} ${y}) rotate(${giro}) scale(${k})` }, p);
    const A = P.amarillo, AS = '#E09F28', AL = '#FFE28A';
    poli(g, [[-140, -60], [52, -30], [52, 138], [-128, 98]], O.morado);                 // cara de frente
    poli(g, [[52, -30], [146, -78], [138, 78], [52, 138]], O.moradoOsc);              // costado
    poli(g, [[-62, -48], [-22, -42], [-20, 122], [-56, 114]], A);                      // cinta
    poli(g, [[90, -50], [114, -62], [110, 98], [88, 113]], AS);
    poli(g, [[-140, -60], [52, -30], [52, -4], [-138, -36]], O.moradoNoche, { opacity: .45 });
    poli(g, [[-152, -98], [60, -66], [60, -22], [-150, -52]], '#9A50AB');              // tapa
    poli(g, [[60, -66], [158, -116], [156, -74], [60, -22]], '#74358A');
    poli(g, [[-152, -98], [-44, -142], [158, -116], [60, -66]], '#B271C1');
    poli(g, [[-70, -86], [-26, -79], [-26, -35], [-70, -41]], A);
    poli(g, [[-70, -86], [32, -132], [70, -127], [-26, -79]], AL);
    poli(g, [[96, -84], [122, -97], [121, -55], [96, -42]], AS);
    poli(g, [[-110, -115], [122, -97], [96, -84], [-128, -108]], A);
    [[-1, -8], [1, 6]].forEach(([s, a]) => {                                            // moño
      const m = el('g', { transform: `translate(4 -106) rotate(${a}) scale(${s * (s < 0 ? 1.08 : .96)} 1)` }, g);
      el('path', { d: 'M0,0 C16,44 40,58 74,52 L58,36 L84,28 C50,30 26,16 0,0 Z', fill: AS }, m);
      el('path', { d: 'M0,0 C12,-66 76,-98 104,-66 C122,-36 62,4 0,0 Z', fill: A }, m);
      el('path', { d: 'M10,-8 C28,-48 68,-66 84,-52 C92,-34 48,-10 10,-8 Z', fill: AS }, m);
      el('path', { d: 'M16,-34 C34,-66 70,-82 92,-68', stroke: AL, 'stroke-width': 8, 'stroke-linecap': 'round', fill: 'none' }, m);
    });
    el('ellipse', { cx: 4, cy: -108, rx: 19, ry: 17, fill: A }, g);
    el('ellipse', { cx: 0, cy: -113, rx: 9, ry: 6, fill: AL }, g);
    linea(g, [[-126, 74], [-118, -20]], O.moradoLuz, 5, { opacity: .7 });
    return g;
  }

  // ------------------------------------------------------------ LLAVES (x, y = centro del aro)
  function llaves(p, x, y, k = 1) {
    const g = el('g', { transform: `translate(${x} ${y}) scale(${k})` }, p);
    const aro = (a0, a1) => { const q = (a, r) => `${Math.cos(a) * r},${Math.sin(a) * r}`; const big = a1 - a0 > Math.PI ? 1 : 0; return `M${q(a0, 92)} A92,92 0 ${big} 1 ${q(a1, 92)}`; };
    const anillo = (a0, a1) => {
      el('path', { d: aro(a0, a1), stroke: O.oroSombra, 'stroke-width': 19, fill: 'none', 'stroke-linecap': 'round' }, g);
      el('path', { d: aro(a0, a1), stroke: O.oro, 'stroke-width': 13, fill: 'none', 'stroke-linecap': 'round', transform: 'translate(-2 -2)' }, g);
    };
    anillo(0, 6.28);
    el('path', { d: aro(3.5, 4.6), stroke: O.oroBrillo, 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round' }, g);
    // llave del portón, antigua, con cabeza de trébol
    const a = el('g', { transform: 'translate(-22 86) rotate(17)' }, g);
    const treb = (dx, dy, f, k2) => [[0, -2], [-37, 46], [37, 46]].forEach(([cx, cy]) => el('circle', { cx: cx + dx, cy: cy + dy, r: 38 * k2, fill: f }, a));
    const vast = (dx, dy, f) => { el('rect', { x: -15 + dx, y: 66 + dy, width: 30, height: 312, rx: 9, fill: f }, a); el('path', { d: `M${10 + dx},${296 + dy} h66 v28 h-22 v14 h22 v32 h-66 Z`, fill: f, stroke: f, 'stroke-width': 6, 'stroke-linejoin': 'round' }, a); };
    treb(7, 7, O.oroSombra, 1); vast(7, 7, O.oroSombra); treb(0, 0, O.oro, 1); vast(0, 0, O.oro);
    [[0, -2], [-37, 46], [37, 46]].forEach(([cx, cy]) => { el('circle', { cx, cy, r: 18, fill: O.oroHondo }, a); el('path', { d: `M${cx - 27},${cy + 2} A27,27 0 0 1 ${cx - 4},${cy - 27}`, stroke: O.oroLuz, 'stroke-width': 7, fill: 'none', 'stroke-linecap': 'round' }, a); });
    el('circle', { cx: 0, cy: -2, r: 18, fill: '#1A1C4C' }, a); [[-37, 46], [37, 46]].forEach(([cx, cy]) => el('circle', { cx, cy, r: 17, fill: '#1A1C4C' }, a));
    [94, 112, 272].forEach((yy, i) => { el('rect', { x: -23, y: yy, width: 46, height: i === 1 ? 9 : 14, rx: 5, fill: O.oro }, a); el('rect', { x: -19, y: yy + 2, width: 18, height: 4, rx: 2, fill: O.oroBrillo }, a); el('rect', { x: -23, y: yy + (i === 1 ? 6 : 10), width: 46, height: 4, rx: 2, fill: O.oroSombra }, a); });
    el('rect', { x: -9, y: 134, width: 7, height: 128, rx: 3.5, fill: O.oroBrillo }, a);
    // llave de la casa, moderna
    const b = el('g', { transform: 'translate(52 72) rotate(-22)' }, g);
    const forma = 'M-46,10 C-50,-34 50,-34 46,10 C46,44 34,56 20,66 L20,190 L10,200 L20,212 L8,226 L18,240 L4,262 L-18,244 L-18,66 C-34,56 -46,44 -46,10 Z';
    el('path', { d: forma, fill: O.oroSombra, transform: 'translate(6 7)' }, b);
    el('path', { d: forma, fill: O.oroLuz }, b);
    el('path', { d: 'M4,70 L20,66 L20,190 L10,200 L20,212 L8,226 L18,240 L4,262 Z', fill: O.oro }, b);
    el('path', { d: 'M46,10 C46,44 34,56 20,66 L-2,66 C22,50 28,20 20,-20 C38,-16 47,-6 46,10 Z', fill: O.oro }, b);
    el('ellipse', { cx: 0, cy: -2, rx: 15, ry: 11, fill: '#1A1C4C' }, b);
    linea(b, [[-6, 82], [-6, 226]], O.oroSombra, 5); el('path', { d: 'M-34,18 C-38,-8 -22,-17 -8,-20', stroke: '#FFF8DA', 'stroke-width': 7, fill: 'none', 'stroke-linecap': 'round' }, b);
    anillo(.55, 2.35);
    return g;
  }

  // ------------------------------------------------------------ LÁPIZ (x, y = punta; ang = hacia dónde se aleja)
  function lapiz(p, x, y, L, ang, w = 62) {
    const g = el('g', { transform: `translate(${x} ${y}) rotate(${ang})` }, p), h = w / 2, c = w * 1.75;
    el('path', { d: `M${c},${-h} L${L},${-h} L${L},${h} L${c},${h} Z`, fill: P.amarillo }, g);
    el('rect', { x: c - 8, y: -h, width: L - c + 8, height: w * .3, fill: '#FFE07E' }, g);
    el('rect', { x: c - 8, y: h - w * .3, width: L - c + 8, height: w * .3, fill: '#DB952A' }, g);
    el('path', { d: `M0,0 L${c},${-h} Q${c + 14},${-h * .7} ${c},${-h * .4} Q${c + 18},0 ${c},${h * .4} Q${c + 14},${h * .7} ${c},${h} Z`, fill: '#F5D3A0' }, g);
    el('path', { d: `M0,0 L${c},${h * .4} Q${c + 14},${h * .7} ${c},${h} Z`, fill: '#D9A668' }, g);
    el('path', { d: `M0,0 L${w * .56},${-h * .32} Q${w * .62},0 ${w * .56},${h * .32} Z`, fill: O.tinta }, g);
    el('rect', { x: L, y: -h - 2, width: w * .62, height: w + 4, rx: 4, fill: '#C9B7DA' }, g);
    [0.12, .34].forEach(k => el('rect', { x: L + w * k, y: -h - 2, width: 6, height: w + 4, fill: '#8F7DAA' }, g));
    el('rect', { x: L + w * .6, y: -h, width: w * .72, height: w, rx: 15, fill: O.moradoLuz }, g);
    el('rect', { x: L + w * .6, y: h * .3, width: w * .72, height: h * .7, rx: 12, fill: O.morado }, g);
    return g;
  }

  // ------------------------------------------------------------ RELOJ DE BOLSILLO (centro)
  // hora en decimal; antes = hora anterior, que queda como un eco de la manecilla
  function relojBolsillo(p, x, y, r, hora, antes) {
    const g = el('g', { transform: `translate(${x} ${y})` }, p), a = h => (h / 12) * 2 * Math.PI - Math.PI / 2;
    el('circle', { cy: -r * 1.36, r: r * .19, fill: 'none', stroke: O.oro, 'stroke-width': r * .08 }, g);
    el('rect', { x: -r * .13, y: -r * 1.2, width: r * .26, height: r * .26, rx: 5, fill: O.oroSombra }, g);
    el('circle', { cx: 5, cy: 7, r: r * 1.02, fill: O.oroSombra }, g);
    el('circle', { r, fill: O.oro }, g);
    el('path', { d: `M${-r * .9},${r * .1} A${r * .91},${r * .91} 0 0 1 ${r * .3},${-r * .86}`, stroke: O.oroBrillo, 'stroke-width': r * .06, fill: 'none', 'stroke-linecap': 'round' }, g);
    el('circle', { r: r * .82, fill: O.oroSombra }, g);
    el('circle', { r: r * .78, fill: '#FFF6E2' }, g);
    if (antes != null) {                                                       // la hora que se fue en la despedida
      const q = (h, d) => [Math.cos(a(h)) * d, Math.sin(a(h)) * d];
      const [x0, y0] = q(antes, r * .5), [x1, y1] = q(hora, r * .5);
      el('path', { d: `M0,0 L${x0},${y0} A${r * .5},${r * .5} 0 0 1 ${x1},${y1} Z`, fill: P.amarillo, opacity: .8 }, g);
      linea(g, [[0, 0], q(antes, r * .44)], '#B9A3C9', r * .075);
    }
    for (let i = 0; i < 12; i++) { const c = Math.cos(a(i)), s = Math.sin(a(i)), l = i % 3 ? .66 : .58; linea(g, [[c * r * l, s * r * l], [c * r * .7, s * r * .7]], O.tinta, i % 3 ? 4 : 8); }
    linea(g, [[0, 0], [Math.cos(a(hora)) * r * .44, Math.sin(a(hora)) * r * .44]], O.tinta, r * .085);
    const m = (hora % 1) * 12; linea(g, [[0, 0], [Math.cos(a(m)) * r * .64, Math.sin(a(m)) * r * .64]], O.tinta, r * .05);
    el('circle', { r: r * .07, fill: O.morado }, g);
    return g;
  }

  // ------------------------------------------------------------ FAROL COLONIAL (x, y = techo del farol)
  function farolPared(p, x, y, k = 1, opc = {}) {
    const g = el('g', { transform: `translate(${x} ${y}) scale(${k})` }, p), F = '#2A1A33';
    el('circle', { cy: 48, r: 150, fill: 'url(#mk-luz)' }, g);
    if (opc.brazo) { const s = opc.brazo; el('path', { d: `M${s * 62},-30 Q${s * 10},-44 0,-10 M${s * 62},10 Q${s * 40},-22 ${s * 20},-30`, stroke: F, 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round' }, g); el('rect', { x: s * 62 - 5, y: -44, width: 10, height: 66, rx: 3, fill: F }, g); }
    else if (opc.cadena) linea(g, [[0, 0], [0, -opc.cadena]], F, 4);
    poli(g, [[-25, 18], [25, 18], [17, 82], [-17, 82]], P.ventana); poli(g, [[-10, 22], [6, 22], [5, 78], [-7, 78]], '#FFF0C0');
    el('path', { d: 'M-33,20 Q-10,10 0,-12 Q10,10 33,20 Z', fill: F }, g); el('rect', { x: -21, y: 80, width: 42, height: 8, rx: 3, fill: F }, g);
    linea(g, [[-25, 18], [-17, 82]], F, 4); linea(g, [[25, 18], [17, 82]], F, 4); linea(g, [[0, 20], [0, 82]], F, 2.5);
    return g;
  }

  // ------------------------------------------------------------ PINCELADA de subrayado
  function pincelada(p, x, y, w, grosor = 16, color = P.amarillo, semilla = 1, curva = 10) {
    const r = azar(semilla), g = el('g', {}, p), N = 26, arriba = [], abajo = [];
    for (let i = 0; i <= N; i++) { const t = i / N, e = Math.pow(Math.sin(Math.PI * Math.min(1, .08 + t * .92)), .45), c = y - Math.sin(t * Math.PI) * curva - t * curva * .7; arriba.push([x + w * t, c - grosor * .5 * e * entre(r, .82, 1.1)]); abajo.unshift([x + w * t, c + grosor * .5 * e * entre(r, .75, 1.12)]); }
    poli(g, [...arriba, ...abajo], color);
    linea(g, [[x + w * .3, y - curva + grosor * .95], [x + w * .62, y - curva * 1.4 + grosor * .85], [x + w * .9, y - curva * .9 + grosor * .75]], color, grosor * .2);   // cerdas sueltas
    return g;
  }

  // ------------------------------------------------------------ PISO en perspectiva (fuga en vx, vy)
  function embaldosado(p, x0, x1, y0, y1, vx, vy, paso, tonos, junta) {
    const id = 'mko-p' + uid++, g = el('g', { 'clip-path': `url(#${id})` }, p);
    el('rect', { x: x0, y: y0, width: x1 - x0, height: y1 - y0 }, el('clipPath', { id }, p));
    el('rect', { x: x0, y: y0, width: x1 - x0, height: y1 - y0, fill: tonos[0] }, g);
    const h = y1 - vy, filas = [], fx = (n, y) => vx + n * paso * (y - vy) / h;
    for (let z = 1; ; z += paso / h * 1.15) { const y = vy + h / z; filas.push(y); if (y < y0) break; if (filas.length > 60) break; }
    for (let j = 0; j < filas.length - 1; j++) {
      const a = filas[j], b = Math.max(y0 - 2, filas[j + 1]), m = Math.ceil((x1 - x0) / paso * h / Math.max(20, b - vy)) + 2;
      for (let n = -m; n < m; n++) { const t = Math.abs((n * 7 + j * 13 + (n * j) % 5)) % tonos.length; if (t) poli(g, [[fx(n, a), a], [fx(n + 1, a), a], [fx(n + 1, b), b], [fx(n, b), b]], tonos[t]); }
      linea(g, [[x0, a], [x1, a]], junta, 2.5);
    }
    for (let n = -40; n < 40; n++) linea(g, [[fx(n, y1), y1], [fx(n, y0), y0]], junta, 2.5);
    return g;
  }

  // ------------------------------------------------------------ CORREDOR de arcos que se repite (caja x, y, w, h)
  function corredor(p, x, y, w, h, opc = {}) {
    const id = 'mko-c' + uid++, g = el('g', { 'clip-path': `url(#${id})` }, p);
    el('rect', { x, y, width: w, height: h }, el('clipPath', { id }, p));
    const vx = x + w * .53, vy = y + h * .6, K = .7, N = 8, A = w * .47, W = w * .62, Fl = h * .52, T = h * .72, Sp = h * .1;
    const e = n => Math.pow(K, n), mez = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.substr(i, 2), 16) * (1 - t) + parseInt(b.substr(i, 2), 16) * t).toString(16).padStart(2, '0')).join('');
    el('rect', { x, y, width: w, height: h, fill: '#FFDF9A' }, g);
    for (let n = N; n >= 0; n--) {
      const s = e(n), s2 = e(n + 1), t = n / N, sec = (sx, sy, q) => [vx + sx * W * q, vy + sy * q];
      // tramo entre este arco y el siguiente
      poli(g, [sec(-1, Fl, s), sec(-1, -T, s), sec(-1, -T, s2), sec(-1, Fl, s2)], mez('#8A5C88', '#FFD08A', t));
      poli(g, [sec(1, Fl, s), sec(1, -T, s), sec(1, -T, s2), sec(1, Fl, s2)], mez('#6C447A', '#F0B470', t));
      poli(g, [sec(-1, -T, s), sec(1, -T, s), sec(1, -T, s2), sec(-1, -T, s2)], mez('#3E2348', '#C98548', t));
      for (let i = 0; i < 5; i++) { const q = s + (s2 - s) * (i + .5) / 5; linea(g, [sec(-1, -T, q), sec(1, -T, q)], '#43222F', 11 * q, { opacity: .8 }); }     // vigas
      poli(g, [sec(-1, Fl, s), sec(1, Fl, s), sec(1, Fl, s2), sec(-1, Fl, s2)], mez('#8C4144', '#F0A860', t));
      for (let i = -3; i <= 3; i++) linea(g, [sec(i / 3.5, Fl, s), sec(i / 3.5, Fl, s2)], '#7B3429', 2.4 * s, { opacity: .6 });
      for (let i = 1; i < 4; i++) { const q = s + (s2 - s) * i / 4; linea(g, [sec(-1, Fl, q), sec(1, Fl, q)], '#7B3429', 2.4 * s, { opacity: .6 }); }
      el('ellipse', { cx: vx, cy: vy + Fl * (s + s2) / 2, rx: W * s * .5, ry: 13 * s, fill: '#FFD27A', opacity: .38 }, g);                                   // charco de luz
      if (n < 5) { const q = (s + s2) / 2, sd = n % 2 ? -1 : 1; farolPared(g, vx + sd * W * q * .62, vy - T * q * .66, q * .82, { cadena: 90 }); }
      // muro con el arco
      const a = A * s, y0 = vy + Fl * s, ys = vy - Sp * s, arr = vy - (Sp + A * .98 / 1) * s;
      const hueco = `M${vx - a},${y0 + 3} L${vx - a},${ys} C${vx - a},${ys - (ys - arr) * .72} ${vx - a * .56},${arr} ${vx},${arr} C${vx + a * .56},${arr} ${vx + a},${ys - (ys - arr) * .72} ${vx + a},${ys} L${vx + a},${y0 + 3} Z`;
      const M = n ? W * s : w * 1.2, tt = vy - (n ? T * s : h * 1.2);
      el('path', { d: `M${vx - M},${y0 + 2} L${vx - M},${tt} L${vx + M},${tt} L${vx + M},${y0 + 2} Z ${hueco}`, 'fill-rule': 'evenodd', fill: mez('#B58AA6', '#FFE3AE', Math.sqrt(t)) }, g);
      el('path', { d: hueco.replace(/ Z$/, ''), fill: 'none', stroke: mez('#93688F', '#F2C080', Math.sqrt(t)), 'stroke-width': 17 * s }, g);
      el('path', { d: hueco.replace(/ Z$/, ''), fill: 'none', stroke: mez('#744A7C', '#DDA060', t), 'stroke-width': 4 * s }, g);
      [-1, 1].forEach(sd => { el('rect', { x: vx + sd * a - 21 * s, y: ys - 6 * s, width: 42 * s, height: 13 * s, rx: 3 * s, fill: mez('#DDB5BE', '#FFF2D0', t) }, g); });
    }
    return g;
  }

  // ------------------------------------------------------------ PORTÓN COLONIAL azul abierto (cx, base; w = vano, h = alto total)
  // dentro(g): dibuja lo que se ve por el vano · opc.apertura: 0 cerrado … 1 abierto (animable)
  function porton(p, cx, base, w, h, dentro, opc = {}) {
    const g = el('g', {}, p), a = w / 2, ys = base - h + a * .86;
    const vano = k => `M${cx - a - k},${base} L${cx - a - k},${ys} A${a + k},${a * .86 + k} 0 0 1 ${cx + a + k},${ys} L${cx + a + k},${base} Z`;
    el('path', { d: vano(46), fill: '#E3BE8E' }, g); el('path', { d: vano(38), fill: '#F6DDB6' }, g);
    for (let i = 0; i <= 8; i++) { const t = Math.PI * (i / 8); linea(g, [[cx - Math.cos(t) * (a + 8), ys - Math.sin(t) * (a * .86 + 8)], [cx - Math.cos(t) * (a + 38), ys - Math.sin(t) * (a * .86 + 38)]], '#D8AE7C', 3); }
    [[.24], [.5], [.76]].forEach(([t]) => [-1, 1].forEach(s => linea(g, [[cx + s * (a + 8), ys + (base - ys) * t], [cx + s * (a + 38), ys + (base - ys) * t]], '#D8AE7C', 3)));
    el('path', { d: vano(8), fill: O.azulHondo }, g);
    const id = 'mko-v' + uid++; el('path', { d: vano(0) }, el('clipPath', { id }, g));
    dentro(el('g', { 'clip-path': `url(#${id})` }, g));
    // montante de barrotes torneados
    const m = el('g', { 'clip-path': `url(#${id})` }, g);
    el('rect', { x: cx - a, y: ys - 2, width: w, height: 20, fill: O.azul }, m); el('rect', { x: cx - a, y: ys + 13, width: w, height: 6, fill: O.azulHondo }, m); el('rect', { x: cx - a, y: ys - 2, width: w, height: 5, fill: O.azulLuz }, m);
    for (let i = 1; i < 9; i++) { const x = cx - a + w * i / 9; el('rect', { x: x - 5, y: ys - a, width: 10, height: a, fill: O.azul }, m); el('ellipse', { cx: x, cy: ys - 34, rx: 11, ry: 17, fill: O.azulLuz }, m); el('ellipse', { cx: x + 3, cy: ys - 32, rx: 7, ry: 14, fill: O.azul }, m); }
    // hojas abiertas hacia afuera
    [-1, 1].forEach(s => {
      const ap = opc.apertura == null ? 1 : opc.apertura, fi = ap * Math.acos(-.68), px = ap === 1 ? 1 : Math.sin(fi) / Math.sin(Math.acos(-.68));      // la hoja gira sobre la bisagra
      const x0 = cx + s * a, an = ap === 1 ? w * .34 : -Math.cos(fi) * a, q = (u, v) => [x0 + s * an * u, (ys + 14 - 26 * u * px) + (base + 44 * u * px - (ys + 14 - 26 * u * px)) * v];
      poli(g, [q(-.02, 0), q(1, 0), q(1, 1), q(-.02, 1)], s < 0 ? O.azul : O.azulOsc);
      poli(g, [q(1, 0), [q(1, 0)[0] + s * 12 * ap, q(1, 0)[1] + 8 * ap], [q(1, 1)[0] + s * 12 * ap, q(1, 1)[1] - 6 * ap], q(1, 1)], s < 0 ? O.azulLuz : O.azul);
      [[.05, .27], [.32, .6], [.65, .94]].forEach(([v0, v1]) => {
        poli(g, [q(.14, v0), q(.86, v0), q(.86, v1), q(.14, v1)], s < 0 ? O.azulOsc : O.azulHondo);
        poli(g, [q(.24, v0 + .02), q(.8, v0 + .02), q(.8, v1 - .02), q(.24, v1 - .02)], s < 0 ? O.azulLuz : O.azul);
        poli(g, [q(.24, v0 + .02), q(.3, v0 + .035), q(.3, v1 - .035), q(.24, v1 - .02)], s < 0 ? '#6C9FE3' : O.azulLuz);
        for (let i = 0; i < 4; i++) { const [bx, by] = q(.92, v0 + (v1 - v0) * (i + .5) / 4); el('circle', { cx: bx, cy: by, r: 4.5, fill: O.oro }, g); el('circle', { cx: bx - 1.4, cy: by - 1.4, r: 1.6, fill: O.oroBrillo }, g); }
      });
      const [ax, ay] = q(.12, .62); el('circle', { cx: ax, cy: ay, r: 8, fill: O.oro }, g); el('circle', { cx: ax, cy: ay + 17, r: 13, fill: 'none', stroke: O.oro, 'stroke-width': 5 }, g);
    });
    return g;
  }

  Object.assign(MK, { O, poli, linea, libro, buganvilia, hojaPalma, matera, regalo, llaves, lapiz, relojBolsillo, farolPared, pincelada, embaldosado, corredor, porton });
})();
