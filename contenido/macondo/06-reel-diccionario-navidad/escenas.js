/* Las seis páginas del reel. Cada una prepara sus capas una vez y se pinta en función del segundo t. */
let Q;                                                                // tiempos.json
const CREMA = '#FFF4E2', TINTA = '#2A1E44', NOCHE = [[0, '#0D0E2E'], [.22, '#0F1236'], [.44, '#161E52'], [.62, '#222B6E'], [.74, '#2A3380'], [1, '#1A1B4E']];
const cieloAlto = (g, n, s) => { const f = grupo(g, { transform: 'translate(-90 -240)' }); MK.cielo(f, 1260, 2000, { paradas: NOCHE }); MK.estrellas(g, -90, -240, 1170, 900, n, s); };
const parpadea = (t, ...q) => q.some(x => t >= x && t < x + .13);
const crispetas = [];                                                 // 6 crispetas sueltas, reutilizadas en todo el video
const cris = (c, i, x, y, r, giro, a = 1) => { const k = r / 40; pon(c, crispetas[i % 6], { piv: [0, 0], x, y, k, giro, a }); };
const CAJA = m => [-m, -m, 2 * m, 2 * m];
const manito = g => { el('ellipse', { cx: 4, cy: 7, rx: 30, ry: 21, fill: '#B98A4E', opacity: .5 }, g); el('ellipse', { rx: 29, ry: 23, fill: '#E2BD86' }, g); el('ellipse', { cx: 6, cy: 7, rx: 18, ry: 11, fill: '#C99D62', opacity: .5 }, g); [-9, 4].forEach(d => linea(g, [[d, 7], [d + 1, 18]], '#C99D62', 4)); };
const mesa = g => { el('ellipse', { cx: 540, cy: 1420, rx: 900, ry: 260, fill: 'url(#calida)', opacity: .5 }, g); };
const ESC = [];

/* =============================================================== 1 · Cali brota del diccionario */
ESC[0] = {
  async prep(s) {
    s.cielo = await capa(g => { cieloAlto(g, 210, 4); el('ellipse', { cx: 540, cy: 960, rx: 760, ry: 460, fill: 'url(#calida)', opacity: .75 }, g); mesa(g); });
    s.cord = await capa(g => MK.relieve(g, MK.perfil(1010, [[330, 210, 210], [640, 190, 240], [830, 130, 150], [170, 100, 100]], 10, 3), 40, 1050, 1040, ['#6A4A94', '#8560A8', '#5B3F86']));
    s.cerro = await capa(g => { const f = MK.perfil(1010, [[690, 238, 150], [400, 150, 170], [880, 110, 110], [200, 74, 100]], 6, 9); MK.relieve(g, f, 60, 1040, 1040, ['#46357A', '#624C96', '#392B68']); MK.tresCruces(g, 690, f(690) + 6, .72); const r = azar(12); for (let i = 0; i < 46; i++) { const x = entre(r, 180, 930), y = entre(r, f(x) + 26, 960); el('circle', { cx: x, cy: y, r: entre(r, 1.6, 3), fill: P.ventana, opacity: entre(r, .5, .95) }, g); } });
    s.torres = await capa(g => [[196, 50, 874], [250, 40, 846], [296, 56, 890], [520, 44, 852], [570, 56, 826], [632, 40, 868], [912, 44, 880]].forEach(([x, w, t], i) => MK.edificio(g, x, w, t, 1010, { color: P.ciudad[i % 3], ventanas: { w: 6, h: 8, gx: 5, gy: 7, prop: .6 }, antena: i % 3 === 1 ? 24 : 0 })));
    const casa = (g, x, b, w, h, k, m) => MK.casaColonial(grupo(g, { transform: `translate(${x} ${b}) scale(${k})` }), 0, 0, w, h, { muro: P.muros[m], azar: azar(x) });
    s.casas = await capa(g => { MK.palma(g, 612, 1010, 190, 14, 8); casa(g, 560, 960, 180, 110, .62, 3); casa(g, 880, 962, 150, 104, .66, 1); casa(g, 196, 958, 170, 112, .62, 2); });
    s.capilla = await capa(g => { MK.capillaSanAntonio(grupo(g, { transform: 'translate(800 1000) scale(.62)' }), 0, 0); casa(g, 142, 1004, 190, 116, .72, 0); casa(g, 610, 1006, 200, 116, .7, 0); casa(g, 868, 1004, 170, 120, .72, 3); });
    s.palmaI = await capa(g => MK.palma(g, 112, 1040, 300, 6, 5)); s.palmaD = await capa(g => MK.palma(g, 966, 1040, 318, -8, 11));
    s.faroles = await capa(g => { MK.farol(g, 588, 1000, 74); MK.farol(g, 742, 1002, 70); el('ellipse', { cx: 540, cy: 985, rx: 470, ry: 64, fill: 'url(#calida)', opacity: .9 }, g); });
    s.libro = await capa(g => vol(MK.libro(grupo(g), 540, 1016, { w: 484, fondo: 176, alza: 62, grosor: 50 })));
    s.brillo = await capa(g => el('ellipse', { cx: 540, cy: 1030, rx: 340, ry: 74, fill: 'url(#calidaFuerte)' }, g));
    s.mano = await capa(g => vol(manito(grupo(g)) || g.lastChild), { caja: CAJA(60), mano: 1 });
    s.flI = await capa(g => vol(MK.buganvilia(grupo(g), [[-10, 1560, 70], [10, 1400, 84], [0, 1250, 70], [44, 1070, 62], [66, 960, 44], [118, 896, 20]], 96, 21, { tam: .95 })));
    s.flD = await capa(g => vol(MK.buganvilia(grupo(g), [[1090, 1560, 74], [1070, 1410, 80], [1084, 1240, 66], [1040, 1080, 58], [1012, 980, 42], [962, 930, 20]], 92, 37, { tam: .95 })));
    s.script = await capa(g => { const x = el('text', { x: 540, y: 602, 'text-anchor': 'middle', fill: P.amarillo, stroke: P.amarillo, 'stroke-width': 4, style: "font-family:'Pinyon Script';font-size:196px" }, g); x.textContent = 'colombiana'; }, { caja: [40, 380, 1000, 330], extra: fuente.css, mano: 1 });
    s.raya = await capa(g => MK.pincelada(g, 330, 632, 520, 15, P.amarillo, 3, 12), { mano: 1 });
  },
  async pinta(c, s, t) {
    const m = { semilla: 0, zoom: .02 + .05 * suave(t / 5.4), foco: [540, 960] };
    const brota = (i, piv) => { const r = resorte(t - .3 - i * .3, 1.7, 5.2); return { piv, ky: Math.max(0, r), kx: mez(.8, 1, lim(r)), a: r > .02 ? 1 : 0 }; };
    await plano(c, t, .25, m, async c => pon(c, s.cielo));
    await plano(c, t, .5, m, async c => pon(c, s.cord, brota(0, [540, 1040])));
    await plano(c, t, .62, m, async c => pon(c, s.cerro, brota(1, [560, 1040])));
    await plano(c, t, .8, m, async c => {
      pon(c, s.torres, brota(2, [540, 1040])); pon(c, s.casas, brota(3, [540, 1040])); pon(c, s.capilla, brota(4, [540, 1040]));
      const br = vaiven(t, 1, .3) * 1.1; pon(c, s.palmaI, { ...brota(5, [112, 1040]), giro: br + pendulo(t - 1.8, 5, 1.2, 2.4) }); pon(c, s.palmaD, { ...brota(5.5, [966, 1040]), giro: -br - pendulo(t - 1.95, 5, 1.2, 2.4) }); pon(c, s.faroles, brota(6, [540, 1040]));
      guirnalda(c, [[-100, 700], [118, 742], [958, 716], [1190, 690]], [60, 120, 70], t, { luz: x => sale(tramo(t, Q.luces + (x + 100) / 1500, Q.luces + (x + 100) / 1500 + .2)) });
    });
    await plano(c, t, 1, m, async c => {
      const sube = resorte(t - Q.asoma, 1.55, 5), rie = t > 3.15, mira = pendulo(t - 3.2, 3.4, .8, .7);
      if (sube > .01) await pandilla(c, 400, 1108, .86, { expresion: rie ? 'emocionada' : 'sorprendida', brazos: ['abajo', 'abajo'], parpadeo: 0, ...(parpadea(t, 2.86) ? { parpado: true, boca: 'o' } : {}) }, { y: (1 - sube) * 400, giro: mira + (1 - sube) * 6, ky: 1 + vaiven(t, 2, .5) * .008, recorte: [-300, -640, 640, 700] });
      pon(c, s.libro); pon(c, s.brillo, { a: .3 + .12 * Math.sin(t * 2.1) + .5 * Math.exp(-t * 1.6), modo: 'screen' });
      const h = resorte(t - Q.asoma - .22, 2, 6); if (h > .02) { pon(c, s.mano, { piv: [0, 0], x: 286, y: 972 - (1 - h) * -30, k: h, giro: -10 }); const toca = t > 3.6 ? Math.abs(Math.sin((t - 3.6) / .3 * Math.PI)) * 7 : 0; pon(c, s.mano, { piv: [0, 0], x: 505, y: 982 + (1 - h) * 30 - toca, k: h, giro: 12 - toca }); }
    });
    await plano(c, t, 1.5, m, async c => { pon(c, s.flI, { piv: [0, 1560], giro: vaiven(t, 5, .28) * .7 }); pon(c, s.flD, { piv: [1090, 1560], giro: vaiven(t, 8, .26) * .7 });
      [[92, 330, 36, 1], [996, 380, 40, 2], [968, 60, 26, 3], [128, 70, 24, 4], [60, 640, 25, 5], [1010, 690, 24, 0]].forEach(([x, y, r, i], j) => cris(c, i, x + vaiven(t, j, .13) * 14, y + vaiven(t, j + 5, .16) * 16 - (1 - sale(tramo(t, 0, 1.6))) * -200, r, j * 60 + t * (j % 2 ? 9 : -11), tramo(t, .1 + j * .12, .5 + j * .12))); });
    c.save(); c.translate(0, BAJA); frase(c, 0, t, -1, 0); frase(c, 0, t, .42, 0, 'navidad');
    trazado(c, s.script, suave(tramo(t, 1.05, 1.95))); trazado(c, s.raya, sale(tramo(t, 2, 2.35))); c.restore();
  },
};

