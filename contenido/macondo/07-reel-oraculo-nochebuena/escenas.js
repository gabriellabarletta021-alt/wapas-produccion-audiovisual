/* El oráculo de Macondo. No hay páginas ni láminas: la cámara viaja y cada objeto se vuelve el siguiente. */
let Q;                                                                // tiempos.json
const CREMA = '#FFF4E2', TINTA = '#2A1E44', NOCHE = [[0, '#0D0E2E'], [.3, '#0F1236'], [.5, '#161E52'], [.68, '#222B6E'], [.85, '#2A3380'], [1, '#1A1B4E']];
const parpadea = (t, ...q) => q.some(x => t >= x && t < x + .13), CAJA = m => [-m, -m, 2 * m, 2 * m];
const crispetas = [], cris = (c, i, x, y, r, giro, a = 1) => pon(c, crispetas[i % 6], { piv: [0, 0], x, y, k: r / 40, giro, a });
const K = {};                                                         // capas
const en = (c, x, y, k, giro, f) => { c.save(); c.translate(x, y); if (giro) c.rotate(giro * Math.PI / 180); c.scale(k, k); f(c); c.restore(); };
const script = (txt, x, y, tam, col, caja) => capa(g => { const e = el('text', { x, y, 'text-anchor': 'middle', fill: col, stroke: col, 'stroke-width': 4, style: `font-family:'Pinyon Script';font-size:${tam}px` }, g); e.textContent = txt; }, { caja, extra: fuente.css, mano: 1 });
// la bola mide 160 en la sala y 1130 cuando llena la pantalla
const MUNDO = [-610, -190, 2300, 2300], BX = 262, BY = 1172, BR = 160, LLENA = 1130, MESA = 1262;

