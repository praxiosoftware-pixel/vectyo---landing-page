// =====================================================================
// VECTYO · Panel · Editor de organigrama v0.1 (2026-12-03)
// Lienzo SVG sin librerías: módulos con forma, tamaño y colores editables,
// y flechas atadas a los módulos (siguen al módulo cuando se mueve o cambia
// de tamaño, y solo se sueltan si el usuario las desvincula).
// Se carga solo al abrir la pestaña Organigrama (import dinámico desde app.js).
// =====================================================================

const NS = 'http://www.w3.org/2000/svg';
const GRILLA = 8, MIN_W = 60, MIN_H = 36, Z_MIN = 0.25, Z_MAX = 3;
export const FORMAS = [['rectangulo', 'Rectángulo'], ['redondeado', 'Redondeado'], ['elipse', 'Elipse'], ['rombo', 'Rombo'], ['hexagono', 'Hexágono']];
const PUNTAS = [['fin', 'Al final'], ['ambas', 'En las dos'], ['ninguna', 'Sin punta']];
const ESTILOS = [['recta', 'Recta'], ['codo', 'En codo']];
// Paleta de la marca primero, y algunos de apoyo.
const PALETA = ['#542F3C', '#0057B8', '#CCDDF1', '#1D1519', '#5E5459', '#F5F2F3', '#FFFFFF', '#2E7D5B', '#C9822B', '#B3261E'];