/* =============================================================== 2 · No traigas nada */
ESC[1] = {
  async prep(s) {
    s.muro = await capa(g => {
      el('rect', { x: -90, y: -240, width: 1260, height: 2000, fill: CREMA }, g);
      const r = azar(5); for (let i = 0; i < 12; i++) el('ellipse', { cx: entre(r, 0, 1080), cy: entre(r, 100, 1150), rx: entre(r, 90, 220), ry: entre(r, 40, 90), fill: '#F6DFB8', opacity: .3, filter: 'url(#suave)' }, g);
      el('rect', { x: -90, y: 1128, width: 1260, height: 140, fill: '#F3CE8D' }, g); el('rect', { x: -90, y: 1122, width: 1260, height: 12, fill: '#FFE6B8' }, g); el('rect', { x: -90, y: 1134, width: 1260, height: 5, fill: '#D9A968' }, g);
      MK.embaldosado(g, -90, 1170, 1262, 1760, 700, 980, 316, ['#C66A48', '#B85C3E', '#D27B55', '#C66A48'], '#8E4430');
    });
    s.luzPiso = await capa(g => { el('path', { d: 'M500,1262 L900,1262 L1180,1500 L220,1500 Z', fill: '#FFD27A', opacity: .42, filter: 'url(#suave)' }, g); el('ellipse', { cx: 700, cy: 950, rx: 560, ry: 520, fill: 'url(#calida)', opacity: .6 }, g); });
    s.dentro = g => { const k = grupo(g, { transform: 'translate(480 570)' }); el('rect', { width: 440, height: 710, fill: 'url(#nocheV)' }, k); MK.estrellas(k, 0, 40, 440, 420, 46, 8); MK.saman(k, 356, 640, 250, 300, 6, { luces: 16 }); MK.casaColonial(grupo(k, { transform: 'translate(-34 652)' }), 0, 0, 230, 150, { muro: '#D8BDBB', azar: azar(3) }); MK.farol(k, 262, 668, 150); poli(k, [[0, 652], [440, 652], [440, 710], [0, 710]], '#4A3A6E'); poli(k, [[150, 652], [300, 652], [400, 710], [40, 710]], '#8A6470'); el('ellipse', { cx: 222, cy: 690, rx: 200, ry: 26, fill: 'url(#calida)' }, k); };
    s.CP = [300, 540, 800, 820]; s.cerrada = await capa(g => vol(MK.porton(grupo(g), 700, 1268, 420, 690, s.dentro, { apertura: 0 })), { caja: s.CP }); s.abierta = await capa(g => vol(MK.porton(grupo(g), 700, 1268, 420, 690, s.dentro)), { caja: s.CP });
    s.regalo = await capa(g => vol(MK.regalo(grupo(g), 0, 0, .98, 0)), { caja: CAJA(230), mano: 1 }); s.halo = await capa(g => el('circle', { r: 330, fill: 'url(#calidaFuerte)' }, g), { caja: CAJA(340) }); s.sombra = await capa(g => el('ellipse', { rx: 150, ry: 17, fill: '#5B2A28' }, g), { caja: CAJA(170) });
    s.matera = await capa(g => vol(MK.matera(grupo(g), 178, 1330, 1.08)), { mano: 1 });
    s.flor = await capa(g => vol(MK.buganvilia(grupo(g), [[960, -240, 60], [900, -150, 50], [1000, -60, 60], [1040, 60, 66], [1066, 200, 60], [1056, 350, 48], [1076, 500, 34], [1060, 590, 16]], 118, 14)));
    s.raya = await capa(g => MK.pincelada(g, 88, 402, 372, 18, P.amarillo, 6, 9), { mano: 1 });
  },
  async pinta(c, s, t) {
    const e = Q.escenas[1], m = { semilla: 11, zoom: .02 + .07 * suave((t - e) / 5.2), foco: [700, 980] };
    const u = t - Q.puerta, ap = u <= 0 ? 0 : lim(resorte(u, .78, 4.4), 0, 1.06), g = t - Q.regalo + .55, sal = sale(tramo(g, 0, .95));
    await plano(c, t, .7, m, async c => {
      pon(c, s.muro); if (ap > .02) pon(c, s.luzPiso, { a: lim(ap) });
      const tiem = pendulo(t - e - .35, 1.2, 9, 9) + pendulo(t - e - .62, 1.2, 9, 9);          // tocan: toc, toc
      if (ap <= 0) pon(c, s.cerrada, { x: tiem }); else if (u > 2.2) pon(c, s.abierta); else await vivo(c, s.CP, g => vol(MK.porton(grupo(g), 700, 1268, 420, 690, s.dentro, { apertura: Math.min(1, ap) })));
    });
    await plano(c, t, .85, m, async c => guirnalda(c, [[-122, 716], [316, 640], [1048, 652], [1270, 700]], [84, 96, 66], t));
    await plano(c, t, 1, m, async c => {
      if (g > 0) { const k = mez(.3, 1, sal), y = mez(1120, 1000, sal) - Math.sin(sal * Math.PI) * 60 + vaiven(t, 3, .33) * 15 * sal, x = mez(690, 698, sal);
        pon(c, s.sombra, { piv: [0, 0], x: 700, y: 1312, k: k * (1 + (y - 1000) * .004), a: .42 * sal }); pon(c, s.halo, { piv: [0, 0], x, y: y - 14, k, a: .55 * sal, modo: 'screen' });
        pon(c, s.regalo, { piv: [0, 0], x, y, k: k * (1 + pendulo(g - .6, .05, 2.2, 4)), giro: -11 + vaiven(t, 6, .3) * 3.2 + (1 - sal) * 30, a: tramo(g, 0, .12) }); }
    });
    await plano(c, t, 1.35, m, async c => { const viento = pendulo(u - .3, 1.6, .9, 1.6); pon(c, s.matera, { piv: [178, 1330], sesgo: (vaiven(t, 2, .3) * .8 + viento) * -.012 }); pon(c, s.flor, { piv: [1040, -240], giro: vaiven(t, 9, .24) * .9 + viento * .5 }); });
    c.save(); c.translate(0, BAJA); frase(c, 1, t, e + .1, .3); trazado(c, s.raya, sale(tramo(t, e + 1.05, e + 1.4))); subtitulo(c, 1, t, Q.sub[1]); c.restore();
  },
};

