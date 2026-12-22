// Exporta cada diapositiva de index.html como PNG de 1080 × 1350 en ../exportado
// Uso: node render.js
const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 1400 }, deviceScaleFactor: 1 });
  await page.goto('file://' + path.join(__dirname, 'index.html'));
  await page.evaluate(() => document.fonts.ready);
  const slides = await page.$$('.slide');
  for (let i = 0; i < slides.length; i++) {
    const out = path.join(__dirname, '..', 'exportado', `macondo-01-${i + 1}.png`);
    await slides[i].screenshot({ path: out });
    console.log(out);
  }
  await browser.close();
})();

// Hoja de comparación de tipografías
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 800 }, deviceScaleFactor: 1 });
  await page.goto('file://' + path.join(__dirname, 'tipografias.html'));
  await page.evaluate(() => document.fonts.ready);
  const out = path.join(__dirname, '..', 'exportado', 'opciones-tipografia.png');
  await page.screenshot({ path: out, fullPage: true });
  console.log(out);
  await browser.close();
})();
