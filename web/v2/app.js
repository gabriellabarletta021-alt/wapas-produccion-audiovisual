/* Macondo Snacks · web v2 */
(function () {
  'use strict';

  // ================= configuración (editar aquí) =================
  const CONFIG = {
    whatsapp: '573118897559',
    instagram: 'papaswapas', // cambiar a 'macondosnacks.co' el día que se renombre la cuenta
    mostrarAhorro: false, // encender solo si de verdad se venden crispetas sueltas a $3.500
    packs: [
      { id: 'lunch', nombre: 'Lunch', n: 6, precio: 24500, para: 'La lonchera, la oficina, el antojo de la semana', envio: 'Envío gratis en Cali' },
      { id: 'parche', nombre: 'Parche', n: 13, precio: 49900, para: 'La novena, la película, el plan con amigos', envio: 'Envío gratis a Cali, Bogotá, Medellín y Barranquilla' },
    ],
    sabores: [
      { id: 'dulces', nombre: 'Dulces & Saladas', perso: 'la de gorra morada', color: '#7B3FA0', texto: '#FFF4E2', img: 'img/empaque-dulces-y-saladas.webp',
        linea: 'Las pioneras: hace 10 años fueron las primeras crispetas dulces y saladas del país.' },
      { id: 'cheddar', nombre: 'Queso cheddar', perso: 'la del parche', color: '#E8711A', texto: '#FFF4E2', img: 'img/empaque-queso-cheddar.webp',
        linea: 'Con queso cheddar rojo de verdad. Sin colorantes ni sabores artificiales.' },
      { id: 'sal', nombre: 'Sal marina', perso: 'la clásica', color: '#2F5FBF', texto: '#FFF4E2', img: 'img/empaque-sal-marina.webp',
        linea: 'La clásica, con aceite de girasol y sal marina. Buena fuente de fibra.' },
      { id: 'pelicula', nombre: 'De película', perso: 'la cinéfila', color: '#1A1714', texto: '#FFF4E2', img: 'img/empaque-de-pelicula.webp',
        linea: 'Con sabor natural a mantequilla. La de las noches de película.' },
    ],
  };

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const pesos = n => '$' + n.toLocaleString('es-CO');
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sabor = id => CONFIG.sabores.find(s => s.id === id);

  MK.iniciar();

  // ================= utilidades visuales =================
  function svgCrispeta(tam = 46, variante = 0, giro = 0) {
    const s = MK.el('svg', { viewBox: '-60 -60 120 120', width: tam, height: tam });
    s.style.overflow = 'visible';
    MK.crispeta(s, 0, 0, 44, giro, variante);
    return s;
  }
  function reventar(x, y, cantidad = 10) {
    if (quieto) return;
    for (let i = 0; i < cantidad; i++) {
      const p = svgCrispeta(30 + Math.random() * 26, i, Math.random() * 360);
      p.classList.add('particula');
      p.style.left = (x - 23) + 'px'; p.style.top = (y - 23) + 'px';
      document.body.appendChild(p);
      const ang = -Math.PI / 2 + (Math.random() - .5) * 2.4;
      const dist = 90 + Math.random() * 120;
      const dx = Math.cos(ang) * dist, dy = Math.sin(ang) * dist;
      p.animate([
        { transform: 'translate(0,0) scale(.3) rotate(0deg)', opacity: 1 },
        { transform: `translate(${dx}px, ${dy}px) scale(1) rotate(${(Math.random() - .5) * 360}deg)`, opacity: 1, offset: .55 },
        { transform: `translate(${dx * 1.15}px, ${dy + 260}px) scale(.9) rotate(${(Math.random() - .5) * 540}deg)`, opacity: 0 },
      ], { duration: 1100 + Math.random() * 500, easing: 'cubic-bezier(.2,.7,.3,1)' }).onfinish = () => p.remove();
    }
  }
  let toastT;
  function toast(txt) {
    const t = $('#toast'); t.textContent = txt; t.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 1800);
  }
  function centro(el) { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }

  // ================= portada =================
  MKP.personaje($('#heroPersonaje'), 0, 0, 1, { sabor: 'protagonista', expresion: 'feliz', brazos: ['saludo', 'abajo'] });

  // lluvia de crispetas detrás del título
  if (!quieto) {
    const capa = document.createElement('div');
    capa.className = 'lluvia';
    $('#inicio').prepend(capa);
    for (let i = 0; i < 16; i++) {
      const c = svgCrispeta(18 + Math.random() * 26, i, Math.random() * 360);
      c.classList.add('lluvia__c');
      c.style.left = (Math.random() * 100) + '%';
      c.style.animationDuration = (7 + Math.random() * 7) + 's';
      c.style.animationDelay = (-Math.random() * 14) + 's';
      c.style.opacity = (.35 + Math.random() * .5).toFixed(2);
      capa.appendChild(c);
    }
  }
  $$('.emp').forEach(b => b.addEventListener('click', e => {
    b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
    const [x, y] = e.clientX ? [e.clientX, e.clientY] : centro(b);
    reventar(x, y, 12);
  }));

  // barra superior sólida al bajar
  const top = $('.top');
  addEventListener('scroll', () => top.classList.toggle('solida', scrollY > 40), { passive: true });

  // ================= ¿venías por las papas? =================
  const flip = $('#flipPapas');
  MK.crispeta($('#flipCrispeta'), 0, -10, 70, -8, 2);
  flip.addEventListener('click', () => flip.setAttribute('aria-pressed', flip.getAttribute('aria-pressed') !== 'true'));
  new IntersectionObserver((en, ob) => {
    if (en[0].isIntersecting) { setTimeout(() => flip.setAttribute('aria-pressed', 'true'), 900); ob.disconnect(); }
  }, { threshold: .7 }).observe(flip);

  // ================= sabores =================
  const carrusel = $('#carrusel'), puntos = $('#puntos'), secSabores = $('#sabores');
  CONFIG.sabores.forEach((s, i) => {
    const card = document.createElement('article');
    card.className = 'sabor'; card.dataset.id = s.id;
    card.innerHTML = `
      <button class="sabor__emp" aria-label="${s.nombre}: toca para reventar crispetas"></button>
      <h3 class="sabor__nombre">${s.nombre}</h3>
      <p class="sabor__perso">${s.perso}</p>
      <p class="sabor__linea">${s.linea}</p>
      <button class="sabor__agregar" type="button">+ Agregar a mi combo</button>`;
    const emp = $('.sabor__emp', card);
    if (s.img) {
      const im = new Image(); im.src = s.img; im.alt = 'Empaque Delipop ' + s.nombre; im.loading = 'lazy'; emp.appendChild(im);
      // inclinación 3D al arrastrar el dedo o el mouse
      emp.addEventListener('pointermove', e => {
        const r = emp.getBoundingClientRect();
        const rx = ((e.clientY - r.top) / r.height - .5) * -18, ry = ((e.clientX - r.left) / r.width - .5) * 22;
        im.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg) scale(1.04)`;
      });
      emp.addEventListener('pointerleave', () => { im.style.transform = ''; });
    } else {
      const sv = MK.el('svg', { viewBox: '-110 -110 220 220' }, emp);
      MK.el('circle', { cx: 0, cy: 0, r: 96, fill: '#FFF4E2', opacity: .35 }, sv);
      MK.crispeta(sv, -36, 20, 52, -14, 1); MK.crispeta(sv, 40, 26, 46, 18, 4); MK.crispeta(sv, 2, -34, 58, 6, 7);
    }
    emp.addEventListener('click', e => reventar(e.clientX || centro(emp)[0], e.clientY || centro(emp)[1], 10));
    $('.sabor__agregar', card).addEventListener('click', () => agregar(s.id));
    carrusel.appendChild(card);
    puntos.appendChild(document.createElement('span'));
  });
  const tarjetas = $$('.sabor', carrusel);
  function activar(id) {
    const s = sabor(id), i = CONFIG.sabores.indexOf(s);
    tarjetas.forEach(t => t.classList.toggle('activo', t.dataset.id === id));
    $$('span', puntos).forEach((p, k) => p.classList.toggle('on', k === i));
    secSabores.style.backgroundColor = s.color;
    secSabores.style.color = s.texto;
    secSabores.dataset.sabor = id;
  }
  const obsSabor = new IntersectionObserver(en => {
    en.forEach(e => { if (e.isIntersecting) activar(e.target.dataset.id); });
  }, { root: carrusel, threshold: .62 });
  tarjetas.forEach(t => obsSabor.observe(t));
  activar('dulces');

  // ================= arma tu combo =================
  const estado = { pack: null, cuenta: {} };
  CONFIG.sabores.forEach(s => estado.cuenta[s.id] = 0);
  const total = () => Object.values(estado.cuenta).reduce((a, b) => a + b, 0);
  const packSel = () => CONFIG.packs.find(p => p.id === estado.pack);

  // tarjetas de tamaño
  const contPacks = $('#packs');
  CONFIG.packs.forEach((p, i) => {
    const b = document.createElement('button');
    b.className = 'pack'; b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', 'false'); b.dataset.id = p.id;
    const ahorro = p.n * 3500 - p.precio;
    b.innerHTML = `
      ${p.id === 'parche' ? '' : ''}
      <span class="pack__nombre">Combo <em>${p.nombre}</em></span>
      <span class="pack__para">${p.para}</span>
      <span class="pack__n"><span><b>${p.n}</b><small>crispetas</small></span></span>
      <span class="pack__precio">${pesos(p.precio)}</span>
      <span class="pack__envio">🚚 ${p.envio}</span>
      ${CONFIG.mostrarAhorro ? `<span class="pack__tag">Ahorras ${pesos(ahorro)}</span>` : ''}`;
    b.addEventListener('click', () => elegirPack(p.id, b));
    contPacks.appendChild(b);
  });

  // filas del selector de sabores
  const selector = $('#selector');
  CONFIG.sabores.forEach(s => {
    const li = document.createElement('li');
    li.className = 'fila'; li.dataset.id = s.id; li.style.setProperty('--c', s.color);
    li.innerHTML = `
      <span class="fila__img">${s.img ? `<img src="${s.img}" alt="" loading="lazy">` : ''}</span>
      <span class="fila__nombre">${s.nombre}<small>${s.perso}</small></span>
      <span class="stepper">
        <button type="button" data-d="-1" aria-label="Quitar ${s.nombre}">−</button>
        <output aria-live="polite">0</output>
        <button type="button" data-d="1" aria-label="Agregar ${s.nombre}">+</button>
      </span>`;
    if (!s.img) {
      const sv = MK.el('svg', { viewBox: '-60 -60 120 120', width: 40, height: 40 }, $('.fila__img', li));
      MK.crispeta(sv, 0, 0, 44, 0, 3);
    }
    $$('button', li).forEach(btn => btn.addEventListener('click', () => {
      const d = +btn.dataset.d;
      if (d > 0) agregar(s.id, btn); else quitar(s.id);
    }));
    selector.appendChild(li);
  });

  function elegirPack(id, boton) {
    estado.pack = id;
    $$('.pack').forEach(b => b.setAttribute('aria-checked', b.dataset.id === id));
    const p = packSel();
    // si el combo nuevo es más pequeño, recorta lo que sobra
    let exceso = total() - p.n;
    for (const s of [...CONFIG.sabores].reverse()) { while (exceso > 0 && estado.cuenta[s.id] > 0) { estado.cuenta[s.id]--; exceso--; } }
    const armado = $('#armado');
    const primera = armado.hidden;
    armado.hidden = false;
    if (boton) { const [x, y] = centro(boton); reventar(x, y, 8); }
    render();
    if (primera) setTimeout(() => $('.caja').scrollIntoView({ behavior: 'smooth', block: 'center' }), 250);
  }
  function agregar(id, origen) {
    const p = packSel();
    if (!p) {
      toast('Primero elige el tamaño de tu combo 👇');
      $('#packs').scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    if (total() >= p.n) { toast('Tu combo ya está lleno 🎉'); return; }
    estado.cuenta[id]++;
    render(id);
    if (!origen) toast(`+1 ${sabor(id).nombre}`);
    if (total() === p.n) listo();
  }
  function quitar(id) { if (estado.cuenta[id] > 0) { estado.cuenta[id]--; render(); } }
  function listo() {
    const caja = $('.caja');
    caja.classList.remove('llena'); void caja.offsetWidth; caja.classList.add('llena');
    const [x, y] = centro(caja); reventar(x, y, 16);
    toast('¡Combo listo! Ahora pídelo 👇');
  }
  $('#btnSurtido').addEventListener('click', () => {
    const p = packSel(); if (!p) return;
    let i = Math.floor(Math.random() * CONFIG.sabores.length);
    while (total() < p.n) { estado.cuenta[CONFIG.sabores[i % CONFIG.sabores.length].id]++; i++; }
    render(); listo();
  });
  $('#btnVaciar').addEventListener('click', () => { CONFIG.sabores.forEach(s => estado.cuenta[s.id] = 0); render(); });

  function mensaje() {
    const p = packSel(); if (!p) return '';
    const elegidos = CONFIG.sabores.filter(s => estado.cuenta[s.id] > 0).map(s => `${estado.cuenta[s.id]} ${s.nombre}`);
    const resto = p.n - total();
    let sab;
    if (!elegidos.length) sab = 'surtido';
    else sab = elegidos.join(', ') + (resto > 0 ? ` y ${resto} surtida${resto > 1 ? 's' : ''}` : '');
    return `Hola Macondo 👋 Quiero el Combo ${p.nombre} (${p.n} crispetas) por ${pesos(p.precio)}, con ${p.envio.charAt(0).toLowerCase() + p.envio.slice(1)}.\nSabores: ${sab}.\nMi ciudad y dirección son: `;
  }
  const enlaceWa = txt => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(txt)}`;

  function render(nuevo) {
    const p = packSel(); if (!p) return;
    $('#cajaNombre').innerHTML = `Combo <em style="color:var(--amarillo)">${p.nombre}</em>`;
    $('#cuenta').textContent = total(); $('#total').textContent = p.n;
    // casillas
    const slots = $('#slots'); slots.innerHTML = '';
    const lista = []; CONFIG.sabores.forEach(s => { for (let k = 0; k < estado.cuenta[s.id]; k++) lista.push(s); });
    for (let k = 0; k < p.n; k++) {
      const d = document.createElement('div'); d.className = 'slot';
      const s = lista[k];
      if (s) {
        d.classList.add('lleno');
        if (nuevo !== s.id || k !== lista.map(x => x.id).lastIndexOf(nuevo)) d.style.animation = 'none';
        if (s.img) { const im = new Image(); im.src = s.img; im.alt = s.nombre; d.appendChild(im); }
        else { const b = document.createElement('span'); b.className = 'bolita'; b.style.background = s.color; b.appendChild(svgCrispeta(30, 3)); d.appendChild(b); }
      }
      slots.appendChild(d);
    }
    // contadores
    $$('.fila').forEach(li => {
      const n = estado.cuenta[li.dataset.id];
      $('output', li).textContent = n;
      $('[data-d="-1"]', li).disabled = n === 0;
      $('[data-d="1"]', li).disabled = total() >= p.n;
    });
    const resto = p.n - total();
    $('#cajaNota').textContent = resto === 0 ? '¡Lleno! Tu combo está listo para pedir.' : (total() === 0 ? 'Toca + para llenar tu combo. Si no eliges, te lo mandamos surtido.' : `Faltan ${resto}. Si no las eliges, van surtidas.`);
    // resumen y enlaces
    const msg = mensaje();
    $('#resumen').innerHTML = `<b>Tu pedido:</b><br>${msg.replace('Hola Macondo 👋 ', '').replace(/\n/g, '<br>').replace('Mi ciudad y dirección son: ', '')}`;
    $('#btnPedir').href = enlaceWa(msg);
    $('#btnPedirTxt').textContent = `Pedir mi Combo ${p.nombre} por WhatsApp`;
    $('#barraBtn').href = enlaceWa(msg);
    $('#barraNombre').textContent = `Combo ${p.nombre} · ${pesos(p.precio)}`;
    $('#barraDetalle').textContent = `${total()}/${p.n} crispetas elegidas${resto ? ' · el resto surtidas' : ''}`;
    $('#barraGuia').hidden = true; $('#barraPedido').hidden = false;
    // pasos
    const paso = total() > 0 || resto === 0 ? 3 : 2;
    $$('.pasos-mini li').forEach(li => li.classList.toggle('activo', +li.dataset.p <= paso));
  }

  // la barra inferior se esconde cuando el botón grande de pedir está en pantalla
  const barra = $('#barra');
  new IntersectionObserver(en => barra.classList.toggle('oculta', en[0].isIntersecting), { threshold: .4 }).observe($('#pedido'));

  // ================= sin cuento =================
  $$('.sticker').forEach(st => st.addEventListener('click', () => st.setAttribute('aria-pressed', st.getAttribute('aria-pressed') !== 'true')));

  // ================= enlaces =================
  $('#lnkIg').href = `https://instagram.com/${CONFIG.instagram}`;
  $('#lnkWa').href = enlaceWa('Hola Macondo 👋 Quiero hacer un pedido.');
  $$('.wa-directo').forEach(a => a.href = enlaceWa('Hola Macondo 👋 Quiero información sobre las crispetas y los combos.'));
})();