/* =============================================================== 3 · Ya vamos llegando */
ESC[2] = {
  async prep(s) {
    const VX = 470, VY = 872, F = 640, S = -3.7, q = (X, Y, Z) => [VX + X * F / Z, VY - Y * F / Z];
    s.cielo = await capa(g => cieloAlto(g, 190, 17));
    s.lejos = await capa(g => { const f = MK.perfil(900, [[180, 120, 260], [820, 160, 230], [520, 60, 160]], 10, 31); MK.relieve(g, f, -90, 1170, 1100, ['#3E3478', '#584A94', '#332A66']); const r = azar(44); for (let i = 0; i < 60; i++) { const x = entre(r, 0, 1080), y = entre(r, f(x) + 30, 940); el('circle', { cx: x, cy: y, r: entre(r, 1.5, 3), fill: P.ventana, opacity: entre(r, .4, .95) }, g); } el('ellipse', { cx: VX, cy: 950, rx: 420, ry: 190, fill: 'url(#calida)' }, g); });
    s.calle = await capa(e => {                                       // la misma calle del carrusel, con más empedrado al frente
      const r = azar(44); for (let i = 0; i < 240; i++) r();
      poli(e, [q(-3, S, 1.2), q(3, S, 1.2), q(3, S, 30), q(-3, S, 30)], '#4B3A66');
      for (let z = 2.35, j = 0; z < 24; z *= 1.075, j++) for (let i = 0; i < 9; i++) { const X = -2.7 + (i + (j % 2) * .5) * .62; if (X > 2.7) continue; const c = ['#5C4A78', '#6A5684', '#544270', '#75608A'][Math.floor(r() * 4)]; const [x, y] = q(X, S, z), w = .26 * F / z; el('ellipse', { cx: x, cy: y, rx: w * entre(r, .85, 1.08), ry: Math.max(1.5, w * .3 * 5 / z + 2), fill: c }, e); }
      [[-1.7, 5.2], [1.5, 7.4], [-1, 11], [1, 16], [.2, 3.1]].forEach(([X, z]) => { const [x, y] = q(X, S, z); el('ellipse', { cx: x, cy: y, rx: 2.3 * F / z, ry: .85 * F / z, fill: 'url(#calida)', opacity: .9 }, e); });
      const cuad = (g, s, z0, z1, y0, y1, c, X = 3) => poli(g, [q(s * X, y0, z0), q(s * X, y0, z1), q(s * X, y1, z1), q(s * X, y1, z0)], c);
      function casa(s, z0, z1, alto, muro, lado, opc = {}) {
        const g = grupo(e), Y = S + alto, L = z1 - z0;
        poli(g, [q(s * 3, S, z0), q(s * 3, Y, z0), q(s * 5.6, Y + 1.15, z0), q(s * 8.2, Y, z0), q(s * 8.2, S, z0)], lado); cuad(g, s, z0, z1, S, Y, muro); cuad(g, s, z0, z1, S, S + .55, opc.zocalo || '#8C5E86');
        (opc.vanos || []).forEach(([t, an, tipo]) => {
          const a = z0 + L * t, b = a + an;
          if (tipo === 'puerta') { cuad(g, s, a - .1, b + .1, S, S + 2.25, '#F0D9BE'); cuad(g, s, a, b, S, S + 2.15, opc.puerta || O.azul); cuad(g, s, a + an * .15, a + an * .45, S + .3, S + 1.9, O.azulOsc); cuad(g, s, a + an * .55, a + an * .85, S + .3, S + 1.9, O.azulOsc); return; }
          const y0 = tipo === 'alta' ? Y - 1.55 : S + .95, y1 = y0 + 1.25, [lx, ly] = q(s * 3, (y0 + y1) / 2, (a + b) / 2);
          cuad(g, s, a - .12, b + .12, y0 - .12, y1 + .12, '#6E3F2E'); cuad(g, s, a, b, y0, y1, P.ventana); cuad(g, s, a + an * .1, a + an * .45, y0 + .1, y1 - .15, '#FFE2A0');
          for (let i = 1; i < 5; i++) linea(g, [q(s * 3, y0, a + an * i / 5), q(s * 3, y1, a + an * i / 5)], '#5B3520', Math.max(1.5, .035 * F / a));
          linea(g, [q(s * 3, (y0 + y1) / 2, a), q(s * 3, (y0 + y1) / 2, b)], '#5B3520', Math.max(1.5, .035 * F / a)); el('circle', { cx: lx, cy: ly, r: 1.5 * F / a, fill: 'url(#mk-luz)', opacity: .7 }, e);
          if (tipo === 'alta') { const c = '#6E3F2E', X2 = 2.35, a2 = a - .35, b2 = b + .35, p0 = y0 - .22; poli(g, [q(s * 3, p0, a2), q(s * X2, p0, a2), q(s * X2, p0, b2), q(s * 3, p0, b2)], '#4A2A2A'); poli(g, [q(s * X2, p0, a2), q(s * X2, p0 - .16, a2), q(s * X2, p0 - .16, b2), q(s * X2, p0, b2)], '#8A5238'); for (let i = 0; i <= 9; i++) { const z = a2 + (b2 - a2) * i / 9; linea(g, [q(s * X2, p0, z), q(s * X2, p0 + .72, z)], c, .055 * F / z); } linea(g, [q(s * X2, p0 + .72, a2), q(s * X2, p0 + .72, b2)], '#8A5238', .09 * F / a2); linea(g, [q(s * 3, p0 + .72, a2), q(s * X2, p0 + .72, a2)], '#8A5238', .08 * F / a2); }
        });
        const n = Math.round(L / .3), X0 = 2.45, X1 = 5.6, y0 = Y - .12, y1 = Y + 1.15; cuad(g, s, z0 - .1, z1, Y - .26, Y - .06, '#5E2A2A', X0 + .04);
        poli(g, [q(s * X0, y0, z0 - .12), q(s * X1, y1, z0 - .12), q(s * X1, y1, z1), q(s * X0, y0, z1)], P.tejaSombra);
        for (let i = n - 1; i >= 0; i--) { const a = z0 - .12 + (L + .12) * i / n, b = a + (L + .12) / n * .66; for (let k = 5; k >= 0; k--) { const u0 = k / 6, u1 = (k + 1.12) / 6, c = ['#C4603F', '#B9553A', '#CF6E49', '#AE4C35'][Math.floor(r() * 4)], h = (u, z) => q(s * (X0 + (X1 - X0) * u), y0 + (y1 - y0) * u + .05, z); poli(g, [h(u0, a), h(Math.min(1, u1), a), h(Math.min(1, u1), b), h(u0, b)], c); } const [cx, cy] = q(s * X0, y0 + .02, (a + b) / 2); el('ellipse', { cx, cy, rx: Math.max(2, .1 * F / a), ry: Math.max(2, .1 * F / a), fill: '#E08A5E' }, g); }
        linea(g, [q(s * X1, y1 + .06, z0 - .12), q(s * X1, y1 + .06, z1)], '#E08A5E', Math.max(3, .16 * F / z0)); vol(g);
      }
      const M = ['#E7C9B4', '#D9B2B4', '#F0D8B6', '#CDA9BC', '#E9C59A'], D = ['#A98BA6', '#9A7A9E', '#B493A2', '#8F6F98', '#A98BA6'];
      MK.palma(e, 300, 1000, 250, -20, 3); MK.palma(e, 640, 990, 200, 16, 7); MK.casaColonial(grupo(e, { transform: 'translate(392 1000) scale(.62)' }), 0, 0, 240, 120, { muro: '#E3C3B4', azar: azar(6) });
      casa(1, 15, 21, 3.1, M[1], D[1], { vanos: [[.2, 1.1], [.6, 1.1]] }); casa(-1, 15, 21, 3.4, M[2], D[2], { vanos: [[.2, 1.1], [.6, 1.1]] });
      casa(-1, 10.4, 15, 2.9, M[3], D[3], { vanos: [[.12, .9], [.45, .9, 'puerta'], [.72, .9]], puerta: O.morado }); casa(1, 9.6, 15, 3.6, M[4], D[4], { vanos: [[.1, 1.1], [.42, 1, 'puerta'], [.7, 1.1]] });
      casa(-1, 6.5, 10.4, 3.5, M[0], D[0], { vanos: [[.08, .9], [.42, .95, 'puerta'], [.74, .8]], zocalo: '#5C6FA8' }); casa(1, 5.7, 9.6, 2.8, M[2], D[2], { vanos: [[.08, .9], [.4, .95, 'puerta'], [.72, .8]], puerta: O.morado });
      MK.palma(e, 118, 1130, 420, 26, 14);
      casa(-1, 2.6, 6.5, 3.0, M[4], D[4], { vanos: [[.52, .8], [.78, .62]], zocalo: '#8C5E86' }); casa(1, 2.4, 5.7, 3.7, M[1], D[1], { vanos: [[.3, .8, 'alta'], [.74, .62, 'puerta']], zocalo: '#5C6FA8' });
      MK.farolPared(e, 268, 1060, .62, { brazo: -1 });
    });
    s.postes = await capa(e => [[180, 700, 1246], [1012, 690, 1560]].forEach(([x, y0, y1]) => { const g = grupo(e); el('rect', { x: x - 7, y: y0 - 16, width: 14, height: y1 - y0, rx: 6, fill: '#8A6A3C' }, g); el('rect', { x: x + 2, y: y0 - 16, width: 5, height: y1 - y0, rx: 2, fill: '#5F4527' }, g); for (let y = y0 + 40; y < y1 - 30; y += 76) el('rect', { x: x - 9, y, width: 18, height: 6, rx: 3, fill: '#B08C52' }, g); vol(g); }));
    s.flor = await capa(g => vol(MK.buganvilia(grupo(g), [[1100, 1190, 60], [1060, 1330, 80], [990, 1450, 84], [890, 1560, 80], [760, 1680, 70]], 100, 52, { tam: 1.1 })));
    s.llaves = await capa(g => vol(MK.llaves(grupo(g), 0, 0, .98)), { caja: [-260, -130, 560, 640], mano: 1 }); s.halo = await capa(g => el('circle', { r: 380, fill: 'url(#calidaFuerte)' }, g), { caja: CAJA(390) });
    s.raya = await capa(g => MK.pincelada(g, 88, 404, 590, 17, P.amarillo, 21, 9), { mano: 1 });
  },
  async pinta(c, s, t) {
    const e = Q.escenas[2], m = { semilla: 23, zoom: .02 + .1 * ((t - e) / 5), foco: [470, 900] }, u = t - Q.llaves, sor = t - Q.sorpresa;
    await plano(c, t, .15, m, async c => pon(c, s.cielo)); await plano(c, t, .35, m, async c => pon(c, s.lejos)); await plano(c, t, 1, m, async c => { pon(c, s.calle); pon(c, s.postes); guirnalda(c, [[-170, 640], [-32, 652], [180, 700], [1012, 690], [1200, 640]], [30, 66, 116, 60], t); });
    await plano(c, t, 1.15, m, async c => {
      const cae = resorte(u + .32, 1.35, 4.6), x = 748, y = mez(-420, 706, cae) + vaiven(t, 4, .3) * 9 * tramo(u, .8, 1.6);
      const osc = pendulo(u, 13, .62, .75) + vaiven(t, 1, .34) * 2 + pendulo(sor - .05, 7, 1.1, 1.5);
      if (u > -.32) { pon(c, s.halo, { piv: [0, 0], x: x - osc * 2, y: y + 150, a: .4 * lim(cae), modo: 'screen' }); pon(c, s.llaves, { piv: [0, -92], x, y, giro: osc }); }
    });
    await plano(c, t, 1.2, m, async c => {                            // busca por todos lados… menos arriba
      const o = { brazos: ['abajo', 'abajo'] }; let mm = {}, v = t - e;
      const paso = (a, b) => { const k = tramo(v, a, b), n = Math.sin(k * Math.PI * 4); return k > 0 && k < 1 ? [[n * 20, -Math.max(0, n) * 16], [-n * 20, -Math.max(0, -n) * 16]] : null; };
      let x = 330;
      if (sor < 0) {
        o.vista = 'perfil'; const izq = v < 1.35 || (v > 2.35 && v < 3.05); o.espejo = izq; o.boca = 'cerrada'; o.ceja = .6; o.brazos = ['cintura', 'abajo'];
        x += 34 * suave(tramo(v, 1.3, 1.75)) - 40 * suave(tramo(v, 2.3, 2.75)); o.pies = paso(1.3, 1.75) || paso(2.3, 2.75) || undefined; o.parpado = parpadea(v, .8, 1.35, 2.35, 3.05);
        mm.giro = (izq ? -1 : 1) * (4 + 5 * Math.sin(v * 3.4)); mm.ky = 1 - Math.abs(Math.sin(v * 3.4)) * .02;
      } else {
        const salto = sor < .5 ? Math.sin(tramo(sor, .06, .5) * Math.PI) * 92 : 0, apl = sor < .07 ? .1 * sor / .07 : pendulo(sor - .5, .1, 3, 7); const k = resorte(sor, 2.4, 7);
        o.expresion = sor < .75 ? 'sorprendida' : 'emocionada'; o.brazos = [mezclaPose('abajo', 'arriba', k), mezclaPose('abajo', 'arriba', k)]; o.pies = [[-salto * .14, 0], [salto * .14, 0]];
        x = 324; mm = { y: -salto, ky: 1 - apl + (salto ? .04 : 0), kx: 1 + apl * .8, giro: pendulo(sor - .7, 5, 1.7, 1.2) };
      }
      await pandilla(c, x, 1392, .86, o, mm);
    });
    await plano(c, t, 1.7, m, async c => pon(c, s.flor, { piv: [1100, 1700], giro: vaiven(t, 3, .27) * .8 }));
    c.save(); c.translate(0, BAJA); frase(c, 2, t, e + .1, .3); trazado(c, s.raya, sale(tramo(t, e + 1.05, e + 1.4))); subtitulo(c, 2, t, Q.sub[2]); c.restore();
  },
};

