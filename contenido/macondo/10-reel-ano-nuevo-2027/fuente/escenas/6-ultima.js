/* Escena 6, el centro emocional. Casi nada se mueve: un platico, la última crispeta y una nota que nadie lee en voz alta. */
ESC.ultima = {
  async preparar() {
    const l = '06'; this.a = await renglon({ s: 'Alguien que', tam: 92, x: 104, al: 'i', y: 372, color: CREMA, l }); this.a2 = await renglon({ s: 'te guarde', tam: 92, x: 104, al: 'i', y: 474, color: CREMA, l, i: 2 }); this.b = await renglon({ s: 'la última', f: 'P', tam: 236, x: 118, al: 'i', y: 690, color: '#FFD977', l, i: 4, trazo: 4.6 }); this.c = await renglon({ s: 'crispeta.', tam: 172, x: 98, al: 'i', y: 865, color: CREMA, l, i: 6 });
    this.volc = await sp([-300, -230, 480, 460], g => cuencoVolcado(g)); this.plato = await sp([-340, -130, 680, 270], g => platico(g)); this.tar = await sp([-200, -150, 450, 290], g => tarjeta(g)); this.pop = await sp([-70, -70, 140, 140], g => { MK.crispeta(g, 0, 0, 40, 0, 4); return g; }); this.n = await renglon({ s: 'Te la guardé', f: 'P', tam: 86, x: 4, y: 20, color: '#48225F', trazo: 2.2 });
    this.tNota = Q.lineas[l].fin + .12;
  },
  pinta(c, t) {
    const C = Q.cortes.ultima, u = t - C, z = 1 + .12 * suave(tramo(u, .1, 3.2)), nota = suave(tramo(t, this.tNota, this.tNota + .55)), plato = suave(tramo(u, .3, 1.1));
    fondoV(c, [[0, '#1E0D30'], [.5, '#2F1644'], [1, '#1B0B2B']]);
    conCamara(c, z, [600, 1340], 0, 0, c => {
      const g = c.createLinearGradient(0, 1150, 0, H); g.addColorStop(0, '#4A2158'); g.addColorStop(.4, '#3A1A49'); g.addColorStop(1, '#1D0C2C'); c.fillStyle = g; c.fillRect(-200, 1150, 1500, 900); c.fillStyle = 'rgba(255,190,130,.12)'; c.fillRect(-200, 1150, 1500, 4);
      brillo(c, 590, 1330, 760, .62 * plato, LUZ, 420); brillo(c, 590, 1200, 420, .22 * plato, LUZ, 700);
      sombra(c, 220, 1392, 290, 50, .95); en0(c, this.volc, 226, 1196, 1.0, -5); [[92, 1452, .55, 40], [372, 1446, .42, 160]].forEach(([x, y, k, g]) => { sombra(c, x + 4, y + 20, 36, 10, .8); en0(c, this.pop, x, y, k, g); });
      sombra(c, 840, 1346, 250, 40, .95); en0(c, this.tar, 818, 1240, .92, 2); c.save(); c.translate(818, 1240); c.rotate(.078); c.scale(.9, .9); this.n.forEach(p => { p.t = 0; }); c.globalAlpha = .1 + .9 * nota; this.n.forEach(p => pon(c, p.cp, {})); c.restore();
      c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = .74 * (1 - nota); c.fillStyle = '#4C2B66'; c.beginPath(); c.moveTo(658, 1108); c.lineTo(990, 1142); c.lineTo(1032, 1336); c.lineTo(1000, 1356); c.lineTo(662, 1342); c.fill(); c.restore(); brillo(c, 850, 1230, 330, .34 * nota, LUZB, 220);
      sombra(c, 590, 1462, 330, 60, .95); en0(c, this.plato, 590, 1400, 1); const an = 212; sombra(c, 598, 1424, 118, 26, .75); brillo(c, 590, 1350, 280, .5 * plato + .16 * Math.sin(t * 2.1) * plato, LUZB); crispetaOro(c, 590, 1344, an, -4); 
      for (let i = 0; i < 15; i++) { const v = (t * (.05 + ruido(i) * .05) + ruido(i + 5)) % 1; brillo(c, 590 + (ruido(i + 20) - .5) * 520 + Math.sin(t * .6 + i) * 18, 1400 - v * 620, 7 + 6 * ruido(i), plato * .75 * Math.sin(v * 3.14), PUNTO); }
      c.save(); c.globalAlpha = 1 - plato; c.fillStyle = '#170826'; c.globalAlpha *= .75; c.fillRect(-200, 0, 1500, 2000); c.restore();
    });
    di(c, this.a, t, 'luz'); di(c, this.a2, t, 'luz'); di(c, this.b, t, 'mano', { dura: .8 }); di(c, this.c, t, 'luz');
  },
};
