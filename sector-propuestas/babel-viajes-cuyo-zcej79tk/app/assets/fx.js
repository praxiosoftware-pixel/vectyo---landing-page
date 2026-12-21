// Babel Viajes · CRM · librería de efectos (sin dependencias). Prototipo de Vectyo.
// Resortes, cursor propio, botones magnéticos, tilt 3D, luz que sigue al cursor, ripple, scramble,
// contadores, aparición con scroll, scroll suave, FLIP, marquee, grano, gradiente de malla y partículas.

export const mov = !matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('forzar-mov');
export const fino = matchMedia('(pointer: fine)').matches;
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const esperar = ms => new Promise(r => setTimeout(r, ms));
export const raf = () => new Promise(r => requestAnimationFrame(r));
export const fmt = n => Math.round(n).toLocaleString('es-AR');

// ---------- resorte (física real: rigidez, amortiguación, masa) ----------
export function resorte({ desde = 0, hasta = 1, rigidez = 170, amort = 18, masa = 1, vel = 0, alCambiar, precision = .001 }) {
  return new Promise(ok => {
    let x = desde, v = vel, ult = performance.now();
    function paso(ahora) {
      const dt = Math.min(.064, (ahora - ult) / 1000); ult = ahora;
      const sub = 4;
      for (let i = 0; i < sub; i++) {
        const f = -rigidez * (x - hasta) - amort * v;
        v += (f / masa) * (dt / sub); x += v * (dt / sub);
      }
      alCambiar(x);
      if (Math.abs(v) < precision && Math.abs(x - hasta) < precision) { alCambiar(hasta); ok(); return; }
      requestAnimationFrame(paso);
    }
    requestAnimationFrame(paso);
  });
}

// ---------- cursor propio con estados ----------
export function cursor() {
  if (!fino) return;
  const H = document.documentElement;
  H.classList.add('cursor-on');
  const dot = Object.assign(document.createElement('div'), { className: 'cur cur-dot' });
  const ring = Object.assign(document.createElement('div'), { className: 'cur cur-ring', innerHTML: '<span></span>' });
  document.body.append(dot, ring);
  const lab = ring.firstChild;
  let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my, forzado = null;
  addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; dot.style.transform = `translate(${mx}px,${my}px)`; }, { passive: true });
  addEventListener('pointerdown', () => H.classList.add('cur-abajo'));
  addEventListener('pointerup', () => H.classList.remove('cur-abajo'));
  document.addEventListener('pointerover', e => {
    if (forzado) return;
    const t = e.target.closest('[data-cursor], a, button, input, textarea, select, [role=button], label');
    if (!t) { H.dataset.cur = ''; return; }
    if (t.dataset.cursor) { H.dataset.cur = t.dataset.cursor; lab.textContent = t.dataset.cursorTxt || ({ ver: 'Ver', arrastrar: 'Arrastrá', abrir: 'Abrir' })[t.dataset.cursor] || ''; }
    else if (t.matches('input:not([type=range]):not([type=checkbox]), textarea')) H.dataset.cur = 'texto';
    else H.dataset.cur = 'link';
  });
  (function loop() { rx = lerp(rx, mx, .2); ry = lerp(ry, my, .2); ring.style.transform = `translate(${rx}px,${ry}px)`; requestAnimationFrame(loop); })();
  return { forzar(estado, txt) { forzado = estado; H.dataset.cur = estado || ''; lab.textContent = txt || ''; } };
}

// ---------- botones magnéticos ----------
export function magnetico(raiz = document) {
  if (!fino) return;
  raiz.querySelectorAll('[data-magnetic]:not([data-mg-on])').forEach(el => {
    el.dataset.mgOn = 1;
    const fuerza = +el.dataset.magnetic || .35;
    let x = 0, y = 0, tx = 0, ty = 0, andando = false;
    const hijo = el.querySelector('.mg-in');
    function loop() {
      x = lerp(x, tx, .18); y = lerp(y, ty, .18);
      el.style.translate = `${x}px ${y}px`;
      if (hijo) hijo.style.translate = `${x * .45}px ${y * .45}px`;
      if (Math.abs(x - tx) + Math.abs(y - ty) > .05) requestAnimationFrame(loop); else andando = false;
    }
    const mover = () => { if (!andando) { andando = true; requestAnimationFrame(loop); } };
    el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); tx = (e.clientX - r.left - r.width / 2) * fuerza; ty = (e.clientY - r.top - r.height / 2) * fuerza; mover(); });
    el.addEventListener('pointerleave', () => {
      const sx = x, sy = y; tx = ty = 0;
      resorte({ desde: 1, hasta: 0, rigidez: 260, amort: 9, alCambiar: k => { x = sx * k; y = sy * k; el.style.translate = `${x}px ${y}px`; if (hijo) hijo.style.translate = `${x * .45}px ${y * .45}px`; } });
    });
  });
}