/* =============================================================== 4 · La fotico */
ESC[3] = {
  async prep(s) {
    s.muro = await capa(g => {
      el('rect', { x: -90, y: -240, width: 1260, height: 2000, fill: CREMA }, g); el('ellipse', { cx: 560, cy: 980, rx: 700, ry: 560, fill: 'url(#calida)', opacity: .55 }, g);
      el('rect', { x: -90, y: 1262, width: 1260, height: 160, fill: '#F3CE8D' }, g); el('rect', { x: -90, y: 1256, width: 1260, height: 11, fill: '#FFE6B8' }, g); el('rect', { x: -90, y: 1267, width: 1260, height: 5, fill: '#D9A968' }, g);
      MK.embaldosado(g, -90, 1170, 1410, 1760, 560, 1060, 320, ['#C66A48', '#B85C3E', '#D27B55', '#C66A48'], '#8E4430'); el('ellipse', { cx: 520, cy: 1430, rx: 640, ry: 100, fill: 'url(#calida)', opacity: .7 }, g);
    });
    s.sombraP = await capa(g => { const so = grupo(g, { opacity: .5, filter: 'url(#sombraHoja)' }); [[1120, 700, 520, 158], [1130, 740, 560, 134], [1110, 690, 470, 186], [1140, 780, 520, 112]].forEach(([x, y, L, a]) => MK.hojaPalma(so, x, y, L, a, ['#EFD0A0', '#EFD0A0', '#EFD0A0'])); });
    s.flor = await capa(g => vol(MK.buganvilia(grupo(g), [[-20, 740, 30], [30, 860, 58], [40, 1010, 66], [20, 1180, 66], [50, 1330, 66], [10, 1480, 70], [40, 1640, 60]], 118, 61)));
    s.marco = await capa(g => { const m = grupo(g); el('rect', { x: -292, y: -318, width: 584, height: 640, rx: 9, fill: '#FFFDF7' }, m); el('rect', { x: -292, y: 306, width: 584, height: 16, rx: 8, fill: '#EBDCC2' }, m); el('rect', { x: -260, y: -286, width: 520, height: 500, fill: '#D8C6A8' }, g); }, { caja: CAJA(360), mano: 1 });
    s.adentro = await capa(g => { MK.corredor(g, -256, -282, 512, 492); vol(MK.matera(grupo(g), -178, 204, .62)); vol(MK.buganvilia(grupo(g), [[262, -290, 14], [226, -262, 34], [150, -276, 26], [70, -290, 10]], 34, 8, { tam: .55 })); }, { caja: [-256, -282, 512, 492] });
    s.gancho = await capa(g => { const m = grupo(g); el('rect', { x: -13, y: -34, width: 26, height: 84, rx: 6, fill: '#D9A05B' }, m); el('rect', { x: 2, y: -34, width: 11, height: 84, rx: 5, fill: '#B87D3E' }, m); el('rect', { x: -15, y: -2, width: 30, height: 9, rx: 3, fill: '#8F7DAA' }, m); vol(m); }, { caja: CAJA(70) });
    s.cadena = await capa(g => { for (let i = 0; i <= 22; i++) { const v = i / 22; el('ellipse', { cx: Math.sin(v * 9) * 3, cy: v * 196, rx: i % 2 ? 4 : 7, ry: 8, fill: 'none', stroke: i % 2 ? O.oroSombra : O.oro, 'stroke-width': 4 }, g); } }, { caja: [-20, -20, 40, 240] });
    s.halo = await capa(g => el('circle', { r: 250, fill: 'url(#calidaFuerte)' }, g), { caja: CAJA(260) });
    s.raya = await capa(g => MK.pincelada(g, 88, 484, 590, 15, P.amarillo, 9, 6), { mano: 1 });
  },
  async pinta(c, s, t) {
    const e = Q.escenas[3], f = t - Q.flash, m = { semilla: 37, zoom: .02 + .06 * suave((t - e) / 5.2), foco: [520, 960] }, v = t - e;
    const cae = f - .12, llega = resorte(cae, 1.05, 4.4);               // la foto cae y queda colgada
    const jala = f > 0 ? pendulo(cae - .3, 42, 1.5, 3.2) : 0;
    await plano(c, t, .6, m, async c => { pon(c, s.muro); pon(c, s.sombraP, { piv: [1120, 740], giro: vaiven(t, 2, .2) * 1.6 }); });
    await plano(c, t, .8, m, async c => guirnalda(c, [[-68, 690], [82, 640], [1032, 618], [1270, 634]], [60, 92 + 10 * suave(tramo(f, .3, .6)), 70], t, { sacude: x => x > 100 && x < 1000 ? jala * .5 : 0 }));
    await plano(c, t, 1, m, async c => {
      const osc = pendulo(v, 5, .5, .35) + vaiven(t, 5, .3) * 1.3 + pendulo(cae - .3, 4, .55, .8);
      const vueltas = suave(tramo(t, Q.reloj, Q.reloj + 1.5)), h = 10 + Math.round(vueltas * 28) / 28, tic = t > Q.reloj && vueltas < 1 ? Math.sin(t * 58) * .7 : pendulo(t - Q.reloj - 1.5, 5, 4, 6);
      c.save(); c.translate(874, 664 + jala * .25); c.rotate(osc * Math.PI / 180); pon(c, s.cadena, { piv: [0, 0] });
      await vivo(c, [-190, -40, 380, 640], g => vol(MK.relojBolsillo(grupo(g), 0, 368, 142, h, h > 10 ? 10 : undefined)), { piv: [0, 200], giro: tic }); c.restore();
      if (f < 0) {                                                    // posando: «digan whisky»
        const sal = resorte(v + .1, 1.6, 6), k = suave(tramo(v, .45, .8)), ola = Math.sin((v - .6) * 15) * 9 * k;
        const br = mezclaPose('abajo', [[-46, -16], [-52 + ola, -92]], k); await pandilla(c, 440, 1476, 1.06, { expresion: v > .55 ? 'emocionada' : 'feliz', brazos: [br, mezclaPose('abajo', 'cintura', k)], ...(parpadea(v, .3) ? { parpado: true } : {}) }, { giro: pendulo(v - .45, 4, 1.6, 3), ky: 1 + (1 - sal) * -.12 });
      }
    });
    if (f < 0 && v > .3) {                                            // visor de la cámara, trazado a mano
      const k = sale(tramo(v, .3, .55)), x0 = 150, y0 = 940, w = 620, h = 780, L = 74, g = (1 - k) * 60 + pendulo(v - .8, 10, 3, 8); c.save(); c.globalAlpha = k; c.strokeStyle = TINTA; c.lineWidth = 9; c.lineCap = 'round';
      [[x0 - g, y0 - g, 1, 1], [x0 + w + g, y0 - g, -1, 1], [x0 - g, y0 + h + g, 1, -1], [x0 + w + g, y0 + h + g, -1, -1]].forEach(([x, y, a, b], i) => { const d = version(i) * 1.6; c.beginPath(); c.moveTo(x + a * L, y + d); c.quadraticCurveTo(x + a * 20, y - d * .5, x, y); c.quadraticCurveTo(x + d * .5, y + b * 24, x + d, y + b * L); c.stroke(); }); c.restore();
    }
    c.save(); c.translate(0, BAJA); frase(c, 3, t, e + .08, .15); trazado(c, s.raya, sale(tramo(t, e + 1.1, e + 1.45))); subtitulo(c, 3, t, Q.sub[3]); c.restore();
    await plano(c, t, 1.05, m, async c => {
      if (cae > 0) {
        const y = mez(-900, 968, llega), g = -4.5 + pendulo(cae - .28, 7, .75, 1.5) + vaiven(t, 8, .27) * .9;
        c.save(); c.translate(402, y - 316); c.rotate(g * Math.PI / 180); c.translate(0, 316);
        c.save(); c.shadowColor = 'rgba(90,51,24,.34)'; c.shadowBlur = 32; c.shadowOffsetX = 12; c.shadowOffsetY = 20; pon(c, s.marco, { piv: [0, 0] }); c.restore();
        const rev = suave(tramo(f, .55, 1.5)); c.save(); c.beginPath(); c.rect(-256, -282, 512, 492); c.clip(); c.fillStyle = '#4A3B50'; c.fillRect(-256, -282, 512, 492);
        c.globalAlpha = rev; pon(c, s.adentro, { piv: [0, 0] });
        // la foto cobra vida: se sigue despidiendo… una hora
        const vi = t - Q.reloj + .1, ola = vi > 0 ? Math.sin(vi * 11) * 22 : 0, br = [[-46, -16], [-52 + ola, -92 + Math.abs(ola) * .2]], cam = vi > 0 ? Math.sin(vi * 5.5) : 0;
        await pandilla(c, 36, 188, .6, { expresion: 'emocionada', brazos: [br, vi > .9 ? mezclaPose('cintura', [[-46, -16], [-52 - ola, -92]], suave(tramo(vi, .9, 1.2))) : 'cintura'], ...(parpadea(vi, 1.7) ? { parpado: true } : {}) }, { giro: cam * 2.2, ky: 1 + Math.abs(cam) * .02 });
        c.globalAlpha = .1; c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-256, -282); c.lineTo(-90, -282); c.lineTo(-256, 60); c.fill(); c.restore();
        pon(c, s.gancho, { piv: [0, 0], x: -180, y: -300, giro: 2 }); pon(c, s.gancho, { piv: [0, 0], x: 170, y: -300, giro: 6 }); c.restore();
      }
    });
    await plano(c, t, 1.5, m, async c => pon(c, s.flor, { piv: [0, 1700], giro: vaiven(t, 4, .25) * .7 }));
    if (f >= 0 && f < .5) { c.fillStyle = `rgba(255,252,240,${Math.exp(-f * 9) * .96})`; c.fillRect(0, 0, W, H); }
  },
};

