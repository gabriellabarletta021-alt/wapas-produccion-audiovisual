// Exporta el reel a MP4 (1080 × 1920, 30 fps, H.264). Uso: node render-reel.js [--v2] [archivo-voz.mp3]
// --v2: guion "¿Te pintas?" (animacion-v2.html). Sin --v2: la primera versión con narrador.
// Sin voz: el video lleva una pista de audio en silencio (Gabriella pone la música en Instagram).
// Con voz: node render-reel.js voz/narracion.mp3  → mezcla la narración en el video.
const { chromium } = require('playwright');
const path = require('path');
const { spawn } = require('child_process');

const FPS = 30;
const args = process.argv.slice(2);
const v2 = args.includes('--v2');
const voz = args.find(a => a !== '--v2');
const pagina = v2 ? 'animacion-v2.html' : 'animacion.html';
const salida = path.join(__dirname, (v2 ? 'reel-v2-te-pintas' : 'reel-queso-cheddar') + (voz ? '.mp4' : '-sin-voz.mp4'));

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => console.log('ERROR', e.message));
  await p.goto('file://' + path.join(__dirname, pagina) + '?t=0');
  await p.waitForFunction(() => document.documentElement.dataset.listo === '1');
  const dur = await p.evaluate(() => DURACION);
  const n = Math.round(dur * FPS);
  const audio = voz ? ['-i', voz] : ['-f', 'lavfi', '-i', 'anullsrc=channel_layout=stereo:sample_rate=48000'];
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-', ...audio,
    '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p', '-profile:v', 'high',
    '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', salida], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let f = 0; f < n; f++) {
    await p.evaluate(t => window.dibujar(t), f / FPS);
    const img = await p.screenshot({ type: 'jpeg', quality: 94 });
    if (!ff.stdin.write(img)) await new Promise(r => ff.stdin.once('drain', r));
    if (f % 90 === 0) console.log(`${(f / FPS).toFixed(0)} s / ${dur} s`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  await b.close();
  console.log('listo:', salida);
})();
