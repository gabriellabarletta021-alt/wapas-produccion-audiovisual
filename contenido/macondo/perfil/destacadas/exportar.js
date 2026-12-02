// Exporta las portadas (noche y crema) y una vista previa en círculo. Uso: node exportar.js
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  for (const icono of ['chips', 'logo']) for (const f of ['noche', 'crema']) {
    await p.goto('file://' + path.join(__dirname, 'portada.html') + `?fondo=${f}&icono=${icono}`);
    await p.waitForFunction(() => [...document.querySelectorAll('image')].every(() => true));
    await p.waitForTimeout(500);
    await p.screenshot({ path: path.join(__dirname, icono === 'logo' ? `portada-wapas-logo-${f}.png` : `portada-wapas-${f}.png`) });
  }
  await b.close();
})();