/* =============================================================== 5 · Dame una crispeta */
const EW = 440, EH = EW * 1353 / 816;
ESC[4] = {
  async prep(s) {
    s.sala = await capa(f => {
      el('rect', { x: -90, y: -240, width: 1260, height: 2000, fill: '#4F2163' }, f); el('rect', { x: -90, y: -240, width: 1260, height: 2000, fill: '#3E1850', opacity: .5 }, f); el('circle', { cx: 700, cy: 880, r: 760, fill: 'url(#vela)' }, f);
      const v = grupo(f), arco = k => `M${66 - k},${880 + k} L${66 - k},716 C${66 - k},${640 - k * 1.2} ${322 + k},${640 - k * 1.2} ${322 + k},716 L${322 + k},${880 + k} Z`;
      el('path', { d: arco(20), fill: '#7C3A8D' }, v); el('path', { d: arco(12), fill: '#A963BA' }, v); el('path', { d: arco(0), fill: '#141A4A' }, v); el('path', { d: arco(0) }, el('clipPath', { id: 'v5' }, v)); const vi = grupo(v, { 'clip-path': 'url(#v5)' });
      MK.estrellas(vi, 66, 660, 322, 860, 26, 5); MK.luna(vi, 258, 738, 24); MK.palma(vi, 128, 920, 150, 6, 4); linea(v, [[194, 662], [194, 880]], '#A963BA', 9); linea(v, [[66, 780], [322, 780]], '#A963BA', 9); el('rect', { x: 36, y: 890, width: 316, height: 20, rx: 6, fill: '#B070C0' }, v);
      el('rect', { x: -90, y: 1106, width: 1260, height: 70, fill: '#6A2F7A' }, f); el('rect', { x: -90, y: 1100, width: 1260, height: 9, fill: '#A963BA' }, f);
      MK.embaldosado(f, -90, 1170, 1168, 1760, 640, 900, 340, ['#6E3380', '#8C449C', '#5A2769', '#7C3A8D'], '#451B55'); el('ellipse', { cx: 640, cy: 1330, rx: 680, ry: 150, fill: 'url(#calida)', opacity: .8 }, f);
    });
    s.halo = await capa(g => el('circle', { cx: 0, cy: 0, r: 540, fill: 'url(#calida)' }, g), { caja: CAJA(550) }); s.sombra = await capa(g => el('ellipse', { rx: 236, ry: 26, fill: '#1C0828', filter: 'url(#sombraHoja)' }, g), { caja: CAJA(260) });
    s.emp = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = '../05-carrusel-diccionario-navidad/assets/empaque-dulces-y-saladas.png'; });
    const r = azar(71); s.boca = [...[[-128, 38], [-66, 44], [-4, 42], [58, 45], [116, 36]].map(([x, R], i) => [x, -EH / 2 - 30 - (i % 2) * 14, R, r() * 360]), ...[[-206, 26], [-160, 40], [-104, 47], [-46, 44], [14, 48], [74, 44], [130, 46], [184, 36], [214, 24]].map(([x, R], i) => [x, -EH / 2 + 26 - (i % 2) * 8 - Math.abs(x) * .05, R, r() * 360])];
    s.riego = Array.from({ length: 11 }, (_, i) => ({ t: Q.agarra + .1 + i * .2 + r() * .1, x: entre(r, -150, 170), vx: entre(r, -70, 260) * (i % 3 ? 1 : -1.1), vy: entre(r, 360, 520), r: entre(r, 24, 38), g: r() * 360, vg: entre(r, -400, 400), piso: entre(r, 1375, 1520), i }));
    s.raya = await capa(g => MK.pincelada(g, 88, 404, 560, 17, P.amarillo, 27, 9), { mano: 1 });
  },
  async pinta(c, s, t) {
    const e = Q.escenas[4], m = { semilla: 51, zoom: .02 + .05 * suave((t - e) / 5.2), foco: [600, 1000] };
    // se la lleva a pasitos: jala, para, jala
    const av = t0 => { const k = (t0 - Q.arrastra) / .3; if (k <= 0) return 0; const n = Math.floor(k); return Math.min(8, n) * 13 + (n < 8 ? sale(lim((k - n) / .7)) * 13 : 0); };
    const mov = t > Q.arrastra && t < Q.arrastra + 2.4, fase = mov ? ((t - Q.arrastra) / .3) % 1 : 1, n = Math.floor((t - Q.arrastra) / .3), ag = t - Q.agarra, pid = t - Q.pide;
    const ex = 724 - av(t), px = 352 - av(t + .05), gi = 6 - 2.4 * suave(tramo(ag, .05, .35)) + pendulo(ag, 1.6, 2.4, 5) + (mov ? Math.sin(fase * Math.PI) * -1.9 : 0), ey = 995 - (mov ? Math.sin(fase * Math.PI) * 9 : 0);
    await plano(c, t, .7, m, async c => { pon(c, s.sala); pon(c, s.halo, { piv: [0, 0], x: ex, y: 860, a: .7, modo: 'screen' }); guirnalda(c, [[-48, 618], [228, 634], [1002, 596], [1230, 700]], [92, 70, 60], t); });
    await plano(c, t, 1, m, async c => {
      pon(c, s.sombra, { piv: [0, 0], x: ex - 30, y: 1365, a: .55 });
      // empaque real: foto intacta, solo se traslada e inclina apoyado en su base
      c.save(); c.translate(ex, ey + EH / 2); c.rotate(gi * Math.PI / 180); c.translate(0, -EH / 2);
      const sac = mov ? Math.sin(fase * 9) * 5 : 0; s.boca.forEach(([x, y, R, g], i) => cris(c, i, x + sac * ((i % 3) - 1), y - Math.abs(sac) * (i % 2) - Math.max(0, pendulo(ag - i * .015, 16, 2, 5)), R, g + sac * 2));
      c.shadowColor = 'rgba(28,8,40,.5)'; c.shadowBlur = 36; c.shadowOffsetX = 12; c.shadowOffsetY = 20; c.imageSmoothingQuality = 'high'; c.drawImage(s.emp, -EW / 2, -EH / 2, EW, EH);
      const M = c.getTransform(); s.quieto = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const p = M.transformPoint({ x: a * EW / 2, y: b * EH / 2 }); return [p.x, p.y]; }); c.restore();
      // la de gorra morada: pide una… y termina con la bolsa
      const pide = suave(tramo(pid, 0, .28)), ab = suave(tramo(ag, -.18, .06)), alza = mezclaPose('abajo', 'arriba', suave(tramo(pid, .5, .85))), z = mov ? Math.sin(fase * Math.PI) : 0;
      const der = mezclaPose(mezclaPose('abajo', [[-50, 0], [-78, -34]], pide * (1 - tramo(pid, .75, 1.05))), 'abraza', ab), pies = mov ? (n % 2 ? [[-20 - z * 14, -z * 18], [20, 0]] : [[-20, 0], [20 - z * 14, -z * 18]]) : [[-20 * ab, 0], [20 * ab, 0]];
      const o = { expresion: ag > -.1 ? 'emocionada' : pid > .75 ? 'emocionada' : 'feliz', brazos: [alza, der], pies, ...(parpadea(t - e, .35, 1.75) ? { parpado: true } : {}) };
      const gir = (ag > 0 ? -5 : 0) * suave(tramo(ag, 0, .3)) + pendulo(pid - .5, 4, 1.8, 3) + (mov ? -z * 3 : 0) + (ag < 0 ? vaiven(t, 1, .5) * 1.2 : 0);
      await pandilla(c, px, 1351, 1.02, o, { giro: gir, ky: 1 + vaiven(t, 6, .55) * .008 - (mov ? (1 - z) * .02 : 0) });
      // la «una» que pidió: salta de la bolsa a la mano
      const sal = tramo(pid, .3, .85), gr = gir * Math.PI / 180, hx = px + (-128 - 22) * 1.02 + 244 * Math.sin(gr), hy = 1351 - (244 - 34 + 108) * 1.02 - 36;
      if (sal > 0) { const x = mez(ex - 60, hx + 4, sal), y = mez(ey - EH / 2 - 10, hy, sal) - Math.sin(sal * Math.PI) * 150; cris(c, 5, x, y, 36, 20 + sal * 360 + vaiven(t, 2, .6) * 6); }
      s.riego.forEach(p => { let u = t - p.t; if (u < 0) return; const x0 = 724 - av(p.t) + p.x, y0 = ey - EH / 2 - 30, G = 2300, T1 = (p.vy + Math.sqrt(p.vy ** 2 + 2 * G * (p.piso - y0))) / G; let x, y, g;
        const v2 = 330, T2 = 2 * v2 / G; if (u < T1) { x = x0 + p.vx * u; y = y0 - p.vy * u + G * u * u / 2; g = p.g + p.vg * u; } else { const w = Math.min(u - T1, T2); x = x0 + p.vx * (T1 + w * .45); y = p.piso - v2 * w + G * w * w / 2; g = p.g + p.vg * (T1 + w * .5); } p.pos = [x, y, g]; if (u >= T1) cris(c, p.i, x, y, p.r, g); });
    });
    // las que van por el aire no pasan por delante del empaque
    c.save(); if (s.quieto) { c.beginPath(); c.rect(0, 0, W, H); s.quieto.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.clip('evenodd'); }
    await plano(c, t, 1, m, async c => s.riego.forEach(p => { const u = t - p.t, y0 = 0; if (u >= 0 && p.pos && p.pos[1] < p.piso - 1) cris(c, p.i, ...p.pos.slice(0, 2), p.r, p.pos[2]); })); c.restore();
    c.save(); c.translate(0, BAJA - 48); frase(c, 4, t, e + .1, .3); trazado(c, s.raya, sale(tramo(t, e + 1.05, e + 1.4))); subtitulo(c, 4, t, Q.sub[4]); c.restore();
    return s.quieto;
  },
};