// ---------- tilt 3D ----------
export function tilt(raiz = document) {
  if (!fino) return;
  raiz.querySelectorAll('[data-tilt]:not([data-tl-on])').forEach(el => {
    el.dataset.tlOn = 1;
    const max = +el.dataset.tilt || 10;
    if (!el.querySelector('.brillo3d')) el.insertAdjacentHTML('beforeend', '<i class="brillo3d"></i>');
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
      el.classList.add('activo');
      el.style.transform = `perspective(900px) rotateX(${-py * max}deg) rotateY(${px * max}deg) translateZ(6px)`;
      el.style.setProperty('--ga', Math.atan2(py, px) * 180 / Math.PI + 90); el.style.setProperty('--go', .9);
    });
    el.addEventListener('pointerleave', () => { el.classList.remove('activo'); el.style.transform = ''; el.style.setProperty('--go', 0); });
  });
}

// ---------- luz del cursor sobre el vidrio ----------
export function luz() {
  document.addEventListener('pointermove', e => {
    const g = e.target.closest && e.target.closest('.glass');
    if (!g) return;
    const r = g.getBoundingClientRect();
    g.style.setProperty('--mx', e.clientX - r.left + 'px'); g.style.setProperty('--my', e.clientY - r.top + 'px');
  }, { passive: true });
}

// ---------- ripple en botones ----------
export function ondas() {
  document.addEventListener('pointerdown', e => {
    const b = e.target.closest('.btn'); if (!b) return;
    const r = b.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2.2;
    const o = document.createElement('span'); o.className = 'onda';
    o.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
    b.appendChild(o); setTimeout(() => o.remove(), 750);
  });
}

// botón que pasa por cargando → listo (micro-interacción con morph de ancho)
export async function botonListo(b, txtListo, ms = 900) {
  if (b.dataset.ocupado) return; b.dataset.ocupado = 1;
  const html = b.innerHTML, w0 = b.offsetWidth;
  b.style.width = w0 + 'px';
  b.innerHTML = '<span class="giro"></span>';
  await raf(); b.style.width = '44px';
  document.documentElement.dataset.cur = 'cargando';
  await esperar(ms);
  b.classList.add('ok');
  b.innerHTML = `<svg viewBox="0 0 24 24" class="ic tilde"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>${txtListo}`;
  b.style.width = 'auto'; const w1 = b.offsetWidth; b.style.width = '44px'; await raf(); b.style.width = w1 + 'px';
  document.documentElement.dataset.cur = 'link';
  return () => { b.classList.remove('ok'); b.innerHTML = html; b.style.width = ''; delete b.dataset.ocupado; };
}

// ---------- texto que se desordena y se arma ----------
const SIGNOS = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ0123456789·$%#@&';
export function scramble(el, txt = el.textContent, ms = 700) {
  const n = txt.length, t0 = performance.now();
  return new Promise(ok => {
    (function f(t) {
      const p = clamp((t - t0) / ms);
      let s = '';
      for (let i = 0; i < n; i++) {
        s += p > i / n * .75 + .2 || txt[i] === ' ' ? txt[i] : SIGNOS[(Math.random() * SIGNOS.length) | 0];
      }
      el.textContent = p >= 1 ? txt : s;
      p < 1 ? requestAnimationFrame(f) : ok();
    })(t0);
  });
}

// ---------- contador animado (con resorte, respeta prefijo y sufijo) ----------
export function contador(el, hasta, { desde = 0, rigidez = 60, amort = 14 } = {}) {
  const orig = el.dataset.orig || el.textContent; el.dataset.orig = orig;
  const m = orig.match(/^([^\d]*)([\d.,]+)(.*)$/);
  if (!m) return;
  const pre = m[1], suf = m[3], dec = m[2].includes(',') ? m[2].split(',')[1].length : 0;
  const fin = hasta ?? +m[2].replace(/\./g, '').replace(',', '.');
  const pinta = v => el.textContent = pre + (dec ? v.toLocaleString('es-AR', { minimumFractionDigits: dec, maximumFractionDigits: dec }) : fmt(v)) + suf;
  return resorte({ desde, hasta: fin, rigidez, amort, precision: .01, alCambiar: v => pinta(Math.max(0, v)) }).then(() => { pinta(fin); el.dataset.orig = el.textContent; });
}

