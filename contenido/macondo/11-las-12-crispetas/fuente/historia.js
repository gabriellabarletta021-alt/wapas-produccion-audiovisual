/* «Tu deseo para 2027»: 360 cuadros = 180 cambios × 2 cuadros, en el orden revuelto de orden.json (cada deseo sale 15 veces). Va demasiado rápido para leer: el deseo se descubre al pausar. Cada cuadro es una tarjeta completa y quieta. */
let J, ORDEN, D12, FIJO, CARTAS = []; const M = [540, 848], RA = 325;
async function prepararHistoria() {
  const mo = '#48225F', txt = (g, s, x, y, tam, o = {}) => { const t = el('text', { x, y, 'text-anchor': o.al || 'middle', fill: o.color || mo, style: `font-family:'${o.f || 'Fraunces'}';font-size:${tam}px;font-weight:${o.w || 640}` + (o.f ? '' : FRA) }, g); if (o.trazo) { t.setAttribute('stroke', o.color); t.setAttribute('stroke-width', o.trazo); } t.textContent = s; return t; };
  const w1 = medir('Tu', 128, 'F'), w2 = medir('deseo', 190, 'P'), x0 = 540 - (w1 + 34 + w2) / 2;
  FIJO = await capa(g => {
    el('rect', { width: W, height: H, fill: '#FBE9CB' }, g); radial('papelC', [[0, '#FFF6E2', 1], [.7, '#FFF0D6', .6], [1, '#FFF0D6', 0]]); defsTxt = null; el('rect', { width: W, height: H, fill: '#FCECD0' }, g);
    // marco: un hilo doble con una crispeta de oro en cada esquina, sin arabescos
    const marco = (m, r, s, c) => el('path', { d: `M${m + r},${m} L${W - m - r},${m} Q${W - m - r},${m + r} ${W - m},${m + r} L${W - m},${H - m - r} Q${W - m - r},${H - m - r} ${W - m - r},${H - m} L${m + r},${H - m} Q${m + r},${H - m - r} ${m},${H - m - r} L${m},${m + r} Q${m + r},${m + r} ${m + r},${m} Z`, fill: 'none', stroke: c, 'stroke-width': s }, g); marco(44, 74, 7, O.oro); marco(62, 74, 3, O.oroSombra); [[70, 70], [W - 70, 70], [70, H - 70], [W - 70, H - 70]].forEach(([x, y]) => E4(g, x, y, 30, O.oro));
    txt(g, 'Tu', x0, 334, 128, { al: 'start' }); txt(g, 'deseo', x0 + w1 + 34, 334, 190, { al: 'start', f: 'Pinyon Script', w: 400, color: '#B02A83', trazo: 3.4 }); txt(g, 'para 2027', 540, 450, 128);
    // medallón: el mismo reloj del reel, con sus doce puestos
    el('circle', { cx: M[0], cy: M[1], r: 316, fill: O.oroSombra }, g); el('circle', { cx: M[0] - 1, cy: M[1] - 2, r: 313, fill: O.oro }, g); el('circle', { cx: M[0] - 2, cy: M[1] - 3, r: 306, fill: O.oroLuz }, g); for (let n = 1; n <= 12; n++) { const [u, v] = polar(n, RA + 12); el('circle', { cx: M[0] + u, cy: M[1] + v, r: 9, fill: '#D9AE5C' }, g); }
    txt(g, 'Mantén presionada la pantalla', 540, 1640, 52); txt(g, 'para descubrir tu deseo', 540, 1700, 52); el('path', { d: 'M350,1572 L510,1572 M570,1572 L730,1572', stroke: O.oro, 'stroke-width': 4, 'stroke-linecap': 'round' }, g); E4(g, 540, 1572, 20, O.oro);
    [[150, 330], [930, 300], [122, 560], [962, 590], [130, 1250], [950, 1220], [170, 1440], [915, 1470]].forEach(([x, y], i) => E4(g, x, y, i % 2 ? 15 : 24, '#E3B15A'));
  }, { caja: [0, 0, W, H], extra: fuente.css });
  { const s = el('svg', {}, document.body); DESEOS.forEach(d => d.f(G(s))); s.remove(); defsTxt = null; }      // los degradados se registran antes de dibujar
  for (let i = 0; i < 12; i++) { const d = DESEOS[i], L = D12[i], C = [-R0 - 20, -R0 - 20, 2 * R0 + 40, 2 * R0 + 40]; const f = await capa(g => { const q = grupo(g); d.f(q); vol(q); }, { caja: C, mano: 1, extra: ' ' }), o = await capa(g => { const q = grupo(g); d.o(q); vol(q); }, { caja: C, mano: 1, extra: ' ' });
    const t = await capa(g => { txt(g, String(i + 1), 540, 1342, 156, { w: 700, color: '#B02A83' }); [-1, 1].forEach(s => el('path', { d: `M${540 + s * (i > 8 ? 130 : 96)},1290 L${540 + s * 290},1290`, stroke: O.oro, 'stroke-width': 5, 'stroke-linecap': 'round' }, g)); L.forEach((s, k) => txt(g, s, 540, L.length > 1 ? 1432 + k * 90 : 1474, 90)); }, { caja: [0, 1180, W, 370], extra: fuente.css });
    CARTAS.push({ f, o, t, d }); }
}
/* n: deseo 0-11; u: cuadro dentro del deseo 0-14, o null para la tarjeta fija */
function carta(c, n, u) {
  const q = CARTAS[n], s = u == null ? 1 : Math.min(1.04, .9 + .1 * resorte((u + 1) / 30, 3.4, 11)), m = u == null ? 0 : Math.sin(u / 15 * Math.PI) * 1.6; T = u == null ? 0 : Math.floor(u / 5) / 7.5 + .01;
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.drawImage(FIJO.fr[0], FIJO.x, FIJO.y);
  c.save(); c.beginPath(); c.arc(...M, R0 - 2, 0, 7); c.clip(); c.translate(...M); pon(c, q.f, { piv: [0, 0] }); if (q.d.doce) for (let k = 1; k <= 12; k++) { const [x, y] = polar(k, 196); crispetaN(c, k, x, y, 92 * s, GIRO[k - 1] + m * 4); } pon(c, q.o, { piv: [0, q.d.doce ? 0 : 120], k: s, giro: m * (n % 2 ? 1 : -1) }); c.restore();
  c.save(); c.globalAlpha = .5; c.strokeStyle = '#8A4F1D'; c.lineWidth = 3; c.beginPath(); c.arc(...M, R0 - 2, 0, 7); c.stroke(); c.restore();
  const [x, y] = polar(n + 1, RA + 12); brillo(c, M[0] + x + 3, M[1] + y + 5, 62, 1, mancha0, 62, 'multiply'); crispetaN(c, n + 1, M[0] + x, M[1] + y, 80, GIRO[n]); pon(c, q.t, { piv: [0, 0] });
}
const mancha0 = mancha('196,112,34', [[0, .9], [.5, .6], [.72, .2], [1, 0]]);
async function dibujar(t) { const f = ((Math.round(t * 30) % 360) + 360) % 360, q = J.historia.cuadros_por_deseo; carta(cx0, ORDEN[Math.floor(f / q)] - 1, null); T = 0; acabado(cx0, null, true); }
async function tarjeta(n) { carta(cx0, n - 1, null); T = 0; acabado(cx0, null, true); }
(async () => { J = await leerJson(AQUI + 'tiempos.json'); D12 = await leerJson(AQUI + 'deseos.json'); ORDEN = await leerJson(AQUI + 'orden.json'); Q = { bpm: J.bpm, lineas: {} }; await document.fonts.ready; for (const f of ["640 80px Fraunces", "700 80px Fraunces", "400 80px 'Pinyon Script'"]) await document.fonts.load(f); await cargarFuentes(); hacerPapel(); await prepararCrispeta(); await prepararDoce(); await prepararHistoria(); Object.assign(window, { dibujar, tarjeta }); await dibujar(+(new URLSearchParams(location.search).get('t') || 0)); document.documentElement.dataset.listo = '1'; })();
