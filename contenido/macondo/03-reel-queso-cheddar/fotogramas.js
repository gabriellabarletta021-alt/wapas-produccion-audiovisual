// Exporta los fotogramas clave a fotogramas-clave/. Uso: node fotogramas.js  (añade "guias" para ver la zona segura)
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const guias = process.argv.includes('guias');
const salida = path.join(__dirname, 'fotogramas-clave');
fs.mkdirSync(salida, { recursive: true });
const tomas = [[5, '1-la-ola-rompe'], [7, '2-el-empaque-surfea'], [14.6, '3-cierre']];

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  p.on('pageerror', e => console.log('ERROR', e.message));
  for (const [t, nombre] of tomas) {
    await p.goto('file://' + path.join(__dirname, 'reel.html') + `?t=${t}` + (guias ? '&guias' : ''));
    await p.evaluate(() => document.fonts.ready);
    await p.waitForFunction(() => [...document.images].every(i => i.complete));
    await p.waitForTimeout(400);
    await p.screenshot({ path: path.join(salida, `${nombre}${guias ? '-guias' : ''}.png`) });
    console.log(nombre);
  }
  await b.close();
})();
