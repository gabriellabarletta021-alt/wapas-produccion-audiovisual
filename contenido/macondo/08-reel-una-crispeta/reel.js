/* Montaje: qué mundo está vivo, con qué máscara entra el siguiente, dónde va la foto y el acabado de papel.
   La foto queda fuera del papel y del grano: tiene que verse más real que lo dibujado. */
let Q; const M = id => MUNDOS.find(m => m.id === id), ORDEN = ['objeto', 'nube', 'montana', 'isla', 'oveja', 'flor', 'planeta', 'objeto'];
const Lz = () => nuevo(), A1 = Lz(), A2 = Lz(), D1 = Lz(), D2 = Lz(), MA = Lz();
const limpiar = c => { const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.filter = 'none'; x.clearRect(0, 0, W, H); return x; };
function papelear(x, f = 1) { x.save(); x.globalCompositeOperation = 'source-atop'; const b = aux2.getContext('2d'); b.globalAlpha = 1; b.globalCompositeOperation = 'copy'; b.drawImage(x.canvas, 0, 0); b.globalCompositeOperation = 'overlay'; b.globalAlpha = .5 * f; b.drawImage(papel, 0, 0); b.globalAlpha = .15 * f; b.drawImage(granos[Math.floor(T * 10) % 4], 0, 0, W, H); x.drawImage(aux2, 0, 0); x.restore(); }
/* ---------------- cada cambio de mundo tiene su propio gesto. Devuelven la zona del mundo NUEVO (k de 0 a 1) */
const PASO = [null,
  { d: [-.3, .42], f: k => porDistancia((d, x, y) => { const r = entra(k) * 1500 + sale(k) * 60 - 12, n = onda(Math.atan2(y - CY, x - CX), 0, 2) * 26 * k; return d < r + n ? [0, 0, 0, 255] : null; }), borde: 1 },                      // el cielo sale del contorno
  { d: [-.42, .3], f: (k, x) => { const q = -300 + suave(k) * 2700; x.beginPath(); x.moveTo(-20, H + 20); for (let i = 0; i <= 40; i++) { const X = i * 28 - 20, y = H + 250 - q + (1080 - X) * .42 + Math.sin(i * .8) * 26 + Math.sin(i * 2.1) * 12; x.lineTo(X, y); } x.lineTo(W + 20, H + 20); x.fill(); } },                      // el avión sube y la cumbre aparece debajo de su estela
  { d: [-.4, .32], f: (k, x) => { const q = -200 + suave(k) * 1700; x.beginPath(); x.moveTo(-20, -20); for (let y = -20; y <= H + 20; y += 8) x.lineTo(q - y * .16 + Math.sin(y * .0125 + k * 6) * 46 + Math.sin(y * .031 + 1) * 20 + Math.abs(Math.sin(y * .045 + k * 4)) * 16, y); x.lineTo(-20, H + 20); x.fill(); }, espuma: 1 },                       // la ráfaga de nieve llega y es espuma
  { d: [-.36, .36], f: k => porDistancia((d, x, y) => { const r = 1080 * (1 - suave(k)) - 24, n = onda(Math.atan2(y - CY, x - CX), k * 3, 1) * 34 * (1 - k); return d > r + n ? [0, 0, 0, 255] : null; }) },                                    // la pradera cierra desde la orilla
  { d: [-.4, .3], f: (k, x) => { const q = H + 80 - suave(k) * 2100; x.beginPath(); x.moveTo(-20, H + 20); for (let i = 0; i <= 40; i++) { const X = i * 28 - 20; x.lineTo(X, q + ((X - 560) / 560) ** 2 * 190 + Math.sin(i * .55) * 16); } x.lineTo(W + 20, H + 20); x.fill(); } },          // el rosa sube con el tallo
  { d: [-.25, .62], f: (k, x) => { if (k <= 0) return; const v = suave(k), a = polar(Math.PI * 1.12); let s = polar(Math.PI * (1.12 + 2 * v)) - a; while (s < 0) s += 2 * Math.PI; while (s > 2 * Math.PI) s -= 2 * Math.PI; if (v > .8 && s < 1) s = 2 * Math.PI; if (v < .2 && s > 5) s = 0; x.beginPath(); x.moveTo(CX, CY); for (let i = 0; i <= 60; i++) { const g = a + s * i / 60; x.lineTo(CX + Math.cos(g) * 1500, CY + Math.sin(g) * 1500); } x.fill(); } },                    // la mariposa da la vuelta y abre la noche
  { d: [-.32, .4], f: k => porDistancia((d, x, y) => { const r = 1120 * (1 - suave(k)) - 24, n = onda(Math.atan2(y - CY, x - CX), k * 2, 4) * 20 * (1 - k); return d > r + n ? [0, 0, 0, 255] : null; }) }];                                      // el universo se recoge dentro de la crispeta
