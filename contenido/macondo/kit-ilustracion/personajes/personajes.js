/* =====================================================================
   La pandilla de crispetas — personajes del kit "Macondo mágico"
   ---------------------------------------------------------------------
   Todas comparten la misma forma base (cuerpo de crispeta), la misma cara y el mismo
   dibujo de extremidades. Cada sabor cambia solo:
     - el acabado del cuerpo (por ejemplo, el espolvoreado de cheddar),
     - su accesorio y el color de su detalle (gorra, gafas, medias, tenis).
   Estilo: plano con 2–3 tonos por forma, sin contornos negros, rubor suave, un solo brillo.

   Uso (requiere kit.js):
     MKP.personaje(svg, x, y, escala, {
       sabor: 'protagonista' | 'parche',
       vista: 'frente' | 'perfil' | 'espalda',
       expresion: 'feliz' | 'emocionada' | 'guino' | 'sorprendida' | 'segura',
       brazos: ['abajo' | 'saludo' | 'arriba' | 'cintura' | 'pulgar' | 'mejilla' | 'senala' | 'apunta' | ...],   // [izquierdo, derecho] del personaje en pantalla
       piernas: 'quieta' | 'paso',
       // para animar: brazos: [[[codoX, codoY], [manoX, manoY]], …] y pies: [[dx, dy], [dx, dy]]
     });
   (x, y) es el punto entre los pies, sobre el suelo. A escala 1 mide ≈ 420 px de alto.
   ===================================================================== */
