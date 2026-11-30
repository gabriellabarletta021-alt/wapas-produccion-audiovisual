// Exporta las fichas de personaje. Uso: node render.js
const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 2400, height: 1800 }, deviceScaleFactor: 1 });
  p.on('pageerror', e => console.log('ERROR', e.message));
  for (const [sabor, png] of [['protagonista', 'personaje-protagonista.png'], ['parche', 'personaje-la-del-parche.png']]) {
    await p.goto('file://' + path.join(__dirname, 'ficha.html') + '?sabor=' + sabor);
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(300);
    await p.screenshot({ path: path.join(__dirname, png), clip: { x: 0, y: 0, width: 2400, height: 1800 } });
    console.log(png);
  }
  await b.close();
})();
