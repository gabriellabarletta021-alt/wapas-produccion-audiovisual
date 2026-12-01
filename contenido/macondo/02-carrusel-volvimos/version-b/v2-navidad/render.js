// Exporta las variantes navideñas del post 1.
// Uso: node render.js          (A y B: 6 láminas + panorámica de cada una)
//      node render.js a        (solo la variante A)
//
// Control de calidad automático: antes de exportar se toma una máscara con SOLO las letras. Las crispetas de la
// lluvia (capa de atrás) que tocan una letra se quitan, para que ninguna letra quede cruzada ni lavada; las de la
// capa de adelante no se tocan: si alguna pisa una letra se avisa en la consola para corregirla a mano.
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const vars = process.argv.slice(2).length ? process.argv.slice(2) : ['a', 'b'];
const url = v => 'file://' + path.join(__dirname, 'carrusel-navidad.html') + '?v=' + v;

async function cargar(b, u) {
  const p = await b.newPage({ viewport: { width: 6480, height: 1350 }, deviceScaleFactor: 1 });
  p.on('pageerror', e => console.log('ERROR', e.message));
  p.on('requestfailed', r => console.log('FALLA', r.url()));
  await p.goto(u);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForFunction(() => [...document.images].every(i => i.complete));
  await p.waitForTimeout(500);
  return p;
}

(async () => {
  const b = await chromium.launch();
  for (const v of vars) {
    const salida = path.join(__dirname, 'exportado', 'variante-' + v);
    fs.mkdirSync(salida, { recursive: true });
    const m = await cargar(b, url(v) + '&mascara');
    const mascara = (await m.screenshot({ omitBackground: true, clip: { x: 0, y: 0, width: 6480, height: 1350 } })).toString('base64');
    await m.close();

    const p = await cargar(b, url(v));
    const informe = await p.evaluate(async (png) => {
      const img = new Image(); img.src = 'data:image/png;base64,' + png; await img.decode();
      const c = document.createElement('canvas'); c.width = 6480; c.height = 1350;
      const ctx = c.getContext('2d'); ctx.drawImage(img, 0, 0);
      const a = ctx.getImageData(0, 0, 6480, 1350).data;
      const margen = 6;
      const toca = el => {
        const r = el.getBoundingClientRect();
        const cx = (r.left + r.right) / 2, cy = (r.top + r.bottom) / 2, rad = Math.max(r.width, r.height) / 2 * .82 + margen;
        let n = 0;
        for (let y = Math.max(0, Math.floor(cy - rad)); y < Math.min(1350, cy + rad); y += 2)
          for (let x = Math.max(0, Math.floor(cx - rad)); x < Math.min(6480, cx + rad); x += 2)
            if ((x - cx) ** 2 + (y - cy) ** 2 < rad * rad && a[(y * 6480 + x) * 4 + 3] > 40) n++;
        return n ? [Math.round(cx), Math.round(cy), Math.round(rad), n] : null;
      };
      const quitadas = [], avisos = [];
      document.querySelectorAll('.nv-cr').forEach(el => {
        const t = toca(el);
        if (!t) return;
        if (el.dataset.capa === 'lluvia') { quitadas.push(el.dataset.plano + '@' + t.slice(0, 2)); el.remove(); }
        else avisos.push(el.dataset.capa + '/' + el.dataset.plano + '@' + t.join(','));
      });
      return { quitadas, avisos };
    }, mascara);
    console.log(`variante ${v}: lluvia quitadas por tocar letras: ${informe.quitadas.length} → ${informe.quitadas.join(' ')}`);
    if (informe.avisos.length) console.log(`  AVISO crispetas de adelante sobre letras: ${informe.avisos.join(' | ')}`);
    await p.screenshot({ path: path.join(salida, 'panoramica.png'), clip: { x: 0, y: 0, width: 6480, height: 1350 } });
    for (let n = 1; n <= 6; n++) {
      await p.screenshot({ path: path.join(salida, `lamina-${n}.png`), clip: { x: (n - 1) * 1080, y: 0, width: 1080, height: 1350 } });
    }
    await p.close();
    console.log('listo: variante', v);
  }
  await b.close();
})();