// ---------- Utilidades de DOM ----------
function el(tag, attrs = {}, ...hijos) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'text') e.textContent = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k in e && typeof v !== 'string') e[k] = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...hijos.flat().filter((x) => x != null && x !== false));
  return e;
}
const sv = (tag, attrs = {}) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); return e; };
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2)).replace(/-/g, '').slice(0, 10);
const redondear = (v) => Math.round(v / GRILLA) * GRILLA;
const color = (c, def) => (/^#[0-9a-f]{6}$/i.test(c || '') ? c : def);
const num = (v, def, min, max) => { const n = Number(v); return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : def; };

// ---------- Datos ----------
function limpiar(d) {
  const nodos = (Array.isArray(d?.nodos) ? d.nodos : []).slice(0, 400).map((n) => ({
    id: String(n.id || uid()).slice(0, 40),
    x: num(n.x, 0, -1e5, 1e5), y: num(n.y, 0, -1e5, 1e5),
    w: num(n.w, 160, MIN_W, 2000), h: num(n.h, 64, MIN_H, 2000),
    forma: FORMAS.some(([f]) => f === n.forma) ? n.forma : 'redondeado',
    fondo: color(n.fondo, '#542F3C'), borde: color(n.borde, '#542F3C'), colorTexto: color(n.colorTexto, '#FFFFFF'),
    texto: String(n.texto ?? '').slice(0, 500),
  }));
  const ids = new Set(nodos.map((n) => n.id));
  const extremo = (e) => (e && ids.has(e.nodo) ? { nodo: e.nodo } : { x: num(e?.x, 0, -1e5, 1e5), y: num(e?.y, 0, -1e5, 1e5) });
  const flechas = (Array.isArray(d?.flechas) ? d.flechas : []).slice(0, 800).map((f) => ({
    id: String(f.id || uid()).slice(0, 40), de: extremo(f.de), a: extremo(f.a),
    color: color(f.color, '#8A7F85'), grosor: num(f.grosor, 2, 1, 8),
    estilo: f.estilo === 'codo' ? 'codo' : 'recta', punta: PUNTAS.some(([p]) => p === f.punta) ? f.punta : 'fin',
  }));
  return { nodos, flechas };
}
function ejemplo() {
  const n = (id, x, y, texto, fondo = '#542F3C', colorTexto = '#FFFFFF') => ({ id, x, y, w: 176, h: 64, forma: 'redondeado', fondo, borde: fondo, colorTexto, texto });
  const f = (de, a) => ({ id: uid(), de: { nodo: de }, a: { nodo: a }, color: '#8A7F85', grosor: 2, estilo: 'codo', punta: 'fin' });
  return {
    nodos: [n('d', 232, 40, 'Dirección'), n('v', 24, 200, 'Ventas', '#0057B8'), n('p', 232, 200, 'Producción', '#0057B8'), n('r', 440, 200, 'Redes', '#0057B8'),
      n('e', 232, 352, 'Equipo de producción', '#CCDDF1', '#1D1519')],
    flechas: [f('d', 'v'), f('d', 'p'), f('d', 'r'), f('p', 'e')],
  };
}

// ---------- Geometría ----------
function poligono(n) {
  const { x, y, w, h } = n;
  if (n.forma === 'rombo') return [[x + w / 2, y], [x + w, y + h / 2], [x + w / 2, y + h], [x, y + h / 2]];
  if (n.forma === 'hexagono') { const k = Math.min(w * 0.2, h * 0.5); return [[x + k, y], [x + w - k, y], [x + w, y + h / 2], [x + w - k, y + h], [x + k, y + h], [x, y + h / 2]]; }
  return null;
}
function dForma(n) {
  const { x, y, w, h } = n;
  const p = poligono(n);
  if (p) return 'M' + p.map((q) => q.join(' ')).join('L') + 'Z';
  if (n.forma === 'elipse') { const rx = w / 2, ry = h / 2; return `M${x} ${y + ry}a${rx} ${ry} 0 1 0 ${w} 0a${rx} ${ry} 0 1 0 ${-w} 0Z`; }
  const r = n.forma === 'redondeado' ? Math.min(14, w / 2, h / 2) : 2;
  return `M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${x + r}Q${x} ${y + h} ${x} ${y + h - r}V${y + r}Q${x} ${y} ${x + r} ${y}Z`;
}
function rayoPoligono(cx, cy, dx, dy, p) {
  let mejor = Infinity;
  for (let i = 0; i < p.length; i++) {
    const [x1, y1] = p[i], [x2, y2] = p[(i + 1) % p.length];
    const ex = x2 - x1, ey = y2 - y1, den = dx * ey - dy * ex;
    if (Math.abs(den) < 1e-9) continue;
    const t = ((x1 - cx) * ey - (y1 - cy) * ex) / den, u = ((x1 - cx) * dy - (y1 - cy) * dx) / den;
    if (t > 0 && u >= -1e-6 && u <= 1 + 1e-6 && t < mejor) mejor = t;
  }
  return mejor === Infinity ? 0 : mejor;
}
// Punto del borde del módulo en dirección a (tx, ty).
function borde(n, tx, ty) {
  const cx = n.x + n.w / 2, cy = n.y + n.h / 2, dx = tx - cx, dy = ty - cy, a = n.w / 2, b = n.h / 2;
  if (!dx && !dy) return [cx, cy];
  let t;
  if (n.forma === 'elipse') t = 1 / Math.hypot(dx / a, dy / b);
  else { const p = poligono(n); t = p ? rayoPoligono(cx, cy, dx, dy, p) : Math.min(dx ? a / Math.abs(dx) : Infinity, dy ? b / Math.abs(dy) : Infinity); }
  return [cx + dx * t, cy + dy * t];
}

// =====================================================================
export function montarOrganigrama(raiz, { inicial, guardar, alEstado = () => {}, claveVista = 'vy-org-vista' }) {
  let { nodos, flechas } = limpiar(inicial && (inicial.nodos?.length || inicial.flechas?.length) ? inicial : ejemplo());
  let porId = new Map(nodos.map((n) => [n.id, n]));
  let sel = null; // { tipo: 'nodo'|'flecha', id }
  let vista = { x: 40, y: 40, z: 1 }, vistaGuardada = false;
  try {
    const v = JSON.parse(localStorage.getItem(claveVista) || 'null');
    if (v && [v.x, v.y, v.z].every(Number.isFinite)) { vista = { x: v.x, y: v.y, z: Math.min(Z_MAX, Math.max(Z_MIN, v.z)) }; vistaGuardada = true; }
  } catch { /* sin almacenamiento */ }

  // ---------- Historial (deshacer / rehacer) ----------
  const foto = () => JSON.stringify({ nodos, flechas });
  let historial = [foto()], posHist = 0;
  function confirmar() {
    const f = foto();
    if (f === historial[posHist]) return;
    historial = historial.slice(0, posHist + 1); historial.push(f);
    if (historial.length > 60) historial.shift();
    posHist = historial.length - 1;
    programarGuardado(); pintarBarra();
  }
  function irA(i) {
    if (i < 0 || i >= historial.length) return;
    posHist = i;
    ({ nodos, flechas } = JSON.parse(historial[i]));
    porId = new Map(nodos.map((n) => [n.id, n]));
    if (sel && !(sel.tipo === 'nodo' ? porId.has(sel.id) : flechas.some((f) => f.id === sel.id))) sel = null;
    programarGuardado(); pintar(); pintarInspector(); pintarBarra();
  }

  // ---------- Guardado automático ----------
  let tGuardar = null, guardando = false, pendiente = false;
  function programarGuardado() { pendiente = true; alEstado('cambios'); clearTimeout(tGuardar); tGuardar = setTimeout(guardarYa, 900); }
  async function guardarYa() {
    clearTimeout(tGuardar);
    if (!pendiente || guardando) return;
    guardando = true; pendiente = false; alEstado('guardando');
    try { await guardar({ version: 1, nodos, flechas }); alEstado(pendiente ? 'cambios' : 'guardado'); }
    catch (e) { pendiente = true; alEstado('error', e.message); }
    guardando = false;
    if (pendiente) programarGuardado();
  }

  // ---------- Estructura ----------
  const capaFlechas = sv('g', { class: 'org-capa-flechas' });
  const capaNodos = sv('g', { class: 'org-capa-nodos' });
  const capaSel = sv('g', { class: 'org-capa-sel' });
  const mundo = sv('g');
  mundo.append(capaFlechas, capaNodos, capaSel);
  const svg = sv('svg', { class: 'org-svg', role: 'application', 'aria-label': 'Lienzo del organigrama' });
  svg.append(mundo);
  const lienzo = el('div', { class: 'org-lienzo' }, svg);
  const btn = (texto, titulo, fn, clase = '') => el('button', { type: 'button', class: 'btn sec mini ' + clase, title: titulo, 'aria-label': titulo, text: texto, onclick: fn });
  const bDeshacer = btn('↶', 'Deshacer (Ctrl+Z)', () => irA(posHist - 1));
  const bRehacer = btn('↷', 'Rehacer (Ctrl+Y)', () => irA(posHist + 1));
  const zoomTxt = el('span', { class: 'org-zoom mono chico' });
  const barra = el('div', { class: 'org-barra' },
    el('button', { type: 'button', class: 'btn mini', text: '+ Módulo', onclick: () => agregarNodo() }),
    el('span', { class: 'org-sep' }), bDeshacer, bRehacer,
    el('span', { class: 'org-sep' }),
    btn('−', 'Alejar', () => zoomEn(vista.z / 1.2)), zoomTxt, btn('+', 'Acercar', () => zoomEn(vista.z * 1.2)),
    btn('Ajustar', 'Ver todo el organigrama', () => ajustar()));
  const inspector = el('aside', { class: 'org-inspector', 'aria-label': 'Propiedades' });
  const ayuda = el('p', { class: 'org-ayuda chico suave', text: 'Arrastrá para mover · doble clic para escribir · tirá de los puntos azules para crear una flecha · rueda del mouse para acercar.' });
  raiz.replaceChildren(el('div', { class: 'org-editor' }, el('div', { class: 'org-zona' }, barra, lienzo, ayuda), inspector));

  // ---------- Dibujo ----------
  const nodosDom = new Map(), flechasDom = new Map();
  function geometria(f) {
    const nA = f.de.nodo && porId.get(f.de.nodo), nB = f.a.nodo && porId.get(f.a.nodo);
    const cA = nA ? [nA.x + nA.w / 2, nA.y + nA.h / 2] : [f.de.x, f.de.y];
    const cB = nB ? [nB.x + nB.w / 2, nB.y + nB.h / 2] : [f.a.x, f.a.y];
    if (f.estilo === 'codo') {
      // En un organigrama las flechas bajan: van por arriba/abajo salvo que los módulos estén uno al lado del otro.
      const dy = Math.abs(cB[1] - cA[1]), dx = Math.abs(cB[0] - cA[0]);
      const vertical = nA && nB ? dy > (nA.h + nB.h) / 2 + 8 || dy >= dx * 2 : dy >= dx;
      const salida = (n, c, otro) => (!n ? c : vertical ? [c[0], otro[1] > c[1] ? n.y + n.h : n.y] : [otro[0] > c[0] ? n.x + n.w : n.x, c[1]]);
      const s = salida(nA, cA, cB), e = salida(nB, cB, cA);
      if (vertical) { const m = (s[1] + e[1]) / 2; return [s, [s[0], m], [e[0], m], e]; }
      const m = (s[0] + e[0]) / 2; return [s, [m, s[1]], [m, e[1]], e];
    }
    return [nA ? borde(nA, cB[0], cB[1]) : cA, nB ? borde(nB, cA[0], cA[1]) : cB];
  }
  function punta(pts, alFinal, tam) {
    let i = alFinal ? pts.length - 1 : 0, j = alFinal ? i - 1 : 1;
    while (j >= 0 && j < pts.length && Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]) < 0.5) j += alFinal ? -1 : 1;
    if (j < 0 || j >= pts.length) return '';
    const [x, y] = pts[i], ang = Math.atan2(y - pts[j][1], x - pts[j][0]);
    const p = (a) => `${x - tam * Math.cos(ang + a)},${y - tam * Math.sin(ang + a)}`;
    return `${x},${y} ${p(0.42)} ${p(-0.42)}`;
  }
  function pintarFlecha(f) {
    let d = flechasDom.get(f.id);
    if (!d) {
      const g = sv('g', { class: 'org-flecha', 'data-tipo': 'flecha', 'data-id': f.id });
      d = { g, hit: sv('path', { class: 'org-hit' }), linea: sv('path', { class: 'org-linea' }), p1: sv('polygon'), p2: sv('polygon') };
      g.append(d.hit, d.linea, d.p1, d.p2); capaFlechas.append(g); flechasDom.set(f.id, d);
    }
    const pts = geometria(f), dd = 'M' + pts.map((p) => p.join(' ')).join('L'), tam = 7 + f.grosor * 2;
    d.hit.setAttribute('d', dd); d.linea.setAttribute('d', dd);
    d.linea.setAttribute('stroke', f.color); d.linea.setAttribute('stroke-width', f.grosor);
    for (const [pol, on, fin] of [[d.p1, f.punta !== 'ninguna', true], [d.p2, f.punta === 'ambas', false]]) {
      pol.setAttribute('points', on ? punta(pts, fin, tam) : ''); pol.setAttribute('fill', f.color);
    }
    d.g.classList.toggle('sel', sel?.tipo === 'flecha' && sel.id === f.id);
  }
  function pintarNodo(n) {
    let d = nodosDom.get(n.id);
    if (!d) {
      const g = sv('g', { class: 'org-nodo', 'data-tipo': 'nodo', 'data-id': n.id });
      const forma = sv('path', { class: 'org-forma' });
      const fo = sv('foreignObject');
      const txt = document.createElement('div'); txt.className = 'org-texto';
      fo.append(txt); g.append(forma, fo); capaNodos.append(g);
      d = { g, forma, fo, txt }; nodosDom.set(n.id, d);
    }
    d.forma.setAttribute('d', dForma(n)); d.forma.setAttribute('fill', n.fondo); d.forma.setAttribute('stroke', n.borde);
    const margen = n.forma === 'rombo' ? n.w * 0.2 : n.forma === 'elipse' ? n.w * 0.12 : n.forma === 'hexagono' ? Math.min(n.w * 0.2, n.h * 0.5) * 0.6 : 0;
    d.fo.setAttribute('x', n.x + margen); d.fo.setAttribute('y', n.y); d.fo.setAttribute('width', Math.max(10, n.w - 2 * margen)); d.fo.setAttribute('height', n.h);
    if (d.txt.textContent !== n.texto) d.txt.textContent = n.texto;
    d.txt.style.color = n.colorTexto;
    d.g.classList.toggle('sel', sel?.tipo === 'nodo' && sel.id === n.id);
  }
  function pintarSeleccion() {
    capaSel.replaceChildren();
    const r = 6 / vista.z;
    if (sel?.tipo === 'nodo') {
      const n = porId.get(sel.id); if (!n) return;
      capaSel.append(sv('rect', { class: 'org-marco', x: n.x - 4 / vista.z, y: n.y - 4 / vista.z, width: n.w + 8 / vista.z, height: n.h + 8 / vista.z, 'stroke-width': 1.5 / vista.z }));
      for (const [esq, x, y] of [['nw', n.x, n.y], ['ne', n.x + n.w, n.y], ['sw', n.x, n.y + n.h], ['se', n.x + n.w, n.y + n.h]])
        capaSel.append(sv('rect', { class: 'org-tirador esq-' + esq, 'data-tipo': 'tirador', 'data-esq': esq, x: x - r, y: y - r, width: 2 * r, height: 2 * r, 'stroke-width': 1.5 / vista.z }));
      const o = 18 / vista.z;
      for (const [lado, x, y] of [['n', n.x + n.w / 2, n.y - o], ['s', n.x + n.w / 2, n.y + n.h + o], ['o', n.x - o, n.y + n.h / 2], ['e', n.x + n.w + o, n.y + n.h / 2]])
        capaSel.append(sv('circle', { class: 'org-conector', 'data-tipo': 'conector', 'data-lado': lado, cx: x, cy: y, r: r * 1.15, 'stroke-width': 1.5 / vista.z }));
    } else if (sel?.tipo === 'flecha') {
      const f = flechas.find((x) => x.id === sel.id); if (!f) return;
      const pts = geometria(f);
      for (const [fin, p] of [['de', pts[0]], ['a', pts[pts.length - 1]]])
        capaSel.append(sv('circle', { class: 'org-extremo' + (f[fin].nodo ? ' atado' : ''), 'data-tipo': 'extremo', 'data-fin': fin, cx: p[0], cy: p[1], r: r * 1.2, 'stroke-width': 1.5 / vista.z }));
    }
  }
  let rafPend = false;
  function pintar() {
    if (rafPend) return;
    rafPend = true;
    requestAnimationFrame(() => {
      rafPend = false;
      mundo.setAttribute('transform', `translate(${vista.x} ${vista.y}) scale(${vista.z})`);
      lienzo.style.backgroundSize = `${24 * vista.z}px ${24 * vista.z}px`;
      lienzo.style.backgroundPosition = `${vista.x}px ${vista.y}px`;
      for (const [id, d] of nodosDom) if (!porId.has(id)) { d.g.remove(); nodosDom.delete(id); }
      const idsF = new Set(flechas.map((f) => f.id));
      for (const [id, d] of flechasDom) if (!idsF.has(id)) { d.g.remove(); flechasDom.delete(id); }
      nodos.forEach(pintarNodo); flechas.forEach(pintarFlecha);
      pintarSeleccion();
      zoomTxt.textContent = Math.round(vista.z * 100) + '%';
    });
  }
  function pintarBarra() { bDeshacer.disabled = posHist <= 0; bRehacer.disabled = posHist >= historial.length - 1; }

  // ---------- Vista ----------
  const guardarVista = () => { try { localStorage.setItem(claveVista, JSON.stringify(vista)); } catch { /* nada */ } };
  const aMundo = (ev) => { const r = svg.getBoundingClientRect(); return [(ev.clientX - r.left - vista.x) / vista.z, (ev.clientY - r.top - vista.y) / vista.z]; };
  function zoomEn(z, cx, cy) {
    const r = svg.getBoundingClientRect();
    cx ??= r.width / 2; cy ??= r.height / 2;
    const nz = Math.min(Z_MAX, Math.max(Z_MIN, z));
    vista = { x: cx - (cx - vista.x) * (nz / vista.z), y: cy - (cy - vista.y) * (nz / vista.z), z: nz };
    guardarVista(); pintar();
  }
  function ajustar() {
    const r = svg.getBoundingClientRect();
    const xs = [], ys = [];
    nodos.forEach((n) => { xs.push(n.x, n.x + n.w); ys.push(n.y, n.y + n.h); });
    flechas.forEach((f) => geometria(f).forEach(([x, y]) => { xs.push(x); ys.push(y); }));
    if (!xs.length || !r.width) { vista = { x: 40, y: 40, z: 1 }; guardarVista(); pintar(); return; }
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const z = Math.min(Z_MAX, Math.max(Z_MIN, Math.min((r.width - 64) / (x1 - x0 || 1), (r.height - 64) / (y1 - y0 || 1), 1.5)));
    vista = { z, x: (r.width - (x1 - x0) * z) / 2 - x0 * z, y: (r.height - (y1 - y0) * z) / 2 - y0 * z };
    guardarVista(); pintar();
  }
  svg.addEventListener('wheel', (ev) => {
    ev.preventDefault();
    const r = svg.getBoundingClientRect();
    zoomEn(vista.z * Math.exp(-ev.deltaY * (ev.ctrlKey ? 0.01 : 0.0015)), ev.clientX - r.left, ev.clientY - r.top);
  }, { passive: false });

  // ---------- Acciones ----------
  function seleccionar(s) { sel = s; pintar(); pintarInspector(); }
  function agregarNodo(base, pos) {
    const r = svg.getBoundingClientRect();
    const n = {
      id: uid(), forma: 'redondeado', fondo: '#542F3C', borde: '#542F3C', colorTexto: '#FFFFFF', texto: 'Nuevo módulo', w: 160, h: 64,
      ...(base || {}),
    };
    if (base) { n.x = base.x + 24; n.y = base.y + 24; n.id = uid(); }
    else {
      const [cx, cy] = pos || [(r.width / 2 - vista.x) / vista.z, (r.height / 2 - vista.y) / vista.z];
      n.x = redondear(cx - n.w / 2); n.y = redondear(cy - n.h / 2);
    }
    nodos.push(n); porId.set(n.id, n);
    confirmar(); seleccionar({ tipo: 'nodo', id: n.id });
    return n;
  }
  // Al borrar un módulo, sus flechas no se borran: quedan sueltas donde estaban.
  function soltarExtremos(idNodo) {
    for (const f of flechas) {
      const pts = geometria(f);
      if (f.de.nodo === idNodo) f.de = { x: pts[0][0], y: pts[0][1] };
      if (f.a.nodo === idNodo) f.a = { x: pts[pts.length - 1][0], y: pts[pts.length - 1][1] };
    }
  }
  function desvincular(f) {
    const pts = geometria(f);
    f.de = { x: pts[0][0], y: pts[0][1] }; f.a = { x: pts[pts.length - 1][0], y: pts[pts.length - 1][1] };
    confirmar(); pintar(); pintarInspector();
  }
  function borrarSeleccion() {
    if (!sel) return;
    if (sel.tipo === 'nodo') { soltarExtremos(sel.id); nodos = nodos.filter((n) => n.id !== sel.id); porId.delete(sel.id); }
    else flechas = flechas.filter((f) => f.id !== sel.id);
    sel = null; confirmar(); pintar(); pintarInspector();
  }
  const nodoEn = (x, y, excepto) => {
    for (let i = nodos.length - 1; i >= 0; i--) { const n = nodos[i]; if (n.id !== excepto && x >= n.x && x <= n.x + n.w && y >= n.y && y <= n.y + n.h) return n; }
    return null;
  };
  function marcarDestino(n) { for (const [id, d] of nodosDom) d.g.classList.toggle('destino', !!n && id === n.id); }

  // ---------- Arrastres ----------
  let arr = null;
  svg.addEventListener('pointerdown', (ev) => {
    if (ev.button !== 0 && ev.pointerType === 'mouse') return;
    cerrarEdicion();
    const t = ev.target.closest('[data-tipo]');
    const tipo = t?.dataset.tipo;
    const [mx, my] = aMundo(ev);
    svg.setPointerCapture(ev.pointerId);
    if (tipo === 'nodo') {
      const n = porId.get(t.dataset.id);
      // Traer al frente (queda último en la lista).
      nodos = nodos.filter((x) => x !== n); nodos.push(n); capaNodos.append(nodosDom.get(n.id).g);
      if (sel?.id !== n.id) seleccionar({ tipo: 'nodo', id: n.id });
      arr = { tipo: 'mover', n, dx: mx - n.x, dy: my - n.y, movio: false };
    } else if (tipo === 'tirador') {
      const n = porId.get(sel.id);
      arr = { tipo: 'tamano', n, esq: t.dataset.esq, caja: { x: n.x, y: n.y, w: n.w, h: n.h } };
    } else if (tipo === 'conector') {
      const n = porId.get(sel.id);
      const f = { id: uid(), de: { nodo: n.id }, a: { x: mx, y: my }, color: '#8A7F85', grosor: 2, estilo: 'recta', punta: 'fin' };
      flechas.push(f);
      arr = { tipo: 'conectar', f, origen: n.id, x0: mx, y0: my };
    } else if (tipo === 'extremo') {
      const f = flechas.find((x) => x.id === sel.id);
      arr = { tipo: 'extremo', f, fin: t.dataset.fin };
    } else if (tipo === 'flecha') {
      seleccionar({ tipo: 'flecha', id: t.dataset.id });
      arr = null;
    } else {
      if (sel) seleccionar(null);
      arr = { tipo: 'panear', sx: ev.clientX, sy: ev.clientY, vx: vista.x, vy: vista.y };
      lienzo.classList.add('paneando');
    }
  });
  svg.addEventListener('pointermove', (ev) => {
    if (!arr) return;
    const [mx, my] = aMundo(ev);
    if (arr.tipo === 'mover') {
      arr.n.x = redondear(mx - arr.dx); arr.n.y = redondear(my - arr.dy); arr.movio = true;
    } else if (arr.tipo === 'tamano') {
      const { caja: c, esq, n } = arr;
      let x0 = c.x, y0 = c.y, x1 = c.x + c.w, y1 = c.y + c.h;
      if (esq.includes('w')) x0 = Math.min(redondear(mx), x1 - MIN_W); else x1 = Math.max(redondear(mx), x0 + MIN_W);
      if (esq.includes('n')) y0 = Math.min(redondear(my), y1 - MIN_H); else y1 = Math.max(redondear(my), y0 + MIN_H);
      Object.assign(n, { x: x0, y: y0, w: x1 - x0, h: y1 - y0 });
    } else if (arr.tipo === 'conectar') {
      arr.f.a = { x: mx, y: my }; marcarDestino(nodoEn(mx, my, arr.origen));
    } else if (arr.tipo === 'extremo') {
      arr.f[arr.fin] = { x: mx, y: my };
      marcarDestino(nodoEn(mx, my, arr.f[arr.fin === 'de' ? 'a' : 'de'].nodo));
    } else if (arr.tipo === 'panear') {
      vista.x = arr.vx + ev.clientX - arr.sx; vista.y = arr.vy + ev.clientY - arr.sy;
    }
    pintar();
  });
  const terminar = (ev) => {
    if (!arr) return;
    const a = arr; arr = null;
    marcarDestino(null); lienzo.classList.remove('paneando');
    const [mx, my] = aMundo(ev);
    if (a.tipo === 'conectar') {
      const destino = nodoEn(mx, my, a.origen);
      if (destino) a.f.a = { nodo: destino.id };
      else if (Math.hypot(mx - a.x0, my - a.y0) < 16 / vista.z) { flechas = flechas.filter((f) => f !== a.f); pintar(); return; }
      confirmar(); seleccionar({ tipo: 'flecha', id: a.f.id });
      return;
    }
    if (a.tipo === 'extremo') {
      const otro = a.f[a.fin === 'de' ? 'a' : 'de'].nodo;
      const destino = nodoEn(mx, my, otro);
      if (destino) a.f[a.fin] = { nodo: destino.id };
      pintarInspector();
    }
    if (a.tipo === 'panear') { guardarVista(); return; }
    confirmar(); pintar();
    if (a.tipo === 'tamano' || a.tipo === 'mover') pintarInspector();
  };
  svg.addEventListener('pointerup', terminar);
  svg.addEventListener('pointercancel', terminar);

  // ---------- Escribir dentro del módulo (doble clic) ----------
  let edicion = null;
  function cerrarEdicion(guardarTexto = true) {
    if (!edicion) return;
    const { ta, n } = edicion; edicion = null;
    if (guardarTexto && porId.has(n.id)) { n.texto = ta.value.slice(0, 500); confirmar(); pintarInspector(); }
    ta.remove(); pintar();
  }
  svg.addEventListener('dblclick', (ev) => {
    const t = ev.target.closest('[data-tipo="nodo"]');
    if (!t) { if (!ev.target.closest('[data-tipo]')) agregarNodo(null, aMundo(ev)); return; }
    editarTexto(porId.get(t.dataset.id));
  });
  function editarTexto(n) {
    cerrarEdicion();
    const r = lienzo.getBoundingClientRect(), s = svg.getBoundingClientRect();
    const ta = el('textarea', { class: 'org-edicion', maxlength: 500, 'aria-label': 'Texto del módulo' });
    ta.value = n.texto;
    Object.assign(ta.style, {
      left: s.left - r.left + vista.x + n.x * vista.z + 'px', top: s.top - r.top + vista.y + n.y * vista.z + 'px',
      width: n.w * vista.z + 'px', height: n.h * vista.z + 'px', fontSize: 14 * vista.z + 'px', color: n.colorTexto, background: n.fondo,
    });
    ta.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { e.preventDefault(); cerrarEdicion(false); }
      else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); cerrarEdicion(); }
      e.stopPropagation();
    });
    ta.addEventListener('blur', () => cerrarEdicion());
    lienzo.append(ta); edicion = { ta, n };
    nodosDom.get(n.id).txt.textContent = '';
    ta.focus(); ta.select();
  }

  // ---------- Teclado ----------
  function teclas(ev) {
    if (!raiz.isConnected) return;
    const escribiendo = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || '') || document.activeElement?.isContentEditable;
    if (escribiendo || document.querySelector('dialog[open]')) return;
    const ctrl = ev.ctrlKey || ev.metaKey;
    if ((ev.key === 'Delete' || ev.key === 'Backspace') && sel) { ev.preventDefault(); borrarSeleccion(); }
    else if (ctrl && ev.key.toLowerCase() === 'z' && !ev.shiftKey) { ev.preventDefault(); irA(posHist - 1); }
    else if (ctrl && (ev.key.toLowerCase() === 'y' || (ev.key.toLowerCase() === 'z' && ev.shiftKey))) { ev.preventDefault(); irA(posHist + 1); }
    else if (ctrl && ev.key.toLowerCase() === 'd' && sel?.tipo === 'nodo') { ev.preventDefault(); agregarNodo(porId.get(sel.id)); }
    else if (ev.key === 'Enter' && sel?.tipo === 'nodo') { ev.preventDefault(); editarTexto(porId.get(sel.id)); }
    else if (ev.key === 'Escape' && sel) seleccionar(null);
  }
  document.addEventListener('keydown', teclas);

  // ---------- Inspector (panel de propiedades) ----------
  const campo = (etiqueta, control) => el('label', { class: 'org-campo' }, el('span', { class: 'chico suave', text: etiqueta }), control);
  function selectorColor(valor, alCambiar) {
    const entrada = el('input', { type: 'color', value: valor });
    entrada.addEventListener('input', () => alCambiar(entrada.value, false));
    entrada.addEventListener('change', () => alCambiar(entrada.value, true));
    // El color va por la propiedad style (la política de seguridad del panel bloquea el atributo style).
    const muestras = el('div', { class: 'org-paleta' }, PALETA.map((c) => {
      const b = el('button', { type: 'button', class: 'org-muestra', title: c, 'aria-label': 'Color ' + c, onclick: () => { entrada.value = c; alCambiar(c, true); } });
      b.style.background = c;
      return b;
    }));
    return el('div', { class: 'org-color' }, entrada, muestras);
  }
  function opciones(lista, valor, alCambiar) {
    return el('div', { class: 'org-opciones', role: 'radiogroup' }, lista.map(([v, t]) => el('button', {
      type: 'button', class: 'org-opcion' + (v === valor ? ' activa' : ''), role: 'radio', 'aria-checked': String(v === valor), text: t,
      onclick: () => alCambiar(v),
    })));
  }
  function pintarInspector() {
    if (!sel) {
      inspector.replaceChildren(el('h3', { text: 'Organigrama' }),
        el('p', { class: 'chico suave', text: `${nodos.length} módulos · ${flechas.length} flechas` }),
        el('p', { class: 'chico suave', text: 'Tocá un módulo o una flecha para cambiar su forma, tamaño y colores.' }),
        el('button', { type: 'button', class: 'btn mini', text: '+ Módulo', onclick: () => agregarNodo() }));
      return;
    }
    if (sel.tipo === 'nodo') {
      const n = porId.get(sel.id); if (!n) return;
      const cambiar = (k, v, fin = true) => { n[k] = v; pintar(); if (fin) confirmar(); };
      const texto = el('textarea', { rows: 3, maxlength: 500 }); texto.value = n.texto;
      texto.addEventListener('input', () => cambiar('texto', texto.value, false));
      texto.addEventListener('change', () => confirmar());
      const medida = (k, min) => {
        const i = el('input', { type: 'number', min, max: 2000, step: GRILLA, value: n[k] });
        i.addEventListener('change', () => { cambiar(k, num(i.value, n[k], min, 2000)); i.value = n[k]; });
        return i;
      };
      inspector.replaceChildren(el('h3', { text: 'Módulo' }),
        campo('Texto', texto),
        campo('Forma', opciones(FORMAS, n.forma, (v) => { cambiar('forma', v); pintarInspector(); })),
        el('div', { class: 'org-fila' }, campo('Ancho', medida('w', MIN_W)), campo('Alto', medida('h', MIN_H))),
        campo('Fondo', selectorColor(n.fondo, (c, fin) => cambiar('fondo', c, fin))),
        campo('Borde', selectorColor(n.borde, (c, fin) => cambiar('borde', c, fin))),
        campo('Texto', selectorColor(n.colorTexto, (c, fin) => cambiar('colorTexto', c, fin))),
        el('div', { class: 'org-acciones' },
          el('button', { type: 'button', class: 'btn sec mini', text: 'Duplicar', onclick: () => agregarNodo(n) }),
          el('button', { type: 'button', class: 'btn sec mini peligro', text: 'Borrar', onclick: borrarSeleccion })));
      return;
    }
    const f = flechas.find((x) => x.id === sel.id); if (!f) return;
    const cambiar = (k, v, fin = true) => { f[k] = v; pintar(); if (fin) confirmar(); };
    const atada = (e) => (e.nodo ? (porId.get(e.nodo)?.texto || 'un módulo').split('\n')[0].slice(0, 40) : 'suelto');
    const grosor = el('input', { type: 'range', min: 1, max: 8, step: 1, value: f.grosor });
    grosor.addEventListener('input', () => cambiar('grosor', Number(grosor.value), false));
    grosor.addEventListener('change', () => confirmar());
    inspector.replaceChildren(el('h3', { text: 'Flecha' }),
      el('p', { class: 'chico suave' }, 'Desde ', el('strong', { text: atada(f.de) }), ' hasta ', el('strong', { text: atada(f.a) }), '.'),
      campo('Trazo', opciones(ESTILOS, f.estilo, (v) => { cambiar('estilo', v); pintarInspector(); })),
      campo('Punta', opciones(PUNTAS, f.punta, (v) => { cambiar('punta', v); pintarInspector(); })),
      campo('Grosor', grosor),
      campo('Color', selectorColor(f.color, (c, fin) => cambiar('color', c, fin))),
      el('p', { class: 'chico suave', text: 'La flecha sigue a sus módulos aunque los muevas. Para soltarla: Desvincular, o arrastrá una punta afuera.' }),
      el('div', { class: 'org-acciones' },
        el('button', { type: 'button', class: 'btn sec mini', text: 'Desvincular', disabled: !f.de.nodo && !f.a.nodo, onclick: () => desvincular(f) }),
        el('button', { type: 'button', class: 'btn sec mini peligro', text: 'Borrar', onclick: borrarSeleccion })));
  }

  // ---------- Arranque ----------
  const alSalir = () => { if (pendiente) guardarYa(); };
  addEventListener('beforeunload', alSalir);
  pintar(); pintarInspector(); pintarBarra();
  if (!vistaGuardada) requestAnimationFrame(ajustar);
  if (!(inicial && (inicial.nodos?.length || inicial.flechas?.length))) programarGuardado(); // guarda el ejemplo inicial

  return {
    async cerrar() {
      document.removeEventListener('keydown', teclas);
      removeEventListener('beforeunload', alSalir);
      cerrarEdicion();
      await guardarYa();
    },
  };
}