// ---------- tipografía partida en letras ----------
export function partir(el) {
  if (el.dataset.partido) return el;
  el.dataset.partido = 1; el.classList.add('split');
  let i = 0;
  const pasar = nodo => {
    [...nodo.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(p => {
          if (!p) return;
          if (/^\s+$/.test(p)) { frag.append(' '); return; }
          const w = document.createElement('span'); w.className = 'pal';
          [...p].forEach(c => { const s = document.createElement('span'); s.className = 'ch'; s.textContent = c; s.style.setProperty('--i', i++); w.append(s); });
          frag.append(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && n.tagName !== 'BR') pasar(n);
    });
  };
  pasar(el);
  return el;
}

// ---------- aparición con scroll, escalonada ----------
export function aparecer(raiz = document, scrollRaiz = null) {
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target; el.classList.add('visto'); io.unobserve(el);
    if (el.classList.contains('split')) el.classList.add('ver');
    if (el.dataset.contar !== undefined) contador(el);
  }), { root: scrollRaiz, rootMargin: '0px 0px -8% 0px', threshold: .08 });
  raiz.querySelectorAll('[data-stagger]').forEach(g => {
    const paso = +g.dataset.stagger || 70;
    [...g.querySelectorAll(':scope > [data-reveal], :scope > * > [data-reveal]')].forEach((h, i) => h.style.setProperty('--d', i * paso));
  });
  raiz.querySelectorAll('[data-reveal]:not([data-reveal=mascara]), .split, [data-contar]').forEach(el => io.observe(el));
  // la máscara recorta el elemento entero y el observador no lo ve: se mira a un testigo invisible en su lugar
  raiz.querySelectorAll('[data-reveal=mascara]').forEach(el => {
    const io2 = new IntersectionObserver(es => { if (es[0].isIntersecting) { el.classList.add('visto'); io2.disconnect(); } }, { root: scrollRaiz, rootMargin: '0px 0px -8% 0px', threshold: .08 });
    const sombra = document.createElement('div'); sombra.style.cssText = 'position:absolute;pointer-events:none;visibility:hidden';
    // el testigo va en el padre, con la misma caja que el elemento
    const p = el.parentElement;
    if (getComputedStyle(p).position === 'static') p.style.position = 'relative';
    sombra.style.left = el.offsetLeft + 'px'; sombra.style.top = el.offsetTop + 'px'; sombra.style.width = el.offsetWidth + 'px'; sombra.style.height = el.offsetHeight + 'px';
    p.appendChild(sombra); io2.observe(sombra);
  });
  return io;
}

// ---------- scroll suave (inercia propia) ----------
export function scrollSuave(cont = null, { factor = .1 } = {}) {
  const esDoc = !cont, el = cont || document.scrollingElement;
  let meta = el.scrollTop, actual = meta, andando = false, vel = 0;
  const max = () => el.scrollHeight - (esDoc ? innerHeight : el.clientHeight);
  const api = { vel: () => vel, ir(y) { meta = clamp(y, 0, max()); arrancar(); } };
  function loop() {
    const prev = actual;
    actual = lerp(actual, meta, factor);
    if (Math.abs(meta - actual) < .4) actual = meta;
    el.scrollTop = actual; vel = actual - prev;
    if (actual !== meta) requestAnimationFrame(loop); else { andando = false; vel = 0; }
  }
  function arrancar() { if (!andando) { andando = true; requestAnimationFrame(loop); } }
  (esDoc ? window : el).addEventListener('wheel', e => {
    if (e.ctrlKey) return;
    let t = e.target; while (t && t !== el && t !== document.body) { if (t.scrollHeight > t.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(t).overflowY)) return; t = t.parentElement; }
    e.preventDefault();
    if (!andando) meta = actual = el.scrollTop;
    meta = clamp(meta + e.deltaY * (e.deltaMode === 1 ? 32 : 1), 0, max()); arrancar();
  }, { passive: false });
  (esDoc ? window : el).addEventListener('scroll', () => { if (!andando) meta = actual = el.scrollTop; }, { passive: true });
  return api;
}

