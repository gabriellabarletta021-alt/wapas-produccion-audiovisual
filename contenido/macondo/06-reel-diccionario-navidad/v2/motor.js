/* Motor del reel: convierte los dibujos SVG del kit en capas, y resuelve cámara, texto, guirnalda, paso de página y papel.
   Todo es función del tiempo: nada depende del fotograma anterior. */
MK.iniciar();
const { el, P, O, azar, entre, poli, linea } = MK;
const W = 1080, H = 1920, BAJA = 210, FPS = 30;
const lienzo = document.getElementById('c'), cx0 = lienzo.getContext('2d');
const nuevo = (w = W, h = H) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

/* ---------------- movimiento */
const lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const tramo = (t, a, b) => lim((t - a) / (b - a));
const mez = (a, b, k) => a + (b - a) * k;
const suave = k => k * k * (3 - 2 * k), sale = k => 1 - Math.pow(1 - k, 3), entra = k => k * k * k;
// resorte: llega, se pasa un poquito y se asienta (0 → 1). f = oscilaciones por segundo, z = freno
const resorte = (t, f = 2.2, z = 5) => t <= 0 ? 0 : 1 - Math.exp(-z * t) * (Math.cos(6.283 * f * t) + z / (6.283 * f) * Math.sin(6.283 * f * t));
// péndulo que se va quedando quieto
const pendulo = (t, amp, f, z) => t <= 0 ? 0 : amp * Math.exp(-z * t) * Math.sin(6.283 * f * t);
const vaiven = (t, s, f = .35) => Math.sin(6.283 * f * t + s * 2.4) * .62 + Math.sin(6.283 * f * 1.73 * t + s * 5.1) * .38;    // brisa: nunca se repite igual
const mezclaPose = (a, b, k) => { const q = v => typeof v === 'string' ? MKP.BRAZOS[v] : v, A = q(a), B = q(b); return A.map((p, i) => p.map((v, j) => mez(v, B[i][j], k))); };