/* =============================================================== capas */
async function preparar() {
  // el mundo dentro de la bola: Cali de noche, curva como se ve a través del vidrio
  K.cielo = await capa(g => { MK.cielo(grupo(g, { transform: 'translate(-610 -190)' }), 2300, 2300, { paradas: NOCHE }); MK.estrellas(g, -610, -190, 1690, 1250, 290, 14); el('ellipse', { cx: 540, cy: 1500, rx: 1000, ry: 460, fill: 'url(#calida)', opacity: .7 }, g); }, { caja: MUNDO });
  K.cali = await capa(g => {
    const f = MK.perfil(1460, [[330, 240, 210], [800, 200, 230], [60, 120, 170], [-330, 210, 200], [1330, 230, 220]], 10, 3); MK.relieve(g, f, -610, 1690, 1920, ['#6A4A94', '#8560A8', '#5B3F86']); MK.tresCruces(g, 330, f(330) + 6, .8);
    const r = azar(12); for (let i = 0; i < 46; i++) { const x = entre(r, 0, 1080), y = entre(r, f(x) + 30, 1440); el('circle', { cx: x, cy: y, r: entre(r, 1.6, 3), fill: P.ventana, opacity: entre(r, .5, .95) }, g); }
    [[420, 50, 1350], [474, 42, 1318], [522, 58, 1366], [586, 44, 1334], [640, 54, 1376]].forEach(([x, w, y], i) => MK.edificio(g, x, w, y, 1560, { color: P.ciudad[i % 3], ventanas: { w: 6, h: 8, gx: 5, gy: 7, prop: .6 } }));
    const casa = (x, b, w, h, k, m) => MK.casaColonial(grupo(g, { transform: `translate(${x} ${b}) scale(${k})` }), 0, 0, w, h, { muro: P.muros[m], azar: azar(x + 90) });
    MK.palma(g, 150, 1580, 330, 6, 5); MK.palma(g, 940, 1580, 350, -8, 11); casa(300, 1540, 190, 116, .85, 1); casa(700, 1536, 180, 112, .85, 2); MK.capillaSanAntonio(grupo(g, { transform: 'translate(790 1600) scale(.7)' }), 0, 0); casa(40, 1612, 210, 124, .95, 0); casa(440, 1616, 210, 124, .95, 3); casa(860, 1616, 200, 124, .95, 1); casa(-190, 1610, 200, 124, .95, 2); casa(-400, 1604, 190, 124, .9, 3); casa(1096, 1612, 200, 124, .95, 0); casa(1310, 1604, 190, 124, .9, 1); MK.palma(g, -230, 1590, 340, -7, 9); MK.palma(g, 1290, 1590, 330, 8, 4); el('ellipse', { cx: 540, cy: 1600, rx: 640, ry: 90, fill: 'url(#calida)', opacity: .9 }, g);
    poli(g, [[-610, 1610], [1690, 1610], [1690, 2110], [-610, 2110]], '#3A2A62'); el('ellipse', { cx: 540, cy: 1640, rx: 1000, ry: 90, fill: 'url(#calida)', opacity: .8 }, g);
  }, { caja: MUNDO });
  K.vidrio = await capa(g => MK.reflejosBola(g, 400), { caja: CAJA(410) });
  K.futuro = await script('el futuro…', 540, 1066, 236, P.amarillo, [60, 820, 1000, 380]);
  // la sala del oráculo
  K.muro = await capa(g => {
    el('rect', { x: -90, y: -90, width: 1260, height: 2100, fill: O.azulOsc }, g); const r = azar(5); for (let i = 0; i < 14; i++) el('ellipse', { cx: entre(r, 0, 1080), cy: entre(r, 0, 1250), rx: entre(r, 90, 230), ry: entre(r, 40, 90), fill: O.azul, opacity: .35, filter: 'url(#suave)' }, g);
    el('ellipse', { cx: 560, cy: 960, rx: 700, ry: 620, fill: 'url(#calida)', opacity: .5 }, g);
    const arco = k => `M${250 - k},${1262} L${250 - k},${900} C${250 - k},${690 - k * 1.3} ${790 + k},${690 - k * 1.3} ${790 + k},${900} L${790 + k},${1262} Z`; el('path', { d: arco(34), fill: '#D8B48A' }, g); el('path', { d: arco(24), fill: '#F3DDB8' }, g); el('path', { d: arco(0), fill: 'url(#nocheV)' }, g); el('path', { d: arco(0) }, el('clipPath', { id: 'arcoV' }, g)); const v = grupo(g, { 'clip-path': 'url(#arcoV)' });
    MK.estrellas(v, 250, 730, 790, 1050, 34, 8); MK.luna(v, 330, 850, 26); const f = MK.perfil(1190, [[640, 130, 130], [330, 70, 120]], 5, 13); MK.relieve(v, f, 240, 800, 1262, ['#5B4A90', '#7462A8', '#4E3F80']); MK.tresCruces(v, 690, f(690) + 3, .3); MK.palma(v, 742, 1262, 210, -10, 6); MK.casaColonial(grupo(v, { transform: 'translate(250 1262) scale(.62)' }), 0, 0, 200, 120, { muro: P.muros[1], azar: azar(3) });
    // cortinas moradas recogidas
    [[-1, 0], [1, 1040]].forEach(([s, x]) => { const c = grupo(g, { transform: `translate(${x + (s > 0 ? 40 : 0)} 0) scale(${-s} 1)` }); el('path', { d: 'M-90,632 L236,632 C226,790 176,930 60,1010 C96,1090 104,1180 96,1262 L-90,1262 Z', fill: O.moradoOsc }, c); el('path', { d: 'M-90,632 L150,632 C140,790 110,920 40,1006 C62,1090 66,1180 62,1262 L-90,1262 Z', fill: O.morado }, c); [[40, 20], [96, 34], [186, 52]].forEach(([a, b]) => el('path', { d: `M${a},632 C${a - 6},760 ${b + 20},900 ${b},1000`, stroke: O.moradoNoche, 'stroke-width': 7, fill: 'none', opacity: .45, 'stroke-linecap': 'round' }, c)); el('path', { d: 'M-90,1000 Q20,1040 74,996', stroke: P.amarillo, 'stroke-width': 17, fill: 'none', 'stroke-linecap': 'round' }, c); });
    el('rect', { x: -90, y: 612, width: 1260, height: 26, rx: 10, fill: '#8A5238' }, g); el('rect', { x: -90, y: 614, width: 1260, height: 8, rx: 4, fill: '#B87D4E' }, g);
  });
  K.mesa = await capa(g => {
    poli(g, [[-90, MESA], [1170, MESA], [1170, 1420], [-90, 1420]], '#8C449C'); poli(g, [[-90, MESA], [1170, MESA], [1170, MESA + 9], [-90, MESA + 9]], '#B070C0'); el('ellipse', { cx: 480, cy: 1330, rx: 620, ry: 90, fill: 'url(#calida)', opacity: .8 }, g);
    poli(g, [[-90, 1404], [1170, 1404], [1170, 2010], [-90, 2010]], '#5A2769'); [40, 210, 400, 590, 760, 950, 1090].forEach((x, i) => el('path', { d: `M${x},1410 C${x + 16},1560 ${x - 14},1740 ${x + 6},2010`, stroke: i % 2 ? '#6E3380' : '#451B55', 'stroke-width': 26, fill: 'none', opacity: .55 }, g));
    for (let i = -1; i < 8; i++) { const x = i * 150; el('path', { d: `M${x},1404 Q${x + 75},1500 ${x + 150},1404 Z`, fill: '#7C3A8D' }, g); el('path', { d: `M${x},1408 Q${x + 75},1504 ${x + 150},1408`, stroke: O.oro, 'stroke-width': 9, fill: 'none' }, g); for (let j = 1; j < 8; j++) { const u = j / 8, y = 1408 + 2 * u * (1 - u) * 96; linea(g, [[x + 150 * u, y + 4], [x + 150 * u, y + 26]], j % 2 ? O.oro : O.oroSombra, 5); } }
  });
  K.libro = await capa(g => { el('ellipse', { cx: BX + 6, cy: 1392, rx: 190, ry: 14, fill: '#1C0828', opacity: .4 }, g); vol(MK.libroCerrado(grupo(g), BX, 1386, .98)); vol(MK.baseBola(grupo(g), BX, BY + BR - 4, 1)); }, { mano: 1 });
  K.halo = await capa(g => el('circle', { r: 300, fill: 'url(#calidaFuerte)' }, g), { caja: CAJA(310) }); K.vela = await capa(g => el('circle', { r: 300, fill: 'url(#vela)' }, g), { caja: CAJA(310) });
  K.mano = await capa(g => { const h = grupo(g); el('ellipse', { cx: 0, cy: 0, rx: 27, ry: 23, fill: '#E2BD86' }, h); el('ellipse', { cx: 4, cy: 8, rx: 16, ry: 10, fill: '#C99D62', opacity: .5 }, h); el('ellipse', { cx: -8, cy: -17, rx: 12, ry: 9, fill: '#E2BD86', transform: 'rotate(-35 -8 -17)' }, h); el('ellipse', { cx: -4, cy: -7, rx: 8, ry: 5, fill: '#FFFFFF', opacity: .35 }, h); vol(h); }, { caja: CAJA(60), mano: 1 });      // el mismo mitón del personaje
  K.regalo = await capa(g => vol(MK.regaloRojo(grupo(g), 0, 0, 1)), { caja: CAJA(240), mano: 1 }); K.sombra = await capa(g => el('ellipse', { rx: 150, ry: 18, fill: '#1C0828' }, g), { caja: CAJA(170) });
  // el plato, visto desde arriba, sobre un mantel de barro bordado
  K.mantel = await capa(g => {
    el('rect', { x: -610, y: -190, width: 2300, height: 2300, fill: '#C66A48' }, g); const r = azar(15); for (let i = 0; i < 14; i++) el('ellipse', { cx: entre(r, 0, 1080), cy: entre(r, 0, 1920), rx: entre(r, 100, 260), ry: entre(r, 60, 130), fill: i % 2 ? '#B85C3E' : '#D27B55', opacity: .4, filter: 'url(#suave)' }, g); el('circle', { cx: 540, cy: 960, r: 900, fill: 'url(#calida)', opacity: .6 }, g);
    [172, 1700].forEach(y => { [0, 46].forEach(d => linea(g, [[-610, y + d], [1690, y + d]], CREMA, 5, { opacity: .85, 'stroke-dasharray': '16 13' })); for (let x = -592; x < 1690; x += 92) { poli(g, [[x, y + 23], [x + 15, y + 9], [x + 30, y + 23], [x + 15, y + 37]], P.amarillo); el('circle', { cx: x + 61, cy: y + 23, r: 6, fill: CREMA }, g); } });
  }, { caja: MUNDO });
  K.plato = await capa(g => MK.platoArriba(g, 540, 960, 462));
  const com = async f => capa(g => vol(f(grupo(g))), { caja: CAJA(230), mano: 1 });
  K.comida = [await com(g => MK.hojaldra(g, 0, 0, 1.75, 8, 3)), await com(g => MK.natilla(g, 0, 0, 1.6, -9, 2)), await com(g => MK.manjar(g, 0, 0, 1.45)), await com(g => MK.bunuelo(g, 0, 0, 116, 0, 1)), await com(g => MK.hojaldra(g, 0, 0, 1.45, 70, 6)), await com(g => MK.natilla(g, 0, 0, 1.4, 14, 7)), await com(g => MK.bunuelo(g, 0, 0, 122, 50, 4)), await com(g => MK.bunuelo(g, 0, 0, 114, -40, 9))];
  K.bunuelo = await com(g => MK.bunuelo(g, 0, 0, 118, 12, 12)); K.sombraC = await capa(g => el('circle', { r: 110, fill: '#5B2A28', filter: 'url(#suave)' }, g), { caja: CAJA(150) });
  // la investigación
  K.oscuro = await capa(g => { el('rect', { x: -90, y: -90, width: 1260, height: 2100, fill: '#141A4A' }, g); const r = azar(25); for (let i = 0; i < 16; i++) el('ellipse', { cx: entre(r, 0, 1080), cy: entre(r, 0, 1920), rx: entre(r, 100, 260), ry: entre(r, 60, 130), fill: i % 2 ? '#1D2560' : '#0F1236', opacity: .5, filter: 'url(#suave)' }, g); });
  K.lupa = await capa(g => vol(MK.lupa(grupo(g), 220)), { caja: [-640, -300, 1000, 1000], mano: 1 }); K.corazon = await capa(g => vol(MK.corazon(grupo(g), 0, 0, 1)), { caja: CAJA(120), mano: 1 });
  K.flI = await capa(g => vol(MK.buganvilia(grupo(g), [[-30, 1960, 84], [0, 1790, 90], [-10, 1640, 66], [20, 1530, 30]], 78, 21, { tam: 1.05 }))); K.flD = await capa(g => vol(MK.buganvilia(grupo(g), [[1110, 1960, 84], [1080, 1790, 90], [1092, 1640, 66], [1060, 1530, 30]], 78, 37, { tam: 1.05 })));
  // la bolsa
  K.oro = await capa(g => { el('rect', { x: -90, y: -90, width: 1260, height: 2100, fill: '#FFC93C' }, g); const r = azar(8); for (let i = 0; i < 14; i++) el('ellipse', { cx: entre(r, 0, 1080), cy: entre(r, 0, 1920), rx: entre(r, 100, 250), ry: entre(r, 50, 110), fill: '#FFD968', opacity: .5, filter: 'url(#suave)' }, g); el('ellipse', { cx: 540, cy: 880, rx: 620, ry: 560, fill: '#FFE9A8', opacity: .6, filter: 'url(#suave)' }, g); });
  K.emp = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = '../05-carrusel-diccionario-navidad/assets/empaque-dulces-y-saladas.png'; });
  K.noche2 = await capa(g => { MK.cielo(grupo(g, { transform: 'translate(-90 -90)' }), 1260, 2100, { paradas: NOCHE }); MK.estrellas(g, -90, -90, 1170, 1900, 90, 31); });
  // la última
  K.pie = await capa(g => { const e = el('text', { x: 0, y: 0, 'text-anchor': 'middle', fill: TINTA, style: `font-family:Fraunces;font-size:88px;font-weight:640;letter-spacing:-.035em;font-variation-settings:'opsz' 144,'SOFT' 100,'WONK' 1` }, g); e.textContent = 'Nochebuena'; }, { caja: [-340, -110, 680, 160], extra: fuente.css });
  K.noche = await script('esta noche?', 540, 560, 232, P.amarillo, [20, 330, 1040, 330]);
  K.visiones = []; for (const f of [g => MK.medias(g, 0, 0, 1.2), g => { MK.platoArriba(g, 0, 0, 125); MK.natilla(g, 14, 22, .7, -8, 2); MK.bunuelo(g, -40, -30, 44, 0, 1); MK.bunuelo(g, 44, -44, 42, 40, 5); }, g => MK.coca(g, 0, 10, 1.15), g => MK.corazon(g, 0, 0, 1.25), g => MK.relojBolsillo(g, 0, 26, 104, 11.92)]) K.visiones.push(await capa(g => vol(f(grupo(g)) || g.lastChild), { caja: CAJA(200), mano: 1 }));
  const i = new Image(); i.src = '../kit-ilustracion/marca/macondo-tropical-foods.png'; await i.decode(); K.logo = await createImageBitmap(i, { resizeWidth: 480, resizeQuality: 'high' });
}