// ---------- FLIP: transición de layout ----------
export function flip(els, cambiar, { rigidez = 220, amort = 24 } = {}) {
  const antes = new Map(); els().forEach(e => antes.set(e, e.getBoundingClientRect()));
  cambiar();
  const ahora = els();
  ahora.forEach(e => {
    const a = antes.get(e), b = e.getBoundingClientRect();
    if (!a) { e.animate([{ opacity: 0, transform: 'scale(.85)' }, { opacity: 1, transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.34,1.56,.64,1)' }); return; }
    const dx = a.left - b.left, dy = a.top - b.top, sx = a.width / b.width, sy = a.height / b.height;
    if (!dx && !dy && sx === 1 && sy === 1) return;
    e.style.transformOrigin = '0 0';
    resorte({ desde: 1, hasta: 0, rigidez, amort, alCambiar: k => { e.style.transform = `translate(${dx * k}px,${dy * k}px) scale(${1 + (sx - 1) * k},${1 + (sy - 1) * k})`; } })
      .then(() => { e.style.transform = ''; e.style.transformOrigin = ''; });
  });
}

// ---------- transición de vista (API nativa con respaldo) ----------
export function transicion(fn, tipo) {
  if (!document.startViewTransition) { fn(); return Promise.resolve(); }
  if (tipo) document.documentElement.dataset.vt = tipo;
  const vt = document.startViewTransition(fn);
  vt.ready.catch(() => {}); vt.updateCallbackDone.catch(() => {});
  return vt.finished.catch(() => {}).finally(() => delete document.documentElement.dataset.vt);
}

// ---------- marquee infinito que reacciona a la velocidad del scroll ----------
export function marquee(el, { vel = 40, dir = 1, scroll = null } = {}) {
  const pista = el.querySelector('.pista');
  pista.innerHTML += pista.innerHTML;
  let x = 0, ult = performance.now(), extra = 0;
  (function loop(t) {
    if (!el.isConnected) return;
    const dt = (t - ult) / 1000; ult = t;
    const v = scroll ? scroll.vel() : 0; extra = lerp(extra, Math.abs(v) * 6, .1);
    x -= (vel + extra) * dir * dt;
    const w = pista.scrollWidth / 2;
    if (x <= -w) x += w; if (x > 0) x -= w;
    pista.style.transform = `translateX(${x}px) skewX(${clamp(v * -.4, -12, 12)}deg)`;
    requestAnimationFrame(loop);
  })(ult);
}

// ---------- grano dinámico ----------
export function grano() {
  const c = Object.assign(document.createElement('canvas'), { className: 'grano', width: 160, height: 160 });
  document.body.appendChild(c);
  const x = c.getContext('2d'), img = x.createImageData(160, 160), d = img.data;
  let f = 0;
  (function loop() {
    if (f++ % 3 === 0) {
      for (let i = 0; i < d.length; i += 4) { const v = Math.random() * 255; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; }
      x.putImageData(img, 0, 0);
    }
    requestAnimationFrame(loop);
  })();
}

// ---------- gradiente de malla animado (2D, liviano) ----------
export function malla(canvas, { colores, interactivo = true, escala = .12 } = {}) {
  const x = canvas.getContext('2d');
  let w, h, mx = .5, my = .5, tmx = .5, tmy = .5;
  const tam = () => { w = canvas.width = Math.ceil(canvas.clientWidth * escala); h = canvas.height = Math.ceil(canvas.clientHeight * escala); };
  tam(); addEventListener('resize', tam);
  if (interactivo) addEventListener('pointermove', e => { tmx = e.clientX / innerWidth; tmy = e.clientY / innerHeight; }, { passive: true });
  const blobs = colores().map((c, i) => ({ i, fx: .13 + i * .07, fy: .11 + i * .05, ph: i * 1.7 }));
  let cuadro = 0;
  (function loop(t) {
    if (cuadro++ % 2) { requestAnimationFrame(loop); return; }
    t /= 1000; mx = lerp(mx, tmx, .05); my = lerp(my, tmy, .05);
    const cs = colores();
    x.fillStyle = cs[0]; x.fillRect(0, 0, w, h);
    blobs.forEach((b, i) => {
      if (!i) return;
      let px = .5 + Math.sin(t * b.fx + b.ph) * .42, py = .5 + Math.cos(t * b.fy + b.ph * 1.3) * .42;
      if (i === 1) { px = lerp(px, mx, .55); py = lerp(py, my, .55); }
      const r = Math.max(w, h) * (.55 + .12 * Math.sin(t * .3 + i));
      const g = x.createRadialGradient(px * w, py * h, 0, px * w, py * h, r);
      g.addColorStop(0, cs[i]); g.addColorStop(1, 'transparent');
      x.fillStyle = g; x.fillRect(0, 0, w, h);
    });
    requestAnimationFrame(loop);
  })(0);
}

// ---------- sistema de partículas interactivo ----------
export function particulas(canvas, { cantidad = 120, color = 'rgba(35,64,200,.7)', destino = null, repeler = 90, enlazar = 0, tam = 1.6 } = {}) {
  const x = canvas.getContext('2d'), dpr = Math.min(2, devicePixelRatio);
  let w, h, mx = -999, my = -999;
  const tamCanvas = () => { const r = canvas.getBoundingClientRect(); w = r.width; h = r.height; canvas.width = w * dpr; canvas.height = h * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0); };
  tamCanvas(); addEventListener('resize', tamCanvas);
  canvas.parentElement.addEventListener('pointermove', e => { const r = canvas.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
  canvas.parentElement.addEventListener('pointerleave', () => { mx = my = -999; });
  let ps = Array.from({ length: cantidad }, (_, i) => ({ x: Math.random() * w, y: Math.random() * h, vx: 0, vy: 0, i, s: tam * (.6 + Math.random() * .8) }));
  let metas = null;
  const api = {
    formar(fn) { metas = fn ? ps.map((p, i) => fn(i, ps.length, w, h)) : null; },
    estallar(cx, cy, n = 40, colores = ['#2340C8', '#C2185B', '#7FA0FF', '#FFC14D']) {
      for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = 4 + Math.random() * 8; ps.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 4, vida: 1, s: 2 + Math.random() * 3, c: colores[i % colores.length], conf: true, rot: Math.random() * 6 }); }
    }
  };
  if (destino) api.formar(destino);
  (function loop(t) {
    if (!canvas.isConnected) return;
    x.clearRect(0, 0, w, h);
    ps = ps.filter(p => !p.conf || p.vida > 0);
    for (const p of ps) {
      if (p.conf) {
        p.vy += .25; p.vx *= .98; p.x += p.vx; p.y += p.vy; p.vida -= .012; p.rot += .2;
        x.save(); x.globalAlpha = Math.max(0, p.vida); x.translate(p.x, p.y); x.rotate(p.rot); x.fillStyle = p.c; x.fillRect(-p.s, -p.s / 2, p.s * 2, p.s); x.restore();
        continue;
      }
      const m = metas && metas[p.i];
      if (m) { p.vx += (m.x - p.x) * .012; p.vy += (m.y - p.y) * .012; }
      else { p.vx += Math.sin(t / 1400 + p.i) * .012; p.vy += Math.cos(t / 1700 + p.i * 1.3) * .012; }
      const dx = p.x - mx, dy = p.y - my, d2 = dx * dx + dy * dy;
      if (d2 < repeler * repeler) { const d = Math.sqrt(d2) || 1, f = (repeler - d) / repeler; p.vx += dx / d * f * 2.2; p.vy += dy / d * f * 2.2; }
      p.vx *= .9; p.vy *= .9; p.x += p.vx; p.y += p.vy;
      if (!m) { if (p.x < 0) p.x += w; if (p.x > w) p.x -= w; if (p.y < 0) p.y += h; if (p.y > h) p.y -= h; }
      x.fillStyle = typeof color === 'function' ? color(p) : color;
      x.beginPath(); x.arc(p.x, p.y, p.s, 0, 6.283); x.fill();
    }
    if (enlazar) {
      x.lineWidth = .6;
      for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) {
        const a = ps[i], b = ps[j]; if (a.conf || b.conf) continue;
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < enlazar) { x.strokeStyle = `rgba(120,145,255,${(1 - d / enlazar) * .35})`; x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); x.stroke(); }
      }
    }
    requestAnimationFrame(loop);
  })(0);
  return api;
}

// ---------- aviso ----------
export function aviso(txt, ico = '<svg viewBox="0 0 24 24" class="ic"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>') {
  let c = document.querySelector('.toasts'); if (!c) { c = document.createElement('div'); c.className = 'toasts'; document.body.appendChild(c); }
  const t = document.createElement('div'); t.className = 'toast glass'; t.innerHTML = ico + txt; c.appendChild(t);
  t.animate([{ opacity: 0, transform: 'translateY(30px) scale(.9)' }, { opacity: 1, transform: 'none' }], { duration: 550, easing: 'cubic-bezier(.34,1.56,.64,1)' });
  setTimeout(() => t.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateX(40px)' }], { duration: 350, fill: 'forwards' }).finished.then(() => t.remove()), 2800);
}

// arranque común
export let CUR = null;
export function base() { luz(); ondas(); magnetico(); tilt(); }
