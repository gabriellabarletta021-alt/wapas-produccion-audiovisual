/* =====================================================================
   Kit de ilustración "Macondo mágico" — Macondo Tropical Foods
   ---------------------------------------------------------------------
   Ilustración vectorial editorial con volumen suave:
   - formas planas con 2–3 tonos por forma, sin contornos negros;
   - degradados solo en cielos y luces;
   - geometría amable, esquinas levemente redondeadas;
   - siempre una fuente de luz cálida con resplandor;
   - un set fijo de crispetas que se reutiliza en todos los posts.
   El grano se aplica con la clase CSS .mk-grano (ver kit.css).

   Uso:
     <script src="kit.js"></script>
     MK.iniciar();                         // crea los degradados y filtros compartidos (una vez por página)
     const g = MK.el('g', {}, miSvg);
     MK.crispeta(g, 400, 300, 80, 15, 3);  // x, y, radio, giro, variante (0–9)
     MK.ermita(g, 540, 1300, 0.7);
   Todas las funciones dibujan dentro del elemento SVG que reciben.
   ===================================================================== */
(function () {
  const NS = 'http://www.w3.org/2000/svg';

  // ------------------------------------------------------------ paleta
  const P = {
    // cielo de noche (registro "magia")
    cieloTop: '#16163A', cieloMedio: '#3A2A62', cieloRosa: '#B85C86', cieloDurazno: '#F4A774', horizonte: '#FFD7A0',
    noche: '#0E0C2A',
    nube: '#56437E', nubeLuz: '#6C5795', nubeSombra: '#47376C',
    // relieve, de lejos a cerca (cada plano lejano es más claro)
    cordillera: '#8C5C8C', cordilleraSombra: '#7A4F80',
    ciudadLejos: '#5E3F72', ciudadLejosSombra: '#553868',
    cerros: '#45305F', cerrosLuz: '#56406F', cerrosSombra: '#3B2953',
    ciudad: ['#2C2146', '#33264F', '#2A2442'], ciudadSombra: '#221A39', ciudadLuz: '#41335F', ventanaApagada: '#3E3160',
    vegetacion: '#1F3540', vegetacionMedia: '#284451', vegetacionLuz: '#36586A', tronco: '#1A1430',
    palma: '#1C1531', palmaLuz: '#271D40',
    rio: '#241D46', rioLuz: '#3A2F66',
    // luz
    ventana: '#FFC768', ventanaTibia: '#FFB45C', luz: '#FFD27A', brillo: '#FFE6B8',
    // crispeta
    crema: '#FFF4E2', cremaSombra: '#F3D59E', caramelo: '#D4923E', casco: '#C26A22', cascoOscuro: '#8E4514', brilloCrispeta: '#FFFEFA',
    // monumentos
    monumento: '#FFEBD0', monumentoSombra: '#E2C9AE',
    ermitaBlanco: '#F6F4FA', ermitaPanel: '#BCC5DB', ermitaSombra: '#97A3C0', ermitaOscuro: '#6E7B9E', dorado: '#E3A84A',
    // San Antonio
    teja: '#B9553A', tejaSombra: '#93402C', madera: '#7A4A2E', maderaOscura: '#5B3520',
    muros: ['#F3E5CF', '#EEDCC0', '#F6EDE0', '#E8C99A'],
    // marca
    amarillo: '#FFC93C', rojo: '#E1402B', mariposa: '#FCC32E', mariposaSombra: '#E9A916',
    alumbrado: ['#FFC93C', '#FF7A59', '#FFF4E2', '#7FD6C2', '#FF9BC2'],
  };

  // ------------------------------------------------------------ utilidades
  function el(tag, attrs = {}, padre) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (padre) padre.appendChild(e);
    return e;
  }
  function azar(semilla) { let s = semilla >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
  const entre = (r, a, b) => a + (b - a) * r();

  // ------------------------------------------------------------ definiciones compartidas
  function iniciar() {
    if (document.getElementById('mk-defs')) return;
    const s = el('svg', { id: 'mk-defs', width: 0, height: 0, style: 'position:absolute;width:0;height:0' }, document.body);
    const d = el('defs', {}, s);
    const radial = (id, color, op) => {
      const g = el('radialGradient', { id }, d);
      el('stop', { offset: 0, 'stop-color': color, 'stop-opacity': op }, g);
      el('stop', { offset: .55, 'stop-color': color, 'stop-opacity': op * .35 }, g);
      el('stop', { offset: 1, 'stop-color': color, 'stop-opacity': 0 }, g);
    };
    radial('mk-luz', P.luz, .75);          // resplandor de una luz pequeña
    radial('mk-brillo', P.brillo, .6);     // resplandor amplio (luna, monumentos, producto)
    radial('mk-halo', '#FFD98A', .7);      // halo del producto
    const sombra = (id, dx, dy, sd, op) => {
      const f = el('filter', { id, x: '-40%', y: '-40%', width: '180%', height: '190%' }, d);
      el('feDropShadow', { dx, dy, stdDeviation: sd, 'flood-color': '#120A28', 'flood-opacity': op }, f);
    };
    sombra('mk-sombra', 8, 16, 14, .42);
    sombra('mk-sombra-suave', 3, 6, 5, .28);
    const desenfoque = (id, sd) => {
      const f = el('filter', { id, x: '-50%', y: '-50%', width: '200%', height: '200%' }, d);
      el('feGaussianBlur', { stdDeviation: sd }, f);
    };
    desenfoque('mk-lejos', 1.4);
    desenfoque('mk-medio', .55);
  }

  // ------------------------------------------------------------ CIELO
  function cielo(p, w, h, opc = {}) {
    const id = 'mk-cielo-' + Math.round(Math.random() * 1e9);
    const d = el('defs', {}, p);
    const g = el('linearGradient', { id, x1: 0, y1: 0, x2: 0, y2: 1 }, d);
    const paradas = opc.paradas || [[0, P.cieloTop], [.3, P.cieloMedio], [.5, P.cieloRosa], [.6, P.cieloDurazno], [.7, P.horizonte]];
    paradas.forEach(([o, c]) => el('stop', { offset: o, 'stop-color': c }, g));
    el('rect', { width: w, height: h, fill: `url(#${id})` }, p);
    if (opc.nocheHaciaDerecha) {
      const n = el('linearGradient', { id: id + 'n', x1: 0, y1: 0, x2: 1, y2: 0 }, d);
      [[0, 0], [.35, .1], [.7, .26], [1, .42]].forEach(([o, a]) => el('stop', { offset: o, 'stop-color': P.noche, 'stop-opacity': a }, n));
      el('rect', { width: w, height: h, fill: `url(#${id}n)` }, p);
    }
  }

  function estrellas(p, x0, y0, x1, y1, n, semilla = 1, densidadDerecha = false) {
    const r = azar(semilla);
    for (let i = 0; i < n; i++) {
      const x = entre(r, x0, x1), y = entre(r, y0, y1);
      if (densidadDerecha && r() > Math.min(1, (x - x0) / (x1 - x0) * 1.3 + .12)) continue;
      const rad = entre(r, .8, 2.4);
      el('circle', { cx: x, cy: y, r: rad, fill: P.crema, opacity: entre(r, .3, .9) * (1 - (y - y0) / (y1 - y0) * .7) }, p);
      if (rad > 2.1) {                                   // algunas con destello en cruz
        el('path', { d: `M${x - rad * 3},${y} L${x + rad * 3},${y} M${x},${y - rad * 3} L${x},${y + rad * 3}`, stroke: P.crema, 'stroke-width': .8, opacity: .5 }, p);
      }
    }
  }

  function luna(p, x, y, r = 58) {
    el('circle', { cx: x, cy: y, r: r * 3.3, fill: 'url(#mk-brillo)' }, p);
    const id = 'mk-luna-' + Math.round(Math.random() * 1e9);
    const m = el('mask', { id }, p);
    el('circle', { cx: x, cy: y, r, fill: '#fff' }, m);
    el('circle', { cx: x + r * .45, cy: y - r * .24, r: r * .9, fill: '#000' }, m);
    el('circle', { cx: x, cy: y, r, fill: '#FFF1D6', mask: `url(#${id})` }, p);
  }

  function nube(p, x, y, w, semilla = 1, opacidad = .55) {
    // nube de noche: 3 tonos planos (sombra abajo, cuerpo, luz arriba)
    const r = azar(semilla);
    const g = el('g', { opacity: opacidad }, p);
    const n = 7 + Math.floor(r() * 3);
    const lob = [];
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      const lr = w * (.05 + Math.sin(t * Math.PI) * .075) * entre(r, .8, 1.2);
      lob.push([x - w * .44 + w * .88 * t, y - lr * .55 - Math.sin(t * Math.PI) * w * .03, lr]);
    }
    el('rect', { x: x - w / 2, y: y - w * .04, width: w, height: w * .06, rx: w * .03, fill: P.nubeSombra }, g);
    lob.forEach(([lx, ly, lr]) => el('circle', { cx: lx, cy: ly + lr * .14, r: lr, fill: P.nubeSombra }, g));
    el('rect', { x: x - w * .47, y: y - w * .05, width: w * .94, height: w * .05, rx: w * .025, fill: P.nube }, g);
    lob.forEach(([lx, ly, lr]) => el('circle', { cx: lx, cy: ly, r: lr * .94, fill: P.nube }, g));
    lob.forEach(([lx, ly, lr], i) => i % 2 || el('circle', { cx: lx - lr * .15, cy: ly - lr * .25, r: lr * .55, fill: P.nubeLuz }, g));
    return g;
  }

  // ------------------------------------------------------------ RELIEVE
  function perfil(base, picos, ruido, semilla) {
    const r = azar(semilla);
    const f = [r() * 9, r() * 9, r() * 9];
    return x => {
      let y = base;
      for (const [px, h, w] of picos) y -= h * Math.exp(-(((x - px) / w) ** 2));
      return y + ruido * (Math.sin(x / 210 + f[0]) * .6 + Math.sin(x / 83 + f[1]) * .3 + Math.sin(x / 31 + f[2]) * .1);
    };
  }
  function cordon(p, f, x0, x1, fondo, fill, paso = 6) {
    let d = `M${x0},${fondo} L${x0},${f(x0).toFixed(1)}`;
    for (let x = x0 + paso; x <= x1; x += paso) d += ` L${x},${f(x).toFixed(1)}`;
    d += ` L${x1},${fondo} Z`;
    return el('path', { d, fill }, p);
  }
  // relieve en 3 tonos: cuerpo, cresta iluminada, faldas en sombra
  function relieve(p, f, x0, x1, fondo, tonos) {
    cordon(p, f, x0, x1, fondo, tonos[0]);
    cordon(p, x => f(x) + 60 + 30 * Math.sin(x / 260), x0, x1, fondo, tonos[2]);
    const cresta = el('path', { d: '', fill: 'none', stroke: tonos[1], 'stroke-width': 10, 'stroke-linejoin': 'round', opacity: .9 }, p);
    let d = `M${x0},${f(x0) + 5}`;
    for (let x = x0 + 6; x <= x1; x += 6) d += ` L${x},${(f(x) + 5).toFixed(1)}`;
    cresta.setAttribute('d', d);
  }

  // ------------------------------------------------------------ CRISPETAS (set fijo de 10)
  const SEMILLAS = [11, 23, 37, 41, 59, 67, 73, 89, 97, 103];
  const SET = SEMILLAS.map(sem => {
    const r = azar(sem * 7919 + 13);
    const n = 4 + Math.floor(r() * 3);
    const lob = [[(r() - .5) * .15, (r() - .5) * .15, .42 + r() * .1]];
    let a = r() * Math.PI * 2;
    for (let i = 0; i < n; i++) {
      a += Math.PI * 2 / n * (.7 + r() * .6);
      const d = .36 + r() * .26, lr = .24 + r() * .26;
      lob.push([Math.cos(a) * d, Math.sin(a) * d, lr]);
      if (r() < .55) {
        const a2 = a + (r() - .5) * .9, d2 = d + lr * .7;
        lob.push([Math.cos(a2) * d2, Math.sin(a2) * d2, lr * (.4 + r() * .25)]);
      }
    }
    const k = 1 + Math.floor(r() * (lob.length - 1));
    return { lob, casco: [lob[k][0] * .5, lob[k][1] * .5, .14 + r() * .06, r() * 360] };
  });
  let idCrispeta = 0;
  function crispeta(p, x, y, r, giro = 0, variante = 0, opc = {}) {
    const v = SET[((variante % SET.length) + SET.length) % SET.length];
    const attrs = { transform: `translate(${x} ${y}) rotate(${giro}) scale(${opc.espejo ? -1 : 1} 1)` };
    if (opc.opacidad != null) attrs.opacity = opc.opacidad;
    if (opc.filtro) attrs.filter = `url(#${opc.filtro})`;
    attrs['data-crispeta'] = '1';
    const g = el('g', attrs, p);
    const L = v.lob.map(([lx, ly, lr]) => [lx * r, ly * r, lr * r]);
    const circ = (dx, dy, k, fill, dest) => L.forEach(([lx, ly, lr]) => el('circle', { cx: lx + dx, cy: ly + dy, r: lr * k, fill }, dest));
    circ(r * .09, r * .13, 1, P.caramelo, g);                       // borde caramelo (abajo a la derecha)
    circ(0, 0, 1, P.crema, g);                                       // cuerpo
    if (r > 12) {
      const id = 'mk-cr' + (idCrispeta++);
      const cp = el('clipPath', { id }, g);
      circ(0, 0, 1, '#000', cp);
      const sh = el('g', { 'clip-path': `url(#${id})` }, g);
      circ(r * .16, r * .2, .82, P.cremaSombra, sh);                // volumen suave de cada lóbulo
      circ(-r * .02, -r * .03, .78, P.crema, sh);
      const [hx, hy, hr0, ha] = v.casco, hr = hr0 * r;
      const c = el('g', { transform: `translate(${hx * r} ${hy * r}) rotate(${ha})` }, sh);
      el('path', { d: `M${-hr},0 Q${-hr * .3},${-hr * 1.1} ${hr},${-hr * .2} Q${hr * .4},${hr * .9} ${-hr},0 Z`, fill: P.casco }, c);
      el('path', { d: `M${-hr * .5},${-hr * .05} Q0,${-hr * .55} ${hr * .55},${-hr * .15}`, stroke: P.cascoOscuro, 'stroke-width': Math.max(1, hr * .22), fill: 'none', 'stroke-linecap': 'round' }, c);
    }
    // un solo brillo, en el lóbulo más alto a la izquierda
    const [bx, by, br] = L.reduce((m, q) => (q[0] + q[1] - q[2] < m[0] + m[1] - m[2] ? q : m));
    el('ellipse', { cx: bx - br * .28, cy: by - br * .34, rx: br * .34, ry: br * .2, fill: P.brilloCrispeta, transform: `rotate(-35 ${bx - br * .28} ${by - br * .34})` }, g);
    return g;
  }
  // crispeta según profundidad: 'lejos' | 'medio' | 'cerca'
  function crispetaEn(p, x, y, r, giro, variante, plano) {
    if (plano === 'lejos') return crispeta(p, x, y, r, giro, variante, { opacidad: .45, filtro: 'mk-lejos' });
    if (plano === 'medio') return crispeta(p, x, y, r, giro, variante, { filtro: 'mk-medio' });
    return crispeta(p, x, y, r, giro, variante, { filtro: 'mk-sombra' });
  }
  // nieve de crispeta sobre un techo o cornisa
  function nieve(p, x, y, w, escala = 1, semilla = 1) {
    if (escala <= 0) return;
    const r = azar(semilla);
    const g = el('g', {}, p);
    const n = Math.max(3, Math.round(w / (15 * escala)));
    const pts = [];
    for (let i = 0; i <= n; i++) pts.push([x + w * i / n + entre(r, -3, 3), y + entre(r, -2, 2), entre(r, 7, 13) * escala]);
    pts.forEach(([px, py, pr]) => el('circle', { cx: px + pr * .12, cy: py + pr * .2, r: pr, fill: P.caramelo }, g));
    pts.forEach(([px, py, pr]) => el('circle', { cx: px, cy: py, r: pr, fill: P.crema }, g));
    pts.forEach(([px, py, pr], i) => i % 2 || el('circle', { cx: px - pr * .3, cy: py - pr * .35, r: pr * .35, fill: P.brilloCrispeta }, g));
    return g;
  }
  // montón de crispetas al pie de la escena
  function monton(p, x0, x1, y, escala = 1, semilla = 1) {
    const r = azar(semilla);
    let i = 0;
    for (let x = x0; x < x1; x += entre(r, 26, 40) * escala + 8, i++) {
      crispeta(p, x, y - entre(r, 0, 30) * escala, entre(r, 20, 34) * escala + 8, entre(r, 0, 360), i);
    }
  }

  // ------------------------------------------------------------ LUCES
  // puntos: [[x, y], …] con caída entre postes, o un trazo SVG libre ('M… Q…') para que la luz siga cualquier recorrido.
  // opc: paso, cable, grosor, colores, radio (del bombillo), casquillo, postes, suelo. caida puede ser un número o una lista por tramo.
  function guirnalda(p, puntos, caida, opc = {}) {
    const g = el('g', {}, p);
    const paso = opc.paso || 30, cable = opc.cable || '#2A1E3E', R = opc.radio || 5.5, colores = opc.colores || P.alumbrado;
    const libre = typeof puntos === 'string';
    const tramos = libre ? [puntos] : puntos.slice(1).map(([x1, y1], j) => {
      const [x0, y0] = puntos[j], c = Array.isArray(caida) ? caida[j] : caida;
      return `M${x0},${y0} Q${(x0 + x1) / 2},${Math.max(y0, y1) + c} ${x1},${y1}`;
    });
    tramos.forEach((d, j) => {
      const q = el('path', { d, fill: 'none', stroke: cable, 'stroke-width': opc.grosor || 2.5 }, g);
      const L = q.getTotalLength();
      for (let s = paso / 2, k = 0; s < L; s += paso, k++) {
        const pt = q.getPointAtLength(s), y = pt.y + 6 * R / 5.5;
        el('circle', { cx: pt.x, cy: y, r: R * 18 / 5.5, fill: 'url(#mk-luz)' }, g);
        if (opc.casquillo) el('rect', { x: pt.x - R * .5, y: pt.y - 1, width: R, height: R * .9, rx: 1.5, fill: opc.casquillo }, g);
        el('circle', { cx: pt.x, cy: y, r: R, fill: colores[(k + j + 1) % colores.length] }, g);
        el('circle', { cx: pt.x - R * .29, cy: y - R * .29, r: R * .33, fill: '#fff', opacity: .7 }, g);
      }
    });
    if (!libre && opc.postes !== false) puntos.forEach(([x, y]) => el('rect', { x: x - 3, y, width: 6, height: (opc.suelo || 1350) - y, rx: 2, fill: cable }, g));
    return g;
  }
  function lucesCornisa(p, x, y, w, semilla = 1) {
    for (let lx = x + 6, k = semilla; lx < x + w - 4; lx += 13, k++) {
      el('circle', { cx: lx, cy: y, r: 9, fill: 'url(#mk-luz)' }, p);
      el('circle', { cx: lx, cy: y, r: 3.2, fill: P.alumbrado[k % 5] }, p);
    }
  }
  function farol(p, x, base, h = 120) {
    el('rect', { x: x - 3, y: base - h, width: 6, height: h, rx: 2, fill: '#2A1E3E' }, p);
    el('circle', { cx: x, cy: base - h - 6, r: 34, fill: 'url(#mk-luz)' }, p);
    el('path', { d: `M${x - 10},${base - h} L${x - 7},${base - h - 18} L${x + 7},${base - h - 18} L${x + 10},${base - h} Z`, fill: P.ventana }, p);
    el('rect', { x: x - 11, y: base - h - 22, width: 22, height: 5, rx: 2, fill: '#2A1E3E' }, p);
  }

  // ------------------------------------------------------------ MARIPOSA
  function mariposa(p, x, y, tam = 40, giro = 0) {
    const g = el('g', { transform: `translate(${x} ${y}) rotate(${giro}) scale(${tam / 100})`, filter: 'url(#mk-sombra-suave)' }, p);
    const ala = 'M0,-2 C-8,-30 -44,-40 -44,-16 C-44,-2 -22,4 0,-2 Z';
    const baja = 'M0,2 C-6,10 -30,28 -22,36 C-12,42 -3,20 0,2 Z';
    el('path', { d: ala, fill: P.mariposaSombra, transform: 'scale(-1,1) rotate(-8)' }, g);
    el('path', { d: baja, fill: P.mariposaSombra, transform: 'scale(-1,1) rotate(-6)' }, g);
    el('path', { d: ala, fill: P.mariposa }, g);
    el('path', { d: baja, fill: P.mariposa }, g);
    el('path', { d: 'M-30,-22 C-22,-26 -14,-20 -10,-12', stroke: '#FFE38A', 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round' }, g);
    el('rect', { x: -2.5, y: -14, width: 5, height: 36, rx: 2.5, fill: '#3A2A1C' }, g);
    el('path', { d: 'M0,-14 C-4,-24 -9,-30 -12,-34 M0,-14 C4,-24 9,-30 12,-34', stroke: '#3A2A1C', 'stroke-width': 1.8, fill: 'none' }, g);
    return g;
  }

  // ------------------------------------------------------------ CIUDAD
  function edificio(p, x, w, top, base, opc = {}) {
    const r = opc.azar || azar(Math.round(x));
    const color = opc.color || P.ciudad[0];
    const g = el('g', {}, p);
    el('rect', { x, y: top, width: w, height: base - top + 4, rx: 3, fill: color }, g);
    el('rect', { x: x + w * .8, y: top, width: w * .2, height: base - top + 4, fill: opc.sombra || P.ciudadSombra }, g);   // costado en sombra
    el('rect', { x: x - 3, y: top - 6, width: w + 6, height: 8, rx: 3, fill: opc.cornisa || P.ciudadLuz }, g);           // cornisa
    if (opc.remate) el('rect', { x: x + w * .22, y: top - 6 - opc.remate, width: w * .4, height: opc.remate, rx: 2, fill: color }, g);
    if (opc.tanque) {
      el('rect', { x: x + w * .62, y: top - 30, width: 24, height: 22, rx: 3, fill: opc.cornisa || P.ciudadLuz }, g);
      el('rect', { x: x + w * .62 + 3, y: top - 8, width: 3, height: 6, fill: color }, g);
      el('rect', { x: x + w * .62 + 18, y: top - 8, width: 3, height: 6, fill: color }, g);
    }
    if (opc.antena) el('rect', { x: x + w * .4, y: top - 6 - opc.antena, width: 3, height: opc.antena, fill: color }, g);
    const v = opc.ventanas || { w: 10, h: 14, gx: 12, gy: 14, prop: .38 };
    for (let yy = top + v.gy + 4; yy + v.h < base - 12; yy += v.h + v.gy) {
      for (let xx = x + v.gx; xx + v.w <= x + w * .8 - 4; xx += v.w + v.gx) {
        const on = r() < v.prop;
        el('rect', { x: xx, y: yy, width: v.w, height: v.h, rx: 1.5, fill: on ? (r() < .3 ? P.ventanaTibia : P.ventana) : (opc.apagada || P.ventanaApagada), opacity: on ? entre(r, .7, 1) : 1 }, g);
      }
    }
    if (opc.luces) lucesCornisa(g, x, top + 10, w, Math.round(x));
    if (opc.nieve) nieve(g, x - 3, top - 8, w + 6, opc.nieve, Math.round(x));
    return g;
  }

  function casaColonial(p, x, base, w, h, opc = {}) {
    const r = opc.azar || azar(Math.round(x));
    const muro = opc.muro || P.muros[0];
    const g = el('g', {}, p);
    el('rect', { x, y: base - h, width: w, height: h + 4, rx: 2, fill: muro }, g);
    el('rect', { x: x + w * .82, y: base - h, width: w * .18, height: h + 4, fill: '#000', opacity: .08 }, g);
    el('rect', { x, y: base - 18, width: w, height: 18, fill: '#C9A27A', opacity: .55 }, g);                  // zócalo
    const alero = 16, techo = h * .38;
    el('path', { d: `M${x - alero},${base - h + 4} L${x + w * .5},${base - h - techo} L${x + w + alero},${base - h + 4} Z`, fill: P.teja }, g);
    el('path', { d: `M${x + w * .5},${base - h - techo} L${x + w + alero},${base - h + 4} L${x + w * .5},${base - h + 4} Z`, fill: P.tejaSombra }, g);
    el('rect', { x: x - alero, y: base - h + 1, width: w + alero * 2, height: 7, rx: 3, fill: P.tejaSombra }, g);
    if (opc.nieve) {
      const n = Math.round(w / 22);
      for (let i = 0; i <= n; i++) {
        const t = i / n, px = x - alero + (w + alero * 2) * t;
        const py = base - h + 4 - techo * (1 - Math.abs(t - .5) * 2) - 4;
        const pr = entre(r, 9, 15) * opc.nieve;
        el('circle', { cx: px + pr * .12, cy: py + pr * .2, r: pr, fill: P.caramelo }, g);
        el('circle', { cx: px, cy: py, r: pr, fill: P.crema }, g);
        if (i % 2) el('circle', { cx: px - pr * .3, cy: py - pr * .35, r: pr * .35, fill: P.brilloCrispeta }, g);
      }
    }
    const nv = Math.max(1, Math.floor(w / 70));
    for (let i = 0; i < nv; i++) {
      const vx = x + (w / (nv + 1)) * (i + 1) - 17, vy = base - h + h * .28;
      const on = r() < .75;
      if (on) el('circle', { cx: vx + 17, cy: vy + 26, r: 46, fill: 'url(#mk-luz)' }, g);
      el('rect', { x: vx - 4, y: vy - 4, width: 42, height: 60, rx: 2, fill: P.madera }, g);
      el('rect', { x: vx, y: vy, width: 34, height: 52, rx: 1, fill: on ? P.ventana : '#5A3F55' }, g);
      for (let k = 1; k < 4; k++) el('rect', { x: vx + k * 8.5 - 1, y: vy, width: 2, height: 52, fill: P.maderaOscura }, g);
    }
    if (w > 120) el('path', { d: `M${x + w - 52},${base} L${x + w - 52},${base - 62} Q${x + w - 34},${base - 80} ${x + w - 16},${base - 62} L${x + w - 16},${base} Z`, fill: '#6E3F26' }, g);
    return g;
  }

  function capillaSanAntonio(p, cx, base, opc = {}) {
    const g = el('g', {}, p);
    const m = '#F7EEDF', s = '#E2D2BC';
    el('circle', { cx, cy: base - 200, r: 260, fill: 'url(#mk-brillo)', opacity: .5 }, g);
    el('rect', { x: cx - 90, y: base - 150, width: 180, height: 154, rx: 2, fill: m }, g);
    el('rect', { x: cx + 50, y: base - 150, width: 40, height: 154, fill: s }, g);
    el('path', { d: `M${cx - 104},${base - 146} L${cx},${base - 214} L${cx + 104},${base - 146} Z`, fill: P.teja }, g);
    el('path', { d: `M${cx},${base - 214} L${cx + 104},${base - 146} L${cx},${base - 146} Z`, fill: P.tejaSombra }, g);
    el('rect', { x: cx - 30, y: base - 300, width: 60, height: 160, rx: 2, fill: m }, g);
    el('rect', { x: cx, y: base - 300, width: 30, height: 160, fill: s }, g);
    el('path', { d: `M${cx - 38},${base - 296} L${cx},${base - 352} L${cx + 38},${base - 296} Z`, fill: P.teja }, g);
    el('path', { d: `M${cx},${base - 352} L${cx + 38},${base - 296} L${cx},${base - 296} Z`, fill: P.tejaSombra }, g);
    el('rect', { x: cx - 3, y: base - 384, width: 6, height: 34, rx: 2, fill: m }, g);
    el('rect', { x: cx - 12, y: base - 374, width: 24, height: 5, rx: 2, fill: m }, g);
    el('path', { d: `M${cx - 14},${base - 250} L${cx - 14},${base - 222} L${cx + 14},${base - 222} L${cx + 14},${base - 250} Q${cx},${base - 266} ${cx - 14},${base - 250} Z`, fill: P.ventana }, g);
    el('path', { d: `M${cx - 26},${base} L${cx - 26},${base - 66} Q${cx},${base - 92} ${cx + 26},${base - 66} L${cx + 26},${base} Z`, fill: '#FFB04E' }, g);
    if (opc.nieve) { nieve(g, cx - 104, base - 150, 208, opc.nieve, 77); nieve(g, cx - 38, base - 300, 76, opc.nieve * .8, 78); }
    return g;
  }

  // ------------------------------------------------------------ VEGETACIÓN
  function palma(p, x, base, h, inclina = 0, semilla = 1) {
    const r = azar(semilla);
    const g = el('g', {}, p);
    const tx = x + inclina, ty = base - h;
    el('path', { d: `M${x - 9},${base} Q${x + inclina * .3},${base - h * .5} ${tx - 4},${ty} L${tx + 4},${ty} Q${x + inclina * .3 + 10},${base - h * .5} ${x + 9},${base} Z`, fill: P.palma }, g);
    for (let i = 0; i < 9; i++) {
      const a = -Math.PI / 2 + (i - 4) * .42 + entre(r, -.08, .08);
      const L = entre(r, 110, 160);
      const ex = tx + Math.cos(a) * L, ey = ty + Math.sin(a) * L * .55 + L * .35;
      const mx = tx + Math.cos(a) * L * .5, my = ty + Math.sin(a) * L * .5 - 20;
      el('path', { d: `M${tx},${ty} Q${mx},${my - 16} ${ex},${ey} Q${mx},${my + 14} ${tx},${ty} Z`, fill: i % 3 ? P.palma : P.palmaLuz }, g);
    }
    return g;
  }
  // samán: copa ancha en 3 tonos (sombra, media, luz cálida arriba)
  function saman(p, x, base, w, h, semilla = 1, opc = {}) {
    const r = azar(semilla);
    const g = el('g', {}, p);
    const tronco = opc.tronco || P.tronco;
    const tr = { stroke: tronco, fill: 'none', 'stroke-linecap': 'round' };
    el('path', { d: `M${x},${base + 4} L${x + w * .01},${base - h * .38}`, 'stroke-width': w * .055, ...tr }, g);
    el('path', { d: `M${x + w * .01},${base - h * .36} Q${x - w * .06},${base - h * .5} ${x - w * .17},${base - h * .6}`, 'stroke-width': w * .03, ...tr }, g);
    el('path', { d: `M${x + w * .01},${base - h * .38} Q${x + w * .07},${base - h * .5} ${x + w * .15},${base - h * .62}`, 'stroke-width': w * .026, ...tr }, g);
    const lob = [];
    const n = 9;
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      lob.push([x - w / 2 + w * t, base - h * .62 - Math.sin(t * Math.PI) * h * .3 + entre(r, -h * .05, h * .05), w * (.13 + Math.sin(t * Math.PI) * .07) * entre(r, .9, 1.15)]);
    }
    lob.forEach(([lx, ly, lr]) => el('circle', { cx: lx, cy: ly + lr * .25, r: lr, fill: opc.sombra || P.vegetacion }, g));
    lob.forEach(([lx, ly, lr]) => el('circle', { cx: lx, cy: ly, r: lr * .9, fill: opc.medio || P.vegetacionMedia }, g));
    lob.forEach(([lx, ly, lr], i) => i % 2 || el('circle', { cx: lx - lr * .2, cy: ly - lr * .3, r: lr * .5, fill: opc.luz || P.vegetacionLuz }, g));
    if (opc.luces) {                                                           // luces navideñas en la copa
      for (let i = 0; i < opc.luces; i++) {
        const [lx, ly, lr] = lob[Math.floor(r() * lob.length)];
        const px = lx + entre(r, -lr * .7, lr * .7), py = ly + entre(r, -lr * .5, lr * .6);
        el('circle', { cx: px, cy: py, r: 10, fill: 'url(#mk-luz)' }, g);
        el('circle', { cx: px, cy: py, r: 2.6, fill: '#FFE7A6' }, g);
      }
    }
    return g;
  }

  function rio(p, x0, x1, y0, y1, reflejos = []) {
    const g = el('g', {}, p);
    el('rect', { x: x0, y: y0, width: x1 - x0, height: y1 - y0, fill: P.rio }, g);
    el('rect', { x: x0, y: y0, width: x1 - x0, height: 6, fill: '#1A1436' }, g);
    const r = azar(x0 + 7);
    for (let i = 0; i < (x1 - x0) / 18; i++) {
      const x = entre(r, x0, x1), y = entre(r, y0 + 14, y1), w = entre(r, 20, 70);
      el('rect', { x, y, width: w, height: 3, rx: 1.5, fill: P.rioLuz, opacity: .7 }, g);
    }
    reflejos.forEach(([x, w, color]) => {                                 // reflejos de luz cálida
      for (let y = y0 + 10, k = 0; y < y1; y += 9, k++) {
        const ww = w * (1 - (y - y0) / (y1 - y0) * .5) * entre(r, .5, 1);
        el('rect', { x: x - ww / 2 + entre(r, -6, 6), y, width: ww, height: 3.5, rx: 1.7, fill: color || P.ventana, opacity: .55 - k * .02 }, g);
      }
    });
    return g;
  }

  // ------------------------------------------------------------ MONUMENTOS
  function cristoRey(p, x, y, escala = 1) {
    const g = el('g', { transform: `translate(${x} ${y}) scale(${escala})` }, p);
    el('ellipse', { cx: 0, cy: -70, rx: 150, ry: 150, fill: 'url(#mk-luz)' }, g);
    const c = P.monumento, s = P.monumentoSombra;
    el('rect', { x: -18, y: -26, width: 36, height: 28, rx: 2, fill: s }, g);
    el('path', { d: 'M-13,-24 L-9,-104 L9,-104 L13,-24 Z', fill: c }, g);
    el('path', { d: 'M1,-104 L9,-104 L13,-24 L3,-24 Z', fill: s }, g);
    el('path', { d: 'M-62,-100 Q-60,-104 -56,-104 L56,-104 Q60,-104 62,-100 L60,-93 L8,-88 L-8,-88 L-60,-93 Z', fill: c }, g);
    el('path', { d: 'M8,-96 L60,-96 L60,-93 L8,-88 Z', fill: s }, g);
    el('circle', { cx: 0, cy: -113, r: 9, fill: c }, g);
    return g;
  }
  function tresCruces(p, x, y, escala = 1) {
    const g = el('g', { transform: `translate(${x} ${y}) scale(${escala})` }, p);
    el('ellipse', { cx: 0, cy: -40, rx: 150, ry: 110, fill: 'url(#mk-luz)' }, g);
    [[-46, 56], [0, 76], [46, 56]].forEach(([dx, h]) => {
      el('rect', { x: dx - 4, y: -h, width: 8, height: h, rx: 1.5, fill: P.monumento }, g);
      el('rect', { x: dx, y: -h, width: 4, height: h, fill: P.monumentoSombra }, g);
      el('rect', { x: dx - h * .26, y: -h * .78, width: h * .52, height: 8, rx: 1.5, fill: P.monumento }, g);
    });
    [[-120, 70], [-95, 52], [110, 64]].forEach(([dx, h]) => el('rect', { x: dx, y: -h + 6, width: 3, height: h, fill: P.cerros }, g));
    return g;
  }

  /* Variante detallada de La Ermita (alternativa; la elegida para los posts es ermita()).
     La Ermita (Cali): neogótica, blanca con paneles gris azulado; torre central alta y puntiaguda
     rodeada de agujas pequeñas; arcos en punta, rosetón, reloj; portada con puertas doradas.
     Coordenadas a escala 1: ancho ≈ 620, alto ≈ 1200 (cx = centro, base = suelo). */
  function ermitaDetallada(p, cx, base, escala = 1) {
    const g = el('g', { transform: `translate(${cx} ${base}) scale(${escala})` }, p);
    const B = P.ermitaBlanco, PA = P.ermitaPanel, S = P.ermitaSombra, O = P.ermitaOscuro;
    el('ellipse', { cx: 0, cy: -420, rx: 560, ry: 620, fill: 'url(#mk-brillo)', opacity: .7 }, g);   // reflectores

    const arco = (x, y, w, h, fill, k = .55) => el('path', { d: `M${x},${y + h} L${x},${y + w * k} Q${x},${y + w * .05} ${x + w / 2},${y - w * .22} Q${x + w},${y + w * .05} ${x + w},${y + w * k} L${x + w},${y + h} Z`, fill }, g);
    const aguja = (x, y, w, h, izq = B, der = S) => {
      el('path', { d: `M${x - w / 2},${y} L${x},${y - h} L${x},${y} Z`, fill: izq }, g);
      el('path', { d: `M${x},${y - h} L${x + w / 2},${y} L${x},${y} Z`, fill: der }, g);
      el('circle', { cx: x, cy: y - h - w * .12, r: w * .14, fill: izq }, g);
    };
    const pinaculo = (x, top, base_, w, h) => {                                      // contrafuerte + aguja
      el('rect', { x: x - w / 2, y: top, width: w, height: base_ - top, rx: 2, fill: B }, g);
      el('rect', { x, y: top, width: w / 2, height: base_ - top, fill: S, opacity: .6 }, g);
      el('rect', { x: x - w / 2 - 3, y: top - 6, width: w + 6, height: 8, rx: 2, fill: B }, g);
      aguja(x, top - 6, w * .9, h);
      for (let k = 1; k <= 3; k++) {                                                 // crestería
        const t = k / 4, yy = top - 6 - h * t, ww = w * .45 * (1 - t);
        el('path', { d: `M${x - ww - 6},${yy + 7} L${x - ww},${yy - 4} L${x - ww + 1},${yy + 7} Z`, fill: B }, g);
        el('path', { d: `M${x + ww + 6},${yy + 7} L${x + ww},${yy - 4} L${x + ww - 1},${yy + 7} Z`, fill: S }, g);
      }
    };

    // --- naves laterales
    [-1, 1].forEach(sd => {
      const x0 = sd < 0 ? -310 : 175, w = 135;
      el('rect', { x: x0, y: -330, width: w, height: 330, fill: sd < 0 ? PA : S }, g);
      el('rect', { x: x0, y: -340, width: w, height: 14, rx: 2, fill: B }, g);
      el('path', { d: `M${x0},${-340} L${x0 + w / 2},${-410} L${x0 + w},${-340} Z`, fill: sd < 0 ? B : PA }, g);
      el('path', { d: `M${x0 + 20},${-344} L${x0 + w / 2},${-396} L${x0 + w - 20},${-344} Z`, fill: sd < 0 ? PA : S }, g);
      arco(x0 + 26, -270, 34, 150, P.ventana); arco(x0 + 75, -270, 34, 150, P.ventana);
      el('rect', { x: x0 + 20, y: -100, width: w - 40, height: 8, rx: 2, fill: B }, g);
      el('rect', { x: x0, y: -16, width: w, height: 16, fill: B }, g);
    });
    pinaculo(-310, -360, 0, 22, 95); pinaculo(310, -360, 0, 22, 95);

    // --- cuerpo central
    el('rect', { x: -175, y: -560, width: 350, height: 560, fill: PA }, g);
    el('rect', { x: 0, y: -560, width: 175, height: 560, fill: S, opacity: .55 }, g);
    el('rect', { x: -175, y: -16, width: 350, height: 16, fill: B }, g);
    el('rect', { x: -175, y: -470, width: 350, height: 12, rx: 2, fill: B }, g);
    // galería de arquillos sobre la portada
    for (let i = 0; i < 9; i++) arco(-150 + i * 34, -455, 26, 50, i < 4 ? B : '#E3E3EE', .6);
    // frontones laterales del cuerpo
    [-1, 1].forEach(sd => {
      const x0 = sd < 0 ? -175 : 70;
      el('path', { d: `M${x0},${-560} L${x0 + 52},${-640} L${x0 + 105},${-560} Z`, fill: sd < 0 ? B : PA }, g);
      el('path', { d: `M${x0 + 16},${-564} L${x0 + 52},${-622} L${x0 + 89},${-564} Z`, fill: sd < 0 ? PA : S }, g);
    });
    // contrafuertes del cuerpo con pináculos
    pinaculo(-175, -590, 0, 26, 120); pinaculo(175, -590, 0, 26, 120);
    pinaculo(-82, -560, -330, 18, 80); pinaculo(82, -560, -330, 18, 80);

    // rosetón
    const ry = -330;
    el('circle', { cx: 0, cy: ry, r: 64, fill: B }, g);
    el('circle', { cx: 0, cy: ry, r: 54, fill: P.ventana }, g);
    el('circle', { cx: 0, cy: ry, r: 70, fill: 'url(#mk-luz)' }, g);
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6;
      el('ellipse', { cx: Math.cos(a) * 34, cy: ry + Math.sin(a) * 34, rx: 9, ry: 16, fill: '#FFDE96', transform: `rotate(${i * 30 + 90} ${Math.cos(a) * 34} ${ry + Math.sin(a) * 34})` }, g);
      el('line', { x1: 0, y1: ry, x2: Math.cos(a) * 54, y2: ry + Math.sin(a) * 54, stroke: B, 'stroke-width': 3.5 }, g);
    }
    el('circle', { cx: 0, cy: ry, r: 15, fill: B }, g);
    el('circle', { cx: 0, cy: ry, r: 8, fill: P.dorado }, g);
    // gablete sobre la portada
    el('path', { d: 'M-92,-160 L0,-262 L92,-160 Z', fill: B }, g);
    el('path', { d: 'M-70,-166 L0,-242 L70,-166 Z', fill: PA }, g);
    el('path', { d: 'M0,-242 L70,-166 L0,-166 Z', fill: S, opacity: .7 }, g);
    aguja(0, -262, 14, 46);
    // portada: arquivoltas blancas y puertas doradas encendidas
    el('ellipse', { cx: 0, cy: -60, rx: 120, ry: 110, fill: 'url(#mk-luz)' }, g);
    arco(-80, -205, 160, 205, B, .7);
    arco(-64, -186, 128, 186, PA, .7);
    arco(-50, -170, 100, 170, P.dorado, .7);
    el('rect', { x: -2, y: -150, width: 4, height: 150, fill: '#B9822F' }, g);
    arco(-36, -132, 30, 70, '#F2C46B', .7); arco(6, -132, 30, 70, '#F2C46B', .7);

    // --- torre
    el('rect', { x: -66, y: -860, width: 132, height: 300, fill: PA }, g);
    el('rect', { x: 0, y: -860, width: 66, height: 300, fill: S, opacity: .65 }, g);
    el('rect', { x: -74, y: -870, width: 148, height: 14, rx: 2, fill: B }, g);
    el('rect', { x: -74, y: -700, width: 148, height: 12, rx: 2, fill: B }, g);
    // reloj
    el('circle', { cx: 0, cy: -630, r: 32, fill: B }, g);
    el('circle', { cx: 0, cy: -630, r: 25, fill: '#FFF8EA' }, g);
    el('circle', { cx: 0, cy: -630, r: 46, fill: 'url(#mk-luz)', opacity: .6 }, g);
    el('path', { d: 'M0,-630 L0,-648 M0,-630 L12,-624', stroke: O, 'stroke-width': 3.5, 'stroke-linecap': 'round' }, g);
    // campanario: dos lancetas
    arco(-46, -840, 36, 120, O); arco(10, -840, 36, 120, O);
    arco(-40, -820, 24, 96, '#4E5A7C'); arco(16, -820, 24, 96, '#4E5A7C');
    // agujas que rodean la torre
    pinaculo(-74, -880, -560, 16, 120); pinaculo(74, -880, -560, 16, 120);
    aguja(-40, -870, 16, 70); aguja(40, -870, 16, 70, B, S);
    // aguja principal
    el('path', { d: 'M-62,-870 L0,-1210 L0,-870 Z', fill: B }, g);
    el('path', { d: 'M0,-1210 L62,-870 L0,-870 Z', fill: S }, g);
    for (let k = 1; k < 9; k++) {                                                   // crestería de la aguja
      const t = k / 9, yy = -870 - 340 * t, ww = 62 * (1 - t);
      el('path', { d: `M${-ww - 9},${yy + 10} L${-ww},${yy - 6} L${-ww + 2},${yy + 10} Z`, fill: B }, g);
      el('path', { d: `M${ww + 9},${yy + 10} L${ww},${yy - 6} L${ww - 2},${yy + 10} Z`, fill: S }, g);
      if (k % 3 === 0) el('rect', { x: -ww * .9, y: yy, width: ww * 1.8, height: 5, rx: 2, fill: PA }, g);
    }
    // buhardillas de la aguja
    el('path', { d: 'M-34,-930 L-20,-965 L-6,-930 Z', fill: PA }, g);
    el('path', { d: 'M6,-930 L20,-965 L34,-930 Z', fill: O, opacity: .7 }, g);
    // cruz
    el('rect', { x: -3.5, y: -1270, width: 7, height: 66, rx: 2, fill: B }, g);
    el('rect', { x: -18, y: -1250, width: 36, height: 7, rx: 2, fill: B }, g);
    return g;
  }


  /* La Ermita — versión elegida (29 nov 2026): silueta clara y asentada en el suelo.
     Torre central con aguja y crestería, campanario con dos arcos, reloj, rosetón, portada en arco
     apuntado encendida, contrafuertes con pináculos y naves laterales.
     A escala 1: ancho ≈ 620, alto ≈ 1130 (cx = centro, base = suelo). Dibujarla con la base en el
     borde inferior de la lámina (o sobre el suelo de la escena) para que no se vea flotando. */
  function ermita(p, cx, base, escala = 1) {
    const g = el('g', { transform: `translate(${cx} ${base}) scale(${escala})` }, p);
    const E = '#ECE7F4', S = '#C6BCDC', D = '#8F82B0';
    el('ellipse', { cx: 0, cy: -300, rx: 520, ry: 520, fill: 'url(#mk-brillo)', opacity: .6 }, g);
    const arco = (x, y, w, h, fill) => el('path', { d: `M${x},${y + h} L${x},${y + w * .55} Q${x},${y} ${x + w / 2},${y - w * .25} Q${x + w},${y} ${x + w},${y + w * .55} L${x + w},${y + h} Z`, fill }, g);
    const agujita = (x, y, w, h, fill = E) => el('path', { d: `M${x - w / 2},${y} L${x},${y - h} L${x + w / 2},${y} Z`, fill }, g);
    // naves laterales
    [-1, 1].forEach(sd => {
      const x0 = sd < 0 ? -300 : 190;
      el('rect', { x: x0, y: -300, width: 110, height: 300, fill: sd < 0 ? E : S }, g);
      agujita(x0 + 55, -300, 110, 70, sd < 0 ? E : S);
      arco(x0 + 32, -240, 46, 150, P.ventana);
      agujita(x0 + 6, -300, 14, 80, sd < 0 ? E : S);
      agujita(x0 + 104, -300, 14, 80, sd < 0 ? E : S);
    });
    // cuerpo central
    el('rect', { x: -190, y: -470, width: 380, height: 470, fill: E }, g);
    el('rect', { x: 0, y: -470, width: 190, height: 470, fill: S, opacity: .55 }, g);
    agujita(-120, -470, 130, 120);
    agujita(120, -470, 130, 120, S);
    // contrafuertes con pináculos
    [-190, -130, 130, 190].forEach(dx => {
      const f = dx > 0 ? S : E;
      el('rect', { x: dx - 12, y: -520, width: 24, height: 520, fill: f }, g);
      agujita(dx, -520, 26, 110, f);
    });
    // torre
    el('rect', { x: -74, y: -760, width: 148, height: 760, fill: E }, g);
    el('rect', { x: 0, y: -760, width: 74, height: 760, fill: S, opacity: .6 }, g);
    // aguja con crestería
    el('path', { d: 'M-74,-760 L0,-1080 L74,-760 Z', fill: E }, g);
    el('path', { d: 'M0,-1080 L74,-760 L0,-760 Z', fill: S, opacity: .7 }, g);
    for (let k = 1; k < 7; k++) {
      const t = k / 7, yy = -760 - 320 * t, ww = 74 * (1 - t);
      agujita(-ww - 4, yy + 6, 12, 18); agujita(ww + 4, yy + 6, 12, 18, S);
    }
    el('rect', { x: -3, y: -1130, width: 6, height: 52, fill: E }, g);
    el('rect', { x: -16, y: -1116, width: 32, height: 6, fill: E }, g);
    [-74, 74].forEach(dx => agujita(dx, -740, 20, 120, dx > 0 ? S : E));
    // campanario y reloj
    arco(-50, -720, 36, 120, D); arco(14, -720, 36, 120, D);
    el('circle', { cx: 0, cy: -520, r: 30, fill: 'none', stroke: D, 'stroke-width': 5 }, g);
    el('circle', { cx: 0, cy: -520, r: 30, fill: '#FFF7E8' }, g);
    el('path', { d: 'M0,-520 L0,-540 M0,-520 L13,-514', stroke: D, 'stroke-width': 4, 'stroke-linecap': 'round' }, g);
    // rosetón
    el('circle', { cx: 0, cy: -390, r: 52, fill: P.ventana }, g);
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      el('line', { x1: 0, y1: -390, x2: Math.cos(a) * 52, y2: -390 + Math.sin(a) * 52, stroke: D, 'stroke-width': 5 }, g);
    }
    el('circle', { cx: 0, cy: -390, r: 52, fill: 'none', stroke: E, 'stroke-width': 8 }, g);
    el('circle', { cx: 0, cy: -390, r: 14, fill: D }, g);
    // ventanales y portada
    arco(-160, -330, 50, 190, P.ventana); arco(110, -330, 50, 190, P.ventana);
    el('ellipse', { cx: 0, cy: -120, rx: 140, ry: 150, fill: 'url(#mk-luz)' }, g);
    arco(-56, -250, 112, 250, '#FFB04E');
    el('path', { d: 'M-74,0 L-74,-200 Q-74,-280 0,-310 Q74,-280 74,-200 L74,0', fill: 'none', stroke: D, 'stroke-width': 8 }, g);
    return g;
  }

  window.MK = {
    P, el, azar, entre, iniciar,
    cielo, estrellas, luna, nube,
    perfil, cordon, relieve,
    SET, crispeta, crispetaEn, nieve, monton,
    guirnalda, lucesCornisa, farol, mariposa,
    edificio, casaColonial, capillaSanAntonio,
    palma, saman, rio,
    cristoRey, tresCruces, ermita, ermitaDetallada,
  };
})();
