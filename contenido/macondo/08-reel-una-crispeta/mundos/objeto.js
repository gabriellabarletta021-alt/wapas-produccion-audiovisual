/* 1 y 8 · El objeto. Estudio crema: la crispeta sola, con sombra de contacto. */
const OBJ = {};
MUNDOS.push({ id: 'objeto', luz: { modo: 'multiply', color: '#FFF1DC', a: .5 }, async preparar() {
    OBJ.sombra = nuevo(); const x = OBJ.sombra.getContext('2d'), m = nuevo(), y = m.getContext('2d'); posar(y, {}); y.globalCompositeOperation = 'source-in'; y.fillStyle = '#8A5426'; y.fillRect(0, 0, W, H); [[-54, 84, 46, .34], [-26, 42, 20, .4], [-8, 14, 7, .5]].forEach(([dx, dy, b, a]) => { x.filter = `blur(${b}px)`; x.globalAlpha = a; x.drawImage(m, dx, dy); });
    const t = async (s, y, tam, col, fam, w, esp) => capa(g => { el('text', { x: 540, y, 'text-anchor': 'middle', fill: col, style: `font-family:${fam};font-size:${tam}px;font-weight:${w};letter-spacing:${esp}` + (fam === 'Fraunces' ? ";font-variation-settings:'opsz' 144,'SOFT' 100,'WONK' 1" : ''), ...(fam === 'Fraunces' ? {} : { stroke: col, 'stroke-width': 3 }) }, g).textContent = s; }, { caja: [0, y - tam * 1.2, 1080, tam * 1.8], extra: fuente.css, mano: 1 });
    const F = (s, y) => t(s, y, 132, BERENJENA, 'Fraunces', 640, '-.035em');
    OBJ.t1 = [await F('Hay quienes ven', 420), await F('una crispeta.', 550)]; OBJ.t2 = [await F('Nosotros vemos', 420), await F('mil universos.', 550)]; OBJ.p = [await F('Una crispeta.', 400), await F('Mil universos.', 530)]; OBJ.t3 = await t('¿Tú qué ves?', 1390, 176, CORAL, 'Pinyon Script', 400, '0');
    OBJ.logo = new Image(); OBJ.logo.src = '../kit-ilustracion/marca/macondo-tropical-foods.png'; await OBJ.logo.decode();
  },
  atras(c, t, baja = 0) { fondoV(c, [[0, '#FBF3E2'], [.55, VAINILLA], [1, '#F1DFC0']]); c.save(); c.globalCompositeOperation = 'multiply'; c.drawImage(OBJ.sombra, 0, baja); c.restore();
    const linea = (q, u0, sale) => q.forEach((k, i) => { const u = t - u0 - i * .14; if (u <= 0) return; const r = resorte(u, 1.5, 8), f = sale ? tramo(t, sale + i * .05, sale + .28 + i * .05) : 0; pon(c, k, { piv: [540, 500], y: (1 - r) * 46 - entra(f) * 60, a: tramo(u, 0, .16) * (1 - f) }); });
    if (t < 8) linea(OBJ.t1, .22, 1.62); else { linea(OBJ.t2, 14.45, 16.52); const k = tramo(t, 15.3, 15.95), f = tramo(t, 16.55, 16.8); if (k > 0 && f < 1) { c.save(); c.globalAlpha = 1 - f; trazado(c, OBJ.t3, suave(k)); const l = tramo(t, 15.7, 16.05) * (1 - f); if (l > 0) { const w = 168, h = w * OBJ.logo.height / OBJ.logo.width; c.globalAlpha = l; c.drawImage(OBJ.logo, 540 - w / 2, 1462, w, h); } c.restore(); } }
  }, delante() {} });
