/* El reloj de la suerte: todo es geometría. 12 posiciones cada 30°, la 12 arriba. Se dibuja centrado en (0, 0) con radio exterior 440. */
const AQUI = '../11-las-12-crispetas/', REL = { R: 440, banda: [346, 418], num: 381, cri: 262, cuna: 346 };
const ang = n => n * Math.PI / 6, polar = (n, r) => [Math.sin(ang(n)) * r, -Math.cos(ang(n)) * r];
const reloj = {
  async preparar() {
    const C = [-460, -460, 920, 920], aro = (g, r, f, m = {}) => el('circle', { r, fill: f, ...m }, g);
    this.fondo = await sp(C, g => { aro(g, 350, '#14174E'); aro(g, 330, '#1B1F63'); aro(g, 238, '#171A57'); return g; });
    // engranajes: dientes contados; tono sobre tono para que no compitan con los números
    const rueda = (R, n, a, b, hueco) => sp([-R - 30, -R - 30, 2 * R + 60, 2 * R + 60], g => { let d = ''; for (let i = 0; i < n; i++) [[-.5, R], [-.27, R + 19], [.05, R + 19], [.28, R]].forEach(([u, r], j) => { const q = (i + u) / n * 6.2832; d += `${i || j ? 'L' : 'M'}${(Math.cos(q) * r).toFixed(1)},${(Math.sin(q) * r).toFixed(1)} `; }); el('path', { d: d + 'Z', fill: a }, g); aro(g, R * .8, b); for (let i = 0; i < 5; i++) el('rect', { x: -R * .075, y: -R * .8, width: R * .15, height: R * .8, fill: a, transform: `rotate(${i * 72})` }, g); aro(g, R * .3, a); aro(g, R * .13, hueco); return g; });
    this.ruedas = [[await rueda(150, 24, '#343893', '#22266F', '#14174E'), 24, -128, 92], [await rueda(100, 16, '#3E43A2', '#262A78', '#14174E'), -16, 122, 148], [await rueda(112, 18, '#3A3E9A', '#242873', '#14174E'), -18, 74, -152], [await rueda(54, 9, '#C98F35', '#8A5A24', '#14174E'), 9, -128, -150]];
    this.aro = await sp(C, g => { const q = (r0, r1, f, dx = 0, dy = 0) => el('path', { d: `M${-r1},0 A${r1},${r1} 0 1 0 ${r1},0 A${r1},${r1} 0 1 0 ${-r1},0 Z M${-r0},0 A${r0},${r0} 0 1 1 ${r0},0 A${r0},${r0} 0 1 1 ${-r0},0 Z`, 'fill-rule': 'evenodd', fill: f, transform: `translate(${dx} ${dy})` }, g); q(414, 440, O.oroSombra); q(416, 436, O.oro, -1, -2); q(425, 432, O.oroLuz, -2, -3); q(346, 418, '#FFF1D4'); q(346, 352, '#DDBB84'); q(338, 348, O.oro); q(338, 342, O.oroLuz);
      for (let i = 0; i < 60; i++) if (i % 5) el('rect', { x: -2, y: -412, width: 4, height: 11, rx: 2, fill: '#B8742A', transform: `rotate(${i * 6})` }, g); return g; });
    const num = (n, tam, f) => capa(g => { const t = el('text', { x: 0, y: tam * .33, 'text-anchor': 'middle', fill: f, style: `font-family:'Fraunces';font-size:${tam}px;font-weight:700;font-variation-settings:'opsz' 144,'SOFT' 100,'WONK' 0` }, g); t.textContent = n; }, { caja: [-tam, -tam, tam * 2, tam * 2], extra: fuente.css });
    this.num = []; this.grande = []; for (let n = 1; n <= 12; n++) { this.num.push(await num(n, 60, TINTA)); this.grande.push(await num(n, 290, '#FFF4DC')); }
    const mano = (L, a, b, f, l, cola) => sp([-60, -L - 30, 120, L + 120], g => { el('path', { d: `M${-a},${cola} L${-b},${-L * .7} L0,${-L} L${b},${-L * .7} L${a},${cola} Z`, fill: f }, g); el('path', { d: `M${-a * .2},${cola} L0,${-L * .97} L${b},${-L * .7} L${a},${cola} Z`, fill: l }, g); return g; });
    this.hora = await mano(178, 9, 19, O.oroLuz, O.oro, 34); this.minuto = await mano(300, 7, 14, O.oroLuz, O.oro, 46); this.segundo = await sp([-40, -330, 80, 420], g => { el('rect', { x: -3, y: -318, width: 6, height: 390, rx: 3, fill: '#DE5CB0' }, g); aro(g, 13, '#DE5CB0', { cy: 62 }); return g; }); this.eje = await sp([-40, -40, 80, 80], g => { aro(g, 24, O.oroSombra); aro(g, 20, O.oroLuz, { cx: -1, cy: -2 }); aro(g, 7, O.oroHondo); return g; });
  },
  /* e: { engrane (vueltas de un diente), horas: [h, m, s] en grados o null, manos 0-1, puestos[12] 0-1, rebote[12], luz: número encendido o 0, apagados 0-1, cara 0-1 (fondo opaco) } */
  pinta(c, x, y, R, e) {
    const k = R / REL.R; c.save(); c.translate(x, y); c.scale(k, k); const cara = e.cara ?? 1;
    if (cara > 0) { c.save(); c.globalAlpha *= cara; pon(c, this.fondo, { piv: [0, 0] }); c.beginPath(); c.arc(0, 0, 344, 0, 7); c.clip(); for (const [s, n, a, b] of this.ruedas) en0(c, s, a, b, 1, e.engrane / n * 360); brillo(c, 0, 0, 345, .5, OSC, 345, 'multiply'); c.restore(); }
    if (e.luz) { const a = ang(e.luz), d = Math.PI / 12, g = c.createRadialGradient(0, 0, 60, 0, 0, REL.cuna); g.addColorStop(0, 'rgba(226,138,30,.2)'); g.addColorStop(.5, 'rgba(232,148,34,.95)'); g.addColorStop(1, '#F7B53C'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 340, a - d - Math.PI / 2, a + d - Math.PI / 2); c.arc(0, 0, 128, a + d - Math.PI / 2, a - d - Math.PI / 2, true); c.fill(); }
    pon(c, this.aro, { piv: [0, 0] });
    if (e.luz) { const a = ang(e.luz) - Math.PI / 2, d = Math.PI / 12; c.fillStyle = '#8C449C'; c.beginPath(); c.arc(0, 0, 415, a - d, a + d); c.arc(0, 0, 351, a + d, a - d, true); c.fill(); }
    for (let n = 1; n <= 12; n++) { const [X, Y] = polar(n, REL.num), on = e.luz === n; if (on) { c.save(); c.translate(X, Y); c.scale(1.3, 1.3); this.blanco(c, n); c.restore(); } else en0(c, this.num[n - 1], X, Y, 1 + .35 * (e.rebote?.[n - 1] || 0)); }
    for (let n = 1; n <= 12; n++) { const p = e.puestos?.[n - 1] ?? 0, [X, Y] = polar(n, REL.cri), on = e.luz === n; if (p < 1) { c.globalAlpha = 1 - p; c.fillStyle = O.oro; c.beginPath(); c.arc(...polar(n, 318), 8, 0, 7); c.fill(); c.globalAlpha = 1; } if (p <= 0) continue;
      crispetaN(c, n, X, Y, (on ? 172 : 124) * p * (1 + .3 * (e.rebote?.[n - 1] || 0)), GIRO[n - 1], e.luz && !on ? 1 : 0); }
    if (e.manos > 0 && e.horas) { c.save(); c.scale(e.manos, e.manos); for (const [s, g] of [[this.hora, e.horas[0]], [this.minuto, e.horas[1]], [this.segundo, e.horas[2]]]) { c.save(); c.translate(7, 11); c.globalAlpha = .28; c.filter = 'brightness(0)'; en0(c, s, 0, 0, 1, g); c.restore(); en0(c, s, 0, 0, 1, g); } pon(c, this.eje, { piv: [0, 0] }); c.restore(); }
    if (e.luz) pon(c, this.grande[e.luz - 1], { piv: [0, 0], y: 4 });
    c.restore();
  },
  blanco(c, n) { const s = this.num[n - 1], f = (this.bl ||= {})[n] ||= (() => { const im = s.fr[0], q = nuevo(im.width, im.height), x = q.getContext('2d'); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#FFF4DC'; x.fillRect(0, 0, q.width, q.height); return { ...s, fr: [q] }; })(); pon(c, f, { piv: [0, 0] }); },
};
/* las doce son fotos: dos crispetas, doce ángulos; las que no están encendidas quedan en penumbra, no transparentes */
const SEGUNDA = [2, 4, 7, 9, 11], FOTOS = {};
async function prepararDoce() { const im = new Image(); im.src = '../09-historias-antojo/foto/crispeta-2.png'; await im.decode(); const f = (src, w, osc) => { const h = Math.round(w * src.height / src.width), n = nuevo(w, h), x = n.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(src, 0, 0, w, h); x.globalCompositeOperation = 'source-atop'; if (src === im) { const g = x.createLinearGradient(0, 0, w * .5, h); g.addColorStop(0, 'rgba(255,226,140,.16)'); g.addColorStop(1, 'rgba(226,146,30,.34)'); x.fillStyle = g; x.fillRect(0, 0, w, h); } if (osc) { x.globalCompositeOperation = 'multiply'; x.fillStyle = '#7F7BC0'; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'destination-in'; x.drawImage(src, 0, 0, w, h); } return n; };
  for (const [k, s] of [['a', doradas[1]], ['b', im]]) for (const osc of [0, 1]) FOTOS[k + osc] = [f(s, 190, osc), f(s, 320, osc)]; }
function crispetaN(c, n, x, y, ancho, giro, osc = 0) { const [p, g] = FOTOS[(SEGUNDA.includes(n) ? 'b' : 'a') + osc], im = ancho > 190 ? g : p, k = ancho / im.width * (SEGUNDA.includes(n) ? .96 : 1); c.save(); c.translate(x, y); c.rotate(giro * Math.PI / 180); c.scale((n % 2 ? 1 : -1) * k, k); c.imageSmoothingQuality = 'high'; c.drawImage(im, -im.width / 2, -im.height / 2); c.restore(); }
const GIRO = [12, 96, -38, 170, 64, -112, 28, -72, 140, -14, 205, -4];      // cada crispeta con su ángulo, para que no se vean repetidas
const moverHoras = s => [s / 3600 * 30, s / 60 * 6, (s % 60) * 6];
