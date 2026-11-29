// Utilidades compartidas: luces desenfocadas, guirnalda continua, mariposas
const SVGNS = 'http://www.w3.org/2000/svg';

function aleatorio(semilla) {
  let s = semilla >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

// Luces desenfocadas (bokeh) dentro de una zona del lienzo
function bokeh(lienzo, { x, y, w, h, n, semilla = 1, min = 30, max = 140, color = '255,200,120', opacidad = .5 }) {
  const r = aleatorio(semilla);
  for (let i = 0; i < n; i++) {
    const d = min + r() * (max - min);
    const el = document.createElement('div');
    const o = opacidad * (.35 + r() * .65);
    el.style.cssText = `left:${x + r() * w - d / 2}px;top:${y + r() * h - d / 2}px;width:${d}px;height:${d}px;border-radius:50%;` +
      `background:radial-gradient(circle, rgba(${color},${o}) 0%, rgba(${color},${o * .6}) 45%, rgba(${color},0) 72%);` +
      `filter:blur(${2 + r() * 6}px);mix-blend-mode:screen;`;
    lienzo.appendChild(el);
  }
}

// Guirnalda: curvas colgantes entre puntos de anclaje, con bombillos encendidos
function guirnalda(lienzo, puntos, { caida = 140, paso = 64, cable = 'rgba(30,24,18,.9)', grosor = 3, bombillo = 9, z = 10 } = {}) {
  const ancho = lienzo.offsetWidth, alto = lienzo.offsetHeight;
  const svg = document.createElementNS(SVGNS, 'svg');
  svg.setAttribute('width', ancho); svg.setAttribute('height', alto);
  svg.style.cssText = `left:0;top:0;z-index:${z};overflow:visible`;
  let d = `M${puntos[0][0]},${puntos[0][1]}`;
  for (let i = 1; i < puntos.length; i++) {
    const [x0, y0] = puntos[i - 1], [x1, y1] = puntos[i];
    const cx = (x0 + x1) / 2, cy = Math.max(y0, y1) + caida;
    d += ` Q${cx},${cy} ${x1},${y1}`;
  }
  svg.innerHTML = `<defs><filter id="brillo" x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation="9"/></filter></defs>` +
    `<path d="${d}" fill="none" stroke="${cable}" stroke-width="${grosor}" stroke-linecap="round"/>`;
  lienzo.appendChild(svg);
  const path = svg.querySelector('path');
  const L = path.getTotalLength();
  const r = aleatorio(7);
  for (let s = paso / 2; s < L; s += paso) {
    const p = path.getPointAtLength(s);
    const k = .55 + r() * .45;
    svg.insertAdjacentHTML('beforeend',
      `<circle cx="${p.x}" cy="${p.y + bombillo}" r="${bombillo * 3.2}" fill="rgba(255,190,90,${.55 * k})" filter="url(#brillo)"/>` +
      `<line x1="${p.x}" y1="${p.y}" x2="${p.x}" y2="${p.y + 5}" stroke="${cable}" stroke-width="3"/>` +
      `<ellipse cx="${p.x}" cy="${p.y + bombillo + 3}" rx="${bombillo * .62}" ry="${bombillo}" fill="rgb(255,${215 + 30 * k},${150 + 60 * k})"/>`);
  }
}

// Mariposa amarilla (silueta sencilla)
function mariposa(lienzo, { x, y, tam = 60, giro = 0, color = '#FCC32E', opacidad = 1, z = 20 }) {
  const svg = document.createElementNS(SVGNS, 'svg');
  svg.setAttribute('viewBox', '-50 -42 100 84');
  svg.style.cssText = `left:${x - tam / 2}px;top:${y - tam / 2}px;width:${tam}px;height:${tam}px;transform:rotate(${giro}deg);opacity:${opacidad};z-index:${z};overflow:visible`;
  const ala = 'M0,-2 C-8,-30 -44,-40 -44,-16 C-44,-2 -22,4 0,-2 Z';
  const baja = 'M0,2 C-6,10 -30,28 -22,36 C-12,42 -3,20 0,2 Z';
  svg.innerHTML =
    `<g fill="${color}"><path d="${ala}"/><path d="${ala}" transform="scale(-1,1) rotate(-8)"/>` +
    `<path d="${baja}"/><path d="${baja}" transform="scale(-1,1) rotate(-6)"/></g>` +
    `<path d="M0,-14 L0,22" stroke="rgba(40,30,10,.75)" stroke-width="3" stroke-linecap="round"/>` +
    `<path d="M0,-14 C-4,-24 -9,-30 -12,-33 M0,-14 C4,-24 9,-30 12,-33" stroke="rgba(40,30,10,.6)" stroke-width="1.5" fill="none"/>`;
  lienzo.appendChild(svg);
}

function guiasDeCorte(lienzo, n) {
  for (let i = 1; i < n; i++) {
    const c = document.createElement('div');
    c.className = 'corte'; c.style.left = `${i * 1080}px`;
    lienzo.appendChild(c);
  }
}