/* =============================================================== piezas */
// 1:1 = lo que se ve cuando la bola llena la pantalla. En la sala, lo mismo a escala dentro del vidrio
function bola(c, x, y, R, dentro, t, brillo = 1) {
  c.save(); c.beginPath(); c.arc(x, y, R, 0, 7); c.clip(); const k = R / LLENA; c.translate(x, y); c.scale(k, k); c.translate(-540, -960); dentro(c); c.restore();
  if (brillo > .01) pon(c, K.vidrio, { piv: [0, 0], x, y, k: R / 400, a: brillo });
}
function cali(c, t, u) {                                              // u = segundos desde que cae la estrella
  pon(c, K.cielo); pon(c, K.cali, { y: vaiven(t, 1, .11) * 5 });
  const k = tramo(u, .02, .62); if (k > 0 && k < 1) { const x = mez(1010, 130, sale(k)), y = mez(300, 560, sale(k)), L = 420 * Math.sin(k * Math.PI), g = c.createLinearGradient(x, y, x + L, y - L * .3); g.addColorStop(0, 'rgba(255,233,168,.95)'); g.addColorStop(1, 'rgba(255,233,168,0)'); c.strokeStyle = g; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + L, y - L * .3); c.stroke(); estrella(c, x, y, 46, 1, t * 3); }
}
function humo(c, t, col = ['#3A2A78', '#6B45A8', '#A884D8']) {        // la niebla de la bola: tres cintas que giran
  c.fillStyle = col[0]; c.fillRect(-700, -300, 2500, 2600); c.lineCap = 'round';
  for (let j = 0; j < 5; j++) { c.strokeStyle = col[1 + j % 2]; c.globalAlpha = .38; c.lineWidth = 200 - j * 26; c.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * 4.4 + j * 1.27 + t * (.5 + j * .08), r = 200 + j * 170 + Math.sin(i * .3 + t + j) * 60; const X = 540 + Math.cos(a) * r, Y = 960 + Math.sin(a) * r * .82; i ? c.lineTo(X, Y) : c.moveTo(X, Y); } c.stroke(); } c.globalAlpha = 1;
}
// reloj de crispetas: doce crispetas son las horas
function reloj(c, x, y, R, h, o = {}) {
  en(c, x, y, R / 380, 0, c => {
    if (o.cara !== 0) { c.globalAlpha = o.cara ?? 1; c.fillStyle = O.oroSombra; c.beginPath(); c.arc(6, 9, 474, 0, 7); c.fill(); c.fillStyle = O.oro; c.beginPath(); c.arc(0, 0, 472, 0, 7); c.fill(); c.fillStyle = '#0F1236'; c.beginPath(); c.arc(0, 0, 446, 0, 7); c.fill(); c.fillStyle = '#1A2260'; c.beginPath(); c.arc(-6, -8, 430, 0, 7); c.fill(); c.globalAlpha = 1; }
    if (o.horas !== 0) for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832 - 1.5708; cris(c, i, Math.cos(a) * 356, Math.sin(a) * 356, i % 3 ? 44 : 60, i * 47); }
    const m = o.manos ?? 1; if (m > 0) { const mano = (a, L, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(-Math.cos(a) * 34, -Math.sin(a) * 34); c.lineTo(Math.cos(a) * L * m, Math.sin(a) * L * m); c.stroke(); }; const ah = h / 12 * 6.2832 - 1.5708, am = (h % 1) * 6.2832 - 1.5708; mano(ah, 190, 32, P.amarillo); mano(am, 280, 20, CREMA); c.fillStyle = O.oro; c.beginPath(); c.arc(0, 0, 25, 0, 7); c.fill(); }
  });
}
const REL = [884, 772, 92];
// la adivina: la de gorra morada, con turbante. (cx) corre el cuerpo, (y) entre los pies
const adivina = (c, o, m = {}) => pandilla(c, 540 + (m.x || 0), 1426, 1.3, { turbante: true, brazos: ['abajo', 'abajo'], ...o }, { ...m, recorte: [-420, -900, 840, 900 - (1426 - MESA) + 2] });
const TIRA = [[-34, 30], [-66, 14]];                                   // la mano que va por la cinta
async function regalo(c, t, x, y, k, giro, m) { pon(c, K.sombra, { piv: [0, 0], x, y: y + 128 * k, k, a: .4 }); if (m) await vivo(c, CAJA(240), g => vol(MK.regaloRojo(grupo(g), 0, 0, 1, 0, m)), { piv: [0, 0], x, y, k, giro }); else pon(c, K.regalo, { piv: [0, 0], x, y, k, giro }); }

