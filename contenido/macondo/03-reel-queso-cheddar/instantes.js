// Exporta instantes del reel para revisar. Uso: node instantes.js 2 9.5 17.5 ...  (o "portada")
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const salida = path.join(__dirname, 'revision');
fs.mkdirSync(salida, { recursive: true });
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => console.log('ERROR', e.message));
  for (const a of process.argv.slice(2)) {
    await p.goto('file://' + path.join(__dirname, process.env.V2 ? 'animacion-v2.html' : 'animacion.html') + (a === 'portada' ? '?portada' : `?t=${a}`));
    await p.waitForFunction(() => document.documentElement.dataset.listo === '1');
    await p.waitForTimeout(250);
    await p.screenshot({ path: path.join(salida, `t-${a}.png`) });
  }
  await b.close();
})();