/* =============================================================== 6 · Nos faltó una */
ESC[5] = {
  async prep(s) {
    s.cielo = await capa(g => { cieloAlto(g, 230, 26); el('ellipse', { cx: 560, cy: 1020, rx: 700, ry: 340, fill: 'url(#calida)', opacity: .8 }, g); mesa(g); });
    s.cali = await capa(e => {
      const f = MK.perfil(990, [[330, 104, 130], [556, 124, 130], [200, 56, 80]], 5, 13); MK.relieve(e, f, 90, 780, 1000, ['#5B4A90', '#7462A8', '#4E3F80']); MK.tresCruces(e, 556, f(556) + 3, .22); const r = azar(9);
      for (let i = 0; i < 34; i++) { const x = 196 + i * 13.4, h = entre(r, 10, 38) * (1 - Math.abs(i - 17) / 30); el('rect', { x, y: 930 - h, width: 11, height: h + 40, fill: ['#2C2146', '#33264F', '#3E3160'][i % 3] }, e); for (let k = 0; k < h / 9; k++) if (r() < .7) el('rect', { x: x + 2 + (k % 2) * 4, y: 934 - h + k * 9, width: 3, height: 4, fill: P.ventana }, e); }
      MK.palma(grupo(e, { transform: 'translate(188 960) scale(.4)' }), 0, 0, 170, 8, 5); MK.palma(grupo(e, { transform: 'translate(664 960) scale(.36)' }), 0, 0, 170, -8, 6);
    });
    s.libro = await capa(g => vol(MK.libro(grupo(g), 540, 984, { w: 488, fondo: 240, alza: 66, grosor: 54, renglones: [true, false] }))); s.halo = await capa(g => el('ellipse', { cx: 742, cy: 1112, rx: 190, ry: 92, fill: 'url(#calidaFuerte)' }, g));
    s.lapiz = await capa(g => vol(MK.lapiz(grupo(g), 0, 0, 500, -62, 76)), { caja: [-90, -640, 480, 700], mano: 1 }); s.mano = await capa(g => vol(manito(grupo(g)) || g.lastChild), { caja: CAJA(60), mano: 1 });
    s.script = await capa(g => { const x = el('text', { x: 86, y: 396, fill: P.amarillo, stroke: P.amarillo, 'stroke-width': 4, style: "font-family:'Pinyon Script';font-size:320px" }, g); x.textContent = 'una'; }, { caja: [-20, 170, 760, 330], extra: fuente.css, mano: 1 });
    s.punto = await capa(g => el('circle', { cx: 552, cy: 382, r: 17, fill: P.amarillo }, g), { mano: 1, caja: [500, 330, 110, 110] }); s.raya = await capa(g => MK.pincelada(g, 92, 436, 430, 15, P.amarillo, 12, 10), { mano: 1 });
    s.flD = await capa(g => vol(MK.buganvilia(grupo(g), [[1100, 1660, 80], [1080, 1540, 84], [1100, 1420, 60], [1110, 1320, 30]], 60, 37, { tam: .95 }))); s.flI = await capa(g => vol(MK.buganvilia(grupo(g), [[-20, 1660, 80], [0, 1530, 84], [-20, 1400, 60], [-30, 1300, 30]], 60, 21, { tam: .95 })));
    // lo que escribe: tres palabras garabateadas, la frase de tu familia
    s.traza = []; [[600, 1078, 120], [738, 1086, 92], [606, 1134, 170]].forEach(([x, y, w], j) => { const n = Math.round(w / 3); s.traza.push(Array.from({ length: n + 1 }, (_, i) => [x + w * i / n, y + w * i / n * .06 + Math.sin(i * .78 + j) * (7 + 3 * Math.sin(i * .31 + j * 2))])); });
  },
  async pinta(c, s, t) {
    const e = Q.escenas[5], m = { semilla: 67, zoom: .02 + .06 * suave((t - e) / 6), foco: [560, 1000] };
    await plano(c, t, .25, m, async c => pon(c, s.cielo)); await plano(c, t, .55, m, async c => pon(c, s.cali));
    await plano(c, t, 1, m, async c => {
      const en = Q.guino - 1.75, sube = resorte(t - en, 1.55, 5), g = t - Q.guino, gu = g > -.02 && g < .95;
      if (t > en) await pandilla(c, 318, 1050, .72, { expresion: gu ? 'guino' : 'emocionada', brazos: ['abajo', 'abajo'], ...(parpadea(t, en + .75) ? { parpado: true } : {}) }, { y: (1 - sube) * 400, giro: (1 - sube) * -6 + 5 * resorte(g + .08, 1.8, 6) + vaiven(t, 1, .5), ky: 1 + pendulo(g, .035, 2.4, 6), recorte: [-300, -600, 620, 640] });
      pon(c, s.libro); guirnaldaLibre(c, t);
      pon(c, s.halo, { a: .55 + .15 * Math.sin(t * 2.2), modo: 'screen' });
      const h = resorte(t - en - .22, 2, 6); if (h > .02) [[206, 968, -10], [430, 972, 12]].forEach(([x, y, a]) => pon(c, s.mano, { piv: [0, 0], x, y: y + (1 - h) * 30, k: h * .94, giro: a }));
      // el lápiz escribe, levanta, y sigue
      const w = t - Q.escribe, D = [.42, .32, .5], sep = .2; let ini = 0, tip = null; c.strokeStyle = TINTA; c.lineWidth = 6; c.lineCap = c.lineJoin = 'round';
      s.traza.forEach((L, j) => { const k = tramo(w, ini, ini + D[j]), n = Math.round(k * (L.length - 1)); if (k > 0) { c.beginPath(); L.slice(0, n + 1).forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke(); }
        const sig = s.traza[j + 1]; if (w >= ini && w < ini + D[j] + sep) { const v = tramo(w, ini + D[j], ini + D[j] + sep); tip = v > 0 && sig ? [mez(L[L.length - 1][0], sig[0][0], suave(v)), mez(L[L.length - 1][1], sig[0][1], suave(v)) - Math.sin(v * Math.PI) * 26] : L[n]; } ini += D[j] + sep; });
      const a0 = s.traza[0][0], fin = s.traza[2][s.traza[2].length - 1]; let gx = 0;
      if (w < 0) { const k = suave(tramo(w, -.75, 0)); tip = [mez(1010, a0[0], k), mez(940, a0[1], k) - Math.sin(k * Math.PI) * 40]; gx = (1 - k) * 16; } else if (!tip) { const k = suave(tramo(w, ini, ini + .6)); tip = [mez(fin[0], 796, k), mez(fin[1], 1098, k) - Math.sin(k * Math.PI) * 22 + vaiven(t, 3, .3) * 6 * k]; gx = 7 * k + vaiven(t, 5, .28) * 1.6 * k; } else gx = Math.sin(w * 31) * 1.7;
      c.save(); c.shadowColor = 'rgba(5,5,28,.4)'; c.shadowBlur = 26; c.shadowOffsetX = -10; c.shadowOffsetY = 18; pon(c, s.lapiz, { piv: [0, 0], x: tip[0], y: tip[1], giro: gx }); c.restore();
    });
    await plano(c, t, 1.5, m, async c => { pon(c, s.flD, { piv: [1100, 1700], giro: vaiven(t, 8, .26) * .7 }); pon(c, s.flI, { piv: [-20, 1700], giro: vaiven(t, 5, .28) * .7 }); });
    c.save(); c.translate(0, BAJA); frase(c, 5, t, e + .1, .3); trazado(c, s.script, suave(tramo(t, e + .75, e + 1.35))); pon(c, s.punto, { piv: [552, 382], k: resorte(t - e - 1.36, 2.2, 7), a: t > e + 1.36 ? 1 : 0 }); trazado(c, s.raya, sale(tramo(t, e + 1.45, e + 1.75))); subtitulo(c, 5, t, Q.sub[5]); c.restore();
  },
};
// la guirnalda baja y se acuesta sobre la página escrita
const camino = document.createElementNS(NS, 'path'); camino.setAttribute('d', 'M-110,470 Q-70,846 86,984 C140,1040 190,1000 250,1040 C312,1084 342,1036 400,1098');
function guirnaldaLibre(c, t) { const p = new Path2D(camino.getAttribute('d')); c.strokeStyle = '#A9762F'; c.lineWidth = 4; c.stroke(p); const L = camino.getTotalLength(); for (let s = 24, i = 0; s < L; s += 47, i++) { const q = camino.getPointAtLength(s); bombillo(c, q.x, q.y, i, t, 1, s < 500 ? vaiven(t, i, .4) * .12 : .5 * Math.sin(i * 2)); } }

