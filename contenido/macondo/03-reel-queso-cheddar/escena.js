/* =====================================================================
   Escena compartida del reel de Queso cheddar: paleta y funciones de dibujo del mar de cheddar.
   Requiere kit.js y personajes.js, y en la página: $, el, azar, entre, W, H y las capas
   #cielo, #mar, #ola, #medio, #frente y #escena.
   ===================================================================== */
/* ============================================================ PALETA: el mar de cheddar al atardecer */
const C = {
  cielo: [[0, '#D9531A'], [.18, '#E8691F'], [.36, '#F2862A'], [.52, '#F9A63E'], [.64, '#FFC765'], [.72, '#FFDC93']],
  sol: '#FFF3CF', solHalo: '#FFE7A8',
  nube: '#F59A45', nubeLuz: '#FFD27E', nubeSombra: '#E27A2E',
  marLejos: '#F6A445', marLejosLuz: '#FFD58A',
  queso: '#E5701A', quesoMedio: '#EE8726', quesoLuz: '#FBAA3E', quesoBrillo: '#FFE6A6', quesoOscuro: '#BF530E', quesoEspeso: '#963A06',
  tubo: '#A9420B', tuboLuz: '#FFD27A',
  arena: '#F3C475', arenaSombra: '#DDA052',
  palma: '#8A3510', palmaLuz: '#A8481A',
};

