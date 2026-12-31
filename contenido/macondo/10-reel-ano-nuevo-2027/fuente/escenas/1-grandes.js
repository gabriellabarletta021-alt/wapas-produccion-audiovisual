/* Escenas 1 y 2. La palabra GRANDES crece hasta que una de sus letras tapa la pantalla; la escala se invierte de golpe y aparece lo pequeño: una crispeta. */
ESC.grandes = {
  async preparar() {
    const c1 = '#48225F', L = Q.lineas['01'].palabras; this.a = [...await renglon({ s: 'Todo el mundo', tam: 142, y: 640, color: c1, l: '01' }), ...await renglon({ s: 'te desea', tam: 142, y: 790, color: c1, l: '01', i: 3 })]; this.a.forEach((p, i) => { if (i < 3) p.t -= i ? .13 : .6; });
    const tam = 100 * 985 / medir('GRANDES', 100, 'F') * 2.4, w = medir('GRANDES', tam, 'F'), caja = [Math.floor(-w / 2 - 60), Math.floor(-tam * .95), Math.ceil(w + 120), Math.ceil(tam * 1.2)];
    this.G = await capa(g => el('text', { x: -w / 2, y: 0, fill: c1, style: `font-family:Fraunces;font-size:${tam}px;font-weight:640` + FRA }, g).textContent = 'GRANDES', { caja, extra: fuente.css });
    const im = this.G.fr[0], q = 4, W2 = Math.floor(im.width / q), H2 = Math.floor(im.height / q), n = nuevo(W2, H2), x = n.getContext('2d'); x.drawImage(im, 0, 0, W2, H2); const d = x.getImageData(0, 0, W2, H2).data; for (let i = 3; i < d.length; i += 4) d[i] = 255 - d[i];
    const f = distancia(d, W2, H2); let m = 0; for (let i = 0; i < f.length; i++) if (f[i] > f[m]) m = i; this.p = [this.G.x + (m % W2) * q, this.G.y + Math.floor(m / W2) * q];                                    // el punto más ancho de las letras: por ahí entra la cámara
    this.tG = L[5][1] - .06; this.b = [...await renglon({ s: 'cosas', tam: 250, x: 96, al: 'i', y: 800, color: CREMA, l: '01', i: 6 }), ...await renglon({ s: 'para este año.', tam: 128, x: 104, al: 'i', y: 945, color: CREMA, l: '01', i: 7 })];
    this.c = [...await renglon({ s: 'Nosotros queremos desearte', tam: 76, y: 400, color: c1, l: '02' })]; this.d = await renglon({ s: 'muchas cosas', tam: 156, y: 560, color: c1, l: '02', i: 3 }); this.e = await renglon({ s: 'pequeñas.', f: 'P', tam: 238, y: 760, color: '#A3286F', l: '02', i: 5, trazo: 4.5 });
    const K = this.mini = []; for (const [f, k, caja] of [[g => radio(g), .2], [g => ficha(g, 5, 3), .72], [g => veranera(g, 100, 1), .56], [g => vasoArriba(g, '#FFB8C4', '#F2708C', '#C23F62', 'menta'), .52], [g => cuenco(g, 1), .3], [g => lampara(g), .3, [-200, -160, 400, 430]], [g => tarjeta(g), .3], [g => vasoArriba(g, '#FFE08A', '#F7B733', '#D98A1A', 'limon'), .46], [g => hojita(g, 120, 1), .7], [g => ficha(g, 2, 6), .62], [g => veranera(g, 100, 2), .42]]) K.push([await sp(caja || [-460, -330, 920, 660], f), k]);
  },
  letra(c, s, P) { pon(c, this.G, { piv: [0, 0], x: P[0] - this.p[0] * s / 2.4, y: P[1] - this.p[1] * s / 2.4, k: s / 2.4 }); },
  pinta(c, t, solo) {
    const C = Q.cortes.pequenas, g = this.tG, z0 = g + .24, z1 = g + .68, giro = C + .02;
    const fondo = (a, b) => fondoV(c, [[0, a], [1, b]]); if (!solo) fondo('#FFF6E4', '#F3DDB8');
    const oro = suave(tramo(t, C + .5, C + 2)); if (oro > 0 && !solo) { c.save(); c.globalAlpha = oro; const r = c.createRadialGradient(540, 1120, 60, 540, 1120, 1250); r.addColorStop(0, '#FFEFC0'); r.addColorStop(.45, '#FBCB62'); r.addColorStop(1, '#E89A2C'); c.fillStyle = r; c.fillRect(0, 0, W, H); c.globalAlpha = oro * .1; c.fillStyle = '#FFF8E0'; for (let i = 0; i < 9; i++) { const a = i * .698 + t * .05, b = .1 + ruido(i) * .12; c.beginPath(); c.moveTo(540, 1120); c.lineTo(540 + Math.cos(a - b) * 2000, 1120 + Math.sin(a - b) * 2000); c.lineTo(540 + Math.cos(a + b) * 2000, 1120 + Math.sin(a + b) * 2000); c.fill(); } c.restore(); }
    const base = this.p.map(v => v / 2.4), cae = resorte(t - g, 2.5, 8), temb = pendulo(t - g - .05, 16, 6, 7);
    if (t < C) {
      const sube = resorte(t - g + .26, 1.8, 8) * 215; c.save(); c.translate(0, temb); di(c, this.a, t, 'sube', { dy: 190 - sube }); c.restore();
      if (t > g) { const z = Math.exp(mez(0, Math.log(95), Math.pow(tramo(t, z0, z1), 1.7))) * (1 + .05 * tramo(t, g, z0)), k = suave(tramo(t, z0, z1)), s = z * mez(1.5, 1, Math.min(1, cae)); this.letra(c, s, [mez(540 + base[0], 540, k), mez(1040 + base[1], 960, k) + temb]); if (z > 60) { c.fillStyle = '#48225F'; c.fillRect(0, 0, W, H); } }
      if (t > z1 - .16) di(c, this.b, t, 'sube', { demora: .02 });
    } else {
      const k = tramo(t, giro, giro + .5), z = Math.exp(mez(Math.log(95), Math.log(.05), 1 - Math.pow(1 - k, 2.2))); if (k < 1) { this.letra(c, z, [mez(540, 548, k), mez(960, 1300, suave(k))]); if (z > 60) { c.fillStyle = '#48225F'; c.fillRect(0, 0, W, H); } }
    }
    // la crispeta: pequeña y olvidada en la escena 1, protagonista en la 2
    const sal = t > g && t < C ? Math.abs(pendulo(t - g - .06, 74, 1.5, 4.2)) : 0, cr = t < C ? 0 : resorte(t - C - .28, 1.15, 5.2), y = mez(1356, 1130, cr), an = mez(104, 590, cr) * (1 + .012 * Math.sin(t * 2.2));
    const dl = t > g + .5 && t < C ? 0 : 1, brota = resorte(t + .25, 2, 7), cayo = t < 1 ? Math.abs(pendulo(t + .12, 150, 1.4, 4.5)) : 0, piso = mez(1412, 1440, cr);
    sombra(c, 540, piso, an * .52, an * .1, dl * (.55 - sal / 260)); if (t > g + .5) brillo(c, 540, y, an * mez(1.3, 1.5, cr), .55 + .2 * oro, LUZB);
    const M = (atras) => this.mini.forEach(([s, k], i) => { const t0 = Q.lineas['02'].palabras[3][1] - .05 + i * .105, u = t - t0; if (u <= 0) return; const r = resorte(u, 1.5, 6), a = i * 6.283 / this.mini.length * 4 + t * .42 + .6, sn = Math.sin(a); if ((sn < 0) !== atras) return; const f = .8 + .3 * sn; en0(c, s, 540 + Math.cos(a) * 415 * r, 1150 + sn * 235 * r + Math.sin(t * 2 + i) * 8, k * f * Math.min(1, r), (ruido(i) - .5) * 40 + Math.sin(t * 1.3 + i * 2) * 9); });
    if (oro > 0) M(true); crispetaOro(c, 540, y - sal - cayo, an * brota, Math.sin(t * 1.4) * 2.5 + (sal ? sal * .35 : 0) + (1 - Math.min(1, cr)) * 0 + (t > C ? (1 - cr) * -50 : 0)); if (oro > 0) M(false);
    for (let i = 0; i < 26; i++) { const v = (t * (.09 + ruido(i) * .1) + ruido(i + 40)) % 1, a = ruido(i + 9) * 6.283, d = 300 + ruido(i + 70) * 330; if (oro > 0) estrella(c, 540 + Math.cos(a) * d, 1130 + Math.sin(a) * d * .8 - v * 120, 5 + 9 * ruido(i + 3), oro * Math.sin(v * 3.14) * .95, a); else if (t > .2 && t < g + .4 && i < 5) estrella(c, 540 + Math.cos(a) * 110, 1340 + Math.sin(a) * 90, 9, .5 * Math.sin(t * 4 + i) ** 2, a); }
    if (t > C && !solo) { di(c, this.c, t, 'luz'); di(c, this.d, t); di(c, this.e, t, 'mano', { dura: .62 }); }
  },
};