/* la sala completa. o: cara, mov (de la adivina), brazo, lazo, hora, dentro (de la bola), reg [giro] */
async function sala(c, t, o) {
  pon(c, K.muro); guirnalda(c, [[-100, 650], [250, 668], [760, 668], [1180, 650]], [60, 70, 70], t); if (o.reloj !== 0) reloj(c, ...REL, o.hora ?? 9.2);
  await adivina(c, { ...o.cara, brazos: [o.izq || 'abajo', mezclaPose('abajo', TIRA, o.brazo || 0)] }, o.mov);
  pon(c, K.mesa); await regalo(c, t, 842, 1262, .98, 3 + (o.reg || 0), o.lazo || o.tapa ? { lazo: o.lazo, tapa: o.tapa } : null);
  if (o.brazo > .03) { const x = mez(716, 806, o.brazo) + (o.tiron || 0), y = mez(1292, 1152, o.brazo); c.save(); c.beginPath(); c.rect(0, 0, W, MESA + 2); c.clip(); c.lineCap = 'round'; [['#E2BD86', 29, 0], ['#C99D62', 10, 7]].forEach(([col, w, d]) => { c.strokeStyle = col; c.lineWidth = w; c.globalAlpha = d ? .6 : 1; c.beginPath(); c.moveTo(676 + d, 1172 + d); c.quadraticCurveTo(mez(712, 742, o.brazo) + d, mez(1210, 1092, o.brazo) + d, x - 6, y + d); c.stroke(); }); c.globalAlpha = 1; pon(c, K.mano, { piv: [0, 0], x, y, k: 1.25, giro: 24 }); c.restore(); }
  pon(c, K.halo, { piv: [0, 0], x: BX, y: BY, k: 1.05, a: .35 + .1 * Math.sin(t * 2.4), modo: 'screen' }); pon(c, K.libro); if (o.bola) bola(c, BX, BY, BR, c => humo(c, t), t);
}
const irA = (c, foco, px, s) => { c.translate(...px); c.scale(s, s); c.translate(-foco[0], -foco[1]); };      // el punto «foco» del dibujo cae en «px» de la pantalla, a escala s
const mezG = (a, b, k) => a * Math.pow(b / a, k);

/* =============================================================== 1 · dentro de la bola, y la cámara sale (o vuelve a entrar) */
async function apertura(c, t) {                                       // t = 0 … Q.entra + .75
  const k = suave(tramo(t, Q.sale, Q.sale + .78)), z = Math.pow(tramo(t, Q.entra, Q.entra + .72), 1.7);
  const R = z ? mezG(BR, LLENA, z) : mezG(LLENA, BR, 1 - Math.pow(1 - k, 1.6)), v = Math.log(R / BR) / Math.log(LLENA / BR), px = [mez(BX, 540, v), mez(BY, 960, v)], s = R / BR;
  if (R < LLENA - 1) {
    const m = t - Q.mano, mi = t - Q.mira, l = t - Q.sale - .5, br = suave(tramo(m, 0, .3)) * (1 - suave(tramo(mi, .28, .42)));
    // «no hace falta tener poderes»: nos mira, sube la ceja… y se le va la mano para el regalo
    const mira = m < 0 ? [0, 0] : mi < 0 ? [1.7 * suave(tramo(m, .02, .14)), .9 * suave(tramo(m, .02, .14))] : [1.7 - 1.7 * suave(tramo(mi, 0, .1)), .9 - .9 * suave(tramo(mi, 0, .1))];
    c.save(); irA(c, [BX, BY], px, s); await sala(c, t, { hora: 9.35, brazo: br, tiron: m > .24 && mi < 0 ? Math.sin(m * 40) * 3 : 0, reg: m > .24 && mi < .1 ? Math.sin(m * 40) * .8 : 0, cara: { expresion: 'feliz', ojos: 'abierto', boca: mi > 0 ? 'cerrada' : m > 0 ? 'cerrada' : 'ladeada', mira, ceja: m < 0 ? resorte(l - .25, 2, 7) : mi > 0 ? 1 : 0, parpado: parpadea(l, .1) || parpadea(mi, .16) }, mov: { giro: 2.4 * br + vaiven(t, 3, .3) * .8, ky: 1 + vaiven(t, 2, .5) * .008 } }); c.restore();
    if (z < .5) { c.save(); c.globalAlpha = 1 - tramo(z, .1, .5); textos(c, 1, t); c.restore(); }
  }
  const niebla = tramo(t, Q.sale + .25, Q.sale + .75) * (1 - tramo(z, .25, .8)), plato = t >= Q.entra;
  const dentro = c => { if (plato) platoEscena(c, t); else cali(c, t, t); if (niebla > 0) { c.save(); c.globalAlpha = niebla; humo(c, t); c.restore(); } };
  bola(c, ...px, R, dentro, t, plato ? 1 - tramo(z, .55, 1) : 1);
  if (v > .02 && !plato) { c.save(); c.globalAlpha = 1 - tramo(k, 0, .22); irA(c, [540, 960], [mez(540, px[0], .6), mez(960, px[1], .6)], .7 + .3 * R / LLENA); textos(c, 0, t); const L = LINEA('01-narrador').palabras.find(p => limpia(p[0]) === 'futuro'); trazado(c, K.futuro, suave(tramo(t, L[1] - .2, L[1] + .32))); c.restore(); }
}