const pose = (m, t) => ({ dx: 0, dy: 0, k: 1, giro: 0, ...(m.pose || {}) });
async function dibujar(t) {
  t = ((t % Q.duracion) + Q.duracion) % Q.duracion; T = t; const c = cx0; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  const C = Q.cortes; let i = C.filter(x => t >= x).length, paso = 0, k = 1;
  for (let j = 1; j <= C.length; j++) { const [a, b] = PASO[j].d; if (t >= C[j - 1] + a && t < C[j - 1] + b) { paso = j; k = tramo(t, C[j - 1] + a, C[j - 1] + b); } }
  const n = paso || i, B = M(ORDEN[n]), A = paso ? M(ORDEN[n - 1]) : null, k2 = suave(k);
  let x1 = limpiar(A1), pa = pose(B);
  if (A) { A.atras(x1, t); const x2 = limpiar(A2), mx = limpiar(MA); B.atras(x2, t); mx.fillStyle = '#000'; const m = PASO[paso].f(k, mx); if (m) { mx.imageSmoothingQuality = 'high'; mx.drawImage(m, 0, 0, W, H); }
    x1.save(); x1.shadowColor = 'rgba(40,24,60,.3)'; x1.shadowBlur = 26; x1.drawImage(MA, 0, 0); x1.restore();                         // el papel nuevo hace sombra sobre el anterior
    x2.globalCompositeOperation = 'destination-in'; x2.drawImage(MA, 0, 0); x1.drawImage(A2, 0, 0); const o = pose(A); for (const q in pa) pa[q] = mez(o[q], pa[q], k2); } else B.atras(x1, t);
  papelear(x1); c.drawImage(A1, 0, 0);
  const latido = Q.cortes.reduce((s, x) => s + pendulo(t - x - .02, 1, 1.9, 6.5), 0), ini = t < 1 ? pendulo(t - .1, 1, 2, 6) : 0, resp = Math.sin(t * 2 * Math.PI / Q.duracion * 4) * .006;
  pa.k *= 1 + latido * .028 + ini * .05 + resp; pa.giro += latido * 1.3 - ini * 2.2; if (n === 5 || (paso === 6 && k < .5)) pa.giro += vaiven(t, 1, .3) * .9; if (t > 8.7 && t < 9.7) pa.dy -= Math.abs(Math.sin((t - 8.75) * 7.4)) * 7;
  fotografiar(c, pa, [A && { ...A.luz, a: A.luz.a * (1 - k2) }, { ...B.luz, a: B.luz.a * (A ? k2 : 1) }]);
  const y1 = limpiar(D1); if (A) { A.delante(y1, t); y1.globalCompositeOperation = 'destination-out'; y1.drawImage(MA, 0, 0); y1.globalCompositeOperation = 'source-over'; const y2 = limpiar(D2); B.delante(y2, t); y2.globalCompositeOperation = 'destination-in'; y2.drawImage(MA, 0, 0); y1.drawImage(D2, 0, 0); if (PASO[paso].espuma) { const e = limpiar(D2); for (let q = 0; q <= 30; q++) e.drawImage(MA, (46 + 14 * Math.sin(t * 9)) * q / 30, q / 5); e.globalCompositeOperation = 'source-in'; e.fillStyle = '#EAF7EC'; e.fillRect(0, 0, W, H); e.globalCompositeOperation = 'destination-out'; e.drawImage(MA, 0, 0); y1.globalAlpha = .5; y1.drawImage(D2, 11, -9); y1.drawImage(D2, 22, -18); y1.globalAlpha = 1; y1.drawImage(D2, -4, 0); } } else B.delante(y1, t);
  if (t > 2.3 && t < 4.5) M('nube').puente(y1, t); mariposear(y1, t); papelear(y1, .8); c.drawImage(D1, 0, 0);
  marca(c);                                                          // mientras foto.json diga temporal, el aviso no se puede quitar
}
/* la mariposa es de la flor, pero su vuelo dibuja el anillo del planeta */
function mariposear(c, t) { if (t < 10.35 || t > 12.72) return; const F = M('flor'), L = ancla(.43, .03), ini = Math.PI * 1.12, s = PLA.inc * Math.PI / 180, en = a => { const x = Math.cos(a) * PLA.rx, y = Math.sin(a) * PLA.ry; return [CX + x * Math.cos(s) - y * Math.sin(s), CY + x * Math.sin(s) + y * Math.cos(s)]; }, O = en(ini);
  if (t < 11.15) { const k = suave(tramo(t, 10.35, 11.1)), p = curva([[1160, 420], [820, 300], [240, 420], L], 40), q = k * 40, i = Math.min(39, Math.floor(q)), f = q - i; return F.mariposa(c, mez(p[i][0], p[i + 1][0], f), mez(p[i][1], p[i + 1][1], f) + Math.sin(t * 13) * 9 * (1 - k), .95, mez(-40, 14, k), t * 15); }
  if (t < 11.5) return F.mariposa(c, L[0], L[1], .95, 14, Math.sin(t * 5) * .9);
  if (t < 11.75) { const k = suave(tramo(t, 11.5, 11.75)); return F.mariposa(c, mez(L[0], O[0], k), mez(L[1], O[1], k), .95 - k * .15, mez(14, -70, k), t * 15); }
  const v = M('planeta').vuelta(t), a = ini + v * 2 * Math.PI, P = en(a), P2 = en(a + .05), fondo = Math.sin(a) < 0; if (fondo) { const m = campo[Math.max(0, Math.min(959, P[1] >> 1)) * 540 + Math.max(0, Math.min(539, P[0] >> 1))]; if (m < 24) return; }       // por detrás no se ve
  c.save(); c.globalAlpha = 1 - tramo(t, 12.6, 12.72); F.mariposa(c, P[0], P[1], (fondo ? .62 : .95) * .85, Math.atan2(P2[1] - P[1], P2[0] - P[0]) * 180 / Math.PI + 90, t * 16); c.restore(); }