let uid = 0;
const id = p => p + (uid++);
function defs(p) { return p.querySelector('defs') || el('defs', {}, p); }
function lineal(p, paradas, x1 = 0, y1 = 0, x2 = 0, y2 = 1) {
  const i = id('g'); const g = el('linearGradient', { id: i, x1, y1, x2, y2 }, defs(p));
  paradas.forEach(([o, c, a = 1]) => el('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, g)); return `url(#${i})`;
}
function radial(p, paradas, cx = .5, cy = .5, r = .5) {
  const i = id('r'); const g = el('radialGradient', { id: i, cx, cy, r }, defs(p));
  paradas.forEach(([o, c, a = 1]) => el('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, g)); return `url(#${i})`;
}
function desenfoque(p, sd) {
  const i = id('b'); const f = el('filter', { id: i, x: '-50%', y: '-50%', width: '200%', height: '200%' }, defs(p));
  el('feGaussianBlur', { stdDeviation: sd }, f); return `url(#${i})`;
}

/* ============================================================ CIELO: sol enorme, nubes alargadas */
function cielo(horizonte, solX = 540, solY = null) {
  const s = $('cielo');
  const sy = solY ?? horizonte + 40;
  const i = id('g'); const g = el('linearGradient', { id: i, x1: 0, y1: 0, x2: 0, y2: horizonte, gradientUnits: 'userSpaceOnUse' }, defs(s));
  // arriba índigo profundo → magenta → coral → naranja → dorado en el horizonte
  [[0, '#1C1F5C'], [.2, '#4A2468'], [.38, '#A8326E'], [.55, '#E9583A'], [.72, '#F58A2C'], [.88, '#FFB547'], [1, '#FFE2A2']].forEach(([o, c]) => el('stop', { offset: o, 'stop-color': c }, g));
  el('rect', { width: W, height: H, fill: `url(#${i})` }, s);
  // estrellas tempranas en el índigo
  const re = azar(77);
  for (let k = 0; k < 70; k++) { const y = Math.pow(re(), 1.6) * horizonte * .35; el('circle', { cx: re() * W, cy: y, r: .8 + re() * 2, fill: '#FFF4E2', opacity: .25 + re() * .5 }, s); }
  el('circle', { cx: solX, cy: sy, r: 980, fill: radial(s, [[0, '#FFF1C4', .85], [.25, '#FFD98A', .45], [1, '#FFB04A', 0]]) }, s);
  for (let k = 0; k < 11; k++) {
    const a = Math.PI + (k + .5) * Math.PI / 11;
    el('path', { d: `M${solX},${sy} L${solX + Math.cos(a - .04) * 1600},${sy + Math.sin(a - .04) * 1600} L${solX + Math.cos(a + .04) * 1600},${sy + Math.sin(a + .04) * 1600} Z`, fill: '#FFF3CF', opacity: .05 }, s);
  }
  // nubes alargadas: las altas violeta-magenta, las bajas coral; borde de abajo encendido por el sol
  const nubes = [[200, horizonte - 900, 560, 1, 0], [860, horizonte - 760, 480, 2, 0], [420, horizonte - 560, 700, 3, 1], [980, horizonte - 400, 420, 4, 1], [110, horizonte - 300, 360, 5, 2]];
  const tonos = [['#7A2E6E', '#9A3D7E', '#F08A6A'], ['#C94A5A', '#DA6466', '#FFC07A'], ['#E46A3A', '#F08A4A', '#FFD98C']];
  nubes.forEach(([x, y, w, sd, tn]) => {
    const r = azar(sd * 13);
    const [cuerpo, luz, borde] = tonos[tn];
    const gg = el('g', {}, s);
    const lob = [];
    let cx = x - w / 2;
    while (cx < x + w / 2) { const rx = entre(r, w * .12, w * .22); lob.push([cx + rx, y - entre(r, 0, 16), rx, entre(r, 18, 34)]); cx += rx * entre(r, 1.1, 1.5); }
    lob.forEach(([lx, ly, rx, ry]) => el('ellipse', { cx: lx, cy: ly + 9, rx, ry, fill: borde }, gg));
    lob.forEach(([lx, ly, rx, ry]) => el('ellipse', { cx: lx, cy: ly, rx, ry, fill: cuerpo }, gg));
    lob.forEach(([lx, ly, rx, ry], k) => k % 2 || el('ellipse', { cx: lx - rx * .2, cy: ly - ry * .3, rx: rx * .6, ry: ry * .5, fill: luz }, gg));
  });
  // sol
  el('circle', { cx: solX, cy: sy, r: 340, fill: '#FFE9A6', opacity: .4 }, s);
  el('circle', { cx: solX, cy: sy, r: 280, fill: '#FFF2C6' }, s);
  el('circle', { cx: solX - 60, cy: sy - 110, r: 150, fill: '#FFFBEA', opacity: .45 }, s);
}

/* ============================================================ MAR LEJANO con reflejo del sol */
function marLejano(horizonte, solX = 540) {
  const s = $('mar');
  el('rect', { x: 0, y: horizonte, width: W, height: H - horizonte, fill: lineal(s, [[0, C.marLejosLuz], [.08, C.marLejos], [.45, C.queso], [.8, C.quesoOscuro], [1, '#8A3305']]) }, s);
  el('rect', { x: 0, y: horizonte - 2, width: W, height: 5, fill: '#FFF0C0', opacity: .8 }, s);
  // columna de destellos del sol sobre el cheddar
  const r = azar(9);
  for (let y = horizonte + 8; y < H; y += 9 + (y - horizonte) * .03) {
    const t = (y - horizonte) / (H - horizonte);
    const ancho = 70 + t * 520;
    for (let k = 0; k < 3; k++) {
      const w = entre(r, 20, 90) * (1 + t * 2), x = solX + entre(r, -ancho / 2, ancho / 2);
      el('rect', { x: x - w / 2, y, width: w, height: 3 + t * 7, rx: 3, fill: k ? C.quesoBrillo : '#FFF6D8', opacity: (1 - t) * .9 }, s);
    }
  }
  // ondulaciones lejanas
  for (let i = 0; i < 40; i++) {
    const y = horizonte + 20 + Math.pow(r(), 1.6) * (H - horizonte), w = 30 + (y - horizonte) * .25;
    el('rect', { x: entre(r, -40, W), y, width: w, height: 3 + (y - horizonte) * .006, rx: 2, fill: C.quesoLuz, opacity: .6 }, s);
  }
}

/* ============================================================ CHEDDAR: detalles de material */
function gotas(p, pts) {                                   // gotas que se desprenden (forma de lágrima con brillo)
  pts.forEach(([x, y, r, a = 0]) => {
    const g = el('g', { transform: `translate(${x} ${y}) rotate(${a})` }, p);
    el('path', { d: `M0,${-r * 2.3} Q${r * 1.05},${-r * .3} 0,${r} Q${-r * 1.05},${-r * .3} 0,${-r * 2.3} Z`, fill: C.quesoMedio }, g);
    el('path', { d: `M${r * .15},${-r * 1.4} Q${r * .9},${-r * .2} ${r * .25},${r * .8} Q${r * .9},${r * .1} ${r * .15},${-r * 1.4} Z`, fill: C.quesoOscuro, opacity: .55 }, g);
    el('ellipse', { cx: -r * .32, cy: -r * .25, rx: r * .24, ry: r * .42, fill: '#FFF4D2' }, g);
  });
}
function burbujas(p, pts) {
  pts.forEach(([x, y, r]) => {
    el('circle', { cx: x, cy: y, r, fill: C.quesoLuz, opacity: .5 }, p);
    el('circle', { cx: x, cy: y, r, fill: 'none', stroke: C.quesoBrillo, 'stroke-width': Math.max(1.5, r * .18), opacity: .9 }, p);
    el('circle', { cx: x - r * .35, cy: y - r * .35, r: r * .22, fill: '#FFFBEA' }, p);
  });
}
function hilos(p, pts) {                                    // brillos largos que siguen la curva de la ola
  pts.forEach(([d, w, op = .9]) => el('path', { d, fill: 'none', stroke: C.quesoBrillo, 'stroke-width': w, 'stroke-linecap': 'round', opacity: op }, p));
}
function espuma(p, x, y, w, semilla, k = 1) {               // espuma dorada: burbujas grandes + crispetas sueltas
  const r = azar(semilla);
  const g = el('g', {}, p);
  for (let i = 0; i < w / 18; i++) {
    const cx = x + entre(r, 0, w), cy = y + entre(r, -14, 14) * k, rr = entre(r, 10, 26) * k;
    el('circle', { cx: cx + rr * .15, cy: cy + rr * .2, r: rr, fill: C.quesoOscuro, opacity: .5 }, g);
    el('circle', { cx, cy, r: rr, fill: C.quesoLuz }, g);
    el('circle', { cx: cx - rr * .3, cy: cy - rr * .3, r: rr * .45, fill: '#FFE9B4' }, g);
  }
  return g;
}

/* ============================================================ LA OLA: tubo de cheddar con volumen
   Coordenadas de diseño: el tubo abre hacia la izquierda; el labio cae en (230, 1300). */
function tubo(p, tf = '', opc = {}) {
  // ola de perfil que rompe hacia la izquierda: espalda larga a la derecha, labio que se enrosca en espiral
  const g = el('g', { transform: tf }, p);
  const halo = id('h'); const fh = el('filter', { id: halo, x: '-20%', y: '-20%', width: '140%', height: '140%' }, defs(p));
  el('feGaussianBlur', { stdDeviation: 22 }, fh);
  const crestaD = 'M1180,1460 C1150,1200 1080,900 940,720 C820,570 640,500 470,540 C320,575 210,680 180,820 C160,920 210,1000 290,1000 C360,1000 400,940 380,880 C364,836 320,830 300,860';
  const cuerpo = crestaD + ' C340,820 420,800 490,830 C590,875 650,980 670,1120 C690,1260 660,1380 620,1460 Z';
  el('path', { d: cuerpo, fill: '#FFF0BE', opacity: .85, filter: `url(#${halo})` }, g);   // contraluz: halo del sol detrás de la cresta
  el('path', { d: cuerpo, fill: lineal(p, [[0, C.quesoLuz], [.25, C.quesoMedio], [.55, C.queso], [.85, C.quesoOscuro], [1, C.quesoEspeso]]) }, g);
  // cara de la ola (bajo el labio): más oscura y espesa
  el('path', { d: 'M490,830 C590,875 650,980 670,1120 C690,1260 660,1380 620,1460 L760,1460 C790,1300 780,1120 720,980 C670,880 600,840 490,830 Z', fill: C.quesoOscuro, opacity: .6 }, g);
  // interior del rizo: contraluz dorado que se oscurece hacia adentro
  el('path', { d: 'M300,860 C340,820 420,800 490,830 C560,860 612,920 640,1000 C580,948 500,918 430,914 C370,910 322,898 300,860 Z',
    fill: radial(p, [[0, '#FFE6A0'], [.5, '#FFBE55'], [1, C.tubo]], .35, .4, .8) }, g);
  el('path', { d: 'M300,860 C320,830 364,836 380,880 C392,920 370,960 330,972 C360,940 356,890 300,860 Z', fill: C.tubo, opacity: .8 }, g);
  // brillos largos de la cresta y del rizo
  hilos(g, [
    ['M1150,1320 C1110,1100 1040,900 920,760 C810,630 650,570 500,600', 28],
    ['M460,606 C340,640 250,730 226,840', 16],
    ['M1090,1240 C1060,1080 1010,960 950,880', 9, .7],
    ['M238,900 C250,950 280,975 316,978', 8, .8],
    ['M1010,1100 C990,1180 980,1280 980,1380', 7, .45],
    ['M880,980 C860,1080 850,1200 850,1330', 6, .4],
  ]);
  // escurridos verticales en la cara
  [[700, 1130, 90], [735, 1200, 120], [610, 1010, 70]].forEach(([x, y, l]) => el('path', { d: `M${x},${y} L${x + 4},${y + l}`, stroke: C.quesoEspeso, 'stroke-width': 10, 'stroke-linecap': 'round', opacity: .35 }, g));
  burbujas(g, [[1060, 1060, 16], [990, 960, 9], [1110, 1210, 12], [930, 860, 7], [1030, 1330, 10], [880, 1180, 8], [800, 1050, 6]]);
  // gotas que caen del labio al mar
  gotas(g, [[330, 1050, 12], [300, 1140, 8], [360, 1230, 10], [320, 1330, 7], [420, 1000, 7], [270, 1050, 6]]);
  // corona de espuma en la cresta: burbujas doradas y crispetas
  espuma(g, 380, 530, 300, 31, .8);
  [[520, 500, 30, 2], [640, 520, 24, 5], [420, 540, 22, 8], [740, 560, 26, 1]].forEach(([x, y, r, v], i) => MK.crispeta(g, x, y, r, i * 60, v));
  // espuma en la base
  espuma(g, 500, 1450, 700, 8, 1);
  return g;
}

// gotas y crispetas que salen volando desde la cresta
function rocio(p, x, y, rad, n, semilla, opc = {}) {
  const r = azar(semilla);
  for (let i = 0; i < n; i++) {
    const a = (opc.a0 ?? -Math.PI * .95) + r() * (opc.da ?? Math.PI * .8), d = rad * (.3 + r());
    const gx = x + Math.cos(a) * d, gy = y + Math.sin(a) * d;
    if (r() < .35) gotas(p, [[gx, gy, entre(r, 5, 12), a * 57.3 + 90]]);
    else burbujas(p, [[gx, gy, entre(r, 4, 10)]]);
  }
}

/* ============================================================ ORILLA: arena de crispetas, palmeras */
function palma(p, x, base, h, inclina, sd) {
  const g = MK.palma(p, x, base, h, inclina, sd);
  g.querySelectorAll('path').forEach((n, i) => n.setAttribute('fill', i % 3 ? C.palma : C.palmaLuz));
}
function orilla(p, y0) {
  // arena: cordón con relieve suave hecho de crispetas
  const f = x => y0 + 26 * Math.sin(x / 170) + 14 * Math.sin(x / 63 + 1);
  let d = `M0,${H} L0,${f(0)}`; for (let x = 6; x <= W; x += 6) d += ` L${x},${f(x).toFixed(1)}`; d += ` L${W},${H} Z`;
  el('path', { d, fill: C.arenaSombra }, p);
  el('path', { d, fill: C.arena, transform: 'translate(0 18)' }, p);
  const r = azar(41);
  el('path', { d, fill: lineal(p, [[0, '#F7CF84'], [.4, C.arena], [1, C.arenaSombra]]), transform: 'translate(0 18)' }, p);
  for (let k = 0; k < 70; k++) {                                     // granos de arena
    el('ellipse', { cx: entre(r, 0, W), cy: y0 + 40 + Math.pow(r(), 1.3) * (H - y0), rx: entre(r, 3, 8), ry: entre(r, 2, 4), fill: '#E6AE5C', opacity: .7 }, p);
  }
  // crispetas sueltas, más grandes hacia la cámara
  for (let k = 0; k < 34; k++) {
    const t = Math.pow(r(), .8), y = y0 + 30 + t * (H - y0 - 30);
    MK.crispeta(p, entre(r, -20, W + 20), y, 12 + t * 46, entre(r, 0, 360), Math.floor(r() * 10));
  }
}
function boya(p, x, y, r, sd) {                              // crispeta flotando con su sombrero de cheddar
  el('ellipse', { cx: x, cy: y + r * .55, rx: r * 1.5, ry: r * .32, fill: C.quesoOscuro, opacity: .5 }, p);
  MK.crispeta(p, x, y, r, sd * 37, sd);
  el('ellipse', { cx: x, cy: y + r * .6, rx: r * 1.25, ry: r * .26, fill: C.quesoLuz }, p);
  el('ellipse', { cx: x - r * .3, cy: y + r * .54, rx: r * .4, ry: r * .08, fill: C.quesoBrillo }, p);
}

/* ============================================================ PRODUCTO */
function empaque(p, x, y, ancho, giro) {
  el('circle', { cx: x, cy: y, r: ancho * 1.05, fill: radial(p, [[0, '#FFF3CF', .85], [.45, '#FFD98A', .45], [1, '#FFB04A', 0]]) }, p);
  const lado = ancho / 1422 * 3000;            // render oficial 3000 × 3000 con la bolsa ≈ 1422 × 2178 al centro
  el('image', { href: 'assets/paquete-queso-cheddar-1200.png', x: x - lado / 2, y: y - lado / 2, width: lado, height: lado,
    transform: `rotate(${giro} ${x} ${y})`, filter: 'url(#mk-sombra)' }, p);
}

function texto(html, top, extra = '') {
  const d = document.createElement('div');
  d.className = 'txt';
  d.style.cssText = `top:${top}px;z-index:30;${extra}`;
  d.innerHTML = html;
  $('escena').appendChild(d);
  return d;
}