/* =============================================================== 2 · el plato */
const PUESTO = [[-190, -130, 6], [150, -170, 0], [-190, 180, 0], [205, 40, 0], [70, 205, 0], [-20, -10, 0], [-90, 80, 0], [110, -40, 0]], TOPE = [28, 30];
function platoEscena(c, t) {
  pon(c, K.mantel); pon(c, K.plato); textos(c, 2, t);
  const tiem = Q.caen.reduce((a, b) => a + pendulo(t - b, 1.1, 7, 9), 0) + pendulo(t - Q.ultimo, 2.2, 6, 7); c.save(); irA(c, [540, 960], [540, 960 + tiem * 2], 1);
  Q.caen.forEach((q, i) => { const u = t - q + .2; if (u <= 0) return; const k = entra(tramo(u, 0, .2)), [x, y, g] = PUESTO[i], s = mez(2.3, 1, k) + pendulo(u - .2, .07, 4, 9); pon(c, K.sombraC, { piv: [0, 0], x: 540 + x + 12 + (1 - k) * 90, y: 960 + y + 18 + (1 - k) * 120, k: s * 1.1, a: .34 * k }); pon(c, K.comida[i], { piv: [0, 0], x: 540 + x, y: 960 + y - (1 - k) * 160, k: s, giro: g + (1 - k) * (i % 2 ? 40 : -40), a: tramo(u, 0, .05) }); });
  // «y otro»: el último baja despacito, como si nadie lo viera
  const u = t - Q.ultimo + .42; if (u > 0) { const k = suave(tramo(u, 0, .42)), x = 540 + TOPE[0], y = 960 + TOPE[1]; pon(c, K.sombraC, { piv: [0, 0], x: x + 14 + (1 - k) * 60, y: y + 20 + (1 - k) * 90, k: 1.1, a: .4 * k }); pon(c, K.bunuelo, { piv: [0, 0], x, y: y - (1 - k) * 430, k: mez(1.7, 1, k) + pendulo(u - .42, .06, 3, 7), giro: pendulo(u - .42, 7, 2, 4), a: tramo(u, 0, .06) }); }
  c.restore();
}

/* =============================================================== 3 · la lupa busca */
const caminoLupa = [[0, 540, 960], [.3, 300, 690], [.62, 760, 1040], [.86, 330, 1060], [1, 640, 1010]], escondites = [[0, 770, 655], [.27, 770, 655], [.36, 250, 1165], [.66, 250, 1165], [.76, 640, 1010], [1, 640, 1010]];
const ruta = (L, k) => { const i = Math.max(0, L.findLastIndex(p => k >= p[0])), a = L[i], b = L[i + 1] || a, u = b === a ? 0 : suave((k - a[0]) / (b[0] - a[0])); return [mez(a[1], b[1], u), mez(a[2], b[2], u)]; };
function lupaEscena(c, t) {
  const k = tramo(t, Q.lupa + .05, Q.halla), [lx, ly] = ruta(caminoLupa, k), [hx, hy] = ruta(escondites, k), h = t - Q.halla, R = 220, va = t - Q.pop;
  const letras = (c, luz) => TEXTO.filter(p => p.e === 3).forEach((p, i) => pon(c, luz ? p.cp : p.oscura, { a: 1 }));
  const cor = (c, s = 1) => { const asoma = Math.abs(((k * 100) % 7) - 3.5) * .4; pon(c, K.corazon, { piv: [0, 0], x: hx, y: hy + asoma, k: s, giro: h > 0 ? pendulo(h, 9, 5, 5) : Math.sin(t * 9) * 5 }); };
  pon(c, K.oscuro); pon(c, K.flI, { piv: [0, 1960], giro: vaiven(t, 5, .28) * .7 }); pon(c, K.flD, { piv: [1090, 1960], giro: vaiven(t, 8, .26) * .7 });
  if (h < 0) cor(c, .62); letras(c, 0);
  TEXTO.filter(p => p.e === 3).forEach((p, i) => { const u = tramo(t, p.t, p.t + .12); if (u > 0) pon(c, p.cp, { a: u, piv: [p.x + p.w / 2, p.y - p.tam * .3], k: 1 + pendulo(t - p.t, .05, 3, 8) }); });      // se prenden cuando la tía pregunta
  c.save(); c.beginPath(); c.arc(lx, ly, R, 0, 7); c.clip(); irA(c, [lx, ly], [lx, ly], 1.3); pon(c, K.oscuro); c.fillStyle = 'rgba(140,68,156,.5)'; c.fillRect(-200, -200, 1500, 2400); if (h < 0) cor(c, .62); letras(c, 1); if (h >= 0) cor(c, 1.15 * (.8 + .2 * resorte(h, 2.4, 6)) * (va > -.12 ? 1 + .25 * tramo(va, -.12, 0) : 1)); c.restore();
  pon(c, K.lupa, { piv: [0, 0], x: lx, y: ly, giro: (lx - 540) * .012 });
}