/* portada: tres interpretaciones a la vez, sin recargar. Todo dentro del recorte 3:4 del perfil (y de 240 a 1680) */
async function portada(limpia) {
  T = 5.4; const c = cx0, x = limpiar(A1), y = limpiar(D1), O = M('objeto'), p = {}, baja = limpia ? 0 : 190, cy = CY; O.atras(x, 9, baja); CY += baja;   // en la portada todo baja para dejarle aire al titular
  if (!limpia) M('planeta').anillo(x, 13, 0, 1);
  papelear(x); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.drawImage(A1, 0, 0); fotografiar(c, p, [O.luz]);
  if (!limpia) { M('planeta').anillo(y, 13, 1, 1);
    const [a, b] = ancla(.555, .03); y.save(); y.beginPath(); y.rect(0, 0, W, b + 16); y.clip(); M('montana').asta(y, 5.4); y.restore();
    const [q, r] = ancla(.12, .14), P = ISL.palma[1]; pon(y, P[0], { piv: [0, 0], x: q, y: r, k: .78 }); pon(y, P[1], { piv: [0, 0], x: q + P[2] * .78, y: r - 117, k: .78 }); pon(y, ISL.mata, { piv: [0, 0], x: q + 3, y: r + 6, k: .66 });
    papelear(y, .8); c.drawImage(D1, 0, 0); pon(c, OBJ.p[0], {}); pon(c, OBJ.p[1], {}); }
  CY = cy; marca(c);
}
/* portada para el perfil: el lenguaje de las vecinas (rayos, titular grande y palabra manuscrita) en un color que ninguna tiene al lado. Cabe en el recorte 3:4 */
async function portadaFeed(color) {
  T = 5.4; const c = cx0, x = limpiar(A1), y = limpiar(D1), cy = CY, R = [PLA.rx, PLA.ry], p = { k: 1.2, giro: -4 }, [f1, f2, som] = { turquesa: ['#1F9C98', '#38B3AB', '#0B5C62'], guayaba: ['#E88794', '#F2A5AC', '#8C3A55'] }[color]; CY = 1140; PLA.rx = 482; PLA.ry = 122;
  x.fillStyle = f1; x.fillRect(0, 0, W, H); x.fillStyle = f2; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8 + .1; x.beginPath(); x.moveTo(CX, CY); x.lineTo(CX + Math.cos(a) * 2200, CY + Math.sin(a) * 2200); x.lineTo(CX + Math.cos(a + Math.PI / 16) * 2200, CY + Math.sin(a + Math.PI / 16) * 2200); x.fill(); }
  const g = x.createRadialGradient(CX, CY, 120, CX, CY, 760); g.addColorStop(0, 'rgba(255,244,214,.42)'); g.addColorStop(1, 'rgba(255,244,214,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  const s = nuevo(), z = s.getContext('2d'); posar(z, p); z.globalCompositeOperation = 'source-in'; z.fillStyle = som; z.fillRect(0, 0, W, H); x.save(); x.filter = 'blur(34px)'; x.globalAlpha = .5; x.drawImage(s, -26, 58); x.restore();
  M('planeta').anillo(x, 13, 0, 1); papelear(x); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.drawImage(A1, 0, 0); fotografiar(c, p, [{ modo: 'soft-light', color: '#FFF1DC', a: .15 }]);
  M('planeta').anillo(y, 13, 1, 1);
  const F = ancla(.555, .03, p), A0 = ancla(.555, .03, { dy: -10 }); y.save(); y.beginPath(); y.rect(0, 0, W, F[1] + 14); y.clip(); y.translate(F[0] - A0[0], F[1] - A0[1]); M('montana').asta(y, 5.4); y.restore();
  const [q, r] = ancla(.12, .13, p), P = ISL.palma[1], k = .86; pon(y, P[0], { piv: [0, 0], x: q, y: r, k }); pon(y, P[1], { piv: [0, 0], x: q + P[2] * k, y: r - 150 * k, k }); pon(y, ISL.mata, { piv: [0, 0], x: q + 3, y: r + 6, k: .72 });
  M('flor').mariposa(y, 930, 830, 1.05, 24, .3);
  pluma(y, curva([[-30, 1530], [90, 1590], [250, 1570], [345, 1500]], 40), 15, '#FFF8EA', 1, .8); pon(y, NUB.avion, { piv: [0, 0], x: 388, y: 1478, k: 1.05, giro: -24 });
  [[900, 1700, 1.25, 0], [160, 1790, 1.5, 1], [560, 1850, 1.7, 0]].forEach(([a, b, e, i]) => pon(y, NUB.nube[i], { piv: [0, 0], x: a, y: b, k: e }));
  papelear(y, .8); c.drawImage(D1, 0, 0); OBJ.feed[color].forEach(l => pon(c, l, {})); CY = cy; [PLA.rx, PLA.ry] = R; marca(c);
}
const marca = c => { if (!FOTO.temporal) return; c.save(); c.font = "600 26px 'DM Sans'"; c.textAlign = 'center'; const s = 'PREVISUALIZACIÓN · FOTO TEMPORAL, NO ES DELIPOP', w = c.measureText(s).width + 44; c.fillStyle = 'rgba(42,30,68,.86)'; c.beginPath(); c.roundRect(540 - w / 2, 1806, w, 48, 24); c.fill(); c.fillStyle = '#FFF4E2'; c.fillText(s, 540, 1839); c.restore(); };
(async () => { Q = await leerJson('tiempos.json'); await document.fonts.ready; await cargarFuentes(); hacerPapel(); await cargarCrispeta(); for (const m of MUNDOS) await m.preparar(); window.dibujar = dibujar; const q = new URLSearchParams(location.search); await dibujar(+q.get('t') || 0); document.documentElement.dataset.listo = '1'; })();
