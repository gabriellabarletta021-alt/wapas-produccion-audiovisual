/* Portada independiente: no es un cuadro del video. Cabe en el recorte 3:4 del perfil (y de 240 a 1680). window.portada('guayaba' | 'noche') */
async function portada(cual) {
  T = 3; const c = cx0, N = cual === 'noche', K = ESC.ciudad, F = ESC.cancion; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  fondoV(c, N ? [[0, '#0E1242'], [.45, '#2A2470'], [.68, '#6A3F8C'], [.78, '#C8688A']] : [[0, '#DB6F7C'], [.38, '#EE938A'], [.62, '#F8BE94'], [.78, '#FFE0AE']]);
  for (let i = 0; i < 90; i++) { const x = ruido(i + 1) * 1080, y = 60 + ruido(i + 300) * 1050; brillo(c, x, y, 5 + ruido(i + 9) * 9, .35 + .5 * ruido(i + 60), N ? PUNTO : LUZB); }
  const X = 540, Y = 1092, z = 1.86, U = ([x, y]) => [X + x * z, Y + y * z];
  if (!N) { // la silueta es una ventana a la noche del video
    c.save(); c.shadowColor = 'rgba(120,30,70,.45)'; c.shadowBlur = 46; c.shadowOffsetY = 14; c.beginPath(); CONST[0].forEach((p, i) => i ? c.lineTo(...U(p)) : c.moveTo(...U(p))); c.closePath(); const g = c.createLinearGradient(0, Y - 290, 0, Y + 290); g.addColorStop(0, '#17164F'); g.addColorStop(.6, '#38277E'); g.addColorStop(1, '#6B3A8C'); c.fillStyle = g; c.fill(); c.shadowColor = 'transparent'; c.clip();
    for (let i = 0; i < 70; i++) brillo(c, X + (ruido(i + 500) - .5) * 640, Y + (ruido(i + 700) - .5) * 560, 5 + ruido(i + 5) * 10, .4 + .6 * ruido(i + 80), PUNTO); c.restore(); }
  c.save(); c.strokeStyle = N ? 'rgba(255,226,160,.8)' : 'rgba(255,250,232,.92)'; c.lineWidth = 4; c.lineCap = c.lineJoin = 'round'; c.beginPath(); CONST[0].forEach((p, i) => i ? c.lineTo(...U(p)) : c.moveTo(...U(p))); c.stroke(); c.restore();
  EST.forEach((p, i) => { const [x, y] = U(p), r = 24 + 9 * (i % 2); brillo(c, x, y, 60, .7, LUZB); c.save(); c.translate(x, y); c.fillStyle = N ? '#FFE9A8' : '#FFFDF2'; c.beginPath(); for (let j = 0; j < 8; j++) { const q = j % 2 ? r * .24 : r, u = j * Math.PI / 4 + i * .2; c.lineTo(Math.cos(u) * q, Math.sin(u) * q); } c.fill(); c.restore(); });
  brillo(c, X, Y, 300, N ? .95 : .8, LUZ); crispetaOro(c, X, Y, 345, -6);
  c.save(); c.translate(0, 520); pon(c, K.cerros, { a: N ? 1 : .6 }); pon(c, K.cerro, {}); brillo(c, 740, 830, 170, .5); c.restore();
  c.save(); c.translate(-20, 130); en0(c, K.palmas[0], 960, 1560, .78, 2); en0(c, K.palmas[1], 150, 1550, .7, -2); pon(c, K.barrio, {}); c.restore();
  F.brotes; const R = [curva([[-30, 1500], [60, 1610], [60, 1740], [230, 1880]], 40), curva([[1110, 1470], [1010, 1600], [1040, 1740], [850, 1880]], 40)], q = azar(9); R.forEach((r, k) => { for (let i = 0; i < 24; i++) { const p = r[Math.floor(q() * 41)], a = q() * 6.283, d = q() * 72, x = p[0] + Math.cos(a) * d, y = p[1] + Math.sin(a) * d; if (i % 2) en0(c, F.ho[i % 4 > 1 ? 0 : 1], x, y, 1, q() * 360); en0(c, F.fl[i % 4], x, y, .55 + q() * .45, q() * 360); } });
  const col = N ? CREMA : '#48225F', c2 = N ? '#FFD977' : '#FFF9EA'; const a = await renglon({ s: 'Que este año nos pasen', tam: 98, y: 398, color: col }), b = await renglon({ s: 'muchas cosas', tam: 164, y: 556, color: col }), d = await renglon({ s: 'pequeñas', f: 'P', tam: 268, y: 764, color: c2, trazo: 5.5 }); c.save(); if (!N) { c.shadowColor = 'rgba(150,50,70,.4)'; c.shadowBlur = 22; } d.forEach(p => pon(c, p.cp)); c.restore(); [...a, ...b].forEach(p => pon(c, p.cp)); acabado(c, null, !N);
}
