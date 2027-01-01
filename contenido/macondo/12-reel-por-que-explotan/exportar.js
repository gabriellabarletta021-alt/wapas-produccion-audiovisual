// node exportar.js → portada.png (1080 × 1920), portada-cuadricula.png (recorte 3:4), previsualizacion.png (las ocho escenas) y biblioteca.png
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs'), { execFileSync } = require('child_process'); const Q = JSON.parse(fs.readFileSync(path.join(__dirname, 'tiempos.json')));
(async () => {
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }), p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('pageerror', e => { console.error('ERROR', e.message); process.exit(1); });
  await p.goto('file://' + path.join(__dirname, 'fuente/reel.html')); await p.waitForFunction(() => document.documentElement.dataset.listo === '1', null, { timeout: 90000 });
  const s = f => p.screenshot({ path: path.join(__dirname, f) }); await p.evaluate(() => window.portada()); await s('portada.png'); await p.evaluate(() => window.lamina()); await s('biblioteca.png');
  const C = Q.cortes, t = [1.5, C.calor - .3, C.presion - .35, C.presion + 3.6, C.pop - .9, C.pop + .32, C.crujido - 1.5, Q.duracion - .3], f = []; for (const [i, x] of t.entries()) { await p.evaluate(x => window.dibujar(x), x); f.push(`escena-${i + 1}.png`); await s(f[i]); } await b.close();
  const q = x => path.join(__dirname, x); execFileSync('montage', [...f.map(q), '-tile', '4x2', '-geometry', '540x960+12+12', '-background', '#FBEBD0', q('previsualizacion.png')]); f.forEach(x => fs.unlinkSync(q(x)));
  execFileSync('convert', [q('portada.png'), '-gravity', 'center', '-crop', '1080x1440+0+0', '+repage', q('portada-cuadricula.png')]);
})();
