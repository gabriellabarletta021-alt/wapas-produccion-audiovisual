/* Base del reel 10. Usa el motor del reel 08 (capas, resortes, pluma, papel) sin copiarlo ni cambiarlo, y agrega: textos atados a cada palabra de la voz, la crispeta dorada y luces. */
let Q; const ESC = {}, VINO = '#5C1F4A', GUAYABA = '#EE9A93', TEAL = '#2F8F8C', MOSTAZA = '#E8A52E', NOCHE = '#0F1440';
const G = (p, x = 0, y = 0, k = 1, giro = 0) => el('g', { transform: `translate(${x} ${y}) rotate(${giro}) scale(${k})` }, p);
const LUGAR = '../10-reel-ano-nuevo-2027/';
const FRA = ";letter-spacing:-.03em;font-variation-settings:'opsz' 144,'SOFT' 100,'WONK' 1", FAM = { F: ['Fraunces', 640], P: ['Pinyon Script', 400], S: ['DM Sans', 600] };
function medir(s, tam, f) { const e = document.createElement('span'); e.style.cssText = `position:absolute;white-space:pre;font:${FAM[f][1]} ${tam}px '${FAM[f][0]}'` + (f === 'F' ? FRA : ''); e.textContent = s; document.body.appendChild(e); const r = e.getBoundingClientRect().width; e.remove(); return r; }
/* un renglón: cada palabra es una capa con el segundo en que se dice.  o: { s, x, y, tam, color, al: 'c'|'i', f: 'F'|'P'|'S', l: línea de la voz, i: número de la primera palabra } */
async function renglon(o) {
  const f = o.f || 'F', P = o.s.split(' ').map(s => ({ s, f, tam: o.tam, l: medir(s, o.tam, f) })), e = o.tam * (o.esp ?? (f === 'P' ? .2 : .21)), tot = P.reduce((a, p) => a + p.l, 0) + e * (P.length - 1); let x = o.al === 'i' ? o.x : (o.x ?? 540) - tot / 2;
  for (const [k, p] of P.entries()) {
    p.x = x; p.y = o.y; const L = o.l && Q.lineas[o.l].palabras; p.t = L ? L[Math.min(L.length - 1, (o.i || 0) + k)][1] - .05 : (o.t || 0) + k * .1; p.fin = L ? (L[(o.i || 0) + k + 1]?.[1] ?? Q.lineas[o.l].fin) : p.t + .5;
    p.cp = await capa(g => { const t = el('text', { x: p.x, y: p.y, fill: o.color, style: `font-family:'${FAM[f][0]}';font-size:${o.tam}px;font-weight:${FAM[f][1]}` + (f === 'F' ? FRA : ''), ...(f === 'P' ? { stroke: o.color, 'stroke-width': o.trazo ?? o.tam / 68 } : {}) }, g); t.textContent = p.s; }, { caja: [Math.floor(x - o.tam * .55), Math.floor(o.y - o.tam * 1.25), Math.ceil(p.l + o.tam * 1.1), Math.ceil(o.tam * 2)], extra: fuente.css, mano: o.tam > 100 ? 1 : 0 });
    x += p.l + e;
  }
  return P;
}
// maneras de decir: sube (resorte), mano (se escribe), luz (aparece quieta), cae
function di(c, L, t, modo = 'sube', o = {}) {
  L.forEach((p, i) => { const u = t - p.t - (o.demora || 0); if (u <= 0) return; const piv = [p.x + p.l / 2, p.y - p.tam * .3], a = o.a ?? 1; if (a <= 0) return;
    if (modo === 'mano') { c.save(); c.globalAlpha *= a; if (o.dy) c.translate(0, o.dy); trazado(c, p.cp, suave(tramo(u, 0, o.dura || Math.max(.5, (p.fin - p.t) * 1.1)))); return c.restore(); }
    if (modo === 'luz') return pon(c, p.cp, { a: a * suave(tramo(u, 0, .45)), y: o.dy || 0, piv, k: 1.03 - .03 * sale(tramo(u, 0, .8)) });
    if (modo === 'cae') { const r = resorte(u, 2.4, 9); return pon(c, p.cp, { piv, y: (1 - r) * -p.tam * 1.2 + (o.dy || 0), giro: (1 - r) * (i % 2 ? 7 : -7), a: a * tramo(u, 0, .08) }); }
    const r = resorte(u, 1.8, 9); pon(c, p.cp, { piv, y: (1 - r) * p.tam * .45 + (o.dy || 0), giro: (1 - r) * (i % 2 ? 3 : -3), a: a * tramo(u, 0, .1) }); });
}
/* ---------------- luz: resplandores ya pintados, para que no cuesten */
const mancha = (rgb, ps) => { const c = nuevo(256, 256), x = c.getContext('2d'), g = x.createRadialGradient(128, 128, 0, 128, 128, 128); ps.forEach(([o, a]) => g.addColorStop(o, `rgba(${rgb},${a})`)); x.fillStyle = g; x.fillRect(0, 0, 256, 256); return c; };
const LUZ = mancha('255,204,112', [[0, .95], [.25, .5], [.6, .14], [1, 0]]), LUZB = mancha('255,240,205', [[0, 1], [.18, .75], [.45, .2], [1, 0]]), PUNTO = mancha('255,214,128', [[0, 1], [.16, 1], [.3, .4], [1, 0]]), FRIA = mancha('150,190,255', [[0, .7], [.4, .28], [1, 0]]), FOCO = mancha('255,232,160', [[0, 1], [.46, 1], [.58, .5], [.76, .16], [1, 0]]), OSC = mancha('24,10,44', [[0, .85], [.5, .42], [1, 0]]);
function brillo(c, x, y, r, a = 1, im = LUZ, ry = r, modo = 'screen') { if (a <= 0 || r <= 0) return; c.save(); c.globalCompositeOperation = modo; c.globalAlpha *= Math.min(1, a); c.drawImage(im, x - r, y - ry, r * 2, ry * 2); c.restore(); }
const sombra = (c, x, y, rx, ry, a = 1) => brillo(c, x, y, rx, a, OSC, ry, 'multiply');
/* ---------------- la crispeta dorada: siempre es la misma, y es la foto (nunca un dibujo). ancho en px */
let doradas;
async function prepararCrispeta() { foto = new Image(); foto.src = 'foto/crispeta.png'; await foto.decode(); const f = async k => { let c = foto, w = foto.width, h = foto.height; while (w > 760 * k) { const n = nuevo(Math.max(1, w >> 1), Math.max(1, h >> 1)), x = n.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, n.width, n.height); c = n; w >>= 1; h >>= 1; } const n = nuevo(w, h), x = n.getContext('2d'); x.drawImage(c, 0, 0, w, h); x.globalCompositeOperation = 'source-atop'; const g = x.createLinearGradient(0, 0, w * .5, h); g.addColorStop(0, 'rgba(255,226,140,.16)'); g.addColorStop(1, 'rgba(226,146,30,.34)'); x.fillStyle = g; x.fillRect(0, 0, w, h); return n; }; doradas = [await f(1.5), await f(.7), await f(.36), await f(.18)]; }
function crispetaOro(c, x, y, ancho, giro = 0, o = {}) { const im = doradas.reduce((m, d) => d.width >= ancho * .95 ? d : m, doradas[0]); c.save(); c.globalAlpha *= o.a ?? 1; c.translate(x, y); c.rotate(giro * Math.PI / 180); c.scale(o.kx || 1, o.ky || 1); c.imageSmoothingQuality = 'high'; const k = ancho / im.width; c.drawImage(im, -im.width * k / 2, -im.height * k / 2, im.width * k, im.height * k); c.restore(); }
const ruido = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const pulso = t => t * Q.bpm / 60;
const golpe = (t, z = 6) => { const u = (pulso(t) % 1) * 60 / Q.bpm; return Math.exp(-z * u); };      // 1 en cada tiempo de la música
const lienzoN = {}; const hoja = n => limpiar(lienzoN[n] ||= nuevo());
function limpiar(c) { const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.filter = 'none'; x.clearRect(0, 0, c.width, c.height); return x; }
const conCamara = (c, z, foco, dx, dy, f) => { c.save(); c.translate(foco[0] + dx, foco[1] + dy); c.scale(z, z); c.translate(-foco[0], -foco[1]); f(c); c.restore(); };
const sp = (caja, f, o = {}) => capa(g => vol(f(grupo(g))), { caja, mano: 1, extra: ' ', ...o });      // objeto con volumen y pulso firme
const en0 = (c, s, x, y, k = 1, giro = 0, m = {}) => pon(c, s, { piv: [0, 0], x, y, k, giro, ...m });
