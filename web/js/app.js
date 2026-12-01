/* =====================================================================
   Macondo Snacks · interacción de la página (etapa 1)
   Usa js/config.js (datos) y js/kit.js (ilustración "Macondo mágico").
   ===================================================================== */
(function () {
  const CFG = window.MACONDO;
  const $ = id => document.getElementById(id);
  const el = MK.el;
  const reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pesos = n => '$' + new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 }).format(n);
  const enlaceWA = msg => `https://wa.me/${CFG.whatsapp}?text=${encodeURIComponent(msg)}`;
  MK.iniciar();

  /* ------------------------------------------------------------ enlaces fijos */
  const ig = `https://instagram.com/${CFG.instagram}`;
  ['ig-barra', 'ig-pie'].forEach(i => { $(i).href = ig; $(i).target = '_blank'; });
  $('ig-texto').textContent = '@' + CFG.instagram;
  $('wa-texto').textContent = CFG.whatsappVisible;
  ['wa-pie', 'wa-flotante', 'wa-como'].forEach(i => { $(i).href = enlaceWA(CFG.mensajeGeneral); });

  /* ------------------------------------------------------------ crispetas como imágenes reutilizables */
  function svgSuelto(ancho, alto, dibujar, vb) {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    s.setAttribute('viewBox', vb || `0 0 ${ancho} ${alto}`);
    s.setAttribute('width', ancho); s.setAttribute('height', alto);
    dibujar(s);
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(s));
  }
  const CRISPETAS = Array.from({ length: 10 }, (_, v) => svgSuelto(120, 120, s => MK.crispeta(s, 0, 0, 50, 0, v), '-60 -60 120 120'));

  /* ------------------------------------------------------------ portada: cielo y suelo */
  (function cielo() {
    const s = $('cielo');
    s.setAttribute('viewBox', '0 0 1000 1000');
    const r = MK.azar(7);
    for (let i = 0; i < 120; i++) {
      const x = r() * 1000, y = Math.pow(r(), 1.5) * 620, rad = .8 + r() * 2.2;
      el('circle', { cx: x, cy: y, r: rad, fill: '#FFF4E2', opacity: (.3 + r() * .6) * (1 - y / 800) }, s);
    }
    MK.luna(s, 820, 120, 34);
    [[180, 520, 300, 3], [760, 600, 260, 5]].forEach(([x, y, w, sd]) => MK.nube(s, x, y, w, sd, .45));
    const suelo = $('suelo');
    suelo.setAttribute('preserveAspectRatio', 'xMidYMax slice');
    const f = x => 120 + 18 * Math.sin(x / 140) + 10 * Math.sin(x / 47 + 1);
    let d = 'M0,200 L0,' + f(0);
    for (let x = 8; x <= 1440; x += 8) d += ` L${x},${f(x).toFixed(1)}`;
    el('path', { d: d + ' L1440,200 Z', fill: '#F2E9D9' }, suelo);
    const rr = MK.azar(3);
    for (let x = 6; x < 1440; x += 26 + rr() * 14) MK.crispeta(suelo, x, f(x) - 2 + rr() * 8, 12 + rr() * 10, rr() * 360, Math.floor(rr() * 10));
  })();

  /* ------------------------------------------------------------ portada: crispetas que caen y explotan al tocarlas */
  (function lluvia() {
    const caja = $('lluvia');
    const portada = caja.parentElement;
    let W = caja.clientWidth, H = caja.clientHeight;
    const n = W < 760 ? 13 : 22;
    const r = Math.random;
    const items = [];
    function nueva(c, arriba) {
      c.t = 34 + r() * 46;
      c.x = r() * (W - c.t);
      c.y = arriba ? -c.t - r() * H * .6 : r() * H * .9;
      c.vy = 28 + r() * 46 + (80 - c.t) * .4;            // px por segundo: las pequeñas caen más lento (están más lejos)
      c.vx = (r() - .5) * 16;
      c.rot = r() * 360; c.vr = (r() - .5) * 60;
      c.node.style.width = c.node.style.height = c.t + 'px';
      c.node.firstChild.src = CRISPETAS[Math.floor(r() * CRISPETAS.length)];
    }
    for (let i = 0; i < n; i++) {
      const node = document.createElement('div');
      node.className = 'c';
      node.appendChild(new Image());
      node.firstChild.alt = '';
      caja.appendChild(node);
      const c = { node };
      nueva(c, false);
      items.push(c);
      node.addEventListener('pointerdown', e => { e.preventDefault(); explota(c); });
    }
    function explota(c) {
      const cx = c.x + c.t / 2, cy = c.y + c.t / 2;
      const piezas = 9;
      for (let k = 0; k < piezas; k++) {
        const p = document.createElement('img');
        p.src = CRISPETAS[k % 10]; p.alt = '';
        const tam = 12 + Math.random() * 14;
        p.style.cssText = `position:absolute;left:0;top:0;width:${tam}px;height:${tam}px;pointer-events:none;`;
        caja.appendChild(p);
        const a = k / piezas * Math.PI * 2 + Math.random() * .5, v = 160 + Math.random() * 220;
        let x = cx, y = cy, vx = Math.cos(a) * v, vy = Math.sin(a) * v - 140, vida = 0;
        const paso = dt => {
          vida += dt; vy += 620 * dt; x += vx * dt; y += vy * dt;
          p.style.transform = `translate(${x - tam / 2}px, ${y - tam / 2}px) rotate(${vida * 540}deg)`;
          p.style.opacity = Math.max(0, 1 - vida / .9);
          if (vida < .9 && !reducido) requestAnimationFrame(t => paso(1 / 60)); else p.remove();
        };
        paso(0);
      }
      const brillo = document.createElement('span');
      brillo.className = 'estrella'; brillo.textContent = '✦';
      brillo.style.transform = `translate(${cx - 13}px, ${cy - 13}px)`;
      caja.appendChild(brillo);
      brillo.animate([{ transform: `translate(${cx - 13}px, ${cy - 13}px) scale(.4)`, opacity: 1 }, { transform: `translate(${cx - 13}px, ${cy - 13}px) scale(2.2)`, opacity: 0 }], { duration: 450, easing: 'ease-out' }).onfinish = () => brillo.remove();
      nueva(c, true);
      if (reducido) pinta(c);
    }
    // al pasar detrás del titular, las crispetas se vuelven translúcidas para que el texto se lea siempre
    const zonaTexto = () => { const a = portada.querySelector('.portada-titulo').getBoundingClientRect(), b = portada.querySelector('.portada-sub').getBoundingClientRect(), o = portada.getBoundingClientRect();
      return [Math.min(a.left, b.left) - o.left - 20, a.top - o.top - 20, Math.max(a.right, b.right) - o.left + 20, b.bottom - o.top + 10]; };
    let zt = zonaTexto();
    function pinta(c) {
      c.node.style.transform = `translate(${c.x}px, ${c.y}px) rotate(${c.rot}deg)`;
      const dentro = c.x + c.t > zt[0] && c.x < zt[2] && c.y + c.t > zt[1] && c.y < zt[3];
      c.node.style.opacity = dentro ? .28 : (c.t < 46 ? .8 : 1);
    }
    items.forEach(pinta);
    if (reducido) return;                                        // sin movimiento: quedan quietas, pero se pueden tocar
    let visible = true, ultimo = performance.now();
    new IntersectionObserver(es => { visible = es[0].isIntersecting; ultimo = performance.now(); }).observe(portada);
    window.addEventListener('resize', () => { W = caja.clientWidth; H = caja.clientHeight; zt = zonaTexto(); });
    document.fonts && document.fonts.ready.then(() => { zt = zonaTexto(); });
    function cuadro(t) {
      const dt = Math.min(.05, (t - ultimo) / 1000); ultimo = t;
      if (visible && !document.hidden) {
        for (const c of items) {
          c.y += c.vy * dt; c.x += c.vx * dt + Math.sin((t / 1000) + c.t) * .25; c.rot += c.vr * dt;
          if (c.y > H + 10) nueva(c, true);
          pinta(c);
        }
      }
      requestAnimationFrame(cuadro);
    }
    requestAnimationFrame(cuadro);
  })();

  /* ------------------------------------------------------------ "¿Venías por las papas?": la papa le pasa la posta a la crispeta */
  (function posta() {
    const s = $('posta');
    el('circle', { cx: 210, cy: 140, r: 120, fill: '#EADCC1' }, s);
    el('ellipse', { cx: 210, cy: 238, rx: 170, ry: 12, fill: '#D9C7A6', opacity: .7 }, s);
    // la papa Wapas (chip ondulada, dorada, con bordes tostados)
    const p = el('g', { transform: 'translate(118 150) rotate(-14)' }, s);
    const chip = 'M-78,-8 C-80,-46 -40,-66 2,-62 C44,-60 82,-38 80,-2 C78,32 52,58 8,60 C-38,62 -76,30 -78,-8 Z';
    el('path', { d: chip, fill: '#C9822E', transform: 'translate(6 8)' }, p);
    el('path', { d: chip, fill: '#F2C15E' }, p);
    el('path', { d: 'M-60,-30 C-30,-50 20,-52 56,-30 C30,-40 -20,-40 -60,-30 Z', fill: '#FBDA8C' }, p);
    el('path', { d: 'M-70,10 C-40,0 -10,14 20,4 C46,-4 62,8 74,4', stroke: '#E0A64A', 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round' }, p);
    el('path', { d: 'M-56,34 C-30,24 0,38 30,28', stroke: '#E0A64A', 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round' }, p);
    [[-30, -18, 5], [24, -24, 4], [40, 18, 6], [-14, 30, 4], [-50, 0, 3]].forEach(([x, y, r]) => el('circle', { cx: x, cy: y, r, fill: '#D38E36', opacity: .8 }, p));
    el('ellipse', { cx: -36, cy: -40, rx: 14, ry: 6, fill: '#FFF0C4', opacity: .9, transform: 'rotate(-20 -36 -40)' }, p);
    // la posta (testigo de relevo) volando de la papa a la crispeta
    const t = el('g', { transform: 'translate(208 86) rotate(-28)' }, s);
    el('rect', { x: -34, y: -11, width: 68, height: 22, rx: 11, fill: '#8C449C' }, t);
    el('rect', { x: -34, y: 0, width: 68, height: 11, rx: 5.5, fill: '#6E3380' }, t);
    el('rect', { x: -22, y: -11, width: 10, height: 22, fill: '#FFC93C' }, t);
    el('rect', { x: 12, y: -11, width: 10, height: 22, fill: '#FFC93C' }, t);
    el('path', { d: 'M148,112 C160,74 190,58 220,58', stroke: '#B9A588', 'stroke-width': 4, 'stroke-dasharray': '2 10', fill: 'none', 'stroke-linecap': 'round' }, s);
    el('path', { d: 'M252,66 C280,70 296,90 300,108', stroke: '#B9A588', 'stroke-width': 4, 'stroke-dasharray': '2 10', fill: 'none', 'stroke-linecap': 'round' }, s);
    // la crispeta Delipop recibe
    MK.crispeta(s, 312, 160, 70, 12, 1, { filtro: 'mk-sombra-suave' });
    [[262, 40, 18], [346, 70, 14], [180, 50, 12]].forEach(([x, y, z]) => {
      const e = el('text', { x, y, 'font-size': z, fill: '#E9A916', 'text-anchor': 'middle' }, s); e.textContent = '✦';
    });
  })();

  /* ------------------------------------------------------------ packs */
  const elegidos = new Set();
  const chips = $('chips');
  CFG.sabores.forEach(sb => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'chip'; b.setAttribute('aria-pressed', 'false');
    b.style.setProperty('--c', sb.color); b.style.setProperty('--t', sb.tinta);
    b.innerHTML = `<span class="punto" aria-hidden="true"></span>${sb.nombre}`;
    b.addEventListener('click', () => {
      elegidos.has(sb.nombre) ? elegidos.delete(sb.nombre) : elegidos.add(sb.nombre);
      b.setAttribute('aria-pressed', elegidos.has(sb.nombre));
      actualizarPedidos();
    });
    chips.appendChild(b);
  });

  function mensaje(pack) {
    const sab = elegidos.size ? [...CFG.sabores.map(s => s.nombre).filter(n => elegidos.has(n))].join(', ') : 'surtido';
    return `Hola Macondo 👋 Quiero el ${pack.nombre} (${pack.crispetas} crispetas). Sabores: ${sab}. ¿Me ayudan con el pedido?`;
  }
  function actualizarPedidos() {
    CFG.packs.forEach(p => { const a = $('wa-' + p.id); a.href = enlaceWA(mensaje(p)); });
    $('elige-nota').textContent = elegidos.size
      ? `Tu pedido va con: ${[...CFG.sabores.map(s => s.nombre).filter(n => elegidos.has(n))].join(', ')}.`
      : 'Si no eliges, te lo mandamos surtido.';
  }

  const ACENTOS = ['#EE7A24', '#8C449C', '#D9A21B'];
  CFG.packs.forEach((p, i) => {
    const art = document.createElement('article');
    art.className = 'tarjeta';
    art.style.setProperty('--acento', ACENTOS[i % 3]);
    const [n1, ...resto] = p.nombre.split(' ');
    const ahorro = CFG.mostrarAhorro ? CFG.precioSuelta * p.crispetas - p.precio : 0;
    art.innerHTML = `
      ${p.destacado ? `<span class="etiqueta-destacado">${p.destacado}</span>` : ''}
      <div class="tarjeta-cabeza">
        <div><h3>${n1} <span class="script">${resto.join(' ')}</span></h3><p class="tarjeta-para">${p.para}</p></div>
        <div class="cantidad"><b>${p.crispetas}</b><span>crispetas</span></div>
      </div>
      <svg class="montoncito" id="monton-${p.id}" viewBox="0 0 320 100" aria-hidden="true"></svg>
      <div class="precio-zona">
        <p class="precio"><small>COP</small>${pesos(p.precio)}</p>
        <p class="precio-por">sale a <strong>${pesos(Math.round(p.precio / p.crispetas))}</strong> por crispeta</p>
        ${ahorro > 0 ? `<p class="ahorro">Ahorras ${pesos(ahorro)}</p>` : ''}
      </div>
      <a class="boton boton-wa" id="wa-${p.id}" href="#" target="_blank" rel="noopener" aria-label="Pedir el ${p.nombre} por WhatsApp">
        <svg class="wa-ico" aria-hidden="true" viewBox="0 0 24 24"><use href="#i-wa"/></svg>Pedir por WhatsApp</a>`;
    $('tarjetas').appendChild(art);
    // el montoncito muestra la cantidad real de crispetas del pack
    const s = $('monton-' + p.id);
    const r = MK.azar(p.crispetas * 7);
    const porFila = [8, 7, 6, 5, 4];
    let k = 0, fila = 0;
    const pos = [];
    while (k < p.crispetas) {
      const enFila = Math.min(porFila[fila], p.crispetas - k);
      for (let j = 0; j < enFila; j++, k++) pos.push([160 + (j - (enFila - 1) / 2) * 38 + (r() - .5) * 6, 80 - fila * 22 + (r() - .5) * 4]);
      fila++;
    }
    pos.forEach(([x, y], j) => MK.crispeta(s, x, y, 22, r() * 360, j % 10));
  });
  actualizarPedidos();

  /* ------------------------------------------------------------ sabores */
  const lista = $('sabores-lista'), det = $('sabor-detalle');
  const botones = [];
  function muestra(i, foco) {
    const sb = CFG.sabores[i];
    botones.forEach((b, j) => { b.setAttribute('aria-selected', i === j); b.tabIndex = i === j ? 0 : -1; });
    if (foco) botones[i].focus();
    det.style.setProperty('--c', sb.color); det.style.setProperty('--t', sb.tinta);
    det.style.setProperty('--acento', sb.acento || sb.tinta);
    det.setAttribute('aria-labelledby', 'sabor-' + sb.id);
    det.innerHTML = `
      <div><h3>${sb.nombre}</h3><p class="linea">${sb.linea}</p>${sb.dato ? `<p class="dato-sabor">${sb.dato}</p>` : ''}</div>
      ${sb.empaque ? `<img class="empaque" src="${sb.empaque}" alt="Empaque de crispetas Delipop ${sb.nombre}" loading="lazy">`
                   : `<img class="sin-empaque" src="${CRISPETAS[i * 2 % 10]}" alt="">`}`;
  }
  CFG.sabores.forEach((sb, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'sabor'; b.id = 'sabor-' + sb.id;
    b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', 'sabor-detalle');
    b.style.setProperty('--c', sb.color); b.style.setProperty('--t', sb.tinta);
    b.innerHTML = `<img src="${CRISPETAS[i * 2 % 10]}" alt="" width="92" height="92" style="width:92px;height:92px;margin:0 auto 8px"><span>${sb.nombre}</span>`;
    b.addEventListener('click', () => muestra(i));
    b.addEventListener('keydown', e => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (d) { e.preventDefault(); muestra((i + d + CFG.sabores.length) % CFG.sabores.length, true); }
    });
    lista.appendChild(b); botones.push(b);
  });
  muestra(0);

  /* ------------------------------------------------------------ datos "sin cuento": aparecen al entrar en pantalla */
  const datos = document.querySelectorAll('.dato');
  if (reducido || !('IntersectionObserver' in window)) datos.forEach(d => d.classList.add('visible'));
  else {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('visible');
      const c = e.target.querySelector('.contador');
      if (c) {
        const fin = +c.dataset.hasta, t0 = performance.now();
        const anima = t => { const k = Math.min(1, (t - t0) / 900); c.textContent = Math.round(fin * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(anima); };
        requestAnimationFrame(anima);
      }
      io.unobserve(e.target);
    }), { threshold: .12 });
    datos.forEach((d, i) => { d.style.transitionDelay = (i % 4) * 90 + 'ms'; io.observe(d); });
  }

  /* ------------------------------------------------------------ íconos de "Cómo funciona" */
  (function iconos() {
    const a = $('ico-1');                                          // el pack
    el('circle', { cx: 60, cy: 64, r: 50, fill: '#F2E9D9' }, a);
    el('path', { d: 'M30,52 L90,52 L82,104 L38,104 Z', fill: '#FFF4E2' }, a);
    [0, 1, 2].forEach(k => el('path', { d: `M${38 + k * 16},52 L${46 + k * 16},52 L${44 + k * 14},104 L${40 + k * 14},104 Z`, fill: '#8C449C' }, a));
    el('path', { d: 'M82,52 L90,52 L82,104 L76,104 Z', fill: '#D9C8E2' }, a);
    [[44, 46, 13, 1], [62, 40, 15, 3], [80, 47, 12, 5], [53, 34, 10, 7]].forEach(([x, y, r, v]) => MK.crispeta(a, x, y, r, v * 30, v));
    const b = $('ico-2');                                          // el mensaje
    el('circle', { cx: 60, cy: 64, r: 50, fill: '#E3EFE6' }, b);
    el('path', { d: 'M24,40 Q24,28 36,28 L84,28 Q96,28 96,40 L96,72 Q96,84 84,84 L50,84 L34,98 L36,84 Q24,84 24,72 Z', fill: '#157A47' }, b);
    [44, 60, 76].forEach(x => el('circle', { cx: x, cy: 56, r: 5.5, fill: '#FFF4E2' }, b));
    const c = $('ico-3');                                          // te llega
    el('circle', { cx: 60, cy: 64, r: 50, fill: '#F6E2C8' }, c);
    el('rect', { x: 32, y: 58, width: 56, height: 44, rx: 3, fill: '#FFF4E2' }, c);
    el('path', { d: 'M24,62 L60,32 L96,62 Z', fill: '#B9553A' }, c);
    el('path', { d: 'M60,32 L96,62 L60,62 Z', fill: '#93402C' }, c);
    el('path', { d: 'M52,102 L52,80 Q60,72 68,80 L68,102 Z', fill: '#7A4A2E' }, c);
    el('rect', { x: 38, y: 68, width: 12, height: 12, rx: 2, fill: '#FFC768' }, c);
    el('rect', { x: 72, y: 68, width: 12, height: 12, rx: 2, fill: '#FFC768' }, c);
    MK.nieve(c, 26, 60, 68, .5, 4);
  })();
})();
