// node recursos.js [portada | feed | sueltos | historia | video]   → portada-azul.png · portada-morada.png · recursos/*.png · historia/*.png · historia/historia-manten-presionado.mp4
// Sin argumento, hace las cuatro cosas.
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), { spawn } = require('child_process');
const que = process.argv.slice(2), va = x => !que.length || que.includes(x), R = f => path.join(__dirname, f);
(async () => {
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }), p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => { console.error(e.message); process.exit(1); });
  await p.goto('file://' + R('reel.html')); await p.waitForFunction(() => document.documentElement.dataset.listo === '1', null, { timeout: 60000 }); await p.addScriptTag({ path: R('piezas.js') });
  const foto = async (f, codigo) => { await p.evaluate(codigo); await p.screenshot({ path: R(f) }); };
  if (va('portada')) { await foto('portada-azul.png', 'portada(cx0)'); await foto('portada-morada.png', 'portada(cx0, true)'); }
  if (va('portada') || va('feed')) for (const x of ['amarilla', 'violeta']) await foto(`portada-feed-${x}.png`, `portadaFeed(cx0, '${x}')`);
  if (va('sueltos')) {
    await foto('recursos/escenario-limpio-con-bola.png', 'escenario(cx0, true)'); await foto('recursos/escenario-limpio-sin-bola.png', 'escenario(cx0, false)');
    const n = await p.evaluate(async () => (window.S = await sueltos()).map(s => s[0]));
    for (let i = 0; i < n.length; i++) { const d = await p.evaluate(async i => { const [, w, h, f] = S[i], [a, c] = lienzoA(w, h); await f(c); return a.toDataURL('image/png'); }, i); fs.writeFileSync(R(`recursos/${n[i]}.png`), Buffer.from(d.split(',')[1], 'base64')); }
  }
  if (va('historia')) {
    await foto('historia/00-fondo-bola-vacia.png', 'historia(cx0, 1, null, null)');
    const n = await p.evaluate(() => PREDICCIONES.map(x => x[0])); for (let i = 0; i < n.length; i++) await foto(`historia/${String(i + 1).padStart(2, '0')}-${n[i]}.png`, `historia(cx0, ${1 + i}, ${i}, 'Cuéntanos si se cumplió')`);
  }
  if (va('video')) {      // 14 s: cada predicción dura 1/5 de segundo; quien mantiene presionado congela la suya. El fondo no parpadea: solo cambia el texto
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '15', '-c:v', 'mjpeg', '-i', '-', '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo', '-shortest', '-r', '30', '-c:v', 'libx264', '-crf', '17', '-pix_fmt', 'yuv420p', '-color_range', 'tv', '-vf', 'scale=in_range=pc:out_range=tv', '-c:a', 'aac', '-movflags', '+faststart', R('historia/historia-manten-presionado.mp4')], { stdio: ['pipe', 'inherit', 'inherit'] });
    let ant = -1, bolsa = []; for (let f = 0; f < 210; f++) { const t = f / 15; if (t >= 1.6 && f % 3 === 0) { if (!bolsa.length) { bolsa = [3, 7, 0, 5, 9, 1, 6, 2, 8, 4]; if (bolsa[0] === ant) bolsa.push(bolsa.shift()); } ant = bolsa.shift(); } await p.evaluate(`historia(cx0, ${t}, ${t < 1.6 ? null : ant}, 'Mantén presionado para detenerla')`); ff.stdin.write(await p.screenshot({ type: 'jpeg', quality: 95 })); }
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
  }
  await b.close();
})();
