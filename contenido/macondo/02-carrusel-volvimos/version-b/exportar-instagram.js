// Exporta las 6 láminas para Instagram en máxima calidad.
// Renderiza al doble (2160 × 2700) y reduce a 1080 × 1350 con Lanczos (bordes más limpios).
// Uso: node exportar-instagram.js   → final/instagram/
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const { execFileSync } = require('child_process');

const salida = path.join(__dirname, 'final', 'instagram');
const hd = path.join(salida, 'alta-resolucion-2160x2700');   // temporal: se borra al final
fs.mkdirSync(hd, { recursive: true });

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 6480, height: 1350 }, deviceScaleFactor: 2 });
  p.on('pageerror', e => console.log('ERROR', e.message));
  await p.goto('file://' + path.join(__dirname, 'carrusel-ilustrado.html'));
  await p.evaluate(() => document.fonts.ready);
  await p.waitForFunction(() => document.documentElement.dataset.despejadas !== undefined && [...document.images].every(i => i.complete));
  await p.waitForTimeout(500);
  console.log('crispetas quitadas de las zonas de texto:', await p.evaluate(() => document.documentElement.dataset.despejadas));
  for (let n = 1; n <= 6; n++) {
    await p.screenshot({ path: path.join(hd, `lamina-${n}.png`), clip: { x: (n - 1) * 1080, y: 0, width: 1080, height: 1350 } });
  }
  await p.screenshot({ path: path.join(salida, 'tira-completa-2x.png'), clip: { x: 0, y: 0, width: 6480, height: 1350 } });
  await b.close();
  execFileSync('python3', ['-c', `
from PIL import Image
import os
d = ${JSON.stringify(salida)}
for n in range(1, 7):
    im = Image.open(os.path.join(d, 'alta-resolucion-2160x2700', f'lamina-{n}.png')).convert('RGB')
    im.resize((1080, 1350), Image.LANCZOS).save(os.path.join(d, f'macondo-volvimos-{n}.png'), optimize=True)
t = Image.open(os.path.join(d, 'tira-completa-2x.png')).convert('RGB')
t.resize((6480, 1350), Image.LANCZOS).save(os.path.join(d, 'tira-completa.png'), optimize=True)
os.remove(os.path.join(d, 'tira-completa-2x.png'))
`]);
  fs.copyFileSync(path.join(__dirname, 'final', 'descripcion.txt'), path.join(salida, 'descripcion.txt'));
  fs.rmSync(hd, { recursive: true, force: true });
  console.log('listo en', salida);
})();