/* =============================================================== 4 · la bolsa: «que yo no quiero» */
const EW = 446, EH = EW * 1353 / 816, BOCA = [...[[-118, 34], [-62, 40], [-4, 38], [54, 41], [108, 32]].map(([x, r], i) => [x, -EH / 2 - 28 - (i % 2) * 12, r]), ...[[-190, 24], [-148, 36], [-98, 43], [-44, 40], [12, 44], [68, 40], [120, 42], [170, 33]].map(([x, r], i) => [x, -EH / 2 + 22 - (i % 2) * 8 - Math.abs(x) * .05, r])];
let quieto = null;
const BC = [540, 925], RC = [540, 1080, 340];                         // centro de la bolsa; centro y radio del reloj
function bolsaEscena(c, t) {
  const u = t - Q.pop, v = t - Q.todas, ir = tramo(t, Q.reloj - .42, Q.reloj + .12), sube = resorte(u - .1, 1.6, 6), baja = entra(tramo(t, Q.reloj - .5, Q.reloj + .02));
  pon(c, K.oro); if (ir > 0) { c.save(); c.beginPath(); c.arc(...RC.slice(0, 2), 1500 * Math.pow(ir, 1.5), 0, 7); c.clip(); pon(c, K.noche2); c.restore(); }
  if (ir < .6) { c.save(); c.globalAlpha = 1 - tramo(ir, 0, .5); textos(c, 4, t); c.restore(); }
  const vib = v > -.05 && v < .7 ? Math.sin(v * 70) * 2.2 : 0, x = BC[0] + vib, y = mez(2300, BC[1], sube) + baja * 1500, gi = -4 + pendulo(u - .3, 4, 1.4, 4) + pendulo(t - Q.una, 1.6, 4, 6) + vib * .3;
  if (baja < 1) {
    c.save(); c.translate(x, y); c.rotate(gi * Math.PI / 180);
    BOCA.forEach(([a, b, r], i) => { const s = v - i * .035; if (s < 0) cris(c, i, a, b - Math.max(0, pendulo(t - Q.una, 10, 3, 6)), r, i * 67); });
    c.shadowColor = 'rgba(120,60,10,.42)'; c.shadowBlur = 34; c.shadowOffsetX = 12; c.shadowOffsetY = 20; c.imageSmoothingQuality = 'high'; c.drawImage(K.emp, -EW / 2, -EH / 2, EW, EH);
    const M = c.getTransform(); K.verBolsa = M; quieto = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const p = M.transformPoint({ x: a * EW / 2, y: b * EH / 2 }); return [p.x, p.y]; }); c.restore();
  }
  c.save(); if (quieto) { const M = c.getTransform(); c.resetTransform(); c.beginPath(); c.rect(0, 0, W, H); quieto.forEach(([X, Y], i) => i ? c.lineTo(X, Y) : c.moveTo(X, Y)); c.closePath(); c.clip('evenodd'); c.setTransform(M); }      // ninguna crispeta tapa el empaque
  // el corazón estalló en crispeta y cae en la bolsa
  if (u < .5) { const k = tramo(u, .12, .5), s = resorte(u, 2.6, 7); cris(c, 0, mez(640, 552, k), mez(1010, 520, k) - Math.sin(k * Math.PI) * 330, mez(92, 42, k) * (.6 + .4 * s), u * 500); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28, d = 70 + 190 * sale(tramo(u, 0, .4)); estrella(c, 640 + Math.cos(a) * d, 1010 + Math.sin(a) * d, 22 * (1 - tramo(u, .1, .42)), 1, u * 4 + i); } }
  // una. solo una.
  const w = t - Q.una, my = t - Q.muerde; if (w > 0) { const k = sale(tramo(w, 0, .26)), X = 540, Y = mez(560, 470, k) + vaiven(t, 1, .5) * 2; if (my < 0) cris(c, 5, X + 210 * k, Y - 26 * k, 34 + 18 * k, 20 + 120 * k); else for (let i = 0; i < 9; i++) { const a = i * 2.4, uu = my, q = 1 - tramo(uu, .25, .5); if (q > 0) { c.save(); c.globalAlpha = q; c.translate(X + 210 + Math.cos(a) * (40 + 240 * uu), Y - 26 + Math.sin(a) * (30 + 160 * uu) + 900 * uu * uu); c.rotate(a + uu * 9); c.fillStyle = ['#FFF4DC', '#D8A860', '#B9803C'][i % 3]; c.beginPath(); c.ellipse(0, 0, 11, 7, 0, 0, 7); c.fill(); c.restore(); } } }
  c.restore();
  // …y se van todas: remolino que se ordena en las doce horas
  if (v > 0) for (let i = 0; i < 24; i++) { const s = tramo(v, (i % 12) * .02, .78 + (i % 12) * .012); if (s <= 0) continue; const hora = i < 12, a1 = (i % 12) / 12 * 6.2832 - 1.5708, a = a1 - (1 - sale(s)) * (hora ? 7.6 : 5) + (hora ? 0 : .26), rr = hora ? mez(120, 356 * RC[2] / 380, sale(s)) + Math.sin(s * Math.PI) * 170 : 120 + 1300 * s * s, cx = mez(540, RC[0], s), cy = mez(560, RC[1], suave(s)), R0 = (i % 3 ? 44 : 60) * RC[2] / 380; if (!hora && s >= 1) continue; if (hora && t > Q.reloj + .16) continue;
    c.save(); if (quieto && baja < 1 && s < .55) { c.beginPath(); c.rect(0, 0, W, H); quieto.forEach(([X, Y], j) => j ? c.lineTo(X, Y) : c.moveTo(X, Y)); c.closePath(); c.clip('evenodd'); } cris(c, i, cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * mez(.5, 1, s), hora ? mez(34, R0, s) : 36 + 40 * s, mez(900, (i % 12) * 47, sale(s))); c.restore(); }
}

