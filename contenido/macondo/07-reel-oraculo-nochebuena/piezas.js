/* Piezas quietas del oráculo: portada, recursos sueltos e historia. Se carga después de escenas.js (lo hace recursos.js). */
const PREDICCIONES = [
  ['medias', 'Te van a regalar', 'medias.', 'Otra vez.'], ['novio', 'Te van a preguntar', 'por el novio.', 'Dos tías distintas.'], ['natilla', 'Vas a repetir', 'natilla.', 'Tres veces.'], ['platos', 'Vas a terminar', 'lavando platos.', 'De toda la familia.'], ['baile', 'Vas a bailar', 'con la tía.', 'No es opcional.'],
  ['manana', 'Vas a decir', '«mañana empiezo»', 'Con el plato lleno.'], ['coca', 'Te vas con', 'comida.', 'Para tres días.'], ['bolsa', 'Ibas a probar', 'solo una.', 'Adiós, bolsa de Delipop.'], ['despedida', 'Tu despedida dura', '45 minutos.', 'En la puerta.'], ['chisme', 'Te vas a enterar', 'de un chisme.', 'Y no puedes contarlo.'],
];
const D = {};
// misma letra del reel (Fraunces suave o DM Sans); max = ancho máximo
const LETRAS = {};
async function letra(c, s, x, y, tam, col, sans, max = 9999) {
  const k = [s, tam, col].join(), fam = sans ? "'DM Sans'" : 'Fraunces'; c.font = `${sans ? 560 : 640} ${tam}px ${fam}`; const w = c.measureText(s).width * (sans ? 1 : .97), q = Math.min(1, max / w);
  LETRAS[k] ||= await capa(g => { const e = el('text', { x: 0, y: 0, 'text-anchor': 'middle', fill: col, style: `font-family:${fam};font-size:${tam}px;font-weight:${sans ? 560 : 640};letter-spacing:${sans ? '-.01em' : '-.035em'}` + (sans ? '' : ";font-variation-settings:'opsz' 144,'SOFT' 100,'WONK' 1") }, g); e.textContent = s; }, { caja: [-520, -tam * 1.2, 1040, tam * 1.7], extra: fuente.css });
  pon(c, LETRAS[k], { piv: [0, 0], x, y, k: q });
}
async function dibujos() {
  if (D.medias) return; const h = f => capa(g => vol(f(grupo(g)) || g.lastChild), { caja: CAJA(230), mano: 1 });
  D.medias = await h(g => MK.medias(g, 0, 0, 1)); D.novio = await h(g => MK.corazon(g, 0, 0, 1)); D.natilla = await h(g => MK.natilla(g, 0, 0, 1.15, -8, 2)); D.platos = await h(g => MK.platoArriba(g, 0, 0, 96)); D.manana = await h(g => { MK.bunuelo(g, -52, 24, 56, 0, 1); MK.bunuelo(g, 54, 26, 54, 40, 5); MK.bunuelo(g, 0, -40, 56, 80, 4); }); D.coca = await h(g => MK.coca(g, 0, 10, .95)); D.despedida = await h(g => MK.relojBolsillo(g, 0, 24, 82, 11.92));
}
// escenario: mostrador de cerca, la adivina asoma detrás de la bola. o: quien, base, y, R
async function mostrador(c, t, o = {}) {
  const y = o.y ?? 1130, R = o.R ?? 350, mesa = o.mesa ?? 1400; pon(c, K.muro, { piv: [540, 1262], k: 1.16, y: mesa - 1262 }); if (o.morada) { c.save(); c.globalCompositeOperation = 'color'; c.fillStyle = '#7A2A8C'; c.fillRect(0, 0, W, 1262 - 650 * 1.16 + mesa - 1262); c.restore(); } const k = o.k || 1.2, pie = y - R + 206 + (o.sube || 0), bz = [128 - Math.sin(.68) * R / k, (y - Math.cos(.68) * R + 6 - pie) / k + 202], br = [[-34 + bz[0] * .5, bz[1] * .35], bz];      // las manos llegan justo a la bola
  if (o.gente !== false) await pandilla(c, 540, pie, k, { turbante: true, expresion: 'feliz', ojos: 'abierto', boca: 'ladeada', mira: [0, 0], ceja: 1, brazos: [br, br], ...o.cara }, { giro: o.giro ?? 0 });
  c.save(); c.translate(0, mesa - MESA); pon(c, K.mesa); c.restore();
  pon(c, K.halo, { piv: [0, 0], x: 540, y, k: R / 175, a: .55, modo: 'screen' }); if (o.bola !== false) await vivo(c, CAJA(260), g => vol(MK.baseBola(grupo(g), 0, 0, 1.45)), { piv: [0, 0], x: 540, y: y + R - 8, k: R / 236 });
}
const manos = (c, y, R) => [[-1], [1]].forEach(([l]) => { c.save(); c.translate(540 + l * Math.sin(.68) * R, y - Math.cos(.68) * R + 6); c.scale(-l, 1); pon(c, K.mano, { piv: [0, 0], x: 0, y: 0, k: 1.2, giro: 40 }); c.restore(); });
const empieza = c => { quieto = null; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, W, H); };
// historia: n = predicción (null = bola vacía); aviso = tira de abajo
async function historia(c, t, n, aviso) {
  T = t; empieza(c); await dibujos(); const y = 1160, R = 350; await mostrador(c, t, { y, R, mesa: 1450, k: 1.05, sube: -52, cara: { mira: n == null ? [0, 0] : [0, .9], parpado: parpadea(t, .6, 3.1, 6.4, 9.2, 12.5) } });
  bola(c, 540, y, R, c => humo(c, t), t); manos(c, y, R);
  await letra(c, 'Tu predicción para', 540, 330, 78, CREMA); pon(c, D.titulo ||= await script('esta Nochebuena', 540, 448, 150, P.amarillo, [40, 290, 1000, 260]));
  if (n != null) { const [id, a, b, d] = PREDICCIONES[n];
    if (id === 'bolsa') [[-66, -4, 40], [0, -22, 52], [66, -2, 40]].forEach(([x, q, r], i) => cris(c, i, 540 + x, y - 150 + q, r, i * 50)); else if (id === 'baile') [[-70, 4, 0], [70, 4, 1]].forEach(([x, q, i]) => { estrella(c, 540 + x, y - 150 + q, 44, 1, .3 + i); }), cris(c, 2, 540, y - 156, 60, -14); else if (id === 'chisme') { c.fillStyle = CREMA; c.beginPath(); c.roundRect(440, y - 232, 200, 118, 46); c.fill(); c.beginPath(); c.moveTo(480, y - 124); c.lineTo(470, y - 84); c.lineTo(524, y - 120); c.fill(); [0, 1, 2].forEach(i => { c.fillStyle = '#8C449C'; c.beginPath(); c.arc(492 + i * 48, y - 173, 13, 0, 7); c.fill(); }); } else pon(c, D[id], { piv: [0, 0], x: 540, y: y - 164, k: id === 'medias' || id === 'coca' ? .92 : .95 });
    await letra(c, a, 540, y + 24, 54, CREMA, true, 570); await letra(c, b, 540, y + 122, 98, P.amarillo, false, 580); await letra(c, d, 540, y + 200, 46, CREMA, true, 470); }
  if (aviso) etiqueta(c, aviso, 540, 1560, 1); acabado(c, null);
}
async function portada(c, morada, titulo = true) {
  const t = 3.4; T = t; empieza(c); const y = 1305, R = 312; await mostrador(c, t, { y, R, mesa: 1535, k: 1.27, sube: 14, morada });
  bola(c, 540, y, R, c => cali(c, 0, -9), t); manos(c, y, R); await regalo(c, t, 172, 1520, .86, -5); [[930, 1576, 62, 1], [858, 1610, 44, 3], [992, 1616, 40, 4]].forEach(([x, q, r, i], j) => cris(c, i, x, q, r, j * 70));
  if (titulo) { await letra(c, 'El oráculo de', 540, 390, 138, CREMA); pon(c, await script('Nochebuena', 540, 566, 222, P.amarillo, [20, 330, 1040, 330])); } acabado(c, null);
}
// portada para el perfil: fondo limpio con rayos, bombillos y crispetas, como las portadas vecinas. Lo importante cabe en el recorte 3:4 (y 240 a 1680)
const FONDOS = { amarilla: { f: ['#FFDC72', '#FFC23A', '#F5A21E'], rayo: '#FFF0B8', a: .42, t1: TINTA, t2: '#6A2391' }, violeta: { f: ['#A65BC4', '#7C359F', '#56207A'], rayo: '#D79BE8', a: .2, t1: CREMA, t2: P.amarillo } };
async function portadaFeed(c, cual) {
  const t = 3.4, F = FONDOS[cual], y = 1335, R = 275, k = 1.18, pie = y - R + 206; T = t; empieza(c);
  const g = c.createRadialGradient(540, 1050, 60, 540, 1050, 1150); F.f.forEach((x, i) => g.addColorStop(i / 2, x)); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.save(); c.translate(540, 1080); c.globalAlpha = F.a; c.fillStyle = F.rayo; for (let i = 0; i < 16; i++) { c.rotate(Math.PI / 8); c.beginPath(); c.moveTo(0, 0); c.lineTo(-150, -1700); c.lineTo(150, -1700); c.closePath(); c.fill(); } c.restore();
  pon(c, K.flD, { piv: [0, 0], x: -52, y: -70 });
  guirnalda(c, [[-60, 262], [300, 276], [780, 276], [1140, 262]], [46, 54, 46], t);
  [[110, 800, 40, 0, 20], [955, 770, 46, 2, -30], [190, 1000, 30, 3, 80], [905, 985, 32, 4, 140], [70, 1180, 44, 1, 200], [1010, 1190, 38, 5, 60]].forEach(([x, q, r, i, gi]) => cris(c, i, x, q, r, gi));
  const bz = [128 - Math.sin(.68) * R / k, (y - Math.cos(.68) * R + 6 - pie) / k + 202], br = [[-34 + bz[0] * .5, bz[1] * .35], bz];
  await pandilla(c, 540, pie, k, { turbante: true, expresion: 'feliz', ojos: 'abierto', boca: 'ladeada', mira: [0, 0], ceja: 1, brazos: [br, br] });
  await vivo(c, CAJA(260), g => vol(MK.baseBola(grupo(g), 0, 0, 1.45)), { piv: [0, 0], x: 540, y: y + R - 8, k: R / 236 }); bola(c, 540, y, R, c => cali(c, 0, -9), t); manos(c, y, R);
  for (let f = 0; f < 5; f++) for (let i = 0; i < 17; i++) cris(c, i * 5 + f, -20 + i * 68 + (f % 2) * 34, 1655 + f * 62 + ((i * 13 + f * 3) % 7) * 6, 52 + ((i * 7 + f * 5) % 5) * 5, i * 67 + f * 40);
  await regalo(c, t, 180, 1580, .84, -5);
  await letra(c, 'El oráculo de', 540, 456, 136, F.t1); pon(c, await script('Nochebuena', 540, 630, 222, F.t2, [20, 394, 1040, 330])); acabado(c, null);
}
async function escenario(c, conBola) { T = 1; empieza(c); await mostrador(c, 1, { y: 1085, R: 372, gente: false, bola: conBola }); if (conBola) bola(c, 540, 1085, 372, c => humo(c, 1), 1); acabado(c, null); }
// recursos con fondo transparente: nombre, ancho, alto, dibujo en el centro
async function sueltos() {
  await dibujos(); const F = { turbante: true, expresion: 'feliz', ojos: 'abierto', boca: 'ladeada', mira: [0, 0], brazos: ['abajo', 'cintura'] }, G = (o, tur = true) => c => pandilla(c, 0, 380, 1.9, { ...F, ...o, turbante: tur }), P1 = [900, 1100];
  const una = (k, e = 2) => c => pon(c, k, { piv: [0, 0], x: 0, y: 0, k: e });
  return [['adivina-complice', ...P1, G({ ceja: 1 })], ['adivina-de-reojo', ...P1, G({ mira: [1.7, .9], boca: 'cerrada', brazos: ['abajo', 'abajo'] })], ['adivina-sorpresa', ...P1, G({ ojos: 'sorpresa', boca: 'o', brazos: ['abajo', 'abajo'] })], ['adivina-ojos-cerrados', ...P1, G({ parpado: true, boca: 'sonrisa' })], ['personaje-original-sin-turbante', ...P1, G({ ceja: 1 }, false)],
    ['bola-de-cristal', 1000, 1100, async c => { await vivo(c, CAJA(260), g => vol(MK.baseBola(grupo(g), 0, 0, 1.45)), { piv: [0, 0], x: 0, y: 320, k: 1.6 }); bola(c, 0, -60, 390, c => humo(c, 1), 1); }], ['libro-cerrado', 900, 420, c => vivo(c, CAJA(260), g => vol(MK.libroCerrado(grupo(g), 0, 60, 1.15)), { piv: [0, 0], x: 0, y: 0, k: 1.9 })],
    ['regalo-cerrado', 700, 760, una(K.regalo, 1.7)], ['regalo-lazo-suelto', 700, 760, c => vivo(c, CAJA(240), g => vol(MK.regaloRojo(grupo(g), 0, 0, 1, 0, { lazo: 1, tapa: 0 })), { piv: [0, 0], k: 1.7 })],
    ['lupa', 1200, 1200, c => pon(c, K.lupa, { piv: [0, 0], x: 190, y: -190, k: 1.1 })], ['corazon', 460, 460, una(K.corazon, 1.8)], ['plato', 900, 900, c => pon(c, K.plato, { piv: [540, 960], x: -540, y: -960, k: .92 })], ['hojaldra', 700, 600, una(K.comida[0], 1.4)], ['natilla', 700, 600, una(K.comida[1], 1.4)], ['manjar-blanco', 600, 600, una(K.comida[2], 1.4)], ['bunuelo', 460, 460, una(K.comida[3], 1.6)], ['medias', 600, 700, una(D.medias, 2.2)], ['coca-de-comida', 700, 600, una(D.coca, 2.2)], ['reloj-de-crispetas', 900, 900, c => reloj(c, 0, 0, 330, 11 + 55 / 60)]];
}
const lienzoA = (w, h) => { const a = nuevo(w, h), c = a.getContext('2d'); c.translate(w / 2, h / 2); return [a, c]; };
