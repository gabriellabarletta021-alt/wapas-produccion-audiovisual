// Exporta las 6 láminas (1080 × 1350) con acabado animado hecho a mano, y la hoja de contacto revision.png.
// Renderiza al doble (2160 × 2700) en tres pasadas por lámina y las une con pintar.py:
//   base     la ilustración sin textos
//   máscara  la misma escena con los empaques y logos reales en magenta (para dejarlos nítidos)
//   textos   solo los textos, con fondo transparente
// Uso: node render.js                 → 01.png … 06.png y revision.png en esta carpeta
//      node render.js --solo 3        → solo la lámina 3 (para revisar mientras se trabaja)
//      --acabado mixto|animado|pintado  acabado de la ilustración (por defecto: mixto = animado con trazo a mano)
//      --salida carpeta               dónde guardar (por defecto: esta carpeta)
//      node render.js --final         además deja la entrega para Instagram en final/ (ver exportar-instagram.py)
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const os = require('os');
const { execFileSync } = require('child_process');

const aqui = __dirname;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'combo-'));
const iSolo = process.argv.indexOf('--solo');
const laminas = iSolo > 0 ? [+process.argv[iSolo + 1]] : [1, 2, 3, 4, 5, 6];
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const acabado = arg('--acabado', 'mixto');
const salida = path.resolve(arg('--salida', aqui));
const final = process.argv.includes('--final');                 // además exporta final/instagram/
const hd = path.join(aqui, 'final', 'alta-resolucion');
if (final) fs.mkdirSync(hd, { recursive: true });
const TEXTOS = '.t, .p, .pill, .paso, .url, .firma, .nombre, .marquesina';

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 6480, height: 1350 }, deviceScaleFactor: 2 });
  p.on('pageerror', e => console.log('ERROR', e.message));
  await p.goto('file://' + path.join(aqui, 'carrusel.html') + '?acabado=' + acabado);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForFunction(() => document.documentElement.dataset.despejadas !== undefined && [...document.images].every(i => i.complete));
  await p.waitForTimeout(600);
  console.log('crispetas quitadas de las zonas de texto y de los empaques:', await p.evaluate(() => document.documentElement.dataset.despejadas));
  const foto = async (nombre, opc = {}) => {
    for (const n of laminas) await p.screenshot({ path: path.join(tmp, `${nombre}-${n}.png`), clip: { x: (n - 1) * 1080, y: 0, width: 1080, height: 1350 }, ...opc });
  };

  // 1 · base: sin textos ni grano CSS (el papel lo pone pintar.py)
  await p.evaluate(t => document.querySelectorAll(t + ', .mk-grano').forEach(n => n.style.visibility = 'hidden'), TEXTOS);
  await foto('base');
  // 2 · máscara de las imágenes reales
  await p.evaluate(() => document.querySelectorAll('[data-empaque], [data-nitido]').forEach(n => { n.dataset.f = n.getAttribute('filter') || ''; n.setAttribute('filter', 'url(#mascara)'); }));
  await foto('mascara');
  await p.evaluate(() => document.querySelectorAll('[data-empaque], [data-nitido]').forEach(n => n.dataset.f ? n.setAttribute('filter', n.dataset.f) : n.removeAttribute('filter')));
  // 3 · textos solos, con fondo transparente
  await p.evaluate(t => {
    document.querySelectorAll(t).forEach(n => n.style.visibility = 'visible');
    document.querySelectorAll('svg.capa').forEach(n => n.style.visibility = 'hidden');
    document.body.style.background = 'transparent';
    document.getElementById('lienzo').style.background = 'transparent';
  }, TEXTOS);
  await foto('textos', { omitBackground: true });
  await b.close();

  for (const n of laminas) {
    execFileSync('python3', [path.join(aqui, 'pintar.py'), ...['base', 'mascara', 'textos'].map(k => path.join(tmp, `${k}-${n}.png`)),
      path.join(salida, `0${n}.png`), String(100 + n), acabado], { stdio: 'inherit',
      env: { ...process.env, ...(final ? { HD_SALIDA: path.join(hd, `macondo-que-combo-eres-${n}-2160x2700.png`) } : {}) } });
    console.log(`0${n}.png listo`);
  }
  if (laminas.length === 6) {
    execFileSync('python3', ['-c', `
from PIL import Image, ImageDraw
import os
aqui = ${JSON.stringify(salida)}
m, w, h = 40, 540, 675
hoja = Image.new('RGB', (m + 3 * (w + m), m + 2 * (h + m) + 10), (236, 228, 214))
d = ImageDraw.Draw(hoja)
for i in range(6):
    x, y = m + (i % 3) * (w + m), m + (i // 3) * (h + m)
    hoja.paste(Image.open(os.path.join(aqui, f'0{i + 1}.png')).convert('RGB').resize((w, h), Image.LANCZOS), (x, y))
    d.rectangle([x - 1, y - 1, x + w, y + h], outline=(200, 188, 170))
hoja.save(os.path.join(aqui, 'revision.png'), optimize=True)
`]);
    console.log('revision.png listo');
  }
  if (final && laminas.length === 6) {
    execFileSync('python3', [path.join(aqui, 'exportar-instagram.py')], { stdio: 'inherit' });
  }
  fs.rmSync(tmp, { recursive: true, force: true });
})();