/* =============================================================== 5 · faltando cinco, la foto */
const horaEn = t => { const L = LINEA('06-narrador'), p = L.palabras.find(q => limpia(q[0]) === 'cinco')[1]; return mez(7.1, 11 + 55 / 60, sale(tramo(t, Q.reloj - .05, p + .5))) + Math.max(0, t - p - .5) * .002; };
async function doce(c, t, o = {}) {
  const k = 1 - Math.pow(1 - tramo(t, Q.cuarto, Q.cuarto + .75), 2.2), s0 = RC[2] / REL[2], s = mezG(s0, 1, k), v = Math.log(s) / Math.log(s0), px = [mez(REL[0], RC[0], v), mez(REL[1], RC[1], v)], g = t - Q.grito, a = t - Q.tira, ab = t - Q.abre, po = t - Q.posa, g2 = t - Q.golpe2;
  c.save(); irA(c, [REL[0], REL[1]], px, s);
  if (k > 0) {
    // nadie mira… suelta la cinta, asoma la luz; el grito la congela: primero los ojos, después resignación
    const q = suave(tramo(a, -.2, .1)), des = g < 0 ? suave(tramo(a, .05, .55)) : 1, tapa = g < 0 ? .6 * suave(tramo(ab, .05, .4)) : .6 * (1 - suave(tramo(g, .02, .12))), pr = suave(tramo(po, 0, .22));
    let cara; if (o.foto) cara = { expresion: 'feliz', parpado: true, boca: 'sonrisa' };
    else if (g < 0) cara = { expresion: 'feliz', ojos: 'abierto', boca: ab > .1 ? 'sonrisa' : 'cerrada', mira: a < -.12 ? [-1.7, 0] : [1.7, .9], ceja: ab > .1 ? .6 : 0, parpado: parpadea(a, -.1) };
    else if (po < 0) cara = { expresion: 'feliz', ojos: g < .3 ? 'sorpresa' : 'abierto', boca: g < .3 ? 'o' : 'cerrada', mira: g < .3 ? [.5, .2] : g2 < .2 ? [-1.6, -.4] : [0, 0], ceja: g > .3 ? .5 : 0, parpado: parpadea(g2, .42) };
    else cara = { expresion: 'feliz', ojos: 'abierto', boca: po > .16 ? 'sonrisa' : 'cerrada', mira: [0, 0], ceja: 0, parpado: false };
    if (k > .02 || o.foto) await sala(c, t, { reloj: 0, bola: 1, hora: 11.92, cara, brazo: q * (1 - pr), tiron: g < 0 ? 16 * des : 16, lazo: des, tapa, reg: g < 0 ? Math.sin(a * 34) * .5 * tramo(a, 0, .1) : 0, izq: mezclaPose('abajo', 'cintura', pr), mov: { giro: 3 * q * (1 - pr) - 2 * pr + (g > 0 ? pendulo(g, 2, 5, 9) : 0), ky: 1 + (g > 0 ? pendulo(g, .035, 3, 8) : 0) } });
    if (k < .5) { c.save(); c.globalAlpha = 1 - tramo(k, 0, .3); c.setTransform(1, 0, 0, 1, 0, 0); pon(c, K.noche2); c.restore(); }
  } else { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); pon(c, K.noche2); c.restore(); }
  if (!o.foto || 1) reloj(c, ...REL, horaEn(t), { cara: tramo(t, Q.reloj - .05, Q.reloj + .25), manos: resorte(t - Q.reloj + .05, 1.8, 6) });
  c.restore();
  if (o.foto) return;
  if (g < 0) { c.save(); c.globalAlpha = 1 - tramo(t, Q.tira - .02, Q.tira + .16); textos(c, 5, t); c.restore(); }
  else TEXTO.filter(p => p.e === 6).forEach(p => { const u = t - Q[p.cuando]; if (u < 0) return; const s = 1 + .5 * Math.exp(-u * 17) - (u < .3 ? 0 : 0); pon(c, p.cp, { piv: [540, 470], k: s, a: tramo(u, -.03, .03), giro: (p.cuando === 'grito' ? -2.2 : 1.2), x: Math.sin(u * 60) * 6 * Math.exp(-u * 9) }); });
}

/* =============================================================== 6 · la foto cae y la bola te mira a ti */
const FC = [540, 1010, 1080, 1180];                                   // recorte de la sala que salió en la foto
let fotoCapa;
async function revelar() { const a = nuevo(), c = a.getContext('2d'), T0 = T; T = Q.flash; await doce(c, Q.flash, { foto: 1 }); acabado(c, null); T = T0; fotoCapa = nuevo(700, 700); fotoCapa.getContext('2d').drawImage(a, 90, 640, 900, 900, 0, 0, 700, 700); }
async function final(c, t) {
  const f = t - Q.flash, n = t - Q.cae, z = Math.pow(tramo(t, Q.zoom, Q.duracion), 1.6), hs = t - Q.historias, lo = t - Q.logo, B = [540, 1165], r0 = 236, acer = resorte(t - LINEA('08-narrador').t, 1.4, 5.5), R = z ? mezG(r0, LLENA, z) : r0 * (.82 + .18 * acer), px = [540, mez(B[1], 960, z)];
  c.save(); if (z) irA(c, B, px, mezG(1, LLENA / r0, z));
  pon(c, K.muro, { piv: [540, 1262], k: 1.12, y: 100 });
  // sigue sin abrir el regalo. mira la foto, y después a ti
  const m2 = suave(tramo(t, LINEA('08-narrador').t - .05, LINEA('08-narrador').t + .1));
  await pandilla(c, 540, 1128, 1.16, { turbante: true, expresion: 'feliz', ojos: 'abierto', boca: m2 > .5 ? 'ladeada' : 'cerrada', mira: [1.7 * (1 - m2), 1 - m2], ceja: resorte(t - LINEA('08-narrador').t - .5, 2, 7), parpado: parpadea(t, LINEA('08-narrador').t - .1, Q.historias + .5), brazos: [[[-38, 30], [-6, 84]], [[-38, 30], [-6, 84]]] }, { giro: vaiven(t, 3, .3) * .8 });
  c.save(); c.translate(0, 56); pon(c, K.mesa); c.restore(); await regalo(c, t, 150, 1330, .82, -4, { lazo: 1, tapa: 0 });
  pon(c, K.halo, { piv: [0, 0], x: B[0], y: B[1], k: 1.35, a: .5 + .12 * Math.sin(t * 3), modo: 'screen' });
  await vivo(c, CAJA(260), g => vol(MK.baseBola(grupo(g), 0, 0, 1.45)), { piv: [0, 0], x: 540, y: B[1] + r0 - 6 }); c.restore();
  // dentro: lo que podría pasar esta noche, y al final, quién lo pregunta
  bola(c, ...px, R, c => {
    if (z > 0) { cali(c, t - Q.duracion, t - Q.duracion); textos(c, 0, t - Q.duracion); } const h = 1 - tramo(z, .04, .3); if (h > 0) { c.save(); c.globalAlpha = h; humo(c, t); const q = LLENA / r0;
      if (lo < 0 || lo < .1) { const u = (t - Q.flash - .35) * 4.6, i = Math.max(0, Math.floor(u)), d = u - i; if (u > 0) pon(c, K.visiones[i % 5], { piv: [0, 0], x: 540, y: 960, k: q * 1.02 * (.86 + .14 * resorte(d / 4.6, 3, 12)), a: Math.min(1, d * 5) * (1 - tramo(lo, 0, .1)), giro: (i % 2 ? 5 : -5) * (1 - d * .5) }); }
      else { const e = c.createRadialGradient(540, 960, 0, 540, 960, 1130); e.addColorStop(0, '#FFF8EA'); e.addColorStop(.72, '#FFF1DA'); e.addColorStop(1, '#E9CDA0'); c.globalAlpha = h * tramo(lo, .1, .28); c.fillStyle = e; c.fillRect(-700, -300, 2500, 2600); } c.restore(); }
  }, t, 1);
  K.verLogo = z < .3 && lo > .1 ? { x: px[0], y: px[1], k: resorte(lo - .1, 1.8, 7) * R / r0, a: 1 - tramo(z, .02, .2) } : null;
  if (!z || z < .4) { c.save(); c.globalAlpha = 1 - tramo(z, 0, .3);
    [[388, -1], [692, 1]].forEach(([x, l]) => { c.save(); c.translate(x, 990); c.scale(-l, 1); pon(c, K.mano, { piv: [0, 0], x: 0, y: 0, k: 1.12, giro: 40 }); c.restore(); });
    if (hs > 0) etiqueta(c, 'Descúbrelo en nuestras historias', 540, 1492, resorte(hs, 2, 7)); 
    textos(c, 7, t); const L = LINEA('08-narrador').palabras.find(p => limpia(p[0]) === 'esta'); trazado(c, K.noche, suave(tramo(t, L[1] - .08, L[1] + .4))); c.restore(); }
  if (n > -.4 && fotoCapa && z < .5) { const k = suave(tramo(n, 0, .4)), as = n > .4 ? pendulo(n - .4, 1.6, 4, 9) : 0, s = mez(1.543, .3, k), x = mez(540, 912, k), y = mez(960, 1290, k) - Math.sin(k * Math.PI) * 60;      // instantánea: ella salió con los ojos cerrados
    en(c, x, y, s, mez(0, 9, k) + as, c => { c.globalAlpha = 1 - tramo(z, 0, .3); c.shadowColor = 'rgba(20,8,40,.45)'; c.shadowBlur = 40; c.shadowOffsetY = 18; c.fillStyle = '#FFFDF7'; c.beginPath(); c.roundRect(-392, -400, 784, 900, 12); c.fill(); c.shadowColor = 'transparent'; c.fillStyle = '#EBDCC2'; c.fillRect(-392, 484, 784, 14); c.drawImage(fotoCapa, -350, -358, 700, 700); pon(c, K.pie, { piv: [0, 0], x: 0, y: 444 }); }); }
  if (f < .5) { c.fillStyle = `rgba(255,252,240,${Math.exp(-f * 8) * .97})`; c.fillRect(0, 0, W, H); }
}
function etiqueta(c, s, x, y, r) { c.save(); c.font = "620 49px 'DM Sans'"; const an = c.measureText(s).width / 2 + 34; c.translate(x, y + (1 - r) * 30); c.rotate(-.008); c.globalAlpha *= lim(r * 1.5); c.shadowColor = 'rgba(20,8,40,.4)'; c.shadowBlur = 18; c.shadowOffsetY = 8; c.fillStyle = P.amarillo; c.beginPath(); c.moveTo(-an, -43); c.lineTo(an + 5, -45); c.lineTo(an - 3, -13); c.lineTo(an + 6, 13); c.lineTo(an, 42); c.lineTo(-an - 5, 44); c.lineTo(-an + 3, 15); c.lineTo(-an - 6, -11); c.closePath(); c.fill(); c.shadowColor = 'transparent'; c.fillStyle = TINTA; c.textAlign = 'center'; c.fillText(s, 0, 17); c.restore(); }

