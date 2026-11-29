// Exporta el carrusel: 6 láminas, la tira completa y la guía del sistema visual.
// Uso: node render.js
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const salida = path.join(__dirname, 'final');
fs.mkdirSync(salida, { recursive: true });

async function abrir(page, archivo) {
  await page.goto('file://' + path.join(__dirname, archivo));
  await page.evaluate(() => document.fonts.ready);
  await page.waitForFunction(() => [...document.images].every(i => i.complete && i.naturalWidth > 0));
  await page.waitForTimeout(300);
}

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 6480, height: 1350 }, deviceScaleFactor: 1 });

  await abrir(page, 'carrusel.html');
  await page.screenshot({ path: path.join(salida, 'tira-completa.png'), clip: { x: 0, y: 0, width: 6480, height: 1350 } });
  for (let i = 0; i < 6; i++) {
    await page.screenshot({ path: path.join(salida, `lamina-${i + 1}.png`), clip: { x: i * 1080, y: 0, width: 1080, height: 1350 } });
  }

  if (fs.existsSync(path.join(__dirname, 'sistema-visual.html'))) {
    await page.setViewportSize({ width: 1080, height: 1350 });
    await abrir(page, 'sistema-visual.html');
    await page.screenshot({ path: path.join(salida, 'sistema-visual.png'), clip: { x: 0, y: 0, width: 1080, height: 1350 } });
  }
  await browser.close();
  console.log('Listo:', fs.readdirSync(salida).join(', '));
})();
