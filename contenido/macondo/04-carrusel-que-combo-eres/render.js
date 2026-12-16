// Exporta las 6 láminas (1080 × 1350) y la hoja de contacto revision.png.
// Renderiza al doble (2160 × 2700) y reduce con Lanczos para bordes limpios.
// Uso: node render.js            → 01.png … 06.png y revision.png en esta carpeta
//      node render.js --rapido   → solo una vista a 1x en /tmp (para revisar mientras se trabaja)
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const os = require('os');
const { execFileSync } = require('child_process');

const rapido = process.argv.includes('--rapido');
const aqui = __dirname;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'combo-'));

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 6480, height: 1350 }, deviceScaleFactor: rapido ? 1 : 2 });
  p.on('pageerror', e => console.log('ERROR', e.message));
  p.on('console', m => m.type() === 'error' && console.log('consola:', m.text()));
  await p.goto('file://' + path.join(aqui, 'carrusel.html'));
  await p.evaluate(() => document.fonts.ready);
  await p.waitForFunction(() => document.documentElement.dataset.despejadas !== undefined && [...document.images].every(i => i.complete));
  await p.waitForTimeout(600);
  console.log('crispetas quitadas de las zonas de texto:', await p.evaluate(() => document.documentElement.dataset.despejadas));
  if (rapido) {
    const salida = process.argv[process.argv.indexOf('--rapido') + 1] || path.join(os.tmpdir(), 'combo-tira.png');
    await p.screenshot({ path: salida, clip: { x: 0, y: 0, width: 6480, height: 1350 } });
    await b.close();
    console.log('vista rápida en', salida);
    return;
  }
  for (let n = 1; n <= 6; n++) {
    await p.screenshot({ path: path.join(tmp, `${n}.png`), clip: { x: (n - 1) * 1080, y: 0, width: 1080, height: 1350 } });
  }
  await b.close();
  execFileSync('python3', ['-c', `
from PIL import Image, ImageDraw
import os
tmp, aqui = ${JSON.stringify(tmp)}, ${JSON.stringify(aqui)}
laminas = []
for n in range(1, 7):
    im = Image.open(os.path.join(tmp, f'{n}.png')).convert('RGB').resize((1080, 1350), Image.LANCZOS)
    im.save(os.path.join(aqui, f'0{n}.png'), optimize=True)
    laminas.append(im)
# hoja de contacto: 3 × 2, cada lámina a 540 × 675, con margen
m, w, h = 40, 540, 675
hoja = Image.new('RGB', (m + 3 * (w + m), m + 2 * (h + m) + 10), (236, 228, 214))
d = ImageDraw.Draw(hoja)
for i, im in enumerate(laminas):
    x, y = m + (i % 3) * (w + m), m + (i // 3) * (h + m)
    hoja.paste(im.resize((w, h), Image.LANCZOS), (x, y))
    d.rectangle([x - 1, y - 1, x + w, y + h], outline=(200, 188, 170))
hoja.save(os.path.join(aqui, 'revision.png'), optimize=True)
`]);
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log('listo: 01.png … 06.png y revision.png en', aqui);
})();
