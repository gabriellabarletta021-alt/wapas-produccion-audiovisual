// Exporta las 6 láminas del diccionario navideño con el acabado pintado del post 3.
// Tres pasadas por lámina a 2160 × 2700 (base, máscara del empaque real y textos), unidas por ../04-carrusel-que-combo-eres/pintar.py:
// el acabado nunca toca los textos ni el empaque, que se pegan nítidos al final.
// Uso: node render.js            → final/alta-resolucion/, final/instagram/ y revision.png
//      node render.js --rapido   → solo una vista previa sin acabado (previa.png, en la carpeta --salida)
//      --solo 3                  → una lámina        --salida carpeta  → dónde dejar las pruebas
// Requiere: playwright (node) y numpy, scipy, pillow (python3).
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs'), os = require('os');
const { execFile, execFileSync } = require('child_process');
const correr = require('util').promisify(execFile);

const aqui = __dirname, NOMBRE = 'macondo-diccionario-navidad';
const pintar = path.join(aqui, '..', '04-carrusel-que-combo-eres', 'pintar.py');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const rapido = process.argv.includes('--rapido'), solo = +arg('--solo', 0);
const laminas = solo ? [solo] : [1, 2, 3, 4, 5, 6];
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'dicc-'));
const prueba = rapido || solo;
const salida = path.resolve(arg('--salida', tmp));
const hd = prueba ? salida : path.join(aqui, 'final', 'alta-resolucion');
fs.mkdirSync(hd, { recursive: true });

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 6480, height: 1350 }, deviceScaleFactor: rapido ? 1 : 2 });
  p.on('pageerror', e => { console.error('ERROR', e.message); process.exitCode = 1; });
  await p.goto('file://' + path.join(aqui, 'carrusel.html'));
  await p.waitForFunction(() => document.documentElement.dataset.despejadas !== undefined);
  await p.waitForTimeout(500);
  const d = await p.evaluate(() => ({ ...document.documentElement.dataset }));
  console.log('altura de la guirnalda en los cortes 1|2 … 5|6:', d.alturas, '· crispetas quitadas de los textos:', d.despejadas);
  const foto = async (nombre, opc = {}) => { for (const n of laminas) await p.screenshot({ path: path.join(tmp, `${nombre}-${n}.png`), clip: { x: (n - 1) * 1080, y: 0, width: 1080, height: 1350 }, ...opc }); };
  if (rapido) {
    for (const n of laminas) await p.screenshot({ path: path.join(salida, `previa-${n}.png`), clip: { x: (n - 1) * 1080, y: 0, width: 1080, height: 1350 } });
    return b.close();
  }
  await p.evaluate(() => document.querySelectorAll('.t, .p').forEach(n => n.style.visibility = 'hidden'));
  await foto('base');
  await p.evaluate(() => document.querySelectorAll('[data-empaque]').forEach(n => { n.dataset.f = n.getAttribute('filter') || ''; n.setAttribute('filter', 'url(#mascara)'); }));
  await foto('mascara');
  await p.evaluate(() => {
    document.querySelectorAll('.t, .p').forEach(n => n.style.visibility = 'visible');
    document.querySelectorAll('svg.capa').forEach(n => n.style.visibility = 'hidden');
    document.body.style.background = document.getElementById('lienzo').style.background = 'transparent';
  });
  await foto('textos', { omitBackground: true });
  await b.close();
  const pintarLamina = async n => {
    const f = path.join(hd, `${NOMBRE}-${n}-2160x2700.png`);
    await correr('python3', [pintar, ...['base', 'mascara', 'textos'].map(k => path.join(tmp, `${k}-${n}.png`)), path.join(prueba ? salida : tmp, `0${n}.png`), String(200 + n), 'mixto'],
      { env: { ...process.env, ...(prueba ? {} : { HD_SALIDA: f }) } });
    console.log(`lámina ${n} lista`);
  };
  const cola = [...laminas];                                   // de a tres a la vez (cada una usa cerca de 1 GB)
  await Promise.all([0, 1, 2].map(async () => { while (cola.length) await pintarLamina(cola.shift()); }));
  if (!prueba) execFileSync('python3', [path.join(aqui, 'exportar-instagram.py'), tmp], { stdio: 'inherit' });
  if (salida !== tmp) fs.rmSync(tmp, { recursive: true, force: true });
})();
