// Exporta la versión B ilustrada. Uso: node render.js            (6 láminas + tira)
//                                     node render.js 1 4        (solo esas láminas)
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const sel = process.argv.slice(2).map(Number);
const laminas = sel.length ? sel : [1, 2, 3, 4, 5, 6];
const salida = path.join(__dirname, 'final');
fs.mkdirSync(salida, { recursive: true });

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 6480, height: 1350 }, deviceScaleFactor: 1 });
  p.on('pageerror', e => console.log('ERROR', e.message));
  p.on('requestfailed', r => console.log('FALLA', r.url()));
  await p.goto('file://' + path.join(__dirname, 'carrusel-ilustrado.html'));
  await p.evaluate(() => document.fonts.ready);
  await p.waitForFunction(() => [...document.images].every(i => i.complete));
  await p.waitForTimeout(400);
  if (laminas.length === 6) await p.screenshot({ path: path.join(salida, 'tira-completa.png'), clip: { x: 0, y: 0, width: 6480, height: 1350 } });
  for (const n of laminas) {
    await p.screenshot({ path: path.join(salida, `lamina-${n}.png`), clip: { x: (n - 1) * 1080, y: 0, width: 1080, height: 1350 } });
  }
  await b.close();
  console.log('listo:', laminas.join(', '));
})();
