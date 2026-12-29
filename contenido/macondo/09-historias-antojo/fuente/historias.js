/* Historias 09. 1: el antojo (6 s). 2: el sabor (7 s). El mismo avión sale por la derecha de la primera y entra por la izquierda de la segunda, a la misma altura.
   Los empaques son los originales: solo cambian de lugar, tamaño y giro. Nada les pasa por delante. */
const HI = {}, DORADO = '#B9780C', AMBAR = ['#FCDD93', '#F8CB6B', '#EFB64C'], SOMBRA2 = '#7A4310';
const HERO = { x: 540, y: 1092, k: .84 };                              // la crispeta de la historia 1; la 2 empieza con ella en el mismo sitio
const PAQ = [{ f: 'sal-marina', x: 196, base: 1222, h: 470, giro: -3, t: .98 }, { f: 'de-pelicula', x: 886, base: 1222, h: 470, giro: 3, t: 1.12 }, { f: 'dulces-y-saladas', x: 540, base: 1252, h: 600, giro: 0, t: .8 }];
const SALIDA = 800;                                                    // altura a la que el avión cruza de una historia a la otra
const img = async u => { const i = new Image(); i.src = u; await i.decode(); return i; };
function medir(s, tam, fam, w) { const e = document.createElement('span'); e.style.cssText = `position:absolute;white-space:pre;font:${w} ${tam}px '${fam}';` + (fam === 'Fraunces' ? "letter-spacing:-.03em;font-variation-settings:'opsz' 144,'SOFT' 100,'WONK' 1" : ''); e.textContent = s; document.body.appendChild(e); const r = e.getBoundingClientRect().width; e.remove(); return r; }
// una línea centrada hecha de palabras; las marcadas con * van manuscritas
async function renglon(s, y, tam, color, o = {}) {
  const P = s.split(' ').map(q => { const m = q[0] === '*', z = m ? tam * (o.mano || 1.5) : tam, f = m ? 'Pinyon Script' : 'Fraunces', w = m ? 400 : (o.peso || 640), x = m ? q.slice(1) : q; return { m, z, f, w, s: x, l: medir(x, z, f, w) }; });
  const e = tam * (o.esp || .2), total = P.reduce((a, p) => a + p.l, 0) + e * (P.length - 1); let x = 540 - total / 2 + (o.dx || 0); const out = [];
  for (const p of P) { const X = x, col = p.m ? (o.colorMano || color) : color; p.x = X; p.y = y; p.cp = await capa(g => { el('text', { x: X, y: y + (p.m ? tam * .04 : 0), fill: col, style: `font-family:'${p.f}';font-size:${p.z}px;font-weight:${p.w}` + (p.m ? '' : ";letter-spacing:-.03em;font-variation-settings:'opsz' 144,'SOFT' 100,'WONK' 1"), ...(p.m ? { stroke: col, 'stroke-width': 2.6 } : {}) }, g).textContent = p.s; }, { caja: [Math.floor(X - p.z * .5), Math.floor(y - p.z * 1.2), Math.ceil(p.l + p.z), Math.ceil(p.z * 1.9)], extra: fuente.css, mano: tam > 90 ? 1 : 0 }); out.push(p); x += p.l + e; }
  return out;
}
function decir(c, L, t, t0, paso = .09) { let i = 0; for (const p of L) { const u = t - t0 - i++ * paso; if (u <= 0) continue; if (p.m) { trazado(c, p.cp, suave(tramo(u, 0, .62))); continue; } const r = resorte(u, 1.6, 8.5); pon(c, p.cp, { piv: [p.x + p.l / 2, p.y], y: (1 - r) * 40, a: tramo(u, 0, .14) }); } }
const enRuta = (p, q) => { const n = p.length - 1, i = Math.min(n - 1, Math.floor(q * n)), f = q * n - i; return [mez(p[i][0], p[i + 1][0], f), mez(p[i][1], p[i + 1][1], f), Math.atan2(p[i + 1][1] - p[i][1], p[i + 1][0] - p[i][0]) * 180 / Math.PI]; };
// ruta con pasos iguales, para que el avión no acelere en las curvas
function pareja(p, n = 160) { const L = [0]; for (let i = 1; i < p.length; i++) L.push(L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); const o = []; for (let k = 0, i = 1; k <= n; k++) { const d = L[L.length - 1] * k / n; while (i < L.length - 1 && L[i] < d) i++; const f = (d - L[i - 1]) / (L[i] - L[i - 1]); o.push([mez(p[i - 1][0], p[i][0], f), mez(p[i - 1][1], p[i][1], f)]); } return o; }
// avión del reel con estela de polvo dorado; la cola se borra de a poco. q: por dónde va (0 a 1); cola: cuánto recorrido deja pintado
function volar(c, ruta, q, cola, k, col = '#D79B37') {
  if (q <= 0) return; const r = azar(31), n = 230, a = Math.max(0, q - cola); for (let i = 0; i < n; i++) { const u = i / n * 1.0, s = r(), v = r() - .5, w = r(); if (u < a || u > q - .018 || u > 1) continue; const [x, y, g] = enRuta(ruta, u), e = (u - a) / (q - a), d = v * mez(30, 7, e), z = g * Math.PI / 180; c.globalAlpha = Math.min(1, e * 1.7) * (.45 + .55 * w); c.fillStyle = s > .72 ? '#FFF6DC' : col; c.beginPath(); c.arc(x - Math.sin(z) * d, y + Math.cos(z) * d, 1.6 + s * 3.6, 0, 7); c.fill(); }
  c.globalAlpha = 1; const [x, y, g] = enRuta(ruta, Math.min(1, q)); pon(c, NUB.avion, { piv: [0, 0], x, y: y + Math.sin(T * 6) * 2.5, k, giro: g + Math.sin(T * 3.4) * 1.6 }); const h = Math.sin(T * 60), z = g * Math.PI / 180; c.save(); c.translate(x, y); c.rotate(z); c.globalAlpha = .4; c.fillStyle = '#FFF8EA'; c.beginPath(); c.ellipse(68 * k, 0, 3.5 * k, (15 + 7 * h) * k, 0, 0, 7); c.fill(); c.restore();
}
function palmar(c, p, cre, k0 = 1) { [[.46, .1, 1, 0, 0], [.62, .13, .7, 2, .16]].forEach(([a, b, k, i, d], j) => { const r = cre(d); if (r <= 0) return; const [x, y] = ancla(a, b, p), g = vaiven(T, j * 2 + 1, .38) * 2.6 + (p.giro || 0), P = ISL.palma[i]; k *= k0; c.save(); c.translate(x, y); c.scale(k, k * r); c.rotate(g * Math.PI / 180); pon(c, P[0], { piv: [0, 0] }); pon(c, P[1], { piv: [0, 0], x: P[2], y: -150, giro: g * 1.6 + vaiven(T, j + 5, .7) * 2 }); c.restore(); pon(c, ISL.mata, { piv: [0, 0], x: x + 6 * k, y: y + 6 * k, k: k * .86 * Math.min(1, r) }); }); }
function sombraDe(c, p, dx, dy, b, a) { const m = limpiar(MA); posar(m, p); m.globalCompositeOperation = 'source-in'; m.fillStyle = SOMBRA2; m.fillRect(0, 0, W, H); c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = a; c.filter = `blur(${b}px)`; c.drawImage(MA, dx, dy); c.restore(); }
function suelo(c, x, y, rx, ry, a, b = 16) { c.save(); c.globalCompositeOperation = 'multiply'; c.filter = `blur(${b}px)`; c.globalAlpha = a; c.fillStyle = SOMBRA2; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); c.restore(); }
const chispas = (c, L, t, t0) => L.forEach(([x, y, r], i) => estrella(c, x, y, r * (.82 + .18 * Math.sin(t * 3.1 + i * 2)), tramo(t, t0 + i * .13, t0 + .35 + i * .13)));
const fondoAmbar = c => { fondoV(c, [[0, AMBAR[0]], [.5, AMBAR[1]], [1, AMBAR[2]]]); const g = c.createRadialGradient(540, 930, 60, 540, 930, 820); g.addColorStop(0, 'rgba(255,247,220,.72)'); g.addColorStop(1, 'rgba(255,247,220,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); };
const conAnillo = (cx, cy, rx, ry, inc, f) => { const o = [CX, CY, PLA.rx, PLA.ry, PLA.inc]; [CX, CY, PLA.rx, PLA.ry, PLA.inc] = [cx, cy, rx, ry, inc]; f(M('planeta')); [CX, CY, PLA.rx, PLA.ry, PLA.inc] = o; };
const crudo = (c, i, x, y, w, giro, a = 1, des = 0) => { c.save(); c.globalAlpha = a; if (des) c.filter = `blur(${des}px)`; c.translate(x, y); c.rotate(giro * Math.PI / 180); const h = w * i.height / i.width; c.drawImage(i, -w / 2, -h / 2, w, h); c.restore(); };
const lienzoLimpio = () => { const c = cx0; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.filter = 'none'; return c; };

/* ---------------- 1 · el antojo */
function historia1(c, t) {
  [CX, CY] = [HERO.x, HERO.y]; const x = limpiar(A1), y = limpiar(D1), p = { k: HERO.k * (1 + pendulo(t - .05, .06, 2, 5.5) + Math.sin(t * 1.9) * .006), dy: -Math.abs(pendulo(t - 1.0, 14, 1.3, 4)) + Math.sin(t * 1.5) * 5 - 5, giro: pendulo(t - .05, 3, 2, 5) + Math.sin(t * 1.1) * .9 }, ani = suave(tramo(t, 1.75, 2.75));
  fondoV(x, [[0, '#FBF3E2'], [.55, VAINILLA], [1, '#F1DFC0']]); sombraDe(x, p, -34, 56, 34, .3); suelo(x, 520, 1368, 250, 22, .34, 20);
  conAnillo(CX, CY + 10, 440, 104, -17, M => M.anillo(x, t, 0, ani)); chispas(x, [[150, 1000, 24], [98, 1062, 11], [954, 1210, 20], [212, 912, 9]], t, 2.5);
  volar(x, HI.r1, tramo(t, 2.5, 5.85), .34, .98); papelear(x); c.drawImage(A1, 0, 0); fotografiar(c, p, [{ modo: 'multiply', color: '#FFF1DC', a: .5 }]);
  palmar(y, p, d => resorte(t - 1.5 - d, 1.5, 6.5), .7); conAnillo(CX, CY + 10, 440, 104, -17, M => M.anillo(y, t, 1, ani)); papelear(y, .8); c.drawImage(D1, 0, 0);
  decir(c, HI.a0, t, .12, .06); pluma(c, curva([[420, 336], [530, 316], [664, 328]], 30), 7, '#D79B37', suave(tramo(t, .5, .9)));
  decir(c, HI.a1, t, .55); decir(c, HI.a2, t, .85); decir(c, HI.a3, t, 1.3); 
}
/* ---------------- 2 · el sabor */
function historia2(c, t) {
  const x = limpiar(A1), y = limpiar(D1), pasa = tramo(t, 0, 1.15), pos = enRuta(HI.r2, pasa);
  fondoV(x, [[0, '#FBF3E2'], [.55, VAINILLA], [1, '#F1DFC0']]);         // empieza en el crema de la historia 1 y el avión trae el dorado
  if (pasa >= 1) fondoAmbar(x); else { const z = limpiar(A2); fondoAmbar(z); const m = limpiar(MA); m.fillStyle = '#000'; m.beginPath(); m.moveTo(-60, -20); for (let j = -20; j <= H + 20; j += 12) m.lineTo(pos[0] - 70 - Math.abs(j - SALIDA) * .2 + Math.sin(j * .011) * 24 + Math.sin(j * .031) * 9, j); m.lineTo(-60, H + 20); m.fill(); z.globalCompositeOperation = 'destination-in'; z.drawImage(MA, 0, 0); x.save(); x.shadowColor = 'rgba(90,50,10,.32)'; x.shadowBlur = 24; x.drawImage(A2, 0, 0); x.restore(); }
  const an = suave(tramo(t, 1.5, 2.5)); conAnillo(540, 1222, 500, 104, -3, M => { M.anillo(x, t, 0, an); M.anillo(x, t, 1, an); });   // completo por detrás: nunca tapa un empaque
  chispas(x, [[92, 640, 20], [1000, 716, 13], [140, 700, 9], [955, 1330, 15]], t, 2.2);
  volar(x, HI.r2, pasa, .5, .98); const q = 1 - Math.pow(1 - tramo(t, 2.6, 5.6), 1.7), q3 = Math.min(1, q * .97 + tramo(t, 5.6, 7) * .03); if (t > 2.6) volar(x, HI.r3, q3, .8, .92, '#C98618');
  for (const e of PAQ) { const r = resorte(t - e.t, 1.25, 6.5); suelo(x, e.x, e.base - 2, e.w * .47 * Math.min(1, r), 15, .5 * tramo(t, e.t, e.t + .3), 11); suelo(x, e.x - 22, e.base + 8, e.w * .6, 34, .2 * tramo(t, e.t, e.t + .3), 26); }
  papelear(x); c.drawImage(A1, 0, 0);
  const s = tramo(t, .62, 1.25), v = suave(s), p = { k: mez(HERO.k, .205, v) * (1 + pendulo(t - 1.25, .12, 2, 6)), giro: v * 352 - 4 * (1 - v) * 0 }; [CX, CY] = [mez(HERO.x, 352, v), mez(HERO.y, 1256, v) - Math.sin(Math.PI * s) * 210]; const salto = s > .2 && s < 1;
  const heroe = () => {
    if (s > .9) suelo(c, 346, 1312, 56, 8, .45, 6); else if (s <= 0) sombraDe(c, p, -34, 56, 34, .3);
    const q0 = 1 - tramo(t, .1, .55); if (q0 > 0) { conAnillo(CX, CY + 10, 440, 104, -17, M => M.anillo(y, t, 0, q0)); papelear(y, .8); c.drawImage(D1, 0, 0); limpiar(D1); }
    fotografiar(c, p, [{ modo: 'multiply', color: '#FFF1DC', a: .5 }]);
    if (q0 > 0) conAnillo(CX, CY + 10, 440, 104, -17, M => M.anillo(y, t, 1, q0)); if (s <= 0) palmar(y, p, d => 1 - entra(tramo(t, .3 + d * .5, .6)), .7); else if (t > 1.7) palmar(y, { ...p, giro: 0 }, d => resorte(t - 1.75 - d, 1.5, 6.5), .36);
  };
  HI.vuelan.forEach(([i, X, Y, w, g, v, b, t0]) => { const u = t - t0; if (u <= 0) return; const r = sale(tramo(u, 0, .9)), ox = X < 540 ? -140 : 1220, oy = Y + 60; crudo(c, i ? HI.c2 : foto, mez(ox, X, r) + Math.sin(t * .8 + g) * 7, mez(oy, Y, r) - Math.sin(Math.PI * r) * 130 + Math.sin(t * 1.3 + g) * 9, w, g + v * t + (1 - r) * 160, tramo(u, 0, .12), b); });
  const caidas = yaEnElPiso => HI.piso.forEach(([i, X, Y, w, g, t0]) => { const u = t - t0; if (u <= 0 || (u >= .34) !== yaEnElPiso) return; const cae = tramo(u, 0, .34), y0 = Y - (1 - entra(cae)) * 520 - (cae >= 1 ? Math.abs(Math.sin((u - .34) * 13)) * 26 * Math.exp(-(u - .34) * 7) : 0); suelo(c, X - 4, Y + w * .36, w * .42, 7, .42 * cae, 6); crudo(c, i ? HI.c2 : foto, X, y0, w, g + (1 - cae) * 120, tramo(u, 0, .08)); });     // mientras caen van por detrás de los empaques
  caidas(false); if (salto) heroe();
  for (const e of PAQ) { const u = t - e.t; if (u <= 0) continue; const r = resorte(u, 1.25, 6.5), k = .3 + .7 * r; c.save(); c.translate(e.x, e.base); c.rotate((e.giro * r + pendulo(u - .1, 3, 1.4, 4) + Math.sin(t * 1.2 + e.x) * .35) * Math.PI / 180); c.scale(k, k); c.globalAlpha = tramo(u, 0, .1); c.imageSmoothingQuality = 'high'; c.drawImage(e.i, -e.w / 2, -e.h, e.w, e.h); c.restore(); }
  caidas(true);
  // la crispeta de la historia 1 salta y se vuelve una más, con su palmera
  if (!salto) heroe();
  papelear(y, .8); c.drawImage(D1, 0, 0);
  decir(c, HI.b1, t, .35); decir(c, HI.b2, t, .65); decir(c, HI.b3, t, 2.3, .07); decir(c, HI.b4, t, 2.6, .07); decir(c, HI.b5, t, 3.3); pluma(c, curva([[466, 1672], [540, 1662], [622, 1668]], 24), 5, DORADO, suave(tramo(t, 3.7, 4.1)));
}
/* guía para colocar los stickers: solo para trabajar, nunca se publica */
function guia(c, n) { const Z = n === 1 ? [140, 1385, 800, 270, 'Sticker de encuesta'] : [270, 1462, 540, 122, 'Sticker de enlace']; c.save(); c.setLineDash([18, 12]); c.lineWidth = 4; c.strokeStyle = '#48225F'; c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.roundRect(...Z.slice(0, 4), 30); c.fill(); c.stroke(); c.setLineDash([]); c.fillStyle = '#48225F'; c.font = "600 34px 'DM Sans'"; c.textAlign = 'center'; c.fillText(Z[4], 540, Z[1] + Z[3] / 2 + 12); c.fillStyle = 'rgba(72,34,95,.2)'; c.fillRect(0, 0, W, 250); c.fillRect(0, 1670, W, 250); c.fillStyle = '#48225F'; c.fillText('Aquí va la interfaz de Instagram', 540, 140); c.fillText('Aquí va la interfaz de Instagram', 540, 1810); c.restore(); }
async function pintar(n, t, conGuia) { T = t; const c = lienzoLimpio(); (n === 1 ? historia1 : historia2)(c, t); if (conGuia) guia(c, n); }
(async () => {
  while (document.documentElement.dataset.listo !== '1') await new Promise(r => setTimeout(r, 50));
  await document.fonts.load("600 34px 'DM Sans'"); HI.c2 = await img('../09-historias-antojo/foto/crispeta-2.png'); for (const e of PAQ) { e.i = await img(`../04-carrusel-que-combo-eres/assets/${e.f}.png`); e.w = e.h * e.i.width / e.i.height; }
  HI.a0 = await renglon('Ayer vimos mil universos.', 298, 54, BERENJENA, { peso: 560, esp: .24 });
  HI.a1 = await renglon('¿A alguien más', 430, 118, BERENJENA); HI.a2 = await renglon('se le *antojaron', 552, 118, BERENJENA, { colorMano: DORADO, mano: 1.3 }); HI.a3 = await renglon('unas crispetas?', 696, 118, BERENJENA);
  HI.b1 = await renglon('¿De qué sabor', 386, 124, BERENJENA); HI.b2 = await renglon('es tu *antojo?', 524, 124, BERENJENA, { mano: 1.42 });
  HI.b3 = await renglon('Arma tu combo Delipop', 1372, 58, BERENJENA, { esp: .24 }); HI.b4 = await renglon('con tus sabores favoritos.', 1436, 58, BERENJENA, { esp: .24 }); HI.b5 = await renglon('Cali, Colombia', 1643, 42, BERENJENA, { peso: 480, esp: .26 });
  HI.r1 = pareja([...curva([[-120, 1250], [40, 1240], [60, 960], [186, 880]], 40), ...curva([[186, 880], [320, 780], [700, 790], [1230, SALIDA]], 50).slice(1)]);
  HI.r2 = pareja(curva([[-150, SALIDA - 4], [250, SALIDA + 40], [760, 760], [1320, 690]], 60)); HI.r3 = pareja([...curva([[330, 1010], [280, 760], [330, 640], [520, 622]], 40), ...curva([[520, 622], [700, 606], [800, 690], [930, 628]], 40).slice(1)]);
  HI.vuelan = [[1, 118, 520, 118, 20, 5, 0, .85], [0, 985, 470, 92, -30, -6, 0, .95], [1, 962, 262, 70, 80, 7, 1.6, 1.05], [0, 110, 292, 64, 140, -7, 2, 1.1], [1, 322, 706, 78, 200, 6, 0, 1.0]];
  HI.piso = [[1, 730, 1272, 104, -14, 1.35], [0, 818, 1290, 70, 70, 1.5], [1, 76, 1276, 82, 150, 1.62], [0, 1000, 1280, 84, 24, 1.7]];
  window.pintar = pintar; const q = new URLSearchParams(location.search); await pintar(+q.get('n') || 1, +q.get('t') || 4); document.documentElement.dataset.listo = '2';
})();