(function () {
  const el = (...a) => MK.el(...a);

  // ------------------------------------------------------------ fichas de sabor
  const SABORES = {
    protagonista: {                         // Dulces & Saladas: la de gorra morada (accesorios del morado del empaque)
      nombre: 'La de gorra morada', sabor: 'Dulces & Saladas',
      cuerpo: '#FFF4E2', volumen: '#F3D59E', borde: '#D4923E', tostado: '#E3A452',
      extremidad: '#E2BD86', extremidadSombra: '#C99D62',
      media: '#FFF4E2', mediaLuz: '#E8D6BC',
      tenis: '#8C449C', tenisSombra: '#6A2F7A', tenisLuz: '#A963BA', suela: '#FFF4E2', suelaSombra: '#E6D3B4',
      gorra: { R: '#8C449C', RS: '#6E3380', RL: '#B070C0', VISERA: '#7C3A8D', BAJO: '#4E2160' },
      accesorio: 'gorra',
    },
    parche: {                               // Queso cheddar: la del parche
      nombre: 'La del parche', sabor: 'Queso cheddar',
      cuerpo: '#FFEBCB', volumen: '#F7BE74', borde: '#D9661A', tostado: '#EE8E2C',
      espolvoreado: ['#F39A3B', '#EC8428', '#F7B256'],
      extremidad: '#EDB26A', extremidadSombra: '#D2903F',
      media: '#FFF4E2', mediaLuz: '#E8D6BC',
      tenis: '#F07A1E', tenisSombra: '#C65E10', tenisLuz: '#FF9C45', suela: '#FFF4E2', suelaSombra: '#E6D3B4',
      accesorio: 'gafas',
    },
  };

  // ------------------------------------------------------------ cuerpo (forma base común)
  // lóbulos [x, y, r] de la crispeta-cuerpo, vista de frente (centro del cuerpo en 0,0)
  const LOBULOS = [
    [0, 0, 92], [-46, -78, 54], [18, -92, 58], [72, -56, 48], [-96, -18, 50], [-88, 46, 48],
    [100, 10, 50], [82, 64, 46], [-36, 88, 50], [36, 90, 48], [-70, -60, 30], [52, -98, 28],
  ];
  const TOSTADOS = [[-112, 10, 14, 20], [96, 70, 12, -30], [-30, 122, 11, 10], [64, -112, 9, 40], [118, -8, 9, 70]];

  let uid = 0;
  function cuerpo(g, S, vista) {
    const id = 'mkp-c' + (uid++);
    const lob = vista === 'perfil' ? LOBULOS.map(([x, y, r]) => [x * .86, y, r * .97]) : LOBULOS;
    const circ = (dx, dy, k, fill, dest) => lob.forEach(([x, y, r]) => el('circle', { cx: x + dx, cy: y + dy, r: r * k, fill }, dest));
    circ(9, 13, 1, S.borde, g);                                     // borde caramelo
    circ(0, 0, 1, S.cuerpo, g);
    const cp = el('clipPath', { id }, g);
    circ(0, 0, 1, '#000', cp);
    const sh = el('g', { 'clip-path': `url(#${id})` }, g);
    circ(15, 19, .84, S.volumen, sh);                               // volumen suave por lóbulo
    circ(-2, -3, .8, S.cuerpo, sh);
    TOSTADOS.forEach(([x, y, r, a]) => {                            // bordes tostados
      const xx = vista === 'perfil' ? x * .86 : x;
      el('ellipse', { cx: xx, cy: y, rx: r, ry: r * .6, fill: S.tostado, opacity: .75, transform: `rotate(${a} ${xx} ${y})` }, sh);
    });
    if (S.espolvoreado) {
      // cheddar: cada lóbulo con su borde naranja abajo a la derecha (como las crispetas del empaque)
      const capa = el('g', {}, sh);
      lob.forEach(([x, y, r]) => el('circle', { cx: x + r * .2, cy: y + r * .26, r: r * .92, fill: '#EE8A30' }, capa));
      lob.forEach(([x, y, r]) => el('circle', { cx: x - r * .12, cy: y - r * .14, r: r * .74, fill: '#F7A84A' }, capa));
      if (vista !== 'espalda') {                                                            // la cara: más clara, con borde difuso
        const fid = 'mkp-f' + (uid++);
        const f = el('filter', { id: fid, x: '-40%', y: '-40%', width: '180%', height: '180%' }, capa);
        el('feGaussianBlur', { stdDeviation: 14 }, f);
        el('ellipse', { cx: vista === 'perfil' ? 30 : -2, cy: -4, rx: vista === 'perfil' ? 78 : 92, ry: 70, fill: S.cuerpo, filter: `url(#${fid})` }, capa);
      }
      // pocas motas sueltas, lejos de la cara
      const r = MK.azar(17);
      for (let i = 0; i < 26; i++) {
        const a = r() * Math.PI * 2, d = 60 + Math.sqrt(r()) * 80;
        const x = Math.cos(a) * d * (vista === 'perfil' ? .86 : 1), y = Math.sin(a) * d;
        if (vista !== 'espalda' && Math.abs(x) < 84 && y > -60 && y < 64) continue;
        const rr = 3 + r() * 5;
        el('ellipse', { cx: x, cy: y, rx: rr, ry: rr * .65, fill: ['#D9661A', '#FFE2B0', '#EE8E2C'][i % 3], opacity: .85, transform: `rotate(${r() * 180} ${x} ${y})` }, sh);
      }
    }
    // un solo brillo
    el('ellipse', { cx: -52, cy: -92, rx: 22, ry: 12, fill: '#FFFEFA', opacity: .95, transform: 'rotate(-30 -52 -92)' }, g);
    // pliegues entre lóbulos
    [[-40, -30, -20, -55], [40, -40, 62, -20], [-60, 40, -42, 70], [55, 55, 30, 80]].forEach(([x1, y1, x2, y2]) => {
      if (vista === 'frente') return;
      el('path', { d: `M${x1},${y1} Q${(x1 + x2) / 2 + 8},${(y1 + y2) / 2 - 8} ${x2},${y2}`, stroke: S.volumen, 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round' }, sh);
    });
  }

  // ------------------------------------------------------------ cara (común a toda la pandilla)
  const OJO = '#3B2314', CEJA = '#6B4026', BOCA = '#6E2318', LENGUA = '#E46A5E', RUBOR = '#F4A08E';
  function ojo(g, x, y, k = 1, tipo = 'abierto', estrecho = 1, mira = [0, 0]) {
    x += mira[0] * 7; y += mira[1] * 6;            // mirada: el ojo entero se corre y el brillo un poco más
    if (tipo === 'cerrado') {
      el('path', { d: `M${x - 13 * k},${y + 2} Q${x},${y - 10 * k} ${x + 13 * k},${y + 2}`, stroke: OJO, 'stroke-width': 6 * k, fill: 'none', 'stroke-linecap': 'round' }, g);
      return;
    }
    if (tipo === 'feliz') {                         // ojos en arco hacia arriba (^ ^)
      el('path', { d: `M${x - 14 * k},${y + 4} Q${x},${y - 14 * k} ${x + 14 * k},${y + 4}`, stroke: OJO, 'stroke-width': 7 * k, fill: 'none', 'stroke-linecap': 'round' }, g);
      return;
    }
    const grande = tipo === 'sorpresa' ? 1.25 : 1;
    el('ellipse', { cx: x, cy: y, rx: 16 * k * grande * estrecho, ry: 22 * k * grande, fill: OJO }, g);
    el('ellipse', { cx: x, cy: y + 7 * k, rx: 10 * k * grande * estrecho, ry: 10 * k * grande, fill: '#6B3A1E', opacity: .55 }, g);
    el('circle', { cx: x - 5 * k * estrecho + mira[0] * 5, cy: y - 8 * k + mira[1] * 4, r: 6.5 * k * grande, fill: '#FFFFFF' }, g);
    el('circle', { cx: x + 5 * k * estrecho, cy: y + 8 * k, r: 2.6 * k, fill: '#FFFFFF', opacity: .85 }, g);
  }
  function ceja(g, x, y, ang, k = 1) {
    el('path', { d: `M${x - 13 * k},${y + 3} Q${x},${y - 6} ${x + 13 * k},${y + 1}`, stroke: CEJA, 'stroke-width': 6.5 * k, fill: 'none', 'stroke-linecap': 'round', transform: `rotate(${ang} ${x} ${y})` }, g);
  }
  function boca(g, tipo, x, y, k = 1) {
    if (tipo === 'abierta' || tipo === 'grande') {
      const w = (tipo === 'grande' ? 34 : 27) * k, h = (tipo === 'grande' ? 34 : 24) * k;
      const id = 'mkp-b' + (uid++);
      const d = `M${x - w},${y} Q${x},${y + 4} ${x + w},${y} Q${x + w * .9},${y + h} ${x},${y + h} Q${x - w * .9},${y + h} ${x - w},${y} Z`;
      el('path', { d, fill: BOCA }, g);
      const cp = el('clipPath', { id }, g); el('path', { d }, cp);
      el('ellipse', { cx: x + 3 * k, cy: y + h * 1.02, rx: w * .62, ry: h * .5, fill: LENGUA, 'clip-path': `url(#${id})` }, g);
      el('path', { d: `M${x - w * .8},${y + 1} Q${x},${y + 5} ${x + w * .8},${y + 1} L${x + w * .7},${y + 7 * k} Q${x},${y + 11 * k} ${x - w * .7},${y + 7 * k} Z`, fill: '#FFF8EE', 'clip-path': `url(#${id})` }, g);
    } else if (tipo === 'sonrisa') {
      el('path', { d: `M${x - 22 * k},${y} Q${x},${y + 20 * k} ${x + 22 * k},${y - 2}`, stroke: BOCA, 'stroke-width': 7 * k, fill: 'none', 'stroke-linecap': 'round' }, g);
    } else if (tipo === 'ladeada') {
      el('path', { d: `M${x - 20 * k},${y + 2} Q${x + 2},${y + 16 * k} ${x + 24 * k},${y - 8 * k}`, stroke: BOCA, 'stroke-width': 7 * k, fill: 'none', 'stroke-linecap': 'round' }, g);
    } else if (tipo === 'o') {
      el('ellipse', { cx: x, cy: y + 10 * k, rx: 11 * k, ry: 14 * k, fill: BOCA }, g);
      el('ellipse', { cx: x, cy: y + 16 * k, rx: 7 * k, ry: 6 * k, fill: LENGUA }, g);
    }
  }
  function cara(g, expresion, vista, an = {}) {
    if (vista === 'espalda') return;
    if (an.parpado || an.boca || an.ceja || an.mira || an.ojos) return caraAnimada(g, expresion, vista, an);
    const P = vista === 'perfil';
    const ex = P ? [36, 80] : [-36, 36];         // posición de los ojos
    const ey = -16;
    const k2 = P ? .72 : 1;                        // el ojo lejano en perfil se ve más estrecho
    el('ellipse', { cx: P ? 52 : -56, cy: 22, rx: 17, ry: 10, fill: RUBOR, opacity: .75 }, g);
    el('ellipse', { cx: P ? 96 : 56, cy: 22, rx: P ? 9 : 17, ry: 10, fill: RUBOR, opacity: .75 }, g);
    const mx = P ? 66 : 0, my = 26;
    switch (expresion) {
      case 'emocionada':
        ojo(g, ex[0], ey, 1, 'feliz'); ojo(g, ex[1], ey, 1, 'feliz');
        ceja(g, ex[0], ey - 32, -8); ceja(g, ex[1], ey - 32, 8);
        boca(g, 'grande', mx, my);
        break;
      case 'guino':
        ojo(g, ex[0], ey, 1, 'cerrado'); ojo(g, ex[1], ey, 1, 'abierto', P ? k2 : 1);
        ceja(g, ex[0], ey - 26, 6); ceja(g, ex[1], ey - 34, -6);
        boca(g, 'ladeada', mx, my);
        break;
      case 'sorprendida':
        ojo(g, ex[0], ey - 2, 1, 'sorpresa', P ? .8 : 1); ojo(g, ex[1], ey - 2, 1, 'sorpresa', P ? k2 : 1);
        ceja(g, ex[0], ey - 42, -4); ceja(g, ex[1], ey - 42, 4);
        boca(g, 'o', mx, my);
        break;
      case 'segura':
        ojo(g, ex[0], ey, 1, 'abierto', P ? .8 : 1); ojo(g, ex[1], ey, 1, 'abierto', P ? k2 : 1);
        el('rect', { x: ex[0] - 19, y: ey - 26, width: 38, height: 14, rx: 6, fill: '#FFF1DA' }, g);   // párpado: mirada segura
        el('rect', { x: ex[1] - 19, y: ey - 26, width: 38, height: 14, rx: 6, fill: '#FFF1DA' }, g);
        ceja(g, ex[0], ey - 30, 4); ceja(g, ex[1], ey - 38, -10);
        boca(g, 'ladeada', mx, my);
        break;
      default:                                     // feliz
        ojo(g, ex[0], ey, 1, 'abierto', P ? .8 : 1); ojo(g, ex[1], ey, 1, 'abierto', P ? k2 : 1);
        ceja(g, ex[0], ey - 32, -4); ceja(g, ex[1], ey - 32, 4);
        boca(g, 'abierta', mx, my);
    }
  }

  // cara con animación: parpado (true = ojos cerrados), boca ('abierta' | 'sonrisa' | 'ladeada' | 'o' | 'cerrada'), ceja (0–1: levanta la ceja derecha),
  // mira ([-1…1, -1…1]: a dónde mira), ojos ('abierto' | 'sorpresa' | 'feliz' | 'entrecerrado')
  function caraAnimada(g, expresion, vista, an) {
    const P = vista === 'perfil';
    const ex = P ? [36, 80] : [-36, 36], ey = -16, k2 = P ? .72 : 1;
    el('ellipse', { cx: P ? 52 : -56, cy: 22, rx: 17, ry: 10, fill: RUBOR, opacity: .75 }, g);
    el('ellipse', { cx: P ? 96 : 56, cy: 22, rx: P ? 9 : 17, ry: 10, fill: RUBOR, opacity: .75 }, g);
    const guino = expresion === 'guino';
    if (an.parpado) { ojo(g, ex[0], ey, 1, 'cerrado'); ojo(g, ex[1], ey, 1, 'cerrado'); }
    else if (an.ojos === 'feliz' || (!an.ojos && expresion === 'emocionada')) { ojo(g, ex[0], ey, 1, 'feliz'); ojo(g, ex[1], ey, 1, 'feliz'); }
    else { const so = an.ojos === 'sorpresa' ? 'sorpresa' : 'abierto'; ojo(g, ex[0], ey, 1, guino ? 'cerrado' : so, P ? .8 : 1, an.mira); ojo(g, ex[1], ey, 1, so, P ? k2 : 1, an.mira); }
    if ((an.ojos === 'entrecerrado' || (expresion === 'segura' && !an.ojos)) && !an.parpado) {
      el('rect', { x: ex[0] - 19, y: ey - 26, width: 38, height: 14, rx: 6, fill: '#FFF1DA' }, g);
      el('rect', { x: ex[1] - 19, y: ey - 26, width: 38, height: 14, rx: 6, fill: '#FFF1DA' }, g);
    }
    const c = an.ceja || 0;
    ceja(g, ex[0], ey - 30, 4); ceja(g, ex[1], ey - 32 - 14 * c, -4 - 10 * c);
    const mx = P ? 66 : 0, my = 26;
    const tipo = an.boca || (guino || expresion === 'segura' ? 'ladeada' : 'sonrisa');
    if (tipo === 'cerrada') el('path', { d: `M${mx - 14},${my + 4} Q${mx},${my + 10} ${mx + 14},${my + 4}`, stroke: BOCA, 'stroke-width': 7, fill: 'none', 'stroke-linecap': 'round' }, g);
    else boca(g, tipo, mx, my);
  }

  // ------------------------------------------------------------ accesorios
  function gorra(g, vista, C) {
    const { R, RS, RL, VISERA, BAJO } = C;
    const t = el('g', { transform: 'translate(4 -118) rotate(-6)' }, g);
    if (vista === 'espalda') {
      el('path', { d: 'M-88,8 Q-90,-62 0,-70 Q90,-62 88,8 Z', fill: R }, t);
      el('path', { d: 'M0,-70 Q90,-62 88,8 L30,8 Q40,-40 0,-70 Z', fill: RS }, t);
      el('path', { d: 'M-24,8 Q-24,-22 0,-24 Q24,-22 24,8 Z', fill: '#F3D59E' }, t);           // abertura de atrás
      el('rect', { x: -30, y: -6, width: 60, height: 10, rx: 4, fill: BAJO }, t);
      el('rect', { x: -8, y: -8, width: 16, height: 14, rx: 3, fill: '#D9B57A' }, t);
      el('circle', { cx: 0, cy: -70, r: 8, fill: RS }, t);
      return;
    }
    if (vista === 'perfil') {
      el('path', { d: 'M-82,8 Q-84,-60 -4,-68 Q72,-62 80,4 Z', fill: R }, t);
      el('path', { d: 'M-4,-68 Q72,-62 80,4 L36,6 Q40,-40 -4,-68 Z', fill: RS }, t);
      el('path', { d: 'M-50,-50 Q-30,-64 0,-62', stroke: RL, 'stroke-width': 8, fill: 'none', 'stroke-linecap': 'round' }, t);
      el('path', { d: 'M62,2 Q120,-4 158,14 Q150,24 120,22 L62,14 Z', fill: VISERA }, t);         // visera hacia el frente
      el('path', { d: 'M62,14 L120,22 Q150,24 158,14 Q150,30 118,30 L62,22 Z', fill: BAJO }, t);
      el('circle', { cx: -4, cy: -68, r: 8, fill: RS }, t);
      return;
    }
    el('path', { d: 'M-88,8 Q-90,-62 0,-70 Q90,-62 88,8 Z', fill: R }, t);
    el('path', { d: 'M0,-70 Q90,-62 88,8 L36,8 Q44,-40 0,-70 Z', fill: RS }, t);
    el('path', { d: 'M-56,-44 Q-36,-62 -6,-64', stroke: RL, 'stroke-width': 9, fill: 'none', 'stroke-linecap': 'round' }, t);
    el('path', { d: 'M0,-70 L0,6', stroke: RS, 'stroke-width': 3, opacity: .6 }, t);
    el('circle', { cx: 0, cy: -70, r: 8, fill: RS }, t);
    // visera, un poco ladeada hacia la izquierda
    el('path', { d: 'M-112,10 Q-40,-8 70,6 Q60,30 -20,30 Q-90,30 -112,10 Z', fill: VISERA }, t);
    el('path', { d: 'M-112,10 Q-90,30 -20,30 Q60,30 70,6 Q60,40 -20,40 Q-96,40 -112,10 Z', fill: BAJO }, t);
    el('path', { d: 'M-96,8 Q-40,-4 50,6', stroke: RL, 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round', opacity: .8 }, t);
  }

  // turbante removible (reel 07, el oráculo): va enrollado ENCIMA de la gorra, que sigue debajo con la visera a la vista. Sin él, queda el personaje de siempre
  function turbante(g) {
    const t = el('g', { transform: 'translate(4 -118) rotate(-6)' }, g), A = '#B070C0', M = '#9A55AB', S = '#6E3380', B = '#5A2769';
    el('path', { d: 'M-94,6 C-112,-34 -84,-84 -34,-96 C-8,-106 28,-104 52,-90 C96,-70 108,-30 92,6 C40,-8 -40,-8 -94,6 Z', fill: M }, t);
    el('path', { d: 'M52,-90 C96,-70 108,-30 92,6 C74,1 56,-2 38,-4 C66,-30 70,-62 52,-90 Z', fill: S }, t);
    el('path', { d: 'M-90,-8 C-100,-44 -72,-82 -30,-92 C-54,-66 -52,-40 -6,-22 C-34,-18 -64,-14 -90,-8 Z', fill: A }, t);
    [['M-86,-22 C-66,-44 -34,-44 -4,-24', B], ['M-66,-66 C-54,-44 -30,-32 -4,-26', B], ['M-16,-98 C-28,-72 -22,-44 0,-28', B], ['M38,-96 C32,-70 20,-46 6,-28', B], ['M88,-48 C64,-48 34,-42 8,-26', B], ['M94,-14 C68,-26 38,-28 8,-23', B]].forEach(([d, c]) => el('path', { d, stroke: c, 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round', opacity: .75 }, t));
    el('path', { d: 'M-78,-46 C-68,-66 -52,-78 -36,-84', stroke: '#D3A2DE', 'stroke-width': 7, fill: 'none', 'stroke-linecap': 'round', opacity: .8 }, t);
    el('path', { d: 'M-95,6 C-40,-8 40,-8 93,6', stroke: '#E9A93A', 'stroke-width': 7, fill: 'none', 'stroke-linecap': 'round' }, t);
    el('ellipse', { cx: 2, cy: -25, rx: 15, ry: 19, fill: '#B8742A' }, t); el('ellipse', { cx: 1, cy: -27, rx: 13, ry: 16.5, fill: '#E9A93A' }, t); el('ellipse', { cx: 1, cy: -27, rx: 7.5, ry: 10.5, fill: '#FFD66B' }, t); el('ellipse', { cx: -2, cy: -32, rx: 3, ry: 4, fill: '#FFF0B8' }, t);
  }

  function gafas(g, vista, bajada = 0) {
    // gafas de sol naranjas subidas sobre la cabeza (bajada: 0 en la cabeza … 1 puestas sobre los ojos)
    const F = '#F07A1E', FS = '#C65E10', L = '#3A1E2A', LL = '#FFB25E';
    const b = Math.max(0, Math.min(1, bajada));
    const t = el('g', { transform: `translate(${6 - 6 * b} ${-120 + 104 * b}) rotate(${-5 + 5 * b})` }, g);
    if (vista === 'espalda') {
      el('path', { d: 'M-96,22 Q-60,4 0,2 Q60,4 96,22', stroke: F, 'stroke-width': 9, fill: 'none', 'stroke-linecap': 'round' }, t);
      el('path', { d: 'M-96,22 Q-104,40 -112,50 M96,22 Q104,40 112,50', stroke: FS, 'stroke-width': 8, fill: 'none', 'stroke-linecap': 'round' }, t);
      return;
    }
    if (vista === 'perfil') {
      el('path', { d: 'M-60,18 Q0,-2 64,6', stroke: FS, 'stroke-width': 8, fill: 'none', 'stroke-linecap': 'round' }, t);
      el('rect', { x: 40, y: -18, width: 66, height: 46, rx: 18, fill: F }, t);
      el('rect', { x: 48, y: -11, width: 52, height: 32, rx: 13, fill: L }, t);
      el('path', { d: 'M56,-4 L74,-4', stroke: LL, 'stroke-width': 5, 'stroke-linecap': 'round', opacity: .8 }, t);
      return;
    }
    [-1, 1].forEach(sd => {
      const cx = sd * 44;
      el('rect', { x: cx - 38, y: -26, width: 76, height: 52, rx: 20, fill: sd < 0 ? F : FS }, t);
      el('rect', { x: cx - 30, y: -19, width: 60, height: 38, rx: 15, fill: L }, t);
      el('path', { d: `M${cx - 18},${-10} L${cx + 2},${-10}`, stroke: LL, 'stroke-width': 5, 'stroke-linecap': 'round', opacity: .85 }, t);
      el('path', { d: `M${cx - 18},${-1} L${cx - 10},${-1}`, stroke: LL, 'stroke-width': 4, 'stroke-linecap': 'round', opacity: .6 }, t);
    });
    el('path', { d: 'M-8,-6 Q0,-14 8,-6', stroke: F, 'stroke-width': 8, fill: 'none', 'stroke-linecap': 'round' }, t);
    el('path', { d: 'M-82,-6 L-100,-2 M82,-6 L100,-2', stroke: FS, 'stroke-width': 8, 'stroke-linecap': 'round' }, t);
  }

  // ------------------------------------------------------------ extremidades
  const BRAZOS = {                              // [codo, mano] relativos al hombro del lado izquierdo de pantalla (el derecho se refleja)
    abajo: [[-24, 46], [-26, 92]], saludo: [[-46, -16], [-52, -92]], arriba: [[-30, -48], [-22, -108]],
    cintura: [[-40, 34], [10, 60]], pulgar: [[-40, 34], [-20, -6]], mejilla: [[-14, 56], [66, -4]],
    chasquido: [[-56, 0], [-40, -70]], senala: [[-40, 40], [-64, 110]], menton: [[-10, 60], [56, 20]], surf: [[-60, -6], [-118, -24]],
    gafas: [[-20, 20], [70, -150]], apunta: [[-62, 8], [-124, -4]], abraza: [[-34, 22], [-58, 4]],   // apunta: brazo estirado hacia afuera, índice extendido
  };
  function brazo(g, S, lado, pose, vista) {
    const izq = lado === 'izq';
    const sx = izq ? -1 : 1;
    let hombro = [sx * 128, 34];
    if (vista === 'perfil') hombro = izq ? [-100, 34] : [40, 60];
    const [codo, mano] = Array.isArray(pose) ? pose : BRAZOS[pose] || BRAZOS.abajo;      // también acepta [[codo], [mano]] para animar
    const c = [hombro[0] + (izq ? codo[0] : -codo[0]), hombro[1] + codo[1]];
    const m = [hombro[0] + (izq ? mano[0] : -mano[0]), hombro[1] + mano[1]];
    if (vista === 'perfil' && !izq) { c[0] = 64; c[1] = 100; m[0] = 70; m[1] = 140; }
    el('path', { d: `M${hombro[0]},${hombro[1]} Q${c[0]},${c[1]} ${m[0]},${m[1]}`, stroke: S.extremidad, 'stroke-width': 22, fill: 'none', 'stroke-linecap': 'round' }, g);
    el('path', { d: `M${(hombro[0] + c[0]) / 2 + 5},${(hombro[1] + c[1]) / 2 + 5} Q${c[0] + 5},${c[1] + 5} ${m[0] + 4},${m[1] + 4}`, stroke: S.extremidadSombra, 'stroke-width': 8, fill: 'none', 'stroke-linecap': 'round', opacity: .6 }, g);
    // mano: mitón redondeado orientado según el antebrazo, con pulgar pegado
    const ang = Math.atan2(m[1] - c[1], m[0] - c[0]) * 180 / Math.PI;
    const h = el('g', { transform: `translate(${m[0]} ${m[1]}) rotate(${ang})` }, g);
    if (pose === 'pulgar') {
      const hp = el('g', { transform: `rotate(${-ang})` }, h);                        // puño derecho, pulgar hacia arriba
      el('rect', { x: -20, y: -16, width: 40, height: 34, rx: 15, fill: S.extremidad }, hp);
      el('rect', { x: -20, y: 4, width: 40, height: 14, rx: 7, fill: S.extremidadSombra, opacity: .55 }, hp);
      el('rect', { x: -7, y: -44, width: 15, height: 34, rx: 7.5, fill: S.extremidad }, hp);
      el('rect', { x: 1, y: -42, width: 6, height: 28, rx: 3, fill: S.extremidadSombra, opacity: .45 }, hp);
    } else if (pose === 'senala' || pose === 'apunta') {
      el('ellipse', { cx: 6, cy: 0, rx: 19, ry: 17, fill: S.extremidad }, h);
      el('rect', { x: 10, y: -6, width: 34, height: 13, rx: 6.5, fill: S.extremidad }, h);
      el('ellipse', { cx: 10, cy: 6, rx: 11, ry: 7, fill: S.extremidadSombra, opacity: .5 }, h);
  } else {
      el('ellipse', { cx: 8, cy: 0, rx: 22, ry: 19, fill: S.extremidad }, h);
      el('ellipse', { cx: 12, cy: 6, rx: 13, ry: 9, fill: S.extremidadSombra, opacity: .5 }, h);
      el('ellipse', { cx: -2, cy: izq ? -15 : 15, rx: 10, ry: 7.5, fill: S.extremidad, transform: `rotate(${izq ? -35 : 35} -2 ${izq ? -15 : 15})` }, h);
      el('ellipse', { cx: 2, cy: -6, rx: 7, ry: 4, fill: '#FFFFFF', opacity: .35 }, h);
    }
  }
  function pierna(g, S, lado, vista, paso, pie0) {
    const sx = lado === 'izq' ? -1 : 1;
    const x0 = sx * (vista === 'perfil' ? 24 : 38), y0 = 118;
    const desfase = paso ? sx * 20 : 0;
    const x1 = x0 + (pie0 ? pie0[0] : desfase), y1 = 200 + (pie0 ? pie0[1] : 0);
    el('path', { d: `M${x0},${y0} L${x1},${y1}`, stroke: S.extremidad, 'stroke-width': 19, 'stroke-linecap': 'round' }, g);
    el('path', { d: `M${x0 + 4},${y0 + 30} L${x1 + 4},${y1 - 20}`, stroke: S.extremidadSombra, 'stroke-width': 6, 'stroke-linecap': 'round', opacity: .6 }, g);
    // media
    el('path', { d: `M${x1},${y1 - 18} L${x1},${y1 + 4}`, stroke: S.media, 'stroke-width': 23, 'stroke-linecap': 'round' }, g);
    el('path', { d: `M${x1 - 10},${y1 - 12} L${x1 + 10},${y1 - 12}`, stroke: S.mediaLuz, 'stroke-width': 5, 'stroke-linecap': 'round' }, g);
    // tenis
    const pie = vista === 'perfil' ? 1 : sx;
    const t = el('g', { transform: `translate(${x1} ${y1 + 8}) scale(${vista === 'espalda' ? 1 : pie} 1)` }, g);
    if (vista === 'espalda') {
      el('rect', { x: -26, y: 14, width: 52, height: 14, rx: 7, fill: S.suelaSombra }, t);
      el('path', { d: 'M-24,16 Q-26,-12 0,-14 Q26,-12 24,16 Z', fill: S.tenis }, t);
      el('rect', { x: -10, y: -10, width: 20, height: 18, rx: 4, fill: S.tenisSombra }, t);
      return;
    }
    el('rect', { x: -24, y: 12, width: 72, height: 15, rx: 7.5, fill: S.suela }, t);
    el('rect', { x: -24, y: 20, width: 72, height: 7, rx: 3.5, fill: S.suelaSombra }, t);
    el('path', { d: 'M-22,14 Q-24,-14 4,-16 Q30,-14 40,0 Q48,6 46,14 Z', fill: S.tenis }, t);
    el('path', { d: 'M4,-16 Q30,-14 40,0 Q48,6 46,14 L20,14 Q22,-4 4,-16 Z', fill: S.tenisSombra, opacity: .55 }, t);
    el('path', { d: 'M30,2 Q44,4 46,14 L28,14 Q26,6 30,2 Z', fill: S.suela }, t);                 // puntera blanca
    el('path', { d: 'M-2,-6 L16,-6 M0,1 L18,1', stroke: S.suela, 'stroke-width': 3.5, 'stroke-linecap': 'round' }, t);   // cordones
    el('path', { d: 'M-16,-6 Q-12,-12 -4,-12', stroke: S.tenisLuz, 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round' }, t);
  }

  // ------------------------------------------------------------ personaje completo
  function personaje(p, x, y, escala = 1, opc = {}) {
    const S = SABORES[opc.sabor || 'protagonista'];
    const vista = opc.vista || 'frente';
    const exp = opc.expresion || (opc.sabor === 'parche' ? 'segura' : 'feliz');
    const [bi, bd] = opc.brazos || ['abajo', 'abajo'];
    const espejo = opc.espejo ? -1 : 1;
    const g = el('g', { transform: `translate(${x} ${y}) scale(${escala * espejo} ${escala}) translate(0 -244)`, ...(opc.attrs || {}) }, p);
    el('ellipse', { cx: 6, cy: 236, rx: 120, ry: 16, fill: '#120A28', opacity: .22 }, g);       // sombra en el suelo
    const lados = vista === 'espalda' ? [['izq', bd], ['der', bi]] : [['izq', bi], ['der', bd]];
    if (vista === 'perfil') brazo(g, S, 'izq', bi, vista);                     // brazo de atrás
    if (vista === 'espalda') lados.forEach(([l, pz]) => brazo(g, S, l, pz, vista));
    const pies = opc.pies || [];                                                // [[dx, dy], [dx, dy]]: pies animados
    pierna(g, S, 'izq', vista, opc.piernas === 'paso', pies[0]);
    pierna(g, S, 'der', vista, opc.piernas === 'paso', pies[1]);
    cuerpo(g, S, vista);
    cara(g, exp, vista, { parpado: opc.parpado, boca: opc.boca, ceja: opc.ceja, mira: opc.mira, ojos: opc.ojos });
    if (S.accesorio === 'gorra') gorra(g, vista, S.gorra); else gafas(g, vista, opc.gafas || 0);
    if (opc.turbante && vista === 'frente') turbante(g);
    if (vista === 'frente') lados.forEach(([l, pz]) => brazo(g, S, l, pz, vista));
    if (vista === 'perfil') brazo(g, S, 'der', bd, vista);
    if (exp === 'emocionada' && opc.destellos !== false) {                                          // destellos de emoción
      [[-150, -150, -35], [150, -150, 35], [-170, -90, -70], [170, -90, 70]].forEach(([dx, dy, a]) =>
        el('rect', { x: dx - 4, y: dy - 16, width: 8, height: 32, rx: 4, fill: '#FFC93C', transform: `rotate(${a} ${dx} ${dy})` }, g));
    }
    return g;
  }

  window.MKP = { SABORES, BRAZOS, personaje };
})();
