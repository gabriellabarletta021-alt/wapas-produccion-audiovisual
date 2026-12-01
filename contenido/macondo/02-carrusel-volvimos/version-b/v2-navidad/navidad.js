/* =====================================================================
   Post 1 · v2 navidad — capa de ajustes sobre el kit "Macondo mágico"
   ---------------------------------------------------------------------
   Se carga DESPUÉS de kit.js y ANTES de la escena. No modifica kit.js
   (lo usan otros posts): solo ajusta la paleta de esta página y reemplaza,
   para esta página, algunas funciones del kit.

   Regla de oro: la composición no cambia. Todas las funciones que reciben
   el generador aleatorio de la escena (edificio, casaColonial) consumen
   exactamente los mismos números que la versión original, así los
   edificios, casas y crispetas quedan en el mismo lugar. Lo nuevo usa
   generadores propios.

   Variante: ?v=a (morado cálido + dorado + alumbrados) o ?v=b (igual, con
   un poco más de rojo en luces y detalles).
   ===================================================================== */
(function () {
  const MK = window.MK, P = MK.P, el = MK.el, azar = MK.azar, entre = MK.entre;
  const V = (new URLSearchParams(location.search).get('v') || 'a').toLowerCase();
  const B = V === 'b';
  const ROJO = '#B8283A', ROJO_CLARO = '#D84556', ROJO_OSCURO = '#86182A';

  /* ---------------- paleta: de morado frío a morado cálido de diciembre */
  Object.assign(P, {
    cieloTop: '#2B1745', cieloMedio: '#3D1F5C', cieloRosa: '#9C3F6E', cieloDurazno: '#D9775F', horizonte: '#F0A85A',
    noche: '#1C0B2C',
    nube: '#5A3470', nubeLuz: '#76487F', nubeSombra: '#482860',
    cordillera: '#8E4F7C', cordilleraSombra: '#77416D',
    ciudadLejos: '#5C3366', ciudadLejosSombra: '#512C5C',
    cerros: '#47264F', cerrosLuz: '#5E3460', cerrosSombra: '#3A1E46',
    ciudad: ['#2F1C3F', '#36214A', '#2E1E3E'], ciudadSombra: '#24152F', ciudadLuz: '#4D2F55', ventanaApagada: '#432A4F',
    palma: '#1F1228', palmaLuz: '#2C1A35',
    ventana: '#FFC266', ventanaTibia: '#FFAA4F', luz: '#FFC867', brillo: '#FFDDA0',
    crema: '#FFF2DC', cremaSombra: '#F2CF92',
    monumento: '#FFE4AE', monumentoSombra: '#E9B873',
    // alumbrado: blanco cálido y dorado, con rojo de acento (1 de cada 5 en A; 2 de cada 5 en B)
    alumbrado: B ? ['#FFF1D0', ROJO_CLARO, '#FFC94D', '#FFE4A0', ROJO_CLARO]
                 : ['#FFF1D0', '#FFC94D', '#FFE4A0', ROJO_CLARO, '#FFD873'],
  });
  const esRojo = c => c === ROJO_CLARO;

  /* ---------------- definiciones nuevas (luz roja, bokeh, reflejo dorado) */
  const iniciarOriginal = MK.iniciar;
  MK.iniciar = function () {
    iniciarOriginal();
    const d = document.querySelector('#mk-defs defs');
    const radial = (id, paradas) => {
      const g = el('radialGradient', { id }, d);
      paradas.forEach(([o, c, a]) => el('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, g));
    };
    radial('nv-luz-roja', [[0, '#FF6A6A', .55], [.5, ROJO, .2], [1, ROJO, 0]]);
    radial('nv-luz', [[0, '#FFD98A', .7], [.45, '#FFC867', .25], [1, '#FFC867', 0]]);
    radial('nv-bokeh', [[0, '#FFD58A', .55], [.7, '#FFD58A', .42], [1, '#FFD58A', 0]]);
    radial('nv-reflejo', [[0, '#FFC04F', .75], [.55, '#FFC04F', .3], [1, '#FFC04F', 0]]);
    radial('nv-ambar', [[0, '#F0A85A', 1], [.6, '#F0A85A', .4], [1, '#F0A85A', 0]]);
    radial('nv-contacto', [[0, '#1A0A22', .55], [.6, '#1A0A22', .25], [1, '#1A0A22', 0]]);
    // reflectores de La Ermita (de abajo hacia arriba)
    const u = el('linearGradient', { id: 'nv-reflector', x1: 0, y1: 1, x2: 0, y2: 0 }, d);
    [[0, '#FFBE62', .75], [.3, '#FFC46A', .45], [.65, '#FFCF86', .2], [1, '#FFD9A0', .08]].forEach(([o, c, a]) => el('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, u));
    // tramado para el cielo (evita el banding del degradado)
    const f = el('filter', { id: 'nv-tramado', x: 0, y: 0, width: '100%', height: '100%' }, d);
    el('feTurbulence', { type: 'fractalNoise', baseFrequency: 1.4, numOctaves: 2, seed: 7, result: 'n' }, f);
    el('feColorMatrix', { in: 'n', values: '0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .07' }, f);
  };

  /* ---------------- cielo: ciruela arriba → vino → resplandor ámbar tras las montañas */
  MK.cielo = function (p, w, h, opc = {}) {
    const id = 'nv-cielo';
    const d = el('defs', {}, p);
    const g = el('linearGradient', { id, x1: 0, y1: 0, x2: 0, y2: 1 }, d);
    (opc.paradas || [[0, '#2B1745'], [.17, '#3D1F5C'], [.3, '#55256A'], [.39, '#7A306E'], [.45, '#9C3F6E'],
      [.5, '#B9566C'], [.545, '#D47566'], [.585, '#E6935E'], [.64, '#D47C62'], [.75, '#A64A68']]).forEach(([o, c]) => el('stop', { offset: o, 'stop-color': c }, g));
    el('rect', { width: w, height: h, fill: `url(#${id})` }, p);
    // resplandor ámbar detrás de las montañas, con baja opacidad
    el('ellipse', { cx: w * .5, cy: 760, rx: w * .62, ry: 190, fill: 'url(#nv-ambar)', opacity: .34 }, p);
    el('ellipse', { cx: 1400, cy: 740, rx: 1700, ry: 150, fill: 'url(#nv-ambar)', opacity: .2 }, p);
    if (opc.nocheHaciaDerecha) {
      const n = el('linearGradient', { id: id + 'n', x1: 0, y1: 0, x2: 1, y2: 0 }, d);
      [[0, 0], [.35, .08], [.7, .2], [1, .34]].forEach(([o, a]) => el('stop', { offset: o, 'stop-color': P.noche, 'stop-opacity': a }, n));
      el('rect', { width: w, height: h, fill: `url(#${id}n)` }, p);
    }
    el('rect', { width: w, height: h, filter: 'url(#nv-tramado)', opacity: 1 }, p);
  };

  /* ---------------- estrellas cálidas (mismas posiciones; blanco cálido y dorado) */
  MK.estrellas = function (p, x0, y0, x1, y1, n, semilla = 1, densidadDerecha = false) {
    const r = azar(semilla);
    for (let i = 0; i < n; i++) {
      const x = entre(r, x0, x1), y = entre(r, y0, y1);
      if (densidadDerecha && r() > Math.min(1, (x - x0) / (x1 - x0) * 1.3 + .12)) continue;
      const rad = entre(r, .8, 2.4);
      const c = i % 3 === 0 ? '#FFD88C' : '#FFEFD2';
      el('circle', { cx: x, cy: y, r: rad, fill: c, opacity: entre(r, .3, .85) * (1 - (y - y0) / (y1 - y0) * .7) }, p);
      if (rad > 2.1) el('path', { d: `M${x - rad * 3},${y} L${x + rad * 3},${y} M${x},${y - rad * 3} L${x},${y + rad * 3}`, stroke: c, 'stroke-width': .8, opacity: .45 }, p);
    }
  };

  /* ---------------- relieve: cresta con el reflejo cálido del horizonte */
  const relieveOriginal = MK.relieve;
  MK.relieve = function (p, f, x0, x1, fondo, tonos) {
    relieveOriginal(p, f, x0, x1, fondo, tonos);
    const lejano = p.id === 'lejos';
    let d = `M${x0},${(f(x0) + 3).toFixed(1)}`;
    for (let x = x0 + 6; x <= x1; x += 6) d += ` L${x},${(f(x) + 3).toFixed(1)}`;
    el('path', { d, fill: 'none', stroke: lejano ? '#F6B06A' : '#E88D68', 'stroke-width': lejano ? 6 : 8, 'stroke-linejoin': 'round', opacity: lejano ? .42 : .16 }, p);
    let d2 = `M${x0},${(f(x0) + 1.5).toFixed(1)}`;
    for (let x = x0 + 6; x <= x1; x += 6) d2 += ` L${x},${(f(x) + 1.5).toFixed(1)}`;
    if (lejano) el('path', { d: d2, fill: 'none', stroke: '#FFD49A', 'stroke-width': 1.4, opacity: .32 }, p);
  };

  /* ---------------- luces navideñas */
  function bombillo(p, x, y, color, tam = 1) {
    el('circle', { cx: x, cy: y, r: 22 * tam, fill: esRojo(color) ? 'url(#nv-luz-roja)' : 'url(#nv-luz)' }, p);
    el('circle', { cx: x, cy: y, r: 5.5 * tam, fill: color }, p);
    el('circle', { cx: x - 1.6 * tam, cy: y - 1.6 * tam, r: 1.8 * tam, fill: '#fff', opacity: .75 }, p);
  }
  MK.bombillo = bombillo;
  MK.guirnalda = function (p, puntos, caida, opc = {}) {
    const g = el('g', {}, p);
    const paso = opc.paso || 30, cable = opc.cable || '#2A1733', tam = opc.tam || 1;
    for (let i = 1; i < puntos.length; i++) {
      const [x0, y0] = puntos[i - 1], [x1, y1] = puntos[i];
      const q = el('path', { d: `M${x0},${y0} Q${(x0 + x1) / 2},${Math.max(y0, y1) + caida} ${x1},${y1}`, fill: 'none', stroke: cable, 'stroke-width': 2.5 }, g);
      const L = q.getTotalLength();
      for (let s = paso / 2, k = 0; s < L; s += paso, k++) {
        const pt = q.getPointAtLength(s);
        bombillo(g, pt.x, pt.y + 6, P.alumbrado[(k + i) % P.alumbrado.length], tam);
      }
    }
    if (opc.postes !== false) puntos.forEach(([x, y]) => el('rect', { x: x - 3, y, width: 6, height: (opc.suelo || 1350) - y, rx: 2, fill: cable }, g));
    if (opc.monos) puntos.forEach(([x, y], i) => (opc.monos === true || opc.monos.includes(i)) && mono(g, x, y - 4, 1));
    return g;
  };
  MK.lucesCornisa = function (p, x, y, w, semilla = 1) {
    for (let lx = x + 6, k = semilla; lx < x + w - 4; lx += 13, k++) {
      const c = P.alumbrado[k % 5];
      el('circle', { cx: lx, cy: y, r: 10, fill: esRojo(c) ? 'url(#nv-luz-roja)' : 'url(#nv-luz)' }, p);
      el('circle', { cx: lx, cy: y, r: 3.2, fill: c }, p);
    }
  };

  /* ---------------- moño rojo (acento): 3 tonos, sin contorno */
  function mono(p, x, y, s = 1) {
    const g = el('g', { transform: `translate(${x} ${y}) scale(${s})` }, p);
    el('path', { d: 'M-2,2 L-9,20 L-4,18 L-2,23 L3,4 Z', fill: ROJO_OSCURO }, g);
    el('path', { d: 'M2,2 L9,20 L4,18 L2,23 L-3,4 Z', fill: ROJO }, g);
    el('path', { d: 'M0,0 C-6,-10 -18,-10 -17,-1 C-16,7 -6,5 0,0 Z', fill: ROJO }, g);
    el('path', { d: 'M0,0 C6,-10 18,-10 17,-1 C16,7 6,5 0,0 Z', fill: ROJO_OSCURO }, g);
    el('path', { d: 'M-4,-3 C-8,-7 -13,-7 -14,-3', stroke: ROJO_CLARO, 'stroke-width': 2.2, fill: 'none', 'stroke-linecap': 'round' }, g);
    el('circle', { cx: 0, cy: 0, r: 3.6, fill: ROJO_CLARO }, g);
    return g;
  }
  MK.mono = mono;

  /* ---------------- crispetas con forma real sobre techos y cornisas */
  // Montoncitos del mismo modelo del kit (MK.crispeta), apoyados con sombra de contacto.
  function crispetaChica(p, x, y, r, giro, variante) {
    const s = r / 24;                       // se dibuja a r=24 para conservar los 2-3 tonos y el casco
    const g = el('g', { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(3)})` }, p);
    MK.crispeta(g, 0, 0, 24, giro, variante);
    return g;
  }
  // a lo largo de una línea (x0,y0)→(x1,y1); escala ≈ la de la nieve original
  function crispetasSobre(p, x0, y0, x1, y1, escala, semilla) {
    if (!escala || escala <= 0) return;
    const r = azar(semilla * 7 + 3);
    const L = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L, uy = (y1 - y0) / L;
    const nx = uy, ny = -ux;                                    // normal hacia arriba (y negativa)
    const g = el('g', {}, p);
    const sombras = el('g', {}, g), cuerpo = el('g', {}, g), arriba = el('g', {}, g);
    const rMed = 7 * escala + 5;
    let s = entre(r, 0, rMed * 1.4) + rMed * .8;
    let v = Math.floor(r() * 10);
    while (s < L - rMed * .9) {
      // un montoncito de 2 a 4 crispetas
      const n = 2 + Math.floor(r() * 3);
      const ini = s;
      const radios = [];
      for (let i = 0; i < n && s < L - rMed * .9; i++) {
        const cr = rMed * entre(r, .7, 1.25);
        const sx = x0 + ux * s, sy = y0 + uy * s;
        const alto = cr * entre(r, .5, .62);
        radios.push([s, cr]);
        crispetaChica(cuerpo, sx + nx * alto, sy + ny * alto, cr, entre(r, 0, 360), v++);
        s += cr * entre(r, 1.35, 1.7);
      }
      const fin = s;
      // sombra de contacto debajo del montoncito
      const cx = x0 + ux * (ini + fin) / 2 - ux * rMed * .7, cy = y0 + uy * (ini + fin) / 2 - uy * rMed * .7;
      const ang = Math.atan2(uy, ux) * 180 / Math.PI;
      el('ellipse', { cx, cy: cy + 1, rx: (fin - ini) / 2 + rMed * .4, ry: rMed * .42, fill: 'url(#nv-contacto)', transform: `rotate(${ang.toFixed(1)} ${cx} ${cy})` }, sombras);
      // una o dos encima, entre las de abajo, para que se lea "montón"
      for (let i = 1; i < radios.length; i++) {
        if (r() < .6) {
          const [sa, ra] = radios[i - 1], [sb, rb] = radios[i];
          const sm = (sa + sb) / 2, cr = Math.min(ra, rb) * entre(r, .72, .9);
          const alto = (ra + rb) / 2 * .55 + cr * .95;
          crispetaChica(arriba, x0 + ux * sm + nx * alto, y0 + uy * sm + ny * alto, cr, entre(r, 0, 360), v++);
        }
      }
      s += rMed * entre(r, 1.2, 3.6);                          // espacio entre montoncitos
    }
    return g;
  }
  MK.crispetasSobre = crispetasSobre;
  MK.nieve = (p, x, y, w, escala = 1, semilla = 1) => crispetasSobre(p, x + 4, y, x + w - 4, y, escala, semilla);

  /* ---------------- edificio: más ventanas encendidas y techos con crispetas de verdad */
  MK.edificio = function (p, x, w, top, base, opc = {}) {
    const r = opc.azar || azar(Math.round(x));
    const extra = azar(Math.round(x * 13) + 5);               // generador propio: no corre la composición
    const color = opc.color || P.ciudad[0];
    const g = el('g', {}, p);
    el('rect', { x, y: top, width: w, height: base - top + 4, rx: 3, fill: color }, g);
    el('rect', { x: x + w * .8, y: top, width: w * .2, height: base - top + 4, fill: opc.sombra || P.ciudadSombra }, g);
    el('rect', { x: x - 3, y: top - 6, width: w + 6, height: 8, rx: 3, fill: opc.cornisa || P.ciudadLuz }, g);
    if (opc.remate) el('rect', { x: x + w * .22, y: top - 6 - opc.remate, width: w * .4, height: opc.remate, rx: 2, fill: color }, g);
    if (opc.tanque) {
      el('rect', { x: x + w * .62, y: top - 30, width: 24, height: 22, rx: 3, fill: opc.cornisa || P.ciudadLuz }, g);
      el('rect', { x: x + w * .62 + 3, y: top - 8, width: 3, height: 6, fill: color }, g);
      el('rect', { x: x + w * .62 + 18, y: top - 8, width: 3, height: 6, fill: color }, g);
    }
    if (opc.antena) el('rect', { x: x + w * .4, y: top - 6 - opc.antena, width: 3, height: opc.antena, fill: color }, g);
    const v = opc.ventanas || { w: 10, h: 14, gx: 12, gy: 14, prop: .38 };
    const lejos = !!opc.ventanas;
    for (let yy = top + v.gy + 4; yy + v.h < base - 12; yy += v.h + v.gy) {
      for (let xx = x + v.gx; xx + v.w <= x + w * .8 - 4; xx += v.w + v.gx) {
        const on = r() < v.prop;                                  // mismo consumo que el original
        let fill, op = 1;
        if (on) { fill = r() < .3 ? P.ventanaTibia : P.ventana; op = entre(r, .75, 1); }
        else if (extra() < (lejos ? .32 : .42)) { fill = extra() < .35 ? P.ventanaTibia : P.ventana; op = entre(extra, .55, .9); }
        else fill = opc.apagada || P.ventanaApagada;
        el('rect', { x: xx, y: yy, width: v.w, height: v.h, rx: 1.5, fill, opacity: op }, g);
      }
    }
    if (opc.luces) MK.lucesCornisa(g, x, top + 10, w, Math.round(x));
    if (opc.nieve) crispetasSobre(g, x + 1, top - 6, x + w - 1, top - 6, opc.nieve, Math.round(x));
    return g;
  };

  /* ---------------- casa colonial (San Antonio): crispetas sobre el tejado */
  MK.casaColonial = function (p, x, base, w, h, opc = {}) {
    const r = opc.azar || azar(Math.round(x));
    const muro = opc.muro || P.muros[0];
    const g = el('g', {}, p);
    el('rect', { x, y: base - h, width: w, height: h + 4, rx: 2, fill: muro }, g);
    el('rect', { x: x + w * .82, y: base - h, width: w * .18, height: h + 4, fill: '#000', opacity: .08 }, g);
    el('rect', { x, y: base - 18, width: w, height: 18, fill: '#C9A27A', opacity: .55 }, g);
    const alero = 16, techo = h * .38;
    el('path', { d: `M${x - alero},${base - h + 4} L${x + w * .5},${base - h - techo} L${x + w + alero},${base - h + 4} Z`, fill: P.teja }, g);
    el('path', { d: `M${x + w * .5},${base - h - techo} L${x + w + alero},${base - h + 4} L${x + w * .5},${base - h + 4} Z`, fill: P.tejaSombra }, g);
    el('rect', { x: x - alero, y: base - h + 1, width: w + alero * 2, height: 7, rx: 3, fill: P.tejaSombra }, g);
    const techoG = el('g', {}, p);                                   // se dibuja al final, encima de las ventanas
    if (opc.nieve) {
      const n = Math.round(w / 22);
      for (let i = 0; i <= n; i++) entre(r, 9, 15);                  // mismo consumo que el original
      const yA = base - h + 2, yP = base - h - techo + 2, xm = x + w * .5;
      crispetasSobre(techoG, x - alero + 6, yA, xm, yP, opc.nieve * .95, Math.round(x));
      crispetasSobre(techoG, xm, yP, x + w + alero - 6, yA, opc.nieve * .95, Math.round(x) + 1);
    }
    const nv = Math.max(1, Math.floor(w / 70));
    for (let i = 0; i < nv; i++) {
      const vx = x + (w / (nv + 1)) * (i + 1) - 17, vy = base - h + h * .28;
      const on = r() < .75 || true;                                   // todas encendidas (consume igual)
      if (on) el('circle', { cx: vx + 17, cy: vy + 26, r: 50, fill: 'url(#mk-luz)' }, g);
      el('rect', { x: vx - 4, y: vy - 4, width: 42, height: 60, rx: 2, fill: P.madera }, g);
      el('rect', { x: vx, y: vy, width: 34, height: 52, rx: 1, fill: P.ventana }, g);
      for (let k = 1; k < 4; k++) el('rect', { x: vx + k * 8.5 - 1, y: vy, width: 2, height: 52, fill: P.maderaOscura }, g);
    }
    if (w > 120) el('path', { d: `M${x + w - 52},${base} L${x + w - 52},${base - 62} Q${x + w - 34},${base - 80} ${x + w - 16},${base - 62} L${x + w - 16},${base} Z`, fill: '#6E3F26' }, g);
    g.appendChild(techoG);
    return g;
  };

  /* ---------------- capilla de San Antonio: crispetas sobre sus tejados */
  const capillaOriginal = MK.capillaSanAntonio;
  MK.capillaSanAntonio = function (p, cx, base, opc = {}) {
    const g = capillaOriginal(p, cx, base, {});
    if (opc.nieve) {
      const k = opc.nieve;
      crispetasSobre(g, cx - 100, base - 146, cx - 2, base - 212, k, 77);
      crispetasSobre(g, cx + 2, base - 212, cx + 100, base - 146, k, 78);
      crispetasSobre(g, cx - 35, base - 298, cx - 2, base - 348, k * .7, 79);
      crispetasSobre(g, cx + 2, base - 348, cx + 35, base - 298, k * .7, 80);
    }
    return g;
  };

  /* ---------------- La Ermita: iluminada desde abajo con luz cálida, como iglesia en Navidad */
  const ermitaOriginal = MK.ermita;
  MK.ermita = function (p, cx, base, escala = 1) {
    // halo cálido detrás
    el('ellipse', { cx, cy: base - 420 * escala, rx: 560 * escala, ry: 600 * escala, fill: 'url(#mk-brillo)', opacity: .45 }, p);
    const g = ermitaOriginal(p, cx, base, escala);
    // tinte cálido: la piedra lila toma el dorado de los reflectores (de abajo hacia arriba)
    const id = 'nv-ermita-clip';
    const cp = el('clipPath', { id }, p);
    [...g.children].forEach(n => {
      if (['rect', 'path'].includes(n.tagName) && n.getAttribute('fill') && n.getAttribute('fill') !== 'none' && !String(n.getAttribute('fill')).startsWith('url')) {
        const c = n.cloneNode(); c.removeAttribute('fill'); c.removeAttribute('opacity'); c.setAttribute('transform', g.getAttribute('transform')); cp.appendChild(c);
      }
    });
    const luz = el('g', { 'clip-path': `url(#${id})`, style: 'mix-blend-mode:soft-light' }, p);
    el('rect', { x: cx - 340 * escala, y: base - 1140 * escala, width: 680 * escala, height: 1140 * escala, fill: 'url(#nv-reflector)' }, luz);
    const luz2 = el('g', { 'clip-path': `url(#${id})`, opacity: .62 }, p);
    el('rect', { x: cx - 340 * escala, y: base - 1140 * escala, width: 680 * escala, height: 1140 * escala, fill: 'url(#nv-reflector)' }, luz2);
    // reflectores en el suelo
    [-250, -120, 120, 250].forEach(dx => el('ellipse', { cx: cx + dx * escala, cy: base - 10, rx: 90 * escala, ry: 130 * escala, fill: 'url(#nv-luz)', opacity: .8 }, p));
    // corona en la portada con moño rojo (acento)
    const py = base - 296 * escala;
    const cg = el('g', {}, p);
    const rr = 24 * escala;
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * Math.PI * 2;
      el('circle', { cx: cx + Math.cos(a) * rr, cy: py + 34 * escala + Math.sin(a) * rr, r: 7.5 * escala, fill: i % 2 ? '#2F5A3E' : '#3D7550' }, cg);
    }
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * Math.PI * 2 + .3;
      el('circle', { cx: cx + Math.cos(a) * rr, cy: py + 34 * escala + Math.sin(a) * rr, r: 2.6 * escala, fill: i % 2 ? '#FFD873' : ROJO_CLARO }, cg);
    }
    mono(cg, cx, py + 34 * escala + rr + 2, .9 * escala);
    return g;
  };

  /* ---------------- reflejo dorado en las crispetas cercanas a una luz */
  // [x, y, alcance, intensidad]: empaque, Ermita, capilla, Cristo Rey, Tres Cruces, luna y alumbrados
  MK.LUCES = [];
  let idReflejo = 0;
  function reflejo(g, x, y, r, giro, variante) {
    let mejor = null, fuerza = 0;
    MK.LUCES.forEach(([lx, ly, al, k]) => {
      const dd = Math.hypot(lx - x, ly - y);
      const f = k * Math.max(0, 1 - dd / al);
      if (f > fuerza) { fuerza = f; mejor = [lx, ly]; }
    });
    if (fuerza < .06 || r < 10) return;
    const v = MK.SET[((variante % 10) + 10) % 10];
    const a = -giro * Math.PI / 180, dx = mejor[0] - x, dy = mejor[1] - y, n = Math.hypot(dx, dy) || 1;
    const lx = (dx * Math.cos(a) - dy * Math.sin(a)) / n, ly = (dx * Math.sin(a) + dy * Math.cos(a)) / n;
    const id = 'nv-rf' + (idReflejo++);
    const cp = el('clipPath', { id }, g);
    v.lob.forEach(([bx, by, br]) => el('circle', { cx: bx * r, cy: by * r, r: br * r }, cp));
    el('circle', { cx: lx * r * 1.05, cy: ly * r * 1.05, r: r * 1.25, fill: 'url(#nv-reflejo)', opacity: Math.min(.9, fuerza * 1.1), 'clip-path': `url(#${id})` }, g);
  }
  const crispetaEnOriginal = MK.crispetaEn;
  MK.crispetaEn = function (p, x, y, r, giro, variante, plano) {
    const g = crispetaEnOriginal(p, x, y, r, giro, variante, plano);
    g.classList.add('nv-cr'); g.dataset.plano = plano; g.dataset.capa = p.id;
    if (plano !== 'lejos') reflejo(g, x, y, r, giro, variante);
    return g;
  };

  /* ---------------- bokeh dorado muy sutil cerca del horizonte */
  MK.bokeh = function (p, x0, x1, y0, y1, n, semilla, evitar = []) {
    const r = azar(semilla);
    for (let i = 0, k = 0; i < n && k < n * 20; k++) {
      const x = entre(r, x0, x1), y = entre(r, y0, y1), rad = entre(r, 7, 22);
      if (evitar.some(([a, b, c, d]) => x > a - rad && x < c + rad && y > b - rad && y < d + rad)) continue;
      el('circle', { cx: x, cy: y, r: rad, fill: 'url(#nv-bokeh)', opacity: entre(r, .1, .22) }, p);
      i++;
    }
  };

  MK.VARIANTE = V;
})();
