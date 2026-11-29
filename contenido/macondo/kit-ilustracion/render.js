// Exporta el catálogo del kit y la guía de estilo a exportado/. Uso: node render.js
const { chromium } = require('playwright');
const path = require('path');

const piezas = [['catalogo.html', 2160, 2700, 'catalogo.png'], ['guia-estilo.html', 1080, 1350, 'guia-estilo.png']];

(async () => {
  const b = await chromium.launch();
  for (const [html, w, h, png] of piezas) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    p.on('pageerror', e => console.log('ERROR', html, e.message));
    await p.goto('file://' + path.join(__dirname, html));
    await p.evaluate(() => document.fonts.ready);
    await p.waitForFunction(() => [...document.images].every(i => i.complete));
    await p.waitForTimeout(300);
    await p.screenshot({ path: path.join(__dirname, 'exportado', png), clip: { x: 0, y: 0, width: w, height: h } });
    console.log(png);
  }
  await b.close();
})();
