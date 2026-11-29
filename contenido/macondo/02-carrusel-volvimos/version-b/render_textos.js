// Exporta las capas de texto con fondo transparente: capas/texto-detras.png y capas/texto-delante.png
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 6480, height: 2700 }, deviceScaleFactor: 1 });
  await p.goto('file://' + path.join(__dirname, 'textos.html'));
  await p.evaluate(() => document.fonts.ready);
  for (const id of ['detras', 'delante']) {
    await (await p.$('#' + id)).screenshot({ path: path.join(__dirname, 'capas', `texto-${id}.png`), omitBackground: true });
  }
  await b.close();
  console.log('textos listos');
})();
