// Exporta cada dirección: tira de las 2 láminas + cada lámina por separado
// Uso: node render.js
const { chromium } = require('playwright');
const path = require('path');

const direcciones = ['a-luces-de-novena', 'b-realismo-magico', 'c-pelicula-de-diciembre'];

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 2160, height: 1350 }, deviceScaleFactor: 1 });
  for (const d of direcciones) {
    await page.goto('file://' + path.join(__dirname, d + '.html'));
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(150);
    const out = (s) => path.join(__dirname, 'exportado', `${d}${s}.png`);
    await page.screenshot({ path: out('-tira'), clip: { x: 0, y: 0, width: 2160, height: 1350 } });
    for (let i = 0; i < 2; i++)
      await page.screenshot({ path: out(`-${i + 1}`), clip: { x: i * 1080, y: 0, width: 1080, height: 1350 } });
    console.log(d);
  }
  await browser.close();
})();