/* =============================================================== fotograma completo */
const A = nuevo();
window.dibujar = async t => {
  T = t; quieto = null; K.verLogo = K.verBolsa = null; const c = A.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.fillStyle = '#0F1236'; c.fillRect(0, 0, W, H); c.save(); let claro = false;
  const zl = Q.lupa;
  if (t < Q.entra + .72) await apertura(c, t);
  else if (t < zl) {                                                  // el último buñuelo se acerca hasta volverse el aro de la lupa
    const k = Math.pow(tramo(t, Q.ultimo + .2, zl), 2), s = mez(1, 220 * 1.06 / 118, k); irA(c, [540 + TOPE[0], 960 + TOPE[1]], [mez(540 + TOPE[0], 540, k), mez(960 + TOPE[1], 960, k)], s); platoEscena(c, t); claro = true; }
  else if (t < Q.pop) { lupaEscena(c, t); const u = tramo(t, zl, zl + .16); if (u < 1) { c.save(); c.beginPath(); c.arc(540, 960, 222, 0, 7); c.clip(); pon(c, K.bunuelo, { piv: [0, 0], x: 540, y: 960, k: 222 / 118, a: 1 - u }); c.restore(); } }
  else if (t < Q.reloj + .16) { const k = tramo(t, Q.pop, Q.pop + .3); if (k < 1) { lupaEscena(c, Q.pop - .001); c.save(); c.beginPath(); c.arc(640, 1010, 60 + 1500 * sale(k) * k, 0, 7); c.clip(); bolsaEscena(c, t); c.restore(); } else bolsaEscena(c, t); if (t > Q.reloj - .05) reloj(c, ...RC, horaEn(t), { cara: 0, horas: 0, manos: resorte(t - Q.reloj + .05, 1.8, 6) }); textos(c, 5, t); claro = t < Q.reloj - .3; }
  else if (t < Q.flash) await doce(c, t);
  else { if (!fotoCapa) await revelar(); await final(c, t); }
  c.restore(); acabado(c, null, claro);
  if (K.verBolsa) { c.save(); c.setTransform(K.verBolsa); c.imageSmoothingQuality = 'high'; c.drawImage(K.emp, -EW / 2, -EH / 2, EW, EH); c.restore(); }      // el empaque, igual a la foto: sin grano ni viñeta
  if (K.verLogo) { const { x, y, k, a } = K.verLogo, w = 336 * k, h = w * K.logo.height / K.logo.width; c.save(); c.globalAlpha = a * lim(k * 2); c.imageSmoothingQuality = 'high'; c.drawImage(K.logo, x - w / 2, y - h / 2, w, h); c.restore(); }      // el logo va después del acabado: colores originales
  cx0.drawImage(A, 0, 0);
};
(async () => {
  Q = await (await fetch('tiempos.json')).json(); await cargarFuentes(); await Promise.all(["600 40px Fraunces", "560 40px 'DM Sans'", "40px 'Pinyon Script'"].map(f => document.fonts.load(f))); await document.fonts.ready;
  hacerPapel(); for (let i = 0; i < 6; i++) crispetas.push(await capa(g => MK.crispeta(g, 0, 0, 40, 0, i), { caja: CAJA(70), mano: 1 }));
  TEXTO.push(...await palabras([CREMA, CREMA, CREMA, CREMA, TINTA, CREMA, CREMA, CREMA].map((c, e) => c))); const osc = await palabras([0, 0, 0, '#26307A', 0, 0, 0, 0].map(c => c || CREMA)); TEXTO.forEach((p, i) => { p.oscura = osc[i].cp; });
  const plato = await palabras(Array(8).fill(TINTA)); TEXTO.forEach((p, i) => { if (p.e === 2 && p.tipo === 'frase') p.cp = plato[i].cp; });
  await sincronizar(); TEXTO.filter(p => p.e === 0 && p.tipo === 'a').forEach(p => { p.t = -9; }); await preparar();      // el video arranca con texto: el primer fotograma ya engancha
  await dibujar(+new URLSearchParams(location.search).get('t') || 0); document.documentElement.dataset.listo = '1';
})();
