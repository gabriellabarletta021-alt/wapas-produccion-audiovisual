/* La crispeta: una sola fotografía para todo el reel. Nunca se deforma; solo cambia de posición, escala, giro y luz ambiental.
   De su contorno real salen el campo de distancia (espuma, máscaras de transición) y los puntos donde se apoyan los dibujos. */
const MUNDOS = [], TINTA = '#2A1E44', BERENJENA = '#48225F', CREMA = '#FFF4E2', VAINILLA = '#F8EED9', CORAL = '#D9483B', ORO = '#F8C852';
const leerJson = async u => (await fetch(u)).json();
let FOTO, foto, FK, CX, CY, campo;
const N2 = [540, 960];                                               // el campo se calcula a la mitad del tamaño
async function cargarCrispeta() {
  FOTO = await leerJson('foto.json'); foto = new Image(); foto.src = 'foto/crispeta.png'; await foto.decode(); FK = FOTO.ancho / foto.width; [CX, CY] = FOTO.centro;
  const a = nuevo(...N2), x = a.getContext('2d', { willReadFrequently: true }); x.scale(.5, .5); posar(x, {}); const d = x.getImageData(0, 0, ...N2).data; campo = distancia(d, ...N2);
}
// pose: dx, dy, k, giro (grados)
function posar(c, p, que = foto) { c.save(); c.translate(CX + (p.dx || 0), CY + (p.dy || 0)); c.rotate(((p.giro || 0) + (FOTO.giro || 0)) * Math.PI / 180); const k = FK * (p.k || 1); c.scale(k, k); c.drawImage(que, -foto.width / 2, -foto.height / 2); c.restore(); }
// distancia exacta (en px del video) de cada punto al contorno, por fuera; por dentro es 0
function distancia(d, w, h) {
  const G = 1e9, f = new Float64Array(w * h), n = Math.max(w, h), v = new Int32Array(n), z = new Float64Array(n + 1), q = new Float64Array(n);
  for (let i = 0; i < w * h; i++) f[i] = d[i * 4 + 3] > 120 ? 0 : G;
  const uno = (o, s, m) => { for (let i = 0; i < m; i++) q[i] = f[o + i * s]; let k = 0; v[0] = 0; z[0] = -G; z[1] = G; for (let i = 1; i < m; i++) { let r; do { const p = v[k]; r = (q[i] + i * i - q[p] - p * p) / (2 * i - 2 * p); } while (r <= z[k] && --k >= 0); k++; v[k] = i; z[k] = r; z[k + 1] = G; } k = 0; for (let i = 0; i < m; i++) { while (z[k + 1] < i) k++; const p = v[k]; f[o + i * s] = (i - p) * (i - p) + q[p]; } };
  for (let i = 0; i < w; i++) uno(i, w, h); for (let j = 0; j < h; j++) uno(j * w, 1, w);
  const o = new Float32Array(w * h); for (let i = 0; i < o.length; i++) o[i] = Math.sqrt(f[i]) * 2; return o;
}
// punto de la foto (0 a 1 en ancho y alto) → lugar en el video, según la pose
function ancla(u, v, p = {}) { const a = ((p.giro || 0) + (FOTO.giro || 0)) * Math.PI / 180, k = FK * (p.k || 1), x = (u - .5) * foto.width * k, y = (v - .5) * foto.height * k; return [CX + (p.dx || 0) + x * Math.cos(a) - y * Math.sin(a), CY + (p.dy || 0) + x * Math.sin(a) + y * Math.cos(a)]; }
const aux = nuevo(); 
// luz ambiental del mundo sobre la foto (muy suave) y sombra propia; todo queda dentro de su contorno
function fotografiar(c, p, luz) {
  const x = aux.getContext('2d'); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0, 0, W, H); x.imageSmoothingQuality = 'high'; posar(x, p);
  for (const l of luz) { if (!l || l.a <= 0) continue; x.save(); x.globalCompositeOperation = 'source-atop'; const b = aux2.getContext('2d'); b.globalCompositeOperation = 'copy'; b.globalAlpha = 1; b.drawImage(aux, 0, 0); b.globalCompositeOperation = l.modo; b.globalAlpha = l.a; b.fillStyle = typeof l.color === 'function' ? l.color(b) : l.color; b.fillRect(0, 0, W, H); x.drawImage(aux2, 0, 0); x.restore(); }
  c.drawImage(aux, 0, 0);
}
const aux2 = nuevo();
// ruido suave que se repite en círculo: para bordes que no se ven matemáticos
const onda = (a, t, s = 0) => Math.sin(a * 5 + s + t * 1.1) * .5 + Math.sin(a * 11 - s * 2 - t * .8) * .3 + Math.sin(a * 19 + s * 3 + t * .6) * .2;
// pinta un color en cada punto según su distancia al contorno: f(d, x, y) → [r, g, b, a] o null
function porDistancia(f) { const w = N2[0], h = N2[1], c = porDistancia.c ||= nuevo(w, h), x = c.getContext('2d'), im = porDistancia.im ||= x.createImageData(w, h), d = im.data; for (let j = 0, i = 0; j < h; j++) for (let k = 0; k < w; k++, i++) { const v = f(campo[i], k * 2, j * 2); const q = i * 4; if (v) { d[q] = v[0]; d[q + 1] = v[1]; d[q + 2] = v[2]; d[q + 3] = v[3]; } else d[q + 3] = 0; } x.putImageData(im, 0, 0); return c; }
const hex = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
const fondoV = (c, ps) => { const g = c.createLinearGradient(0, 0, 0, H); ps.forEach(([o, k]) => g.addColorStop(o, k)); c.fillStyle = g; c.fillRect(0, 0, W, H); };
const sprite = (caja, f, o = {}) => capa(g => vol(f(grupo(g)) || g.lastChild), { caja, mano: 1, ...o });
// trazo de tinta con grosor vivo (pluma): puntos [x, y], se dibuja hasta k (0 a 1)
function pluma(c, pts, g, color, k = 1, afina = .7) { if (k <= 0) return; const n = Math.max(2, Math.ceil(pts.length * k)), L = [], R = []; for (let i = 0; i < Math.min(n, pts.length); i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = i / (pts.length - 1), w = g / 2 * (1 - afina + afina * Math.sin(Math.PI * Math.min(1, u * .9 + .08))) * (1 + .05 * Math.sin(i * .9)), nx = -(b[1] - a[1]) / l * w, ny = (b[0] - a[0]) / l * w; L.push([pts[i][0] + nx, pts[i][1] + ny]); R.unshift([pts[i][0] - nx, pts[i][1] - ny]); } c.fillStyle = color; c.beginPath(); [...L, ...R].forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.fill(); }
const curva = (p, n = 40) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n, m = 1 - u; return p.length === 3 ? [0, 1].map(j => m * m * p[0][j] + 2 * m * u * p[1][j] + u * u * p[2][j]) : [0, 1].map(j => m ** 3 * p[0][j] + 3 * m * m * u * p[1][j] + 3 * m * u * u * p[2][j] + u ** 3 * p[3][j]); });