/* ---------------- definiciones que llevan todas las capas */
const NS = 'http://www.w3.org/2000/svg';
const defs = el('defs', {}, el('svg', { width: 0, height: 0 }, document.body));
const radial = (id, ps) => { const g = el('radialGradient', { id }, defs); ps.forEach(([o, c, a]) => el('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, g)); };
const lineal = (id, ps) => { const g = el('linearGradient', { id, x1: 0, y1: 0, x2: 0, y2: 1 }, defs); ps.forEach(([o, c, a = 1]) => el('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, g)); };
radial('calida', [[0, '#FFC96B', .6], [.5, '#FFB95E', .22], [1, '#FFB95E', 0]]);
radial('calidaFuerte', [[0, '#FFE9B0', .95], [.35, '#FFC96B', .5], [1, '#FFC96B', 0]]);
lineal('nocheV', [[0, '#101540'], [.5, '#222A70'], [1, '#4A4596']]);
radial('vela', [[0, '#C07BE0', .55], [.5, '#8C449C', .3], [1, '#8C449C', 0]]);
[['sombraHoja', 3.5], ['suave', 9]].forEach(([id, sd]) => el('feGaussianBlur', { stdDeviation: sd }, el('filter', { id, x: '-40%', y: '-40%', width: '180%', height: '180%' }, defs)));
(() => {                                                            // volumen suave del post 3: luz de arriba a la izquierda
  const f = el('filter', { id: 'volumen', x: '-6%', y: '-6%', width: '112%', height: '112%', 'color-interpolation-filters': 'sRGB' }, defs);
  el('feGaussianBlur', { in: 'SourceAlpha', stdDeviation: 7, result: 'alto' }, f);
  const d = el('feDiffuseLighting', { in: 'alto', surfaceScale: 2.4, diffuseConstant: 1, 'lighting-color': '#FFF6E8', result: 'luz' }, f);
  el('feDistantLight', { azimuth: 228, elevation: 58 }, d);
  el('feComposite', { in: 'SourceGraphic', in2: 'luz', operator: 'arithmetic', k1: 1.18, k2: 0, k3: 0, k4: 0, result: 's' }, f);
  el('feComposite', { in: 's', in2: 'SourceAlpha', operator: 'in' }, f);
})();
// pulso de mano: el borde del dibujo tiembla apenas, distinto en cada una de las 3 versiones (como calcar tres veces); 3 a 5 es un pulso más firme, para las letras
for (let k = 0; k < 6; k++) { const f = el('filter', { id: 'mano' + k, x: '-3%', y: '-3%', width: '106%', height: '106%' }, defs); el('feTurbulence', { type: 'fractalNoise', baseFrequency: .022, numOctaves: 2, seed: 11 + k * 7, result: 'n' }, f); el('feDisplacementMap', { in: 'SourceGraphic', in2: 'n', scale: k < 3 ? 5 : 2, xChannelSelector: 'R', yChannelSelector: 'G' }, f); }

const DEFS = () => new XMLSerializer().serializeToString(defs) + new XMLSerializer().serializeToString(document.querySelector('#mk-defs defs'));
let defsTxt;
const vol = g => { const w = el('g', { filter: 'url(#volumen)' }); g.parentNode.insertBefore(w, g); w.appendChild(g); return g; };
const grupo = (p, m = {}) => el('g', m, p);

/* ---------------- capas: SVG → imagen. caja = [x, y, ancho, alto] en coordenadas de la lámina */
const TODO = [-90, -240, 1260, 2000];
async function aImagen(caja, dibuja, mano = -1, extra = '') {
  defsTxt = defsTxt || DEFS();
  const s = el('svg', { xmlns: NS, width: caja[2], height: caja[3], viewBox: caja.join(' ') });
  document.body.appendChild(s);                                      // hace falta estar en la página para medir trazos
  const g = el('g', mano >= 0 ? { filter: `url(#mano${mano})` } : {}, s);
  dibuja(g);
  const txt = new XMLSerializer().serializeToString(s).replace(/(<svg[^>]*>)/, `$1${defsTxt}${extra}`); s.remove();
  const im = new Image(); im.src = URL.createObjectURL(new Blob([txt], { type: 'image/svg+xml' }));
  await im.decode(); URL.revokeObjectURL(im.src);
  return im;
}
async function capa(dibuja, opc = {}) {                              // capa fija, recortada a lo que tiene dibujado; mano: 3 versiones
  const caja = opc.caja || TODO, n = opc.mano ? 3 : 1, fr = [];
  let rec;
  for (let k = 0; k < n; k++) {
    const im = await aImagen(caja, dibuja, opc.mano ? k + (opc.extra ? 3 : 0) : -1, opc.extra), c = nuevo(caja[2], caja[3]), x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(im, 0, 0);
    if (!rec) {
      const d = x.getImageData(0, 0, c.width, c.height).data; let a = c.width, b = c.height, e = 0, f = 0;
      for (let j = 0; j < c.height; j += 2) for (let i = 0; i < c.width; i += 2) if (d[(j * c.width + i) * 4 + 3] > 2) { if (i < a) a = i; if (i > e) e = i; if (j < b) b = j; if (j > f) f = j; }
      a = Math.max(0, a - 8); b = Math.max(0, b - 8); rec = [a, b, Math.min(c.width - a, e - a + 10), Math.min(c.height - b, f - b + 10)];
    }
    const r = nuevo(Math.max(1, rec[2]), Math.max(1, rec[3])); r.getContext('2d').drawImage(c, -rec[0], -rec[1]); fr.push(r);
  }
  return { fr, x: caja[0] + rec[0], y: caja[1] + rec[1] };
}
let T = 0;                                                           // tiempo del fotograma, para elegir la versión calcada
const version = s => ((Math.floor(T * 7.5 + s) % 3) + 3) % 3;
function pon(c, capa, m = {}) {                                      // m: x, y (corrimiento), giro (°), k | kx, ky, piv [x, y], a (opacidad)
  if (m.a === 0) return;
  c.save(); if (m.a != null) c.globalAlpha *= m.a; if (m.modo) c.globalCompositeOperation = m.modo;
  const [px, py] = m.piv || [540, 675];
  c.translate(px + (m.x || 0), py + (m.y || 0)); if (m.giro) c.rotate(m.giro * Math.PI / 180); c.scale(m.kx ?? m.k ?? 1, m.ky ?? m.k ?? 1); if (m.sesgo) c.transform(1, 0, m.sesgo, 1, 0, 0); c.translate(-px, -py);
  c.drawImage(capa.fr[capa.fr.length > 1 ? version(capa.x) : 0], capa.x, capa.y); c.restore();
}
async function vivo(c, caja, dibuja, m = {}) { const im = await aImagen(caja, dibuja, version(0)); pon(c, { fr: [im], x: caja[0], y: caja[1] }, m); }   // dibujo que cambia en cada fotograma
// personaje animado: (x, y) entre los pies
const PJ = [-250, -470, 500, 520];
async function pandilla(c, x, y, k, o, m = {}) { c.save(); c.translate(x, y); if (m.recorte) { c.beginPath(); c.rect(...m.recorte); c.clip(); } await vivo(c, PJ, g => vol(MKP.personaje(grupo(g), 0, 0, 1, { destellos: false, ...o })), { piv: [0, 0], k, kx: k * (m.kx || 1), ky: k * (m.ky || 1), giro: m.giro, y: m.y }); c.restore(); }

/* ---------------- cámara en mano: respira, y cada plano se mueve según su distancia (cerca = 1) */
function camara(t, d, m = {}) {
  const f = m.foco || [540, 900], z = 1 + (m.zoom || 0) * d, s = m.semilla || 0;
  const dx = (vaiven(t, s, .11) * 9 + (m.dx || 0)) * d, dy = (vaiven(t, s + 3, .13) * 7 + (m.dy || 0)) * d, g = vaiven(t, s + 7, .09) * .0035 * d;
  return c => { c.translate(f[0] + dx, f[1] + dy + BAJA); c.rotate(g); c.scale(z, z); c.translate(-f[0], -f[1]); };
}
async function plano(c, t, d, m, f) { c.save(); camara(t, d, m)(c); await f(c); c.restore(); }

/* ---------------- texto: palabra por palabra, medido con la tipografía real de la página */
const fuente = {};
async function cargarFuentes() {
  const b64 = async u => { const b = await (await fetch('../../kit-ilustracion/fuentes/' + u)).blob(); return new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result.replace(/^data:[^;]*/, 'data:font/woff2')); f.readAsDataURL(b); }); };
  const cara = (n, u, w) => `@font-face{font-family:'${n}';font-weight:${w};src:url(${u}) format('woff2')}`;
  fuente.css = '<style>' + cara('Fraunces', await b64('Fraunces-normal-300-800.woff2'), '300 800') + cara('DM Sans', await b64('DMSans-normal-300-700.woff2'), '300 700') + cara('Pinyon Script', await b64('PinyonScript-normal-400.woff2'), 400) + '</style>';
}
async function palabras(color) {
  const out = [], med = nuevo(8, 8).getContext('2d');
  for (const d of document.querySelectorAll('#medidor > div')) {
    const cs = getComputedStyle(d), e = +d.dataset.e; med.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const m = med.measureText('x'), asc = m.fontBoundingBoxAscent, alto = asc + m.fontBoundingBoxDescent;
    const w = document.createTreeWalker(d, NodeFilter.SHOW_TEXT), tam = parseFloat(cs.fontSize);
    for (let n; n = w.nextNode();) for (const h of n.data.matchAll(/\S+/g)) {
      const r = document.createRange(); r.setStart(n, h.index); r.setEnd(n, h.index + h[0].length); const b = r.getBoundingClientRect(), y = b.top + (b.height - alto) / 2 + asc;
      const caja = [Math.floor(b.left - tam * .3), Math.floor(y - tam * 1.15), Math.ceil(b.width + tam * .6), Math.ceil(tam * 1.65)];
      const cp = await capa(g => { const x = el('text', { x: b.left, y, fill: n.parentElement.tagName === 'B' ? TINTA : color[e], style: `font-family:${cs.fontFamily.replace(/"/g, "'")};font-size:${tam}px;font-weight:${cs.fontWeight};letter-spacing:${cs.letterSpacing};font-variation-settings:${cs.fontVariationSettings.replace(/"/g, "'")}` }, g); x.textContent = h[0]; }, { caja, extra: fuente.css, mano: d.className.includes('t ') && tam > 120 });
      out.push({ e, tipo: d.dataset.g || 'frase', voz: d.dataset.voz, cuando: d.dataset.t, bloque: d, clave: n.parentElement.tagName === 'B', cp, x: b.left, y, w: b.width, tam, txt: h[0] });
    }
  }
  return out;
}
const TEXTO = [];
const deEsc = (e, tipo) => TEXTO.filter(p => p.e === e && p.tipo === tipo);
function frase(c, e, t, t0, paso, tipo = 'frase') {                  // cada palabra sube y se acomoda, con peso
  deEsc(e, tipo).forEach((p, i) => { const u = t - t0 - i * paso; if (u <= 0) return; const r = resorte(u, 1.9, 9); pon(c, p.cp, { piv: [p.x + p.w / 2, p.y], y: (1 - r) * p.tam * .34, giro: (1 - r) * (i % 2 ? 2.4 : -2.4), a: tramo(u, 0, .1) }); });
}
// algo escrito o pintado de izquierda a derecha, con borde blando
function trazado(c, cp, k) {
  if (k <= 0) return; if (k >= 1) return pon(c, cp);
  const im = cp.fr[cp.fr.length > 1 ? version(cp.x) : 0], a = nuevo(im.width, im.height), x = a.getContext('2d'); x.drawImage(im, 0, 0);
  x.globalCompositeOperation = 'destination-in'; const f = k * (im.width + 90), g = x.createLinearGradient(f - 60, 0, f, 26); g.addColorStop(0, '#000'); g.addColorStop(1, 'transparent'); x.fillStyle = g; x.fillRect(0, 0, im.width, im.height);
  c.drawImage(a, cp.x, cp.y);
}

/* ---------------- guirnalda: el cable se mece y cada bombillo cuelga con su propio peso */
const COL = [['#FFC93C', '255,201,60'], ['#FFF4E2', '255,226,170'], ['#FFB45C', '255,170,80']];
const halo = nuevo(64, 64); (() => { const x = halo.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,206,110,.85)'); g.addColorStop(.35, 'rgba(255,196,90,.3)'); g.addColorStop(1, 'rgba(255,190,80,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); })();
function bombillo(c, x, y, i, t, luz, giro) {
  const br = luz * (.82 + .18 * Math.sin(t * (1.3 + (i * 7 % 5) * .37) + i * 2.1));
  c.save(); c.translate(x, y); c.rotate(giro);
  if (br > .02) { c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = br * .9; c.drawImage(halo, -34, -25, 68, 68); c.restore(); }
  c.fillStyle = '#7A5222'; c.fillRect(-4.2, -1, 8.4, 8);
  c.fillStyle = luz > .5 ? COL[i % 3][0] : '#A98A63'; c.beginPath(); c.arc(0, 10, 8.5, 0, 7); c.fill();
  c.fillStyle = `rgba(255,255,255,${.25 + .5 * luz})`; c.beginPath(); c.arc(-2.6, 7.4, 2.8, 0, 7); c.fill(); c.restore();
}
function guirnalda(c, pts, caidas, t, opc = {}) {
  let n = 0;
  for (let j = 0; j < pts.length - 1; j++) {
    const [x0, y0] = pts[j], [x1, y1] = pts[j + 1], L = Math.abs(x1 - x0), am = Math.min(1, L / 700), sac = opc.sacude ? opc.sacude(x0 + L / 2) : 0;
    const mx = (x0 + x1) / 2 + vaiven(t, j, .24) * 13 * am, my = Math.max(y0, y1) + caidas[j] + vaiven(t, j + 4, .31) * 7 * am + sac;
    c.strokeStyle = '#A9762F'; c.lineWidth = 4; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(mx, my, x1, y1); c.stroke();
    const N = Math.max(2, Math.round(Math.hypot(L, y1 - y0) * 1.03 / 47));
    for (let k = 0; k < N; k++, n++) { const u = (k + .5) / N, a = (1 - u) ** 2, b = 2 * u * (1 - u), d = u * u, x = a * x0 + b * mx + d * x1, y = a * y0 + b * my + d * y1; bombillo(c, x, y, n, t, opc.luz ? opc.luz(x) : 1, vaiven(t, n * .7, .42) * .16); }
  }
}

/* ---------------- papel y acabado */
let papel, granos;
function hacerPapel() {
  const r = azar(77), hoja = (w, h, base, amp) => { const c = nuevo(w, h), x = c.getContext('2d'), d = x.createImageData(w, h); for (let i = 0; i < d.data.length; i += 4) { const v = base + (r() - .5) * amp; d.data[i] = v; d.data[i + 1] = v; d.data[i + 2] = v; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); return c; };
  papel = nuevo(); const x = papel.getContext('2d'); x.fillStyle = '#808080'; x.fillRect(0, 0, W, H); x.imageSmoothingQuality = 'high';
  [[14, 25, 40], [60, 107, 30], [270, 480, 26], [540, 1300, 30]].forEach(([w, h, a]) => { x.globalAlpha = .5; x.drawImage(hoja(w, h, 128, a * 2), 0, 0, W, H); });
  granos = [0, 1, 2, 3].map(() => hoja(540, 960, 128, 96));
}
const chico = nuevo(135, 240), chico2 = nuevo(34, 60);
function acabado(c, quieto, claro) {                                        // quieto: contorno del empaque real, que queda sin acabado
  c.save();
  if (quieto) { c.beginPath(); c.rect(0, 0, W, H); quieto.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.clip('evenodd'); }
  const a = chico.getContext('2d'); a.globalCompositeOperation = 'copy'; a.drawImage(c.canvas, 0, 0, 135, 240); const b = chico2.getContext('2d'); b.globalCompositeOperation = 'copy'; b.drawImage(chico, 0, 0, 34, 60);
  c.globalCompositeOperation = 'soft-light'; c.globalAlpha = .2; c.imageSmoothingQuality = 'high'; c.drawImage(chico2, 0, 0, W, H);      // las luces calientan lo que tienen cerca
  c.globalCompositeOperation = 'overlay'; c.globalAlpha = .5; c.drawImage(papel, 0, 0);
  c.globalAlpha = .13; c.drawImage(granos[((Math.floor(T * 10) % 4) + 4) % 4], 0, 0, W, H);
  c.globalCompositeOperation = 'multiply'; c.globalAlpha = 1; const v = c.createRadialGradient(540, 880, 700, 540, 960, 1250); v.addColorStop(0, claro ? 'rgba(214,150,84,0)' : 'rgba(60,34,80,0)'); v.addColorStop(1, claro ? 'rgba(214,150,84,.3)' : 'rgba(60,34,80,.3)'); c.fillStyle = v; c.fillRect(0, 0, W, H);
  c.restore();
}

/* ---------------- paso de página: la hoja se levanta de la esquina, se dobla y cae hacia la izquierda */
function pasarPagina(c, vieja, nueva, k) {
  c.drawImage(nueva, 0, 0); if (k >= 1) return;
  const e = k < .5 ? 2 * k * k * (1.15 - .3 * k) : 1 - Math.pow(-2 * k + 2, 2.4) / 2;
  const ang = mez(.34, .05, sale(k)), f = mez(1405, -70, e), n = [Math.cos(ang), Math.sin(ang)], C = [f, 1050];                     // pliegue: pasa por C, normal n
  const lado = p => (p[0] - C[0]) * n[0] + (p[1] - C[1]) * n[1];
  const corta = (pol, signo) => { const o = []; pol.forEach((p, i) => { const q = pol[(i + 1) % pol.length], a = lado(p) * signo, b = lado(q) * signo; if (a >= 0) o.push(p); if (a * b < 0) { const u = a / (a - b); o.push([mez(p[0], q[0], u), mez(p[1], q[1], u)]); } }); return o; };
  const via = o => { c.beginPath(); o.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); };
  const hoja = [[0, 0], [W, 0], [W, H], [0, H]], queda = corta(hoja, -1), dobla = corta(hoja, 1);
  // sombra de la hoja sobre la página nueva
  c.save(); const s = c.createLinearGradient(C[0], C[1], C[0] + n[0] * 230, C[1] + n[1] * 230); s.addColorStop(0, 'rgba(24,10,40,.55)'); s.addColorStop(.35, 'rgba(24,10,40,.22)'); s.addColorStop(1, 'rgba(24,10,40,0)'); c.fillStyle = s; if (dobla.length > 2) { via(dobla); c.fill(); } c.restore();
  if (queda.length > 2) { c.save(); via(queda); c.clip(); c.drawImage(vieja, 0, 0); c.restore(); }
  if (dobla.length < 3) return;
  // el revés: reflejo de lo doblado, algo más angosto porque la hoja viene curva
  const an = .8, esp = p => { const d = lado(p); return [p[0] - n[0] * d * (1 + an), p[1] - n[1] * d * (1 + an)]; };
  const reves = dobla.map(esp), largo = Math.max(...dobla.map(lado)) * an;
  c.save(); c.shadowColor = 'rgba(24,10,40,.5)'; c.shadowBlur = 60; c.shadowOffsetX = -26; c.shadowOffsetY = 16; c.fillStyle = '#F6E6CB'; via(reves); c.fill(); c.restore();
  c.save(); via(reves); c.clip();
  c.save(); const d0 = C[0] * n[0] + C[1] * n[1], q = 1 + an; c.globalAlpha = .1; c.transform(1 - q * n[0] * n[0], -q * n[0] * n[1], -q * n[0] * n[1], 1 - q * n[1] * n[1], q * d0 * n[0], q * d0 * n[1]); c.drawImage(vieja, 0, 0); c.restore();   // se trasluce la tinta
  const g = c.createLinearGradient(C[0], C[1], C[0] - n[0] * Math.max(260, largo), C[1] - n[1] * Math.max(260, largo));
  [[0, 'rgba(112,70,40,.62)'], [.05, 'rgba(140,96,58,.3)'], [.16, 'rgba(255,252,240,.55)'], [.34, 'rgba(255,248,230,.12)'], [.75, 'rgba(150,104,66,.1)'], [1, 'rgba(120,80,60,.3)']].forEach(([o, col]) => g.addColorStop(o, col));
  c.fillStyle = g; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'overlay'; c.globalAlpha = .6; c.drawImage(papel, 0, 0); c.restore();
}

/* =============================================================== textos que siguen a la voz */
const limpia = w => w.toLowerCase().replace(/[^\p{L}]/gu, '');
const RAYAS = [], RESALTA = [], LINEA = id => Q.lineas[id];
// a cada palabra escrita le busca el segundo en que se dice; si no se dice, entra detrás de la anterior
async function sincronizar() {
  for (const d of new Set(TEXTO.map(p => p.bloque))) {
    const ps = TEXTO.filter(p => p.bloque === d); if (ps[0].cuando) ps.forEach((p, i) => { p.t = Q[p.cuando] + i * .1; }); else if (!ps[0].voz) continue; else {
    const L = LINEA(ps[0].voz); let k = 0, ant = null;
    for (const p of ps) { const j = L.palabras.findIndex((w, i) => i >= k && limpia(w[0]) === limpia(p.txt)); if (j >= 0) { p.t = Math.max(L.palabras[j][1] - .06, ant == null ? 0 : ant + .05); k = j + 1; } else p.t = ant == null ? L.t : ant + .14; ant = p.t; } }
    if (d.dataset.g === 'frase') { const u = ps[ps.length - 1], fila = ps.filter(p => Math.abs(p.y - u.y) < 4), x = fila[0].x, w = u.x + u.w - x; RAYAS.push({ e: u.e, t: u.t + .3, cp: await capa(g => MK.pincelada(g, x + 8, u.y + u.tam * .24, w - 14, 15, P.amarillo, 6 + u.e * 5, 9), { mano: 1 }) }); }
    const cl = ps.filter(p => p.clave), filas = [...new Set(cl.map(p => Math.round(p.y)))];        // resaltador detrás de la palabra clave
    for (const y of filas) { const f = cl.filter(p => Math.round(p.y) === y), x = f[0].x, w = f[f.length - 1].x + f[f.length - 1].w - x, h = f[0].tam;
      RESALTA.push({ e: f[0].e, t: f[0].t, x: x + w / 2, y: y - h * .28, w, h, cp: await capa(g => { const r = azar(y + w | 0), a = [], b = [], n = 9; for (let i = 0; i <= n; i++) { const X = x - h * .1 + (w + h * .2) * i / n; a.push([X + entre(r, -3, 3), y - h * .86 + entre(r, -5, 5)]); b.unshift([X + entre(r, -3, 3) + 8, y + h * .27 + entre(r, -5, 5)]); } poli(g, [...a, ...b], P.amarillo); }, { mano: 1 }) }); }
  }
}
function estrella(c, x, y, r, a, giro = 0) { if (a <= 0 || r <= 0) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(giro); c.fillStyle = '#FFE9A8'; c.beginPath(); for (let i = 0; i < 8; i++) { const q = i % 2 ? r * .26 : r, u = i * Math.PI / 4; c.lineTo(Math.cos(u) * q, Math.sin(u) * q); } c.fill(); c.restore(); }
function textos(c, e, t) {
  RAYAS.filter(r => r.e === e).forEach(r => trazado(c, r.cp, sale(tramo(t, r.t, r.t + .32))));
  RESALTA.filter(r => r.e === e).forEach(r => trazado(c, r.cp, sale(tramo(t, r.t - .08, r.t + .2))));
  TEXTO.filter(p => p.e === e && p.t != null).forEach((p, i) => { const u = t - p.t; if (u <= 0) return; const chico = p.tam < 80, r = resorte(u, chico ? 1.7 : 2, p.clave ? 6.5 : 9), k = p.clave ? 1 + (1 - r) * -.22 : 1; pon(c, p.cp, { piv: [p.x + p.w / 2, p.y - (p.clave ? p.tam * .3 : 0)], k, y: (1 - r) * p.tam * (chico ? .3 : .34), giro: chico ? 0 : (1 - r) * (i % 2 ? 2.4 : -2.4), a: tramo(u, 0, .09) }); });
  RESALTA.filter(r => r.e === e).forEach(r => { const u = t - r.t - .06; if (u > 0 && u < .75) for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28 + .4, d = sale(u / .75); estrella(c, r.x + Math.cos(a) * (r.w * .5 + 24 + 34 * d), r.y + Math.sin(a) * (r.h * .55 + 14 + 34 * d), (10 + i % 3 * 5) * (1 - u / .75) * 1.5, 1, u * 2 + i); } });
}
// tira de papel con lo que dice el narrador cuando no está escrito en la página
function tira(c, id, t, y, x = 540, k0 = 1) {
  const L = LINEA(id); let k = 0;
  L.subtitulo.forEach((s, i) => {
    const n = s.split(' ').length, w = L.palabras.slice(k, k + n); k += n; const t0 = w[0][1] - .08, t1 = i < L.subtitulo.length - 1 ? L.palabras[k][1] - .08 : L.t + L.dur + .3; if (t < t0 || t >= t1) return;
    c.save(); c.font = "600 47px 'DM Sans'"; c.textBaseline = 'alphabetic'; const A = c.measureText(s).width, an = A / 2 + 30, r = i ? 1 : resorte(t - t0, 2.2, 8), f = tramo(t, t1 - .1, t1), ult = i === L.subtitulo.length - 1;
    c.globalAlpha = lim((t - t0) / .07 + (i ? 1 : 0)) * (ult ? 1 - f : 1); c.translate(x, y + (1 - r) * 26); c.rotate((i % 2 ? .006 : -.008)); c.scale(k0, k0); c.shadowColor = 'rgba(20,8,40,.35)'; c.shadowBlur = 16; c.shadowOffsetY = 7; c.fillStyle = CREMA;
    c.beginPath(); c.moveTo(-an, -39); c.lineTo(an + 5, -41); c.lineTo(an - 3, -12); c.lineTo(an + 6, 12); c.lineTo(an, 38); c.lineTo(-an - 5, 40); c.lineTo(-an + 3, 14); c.lineTo(-an - 6, -10); c.closePath(); c.fill(); c.shadowColor = 'transparent'; c.fillStyle = TINTA;
    let X = -A / 2; s.split(' ').forEach((p, j) => { const v = tramo(t, w[j][1] - .08, w[j][1] + .04); c.save(); c.globalAlpha *= .28 + .72 * v; if (p.includes('…') === false && j && w[j][1] - w[j - 1][2] > .3) c.globalAlpha *= v; c.fillText(p, X, 16); c.restore(); X += c.measureText(p + ' ').width; }); c.restore();
  });
}
// globo de diálogo. cola: [x, y] de quien habla, relativo al centro
function globo(c, txt, t, t0, t1, x, y, o = {}) {
  const u = t - t0, z = t1 - t; if (u <= 0 || z <= 0) return; const r = resorte(u, 2.4, 7) * (z < .12 ? sale(z / .12) : 1), L = txt.split('\n'), tam = o.tam || 48, alto = tam * 1.12;
  c.save(); c.font = `600 ${tam}px Fraunces`; const w = Math.max(...L.map(l => c.measureText(l).width)) / 2 + 34, h = L.length * alto / 2 + 22; c.translate(x + (o.tiembla ? Math.sin(t * 47) * 2.4 * Math.exp(-u * 1.2) : 0), y); c.scale(r, r); c.rotate((o.giro || 0) * Math.PI / 180);
  c.shadowColor = 'rgba(20,8,40,.32)'; c.shadowBlur = 20; c.shadowOffsetY = 9; c.fillStyle = o.fondo || CREMA; c.beginPath(); c.roundRect(-w, -h, 2 * w, 2 * h, Math.min(h, 46)); const [a, b] = o.cola || [0, h + 40], s = Math.sign(b) || 1, q = lim(a * .55, -w + 60, w - 60);
  c.moveTo(q - 20, s * (h - 4)); c.lineTo(a, b); c.lineTo(q + 24, s * (h - 4)); c.closePath(); c.fill('nonzero'); c.shadowColor = 'transparent'; c.fillStyle = o.tinta || TINTA; c.textAlign = 'center'; L.forEach((l, i) => c.fillText(l, 0, -h + 22 + alto * (i + .76))); c.restore();
}
