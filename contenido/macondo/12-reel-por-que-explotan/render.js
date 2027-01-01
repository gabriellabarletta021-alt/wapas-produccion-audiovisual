// Exporta el reel (1080 × 1920, 30 fps, H.264 + AAC). Reparte el video en tramos que se pintan a la vez.
// Uso: node render.js                         → reel-por-que-explotan.mp4 (música y efectos: sonido/mezcla-sin-voz.wav)
//      node render.js --cuadros 0.5,3,12.4 --salida carpeta   → fotogramas sueltos para revisar
//      --tramos carpeta --de 5,9   → guarda los tramos y repinta solo del segundo 5 al 9 (--de 0,0 solo cambia el sonido)
//      --procesos 3   --sonido mezcla.wav (con voces)   --video otro-nombre.mp4
// Requiere: playwright (node), ffmpeg y sonido/*.wav (python3 sonido/componer.py).
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs'), os = require('os');
const { spawn, execFileSync } = require('child_process');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const Q = JSON.parse(fs.readFileSync(path.join(__dirname, 'tiempos.json')));
const TR = arg('--tramos'), tmp = TR ? path.resolve(TR) : fs.mkdtempSync(path.join(os.tmpdir(), 'reel-')); fs.mkdirSync(tmp, { recursive: true }); const P = +arg('--procesos', 4);

async function pagina(b) {
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => { console.error('ERROR', e.message); process.exit(1); }); p.on('console', m => m.type() === 'error' && console.error(m.text()));
  await p.goto('file://' + path.join(__dirname, 'fuente/reel.html'));
  await p.waitForFunction(() => document.documentElement.dataset.listo === '1', null, { timeout: 90000 });
  return p;
}
const foto = async (p, t, o) => { await p.evaluate(t => window.dibujar(t), t); return p.screenshot(o); };

(async () => {
  const abrir = () => chromium.launch({ args: ['--allow-file-access-from-files'] });
  const cuadros = arg('--cuadros');
  if (cuadros) {
    const dir = path.resolve(arg('--salida', tmp)); fs.mkdirSync(dir, { recursive: true });
    const lista = cuadros.split(',').map(Number), b = await abrir();
    await Promise.all([...Array(Math.min(P, lista.length))].map(async () => { const p = await pagina(b); while (lista.length) { const t = lista.shift(); await foto(p, t, { path: path.join(dir, `t${t.toFixed(2).padStart(5, '0')}.png`) }); } }));
    await b.close(); return console.log(dir);
  }
  const n = Math.round(Q.duracion * Q.fps), lote = 30, cola = []; const [va, vb] = arg('--de', '0,999').split(',').map(Number); for (let i = 0; i < n; i += lote) if ((i + lote) / Q.fps > va && i / Q.fps < vb) cola.push(i);
  const total = cola.length; let hechos = 0;
  await Promise.all([...Array(Math.min(P, total))].map(async () => {
    const b = await abrir(), p = await pagina(b);
    while (cola.length) {
      const i = cola.shift(), ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(Q.fps), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'ultrafast', '-qp', '8', '-threads', '1', '-pix_fmt', 'yuv420p', path.join(tmp, String(i).padStart(5, '0') + '.mkv')], { stdio: ['pipe', 'inherit', 'inherit'] });
      for (let f = i; f < Math.min(n, i + lote); f++) if (!ff.stdin.write(await foto(p, f / Q.fps, { type: 'jpeg', quality: 97 }))) await new Promise(r => ff.stdin.once('drain', r));
      ff.stdin.end(); await new Promise(r => ff.on('close', r)); console.log(`${++hechos}/${total}`);
    }
    await b.close();
  }));
  const lista = path.join(tmp, arg('--video', 'reel') + '.txt'); fs.writeFileSync(lista, fs.readdirSync(tmp).filter(f => f.endsWith('.mkv')).sort().map(f => `file '${path.join(tmp, f)}'`).join('\n'));
  const sal = path.join(__dirname, arg('--video', 'reel-por-que-explotan.mp4'));
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', lista, '-i', path.join(__dirname, 'sonido', arg('--sonido', 'mezcla-sin-voz.wav')), '-c:v', 'libx264', '-preset', 'slow', '-crf', arg('--crf', '16'), '-maxrate', '20M', '-bufsize', '40M', '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:a', 'aac', '-b:a', '320k', '-ar', '48000', '-t', String(Q.duracion), '-movflags', '+faststart', path.join(tmp, 'final-' + arg('--video', 'reel.mp4'))], { stdio: 'inherit' }); fs.copyFileSync(path.join(tmp, 'final-' + arg('--video', 'reel.mp4')), sal);
  if (!TR) fs.rmSync(tmp, { recursive: true, force: true }); console.log('listo:', sal);
})();
