// Exporta og-imagen.jpg, favicon.svg, favicon-32.png y apple-touch-icon.png a web/. Uso (con un servidor en web/): node fuente-imagenes/exportar.js
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const raiz = path.join(__dirname, '..');
const base = process.env.BASE || 'http://localhost:8765';
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  await p.goto(base + '/fuente-imagenes/og.html'); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(400);
  await p.screenshot({ path: path.join(raiz, 'og-imagen.jpg'), type: 'jpeg', quality: 86 });
  await p.setViewportSize({ width: 180, height: 180 });
  await p.goto(base + '/fuente-imagenes/favicon.html'); await p.waitForTimeout(200);
  await p.screenshot({ path: path.join(raiz, 'apple-touch-icon.png'), omitBackground: true });
  const svg = await p.evaluate(() => { const s = document.getElementById('s'); s.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); return s.outerHTML; });
  fs.writeFileSync(path.join(raiz, 'favicon.svg'), svg);
  await b.close();
  console.log('listo');
})();