/* =============================================================== fotograma completo */
const A = nuevo(), B = nuevo();
async function pagina(i, t, donde) {
  const c = donde.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, W, H); c.save();
  const quieto = await ESC[i].pinta(c, ESC[i], t); c.restore(); acabado(c, quieto || null, i === 1 || i === 3);
}
window.dibujar = async t => {
  T = t; const i = Math.max(0, Q.escenas.findLastIndex(e => t >= e - Q.pagina / 2)), k = i ? (t - Q.escenas[i] + Q.pagina / 2) / Q.pagina : 1;
  if (k < 1) { await pagina(i - 1, t, A); await pagina(i, t, B); pasarPagina(cx0, A, B, k); } else { await pagina(i, t, A); cx0.drawImage(A, 0, 0); }
};
(async () => {
  Q = await (await fetch('tiempos.json')).json(); await cargarFuentes(); await Promise.all(["600 40px Fraunces", "560 40px 'DM Sans'", "40px 'Pinyon Script'"].map(f => document.fonts.load(f))); await document.fonts.ready;
  hacerPapel(); for (let i = 0; i < 6; i++) crispetas.push(await capa(g => MK.crispeta(g, 0, 0, 40, 0, i), { caja: CAJA(70), mano: 1 }));
  TEXTO.push(...await palabras([CREMA, TINTA, CREMA, TINTA, CREMA, CREMA]));
  for (const e of ESC) await e.prep(e);
  await dibujar(+new URLSearchParams(location.search).get('t') || 0); document.documentElement.dataset.listo = '1';
})();
