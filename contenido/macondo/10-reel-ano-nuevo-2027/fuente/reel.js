/* Montaje. Cada cambio de escena lo hace un objeto: la letra, el bombillo, la manta, la foto, el pétalo, la crispeta, el cielo. */
const EN = n => Q.cortes[n];
function cuadro(c, t) {
  T = t; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; const E = ESC, d = EN('domingo'), p = EN('planes'), ca = EN('cancion'), u = EN('ultima'), ci = EN('ciudad'), ce = EN('cielo');
  if (t < d - .28) return E.grandes.pinta(c, t);
  if (t < p) { E.domingo.pinta(c, t); const k = tramo(t, d - .28, d + .24); if (k < 1) { const x = hoja('oro'); E.grandes.pinta(x, t, true); const q = suave(k), r = mez(1700, 60, Math.pow(k, .7)), X = mez(540, LAMP[0], q), Y = mez(1130, LAMP[1], q), z = mez(1, .16, q); c.save(); c.beginPath(); c.arc(X, Y, r, 0, 7); c.save(); c.shadowColor = 'rgba(255,214,120,.95)'; c.shadowBlur = 120; const gr = c.createRadialGradient(X, Y, 0, X, Y, r); gr.addColorStop(0, '#FFEFC0'); gr.addColorStop(.6, '#FBCB62'); gr.addColorStop(1, '#F0AC3E'); c.fillStyle = gr; c.fill(); c.restore(); c.clip(); c.translate(X, Y); c.scale(Math.max(.06, Math.min(1, r / 620)), Math.max(.06, Math.min(1, r / 620))); c.translate(-540, -1130); c.drawImage(x.canvas, 0, 0); c.restore(); } return E.domingo.subir(c, t); }
  const R = E.planes.tR; if (t < R) return E.planes.pinta(c, t);
  if (t < u + .5) {
    const baja = suave(tramo(t, u - .42, u + .3)); if (baja > 0) { c.save(); c.translate(0, (1 - baja) * H); const x = hoja('mesa'); E.ultima.pinta(x, t); c.drawImage(x.canvas, 0, 0); c.restore(); }
    if (baja < 1) { const x = hoja('radio'); E.cancion.pinta(x, t); c.save(); c.translate(0, -baja * H); c.drawImage(x.canvas, 0, 0); c.restore(); }
    if (t < R + .5) { c.save(); c.globalAlpha = Math.pow(1 - tramo(t, R, R + .42), 2); c.fillStyle = '#FFFDF4'; c.fillRect(0, 0, W, H); c.restore(); }
    return E.cancion.petalo(c, t);
  }
  if (t < ci) { E.ultima.pinta(c, t); E.cancion.petalo(c, t); const k = entra(tramo(t, ci - .5, ci)); if (k > 0) { brillo(c, 590, 1330, 300 + 3200 * k, k * 1.0, LUZB); c.save(); c.globalAlpha = Math.pow(k, 1.6); c.fillStyle = '#FFDD93'; c.fillRect(0, 0, W, H); c.restore(); } return; }
  if (t < ce) return E.ciudad.pinta(c, t);
  E.cielo.pinta(c, t); if (t < ce + .3) E.ciudad.pinta(c, t);
}
const CLARO = t => t < EN('domingo') || (t >= EN('planes') && t < EN('ultima'));
async function dibujar(t) { t = lim(t, 0, Q.duracion); cuadro(cx0, t); T = t; acabado(cx0, null, CLARO(t)); }
(async () => { Q = await leerJson(LUGAR + 'tiempos.json'); await document.fonts.ready; for (const f of ["640 80px Fraunces", "400 80px 'Pinyon Script'", "600 34px 'DM Sans'"]) await document.fonts.load(f); await cargarFuentes(); hacerPapel(); await prepararCrispeta(); for (const e of ['grandes', 'domingo', 'planes', 'cancion', 'ultima', 'ciudad', 'cielo']) await ESC[e].preparar(); await ESC.planes.prepararFoto(); window.dibujar = dibujar; const q = new URLSearchParams(location.search); await dibujar(+q.get('t') || 0); document.documentElement.dataset.listo = '1'; })();
