// Portadas del reel para el feed: node portadas.js [carpeta] → portada-amarilla.png y portada-azul.png (1080 × 1920; el perfil recorta el centro, 1080 × 1440)
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }), p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => { console.error(e.message); process.exit(1); });
  await p.goto('file://' + path.join(__dirname, 'reel.html')); await p.waitForFunction(() => document.documentElement.dataset.listo === '1', null, { timeout: 60000 });
  for (const cual of ['amarilla', 'azul']) {
    await p.evaluate(async cual => {
      const am = cual === 'amarilla', c = cx0, t = 3.4; T = t; c.setTransform(1, 0, 0, 1, 0, 0);
      const tx = (await palabras(Array(7).fill(am ? TINTA : CREMA))).filter(q => q.e === 0), col = am ? '#7A2A8C' : P.amarillo;
      const script = await capa(g => { const x = el('text', { x: 540, y: 602, 'text-anchor': 'middle', fill: col, stroke: col, 'stroke-width': 5, style: "font-family:'Pinyon Script';font-size:200px" }, g); x.textContent = 'colombiana'; }, { caja: [30, 380, 1020, 330], extra: fuente.css, mano: 1 });
      const raya = await capa(g => MK.pincelada(g, 330, 636, 520, 15, am ? CREMA : P.amarillo, 3, 12), { mano: 1 }), a = ESC[0], d = ESC[1];
      const fondo = await capa(g => {
        el('rect', { x: -90, y: -240, width: 1260, height: 2000, fill: am ? '#FFC93C' : '#2468B4' }, g); const r = azar(8);
        for (let i = 0; i < 14; i++) el('ellipse', { cx: entre(r, 0, 1080), cy: entre(r, -100, 1400), rx: entre(r, 90, 230), ry: entre(r, 40, 90), fill: am ? '#FFD968' : '#3479C4', opacity: .4, filter: 'url(#suave)' }, g);
        if (am) el('ellipse', { cx: 540, cy: 940, rx: 620, ry: 420, fill: '#FFE9A8', opacity: .55, filter: 'url(#suave)' }, g);
        else MK.embaldosado(g, -90, 1170, 1262, 1760, 540, 980, 316, ['#C66A48', '#B85C3E', '#D27B55', '#C66A48'], '#8E4430');
      });
      c.save(); c.translate(0, BAJA); pon(c, fondo); c.translate(0, 64); guirnalda(c, [[-60, 40], [230, 52], [850, 48], [1150, 36]], [56, 40, 56], t);
      if (am) {
        await pandilla(c, 540, 1130, 1.12, { expresion: 'feliz', ojos: 'abierto', boca: 'ladeada', mira: [0, 0], ceja: 1, brazos: ['abajo', 'abajo'] }, { giro: 3, recorte: [-330, -640, 700, 640] });
        pon(c, a.libro); pon(c, a.mano, { piv: [0, 0], x: 392, y: 984, k: 1.2, giro: -10 }); pon(c, a.mano, { piv: [0, 0], x: 690, y: 984, k: 1.2, giro: 12 });
        [[120, 800, 44, 1], [960, 790, 48, 2], [200, 935, 30, 3], [884, 930, 32, 4]].forEach(([x, y, r, i], j) => cris(c, i, x, y, r, j * 70)); pon(c, a.flI); pon(c, a.flD);
      } else {
        c.save(); c.translate(540, 1400); c.scale(.82, .82); c.translate(-700, -1268); pon(c, d.abierta); pon(c, d.halo, { piv: [0, 0], x: 700, y: 990, a: .7, modo: 'screen' }); pon(c, d.regalo, { piv: [0, 0], x: 706, y: 960, k: 1.12, giro: -5 }); c.restore();
        await pandilla(c, 226, 1452, .95, { expresion: 'feliz', ojos: 'abierto', boca: 'ladeada', mira: [0, 0], ceja: 1, brazos: ['abajo', 'cintura'] }); [[930, 900, 44, 2], [120, 860, 38, 1], [900, 1180, 40, 4]].forEach(([x, y, r, i], j) => cris(c, i, x, y, r, j * 70)); pon(c, a.flD);
      }
      tx.forEach(q => pon(c, q.cp)); pon(c, raya); pon(c, script); c.restore(); acabado(c, null, true);
    }, cual);
    await p.screenshot({ path: path.join(process.argv[2] || __dirname, `portada-${cual}.png`) });
  }
  await b.close();
})();
