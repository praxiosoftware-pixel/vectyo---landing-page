// Armazón de los paneles de Babel Viajes: el administrativo (Renzo) y el de empleado (las asesoras).
// Menú según el rol, selector de sucursal, temas por persona, rutas, buscador, avisos, ficha y paneles laterales.
import * as fx from './fx.js';
import { iconos, ico } from './iconos.js';
import { modulosDe } from './modulos.js';
import { VISTAS } from './vistas.js';
import * as D from './datos.js';
import * as S from './store.js';
import { av, usd, esc } from './util.js';
import { abrirCotizador } from './cotizador.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const H = document.documentElement;
const ROL = document.body.dataset.rol === 'empleado' ? 'empleado' : 'admin';
const MODS = modulosDe(ROL);
const vista = $('#vista');

// ---------- quién soy ----------
const yoId = () => ROL === 'admin' ? 'renzo' : S.get('yoEmpleado', 'camila');
const yo = () => D.persona(yoId()) || D.persona('camila');
const puedeAmbas = () => ROL === 'admin' || yo().permisos?.ambas;
const sucActual = () => puedeAmbas() ? D.suc() : yo().suc;
// en el panel empleado cada una ve lo suyo y lo que no tiene asesora en su sucursal
const mio = p => ROL === 'admin' || p.as === yoId() || (!p.as && p.suc === yo().suc);
const visibles = lista => D.deSuc(lista, sucActual()).filter(mio);

// ---------- tema de cada persona ----------
const OSC = ['#0A1033', '#2340C8', '#5A1240', '#14237A', '#0F1A55', '#3B1B7A'];
let fondoTema = D.TEMAS.azul.fondo;
function aplicarTema() {
  const t = D.TEMAS[yo().tema] || D.TEMAS.azul;
  H.style.setProperty('--azul', t.a); H.style.setProperty('--azul-2', t.b); H.dataset.tema = yo().tema || 'azul';
  fondoTema = t.fondo;
}
aplicarTema();
fx.malla($('.fondo'), { colores: () => H.classList.contains('osc') ? OSC : fondoTema });
fx.base();
const confeti = fx.particulas($('.confeti'), { cantidad: 0 });

// ---------- menú ----------
const menu = $('.menu');
function armarMenu() {
  let grupo = null, html = '<span class="indicador"></span>';
  MODS.forEach(m => {
    if (m.grupo !== grupo) { grupo = m.grupo; html += grupo ? `<div class="grupo">${grupo}</div>` : '<div style="height:6px"></div>'; }
    html += `<a href="#/${m.id}" class="item" data-id="${m.id}">${ico(m.ico)}<span>${m.nombre}</span><em class="bd" data-bd="${m.id}"></em></a>`;
  });
  menu.innerHTML = html;
  $('.abajo').innerHTML = MODS.filter(m => m.movil).map(m => `<a href="#/${m.id}" class="it" data-id="${m.id}">${ico(m.ico)}<span>${m.nombre.split(' ')[0]}</span><em class="bd" data-bd="${m.id}"></em></a>`).join('') +
    `<button class="it mas">${ico('grilla')}<span>Más</span></button>`;
  badges();
}
// el número de la bandeja = chats sin abrir (como WhatsApp), no mensajes
function badges() {
  const sinLeer = visibles(D.PERSONAS).filter(p => p.conv && p.conv.nl > 0).length;
  const val = { bandeja: sinLeer, comentarios: ROL === 'admin' ? 23 : 0 };
  $$('[data-bd]').forEach(b => { const n = val[b.dataset.bd] || 0; b.textContent = n; b.hidden = !n; });
  document.title = (sinLeer ? `(${sinLeer}) ` : '') + document.title.replace(/^\(\d+\) /, '');
}
const ind = () => $('.indicador');
function moverIndicador(id) {
  const it = $(`.item[data-id="${id}"]`);
  $$('.item, .abajo .it').forEach(i => i.classList.toggle('on', i.dataset.id === id));
  if (!it) return;
  ind().style.transform = `translateY(${it.offsetTop}px)`; ind().style.height = it.offsetHeight + 'px';
}

// ---------- yo (abajo a la izquierda y arriba a la derecha) ----------
function pintarYo() {
  const y = yo();
  $('.yo').innerHTML = `${av(y)}<span class="yo-t"><b>${esc(y.nombre)}</b><small>${ROL === 'admin' ? 'Dueño · panel administrativo' : `${esc(y.puesto)} · ${y.suc}`}</small></span><span class="en-linea"></span>`;
  $('.yo-top').outerHTML = av(y, 'yo-top');
  $('.yo').href = ROL === 'admin' ? '#/ajustes/cuenta' : '#/perfil';
}
$('.top').addEventListener('click', e => { if (e.target.closest('.yo-top')) location.hash = ROL === 'admin' ? '#/ajustes/cuenta' : '#/perfil'; });

// ---------- sucursal ----------
const SUC_OP = [['ambas', 'Las dos sucursales', 'San Luis y Mendoza juntas'], ['San Luis', 'San Luis', 'Solo la sucursal San Luis'], ['Mendoza', 'Mendoza', 'Solo la sucursal Mendoza']];
function pintarSuc() {
  const s = sucActual();
  const html = `<span class="av n chico">${s === 'ambas' ? '2' : s === 'San Luis' ? 'SL' : 'MZ'}</span><span class="suc-t"><b>${s === 'ambas' ? 'San Luis · Mendoza' : s}</b><small>${s === 'ambas' ? 'Las dos sucursales' : 'Sucursal ' + s}</small></span>${puedeAmbas() ? ico('flecha', 'fl') : ''}`;
  $$('.suc').forEach(b => { b.innerHTML = html; b.classList.toggle('fija', !puedeAmbas()); b.title = puedeAmbas() ? 'Cambiar de sucursal' : 'Tu sucursal'; });
}
function popover(anc, html, alElegir) {
  cerrarPop();
  const p = document.createElement('div'); p.className = 'pop glass'; p.innerHTML = html; document.body.appendChild(p);
  const r = anc.getBoundingClientRect(), w = Math.min(innerWidth - 20, Math.max(r.width, 270));
  p.style.width = w + 'px';
  p.style.left = Math.min(innerWidth - w - 10, Math.max(10, r.left)) + 'px';
  p.style.top = (r.bottom + 6 + p.offsetHeight > innerHeight ? Math.max(10, r.top - p.offsetHeight - 6) : r.bottom + 6) + 'px';
  p.animate([{ opacity: 0, transform: 'translateY(-6px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.22,1,.36,1)' });
  iconos(p);
  p.addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) { cerrarPop(); alElegir(b.dataset.v); } });
  setTimeout(() => addEventListener('pointerdown', fueraPop), 0);
  return p;
}
function fueraPop(e) { if (!e.target.closest('.pop')) cerrarPop(); }
function cerrarPop() { $('.pop')?.remove(); removeEventListener('pointerdown', fueraPop); }
document.addEventListener('click', e => {
  const b = e.target.closest('.suc'); if (!b || !puedeAmbas()) return;
  const s = sucActual();
  popover(b, `<div class="pop-t">Ver la información de</div>` + SUC_OP.map(([v, t, d]) => {
    const n = D.deSuc(D.PERSONAS, v).filter(p => p.conv && p.conv.nl > 0).length;
    return `<button data-v="${v}" class="${v === s ? 'on' : ''}"><span class="q"><b>${t}</b><small>${d}</small></span>${n ? `<em class="bd" title="Chats sin leer">${n}</em>` : ''}${v === s ? ico('check', 'ok') : ''}</button>`; }).join(''),
  v => { if (v === sucActual()) return; S.set('suc', v); pintarSuc(); refrescar(); fx.aviso(v === 'ambas' ? 'Mostrando las dos sucursales' : `Mostrando solo ${v}`, ico('mapa')); });
});

// ---------- campana: avisos de verdad, cada uno lleva a su lugar ----------
function avisos() {
  const l = [], vs = visibles(D.PERSONAS);
  vs.filter(p => p.conv && p.conv.nl > 0).sort((a, b) => b.conv.esp - a.conv.esp).slice(0, 4)
    .forEach(p => l.push([`bandeja/${p.id}`, 'chat', `${p.nombre} espera respuesta`, `${p.conv.nl} sin leer · ${p.viaje}`]));
  vs.filter(p => p.prox && /Hoy|Vencida/.test(p.prox.vence)).forEach(p => l.push([`cli:${p.id}`, 'tarjeta', `${p.prox.n} de ${p.nombre}`, `${usd(p.prox.monto)} · ${p.prox.vence}`]));
  vs.filter(p => p.etapa === 'sena').forEach(p => l.push([`cli:${p.id}`, 'reloj', `Seña de ${p.nombre}`, `Vence ${p.senaVence || 'pronto'}`]));
  return l;
}
$('.campana').addEventListener('click', e => {
  const l = avisos();
  popover(e.currentTarget, `<div class="pop-t">Avisos · ${l.length}</div>` + (l.map(([v, i, t, d]) => `<button data-v="${v}">${ico(i)}<span class="q"><b>${t}</b><small>${d}</small></span></button>`).join('') || '<p class="sub" style="padding:10px">No hay nada pendiente.</p>'),
    v => v.startsWith('cli:') ? abrirFicha(D.cli(v.slice(4))) : (location.hash = '#/' + v));
});
function pintarCampana() { $('.campana .punto').hidden = !avisos().length; }

// ---------- pestañas con píldora ----------
function pestanas(raiz, alCambiar) {
  $$('.tabs', raiz).forEach(t => {
    if (alCambiar) t._cb = alCambiar;
    if (t.dataset.ok) return; t.dataset.ok = 1;
    const p = document.createElement('i'); p.className = 'pild'; t.prepend(p);
    const poner = b => { p.style.transform = `translateX(${b.offsetLeft}px)`; p.style.width = b.offsetWidth + 'px'; };
    const on = $('button.on', t) || $('button', t); on.classList.add('on');
    requestAnimationFrame(() => poner(on));
    new ResizeObserver(() => { const b = $('button.on', t); b && poner(b); }).observe(t);
    t.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b || b.classList.contains('on')) return;
      $$('button', t).forEach(x => x.classList.toggle('on', x === b)); poner(b);
      t._cb && t._cb(b.dataset.v, t);
    });
  });
}
// interruptores
document.addEventListener('click', e => {
  const t = e.target.closest('.tg'); if (!t || t.disabled) return;
  t.classList.toggle('on');
  t.dispatchEvent(new CustomEvent('cambio', { bubbles: true, detail: t.classList.contains('on') }));
});

// ---------- rutas ----------
const ctx = { fx, ir: (r, o) => ir(r, o), pestanas, abrirFicha, cerrarFicha, abrirPanel, cerrarPanel, aviso: fx.aviso, iconos, popover,
  rol: ROL, yo, yoId, suc: sucActual, mio, visibles, refrescar, aplicarTema: () => { aplicarTema(); pintarYo(); }, badges: () => { badges(); pintarCampana(); },
  cotizar: p => abrirCotizador(ctx, p),
  confeti(x, y, n = 70) { confeti.estallar(x, y, n); },
  colocar(raiz) { iconos(raiz); fx.magnetico(raiz); pestanas(raiz); fx.aparecer(raiz, vista); } };
let actual = null;
async function ir(ruta, { compartido = false } = {}) {
  let [id, param] = ruta.split('/');
  if (!MODS.find(m => m.id === id)) id = 'inicio';
  const V = VISTAS[id], m = MODS.find(x => x.id === id);
  const clave = id + '/' + (param || '');
  if (clave === actual) return; const previo = actual; actual = clave;
  moverIndicador(m.id); cerrarMenuMovil(); cerrarPop();
  $('#miga').textContent = m.nombre; document.title = m.nombre + (ROL === 'admin' ? ' · Babel Viajes' : ' · Babel Viajes · Empleado');
  badges();
  if (ROL === 'empleado' && !yo().acceso) { vista.innerHTML = `<div class="bloq glass">${ico('persona')}<h2>Tu acceso está en pausa</h2><p>Renzo tiene que volver a darte acceso desde Ajustes → Equipo y accesos.</p></div>`; iconos(vista); return; }
  const pintar = () => { vista.innerHTML = `<div class="v-${id}">${V.html(param, ctx)}</div>`; vista.scrollTop = 0; ctx.colocar(vista); V.montar && V.montar(vista.firstElementChild, ctx, param); };
  if (!previo || previo.split('/')[0] === id && !compartido) return pintar();
  await fx.transicion(pintar, compartido ? 'compartido' : '');
}
function refrescar() { actual = null; ir(ruta()); badges(); pintarCampana(); }
const ruta = () => (location.hash.replace(/^#\/?/, '') || 'inicio');
addEventListener('hashchange', () => ir(ruta()));
// otra pestaña (por ejemplo, el panel de una asesora) cambió algo
S.on(k => { if (k === '*') { D.recargarPersonas(); refrescar(); aplicarTema(); pintarYo(); pintarSuc(); badges(); pintarCampana(); } });

// ---------- tema claro / oscuro ----------
$('.tema').addEventListener('click', e => {
  H.style.setProperty('--tx', e.clientX + 'px'); H.style.setProperty('--ty', e.clientY + 'px');
  fx.transicion(() => { H.classList.toggle('osc'); localStorage.setItem('babel-tema', H.classList.contains('osc') ? 'osc' : 'claro'); }, 'tema');
});

// ---------- buscador (Ctrl K) ----------
const paleta = $('.paleta'), pin = $('.pal-in input'), pres = $('.pal-res');
let sel = 0, res = [];
const sinTilde = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
function indice() {
  return [
    ...MODS.map(m => ({ tipo: 'Secciones', t: m.nombre, s: m.desc, ico: m.ico, ir: m.id })),
    ...visibles(D.PERSONAS).map(p => ({ tipo: 'Personas', t: p.nombre, s: `${p.viaje} · ${D.ETAPAS[p.etapa]} · ${p.suc}`, av: p, cli: p })),
    ...D.salidas().map(s => ({ tipo: 'Salidas', t: s.nombre, s: `${s.dias} · ${D.precioTxt(s)}`, img: s.fotos?.[0] || s.img, ir: 'vidriera/' + s.id })),
  ];
}
function buscar() {
  const q = sinTilde(pin.value.trim());
  res = indice().filter(r => !q || sinTilde(r.t + ' ' + r.s).includes(q)).slice(0, 10); sel = 0;
  let tipo = null;
  pres.innerHTML = res.map((r, i) => (r.tipo !== tipo ? `<div class="tit">${tipo = r.tipo}</div>` : '') +
    `<div class="r${i === sel ? ' sel' : ''}" data-i="${i}">${r.img ? `<img class="ri" src="${r.img}">` : r.av ? av(r.av) : `<span class="ri">${ico(r.ico)}</span>`}<div class="q"><b>${r.t}</b><small>${r.s}</small></div>${ico('ir')}</div>`).join('') || '<div class="tit">Sin resultados</div>';
}
function abrirPaleta() { paleta.classList.add('on'); pin.value = ''; buscar(); setTimeout(() => pin.focus(), 50); }
function cerrarPaleta() { paleta.classList.remove('on'); }
function elegir(i) { const r = res[i]; if (!r) return; cerrarPaleta(); if (r.cli) abrirFicha(r.cli); else location.hash = '#/' + r.ir; }
$('.buscar').addEventListener('click', abrirPaleta);
pin.addEventListener('input', buscar);
pres.addEventListener('click', e => { const r = e.target.closest('.r'); r && elegir(+r.dataset.i); });
paleta.addEventListener('click', e => { if (e.target === paleta) cerrarPaleta(); });
addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); paleta.classList.contains('on') ? cerrarPaleta() : abrirPaleta(); }
  if (e.key === 'Escape') { cerrarPaleta(); cerrarPanel(); cerrarPop(); }
  if (paleta.classList.contains('on') && /Arrow(Up|Down)|Enter/.test(e.key) && res.length) {
    e.preventDefault();
    if (e.key === 'Enter') return elegir(sel);
    sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + res.length) % res.length;
    $$('.r', pres).forEach((x, i) => x.classList.toggle('sel', i === sel));
  }
});

// ---------- panel lateral (ficha, cotizador, editores) ----------
const ficha = $('.ficha'), velo = $('.velo');
function abrirPanel(html, { ancho = false, alMontar } = {}) {
  ficha.className = 'ficha glass' + (ancho ? ' ancha' : '');
  ficha.innerHTML = `<button class="ib cerrar" title="Cerrar">${ico('x')}</button>` + html;
  ficha.scrollTop = 0; iconos(ficha); pestanas(ficha);
  requestAnimationFrame(() => { ficha.classList.add('on'); velo.classList.add('on'); });
  alMontar && alMontar(ficha);
}
function cerrarPanel() { ficha.classList.remove('on'); velo.classList.remove('on'); }
velo.addEventListener('click', () => { cerrarPanel(); cerrarMenuMovil(); });
ficha.addEventListener('click', e => { if (e.target.closest('.cerrar')) cerrarPanel(); });

// ---------- ficha de una persona: lo que se puede hacer depende de su etapa ----------
function htmlFicha(p) {
  const as = D.persona(p.as), pct = p.valor ? Math.round((p.pagado || 0) / p.valor * 100) : 0;
  const ases = D.asesoras().filter(a => a.suc === p.suc);
  let accion = '';
  if (p.etapa === 'consulta') accion = `<div class="fc-acc"><button class="btn pri cotizar">${ico('calc')}Cotizar</button><button class="btn sec chat">${ico('chat')}Abrir chat</button></div>`;
  else if (D.enVentas(p)) accion = `<div class="fc-blk card glass"><h3>${ico('embudo')}Venta en curso</h3>
      <div class="tabs etapa-t">${['cotizada', 'decide', 'sena'].map(e => `<button data-v="${e}" class="${p.etapa === e ? 'on' : ''}">${D.ETAPAS[e]}</button>`).join('')}</div>
      <p class="sub" style="margin:10px 0">${p.vio ? `Abrió la propuesta ${p.vio} ${p.vio === 1 ? 'vez' : 'veces'}` : 'Todavía no abrió la propuesta'} · enviada hace ${p.dias || 0} ${p.dias === 1 ? 'día' : 'días'}</p>
      <button class="btn ok sena" style="width:100%">${ico('check')}Pagó la seña · pasa a Clientes</button>
      <div class="fc-acc"><button class="btn sec chat">${ico('chat')}Abrir chat</button><button class="btn sec cotizar">${ico('calc')}Editar cotización</button></div></div>`;
  else accion = `<div class="fc-blk card glass"><h3>${ico('tarjeta')}Pagos</h3>
      <div class="pago-b"><b>${usd(p.pagado || 0)}</b><span class="sub">de ${usd(p.valor)} · ${pct} %</span></div><div class="barra ok"><i style="width:${pct}%"></i></div>
      ${(p.cuotas || []).map((m, i) => `<div class="cuota"><i class="${i < (p.pagas || 0) ? 'ok' : i === (p.pagas || 0) ? 'ac' : ''}"></i><div class="q"><b>${i ? 'Cuota ' + i : 'Seña'}</b><small>${usd(m)}</small></div><span class="sub">${i < (p.pagas || 0) ? 'Pagada' : i === (p.pagas || 0) && p.prox ? p.prox.vence : ''}</span></div>`).join('')}
      ${p.prox ? `<button class="btn pri link" style="width:100%;margin-top:12px">${ico('link')}Mandar link de pago · ${usd(p.prox.monto)}</button>` : '<p class="sub" style="margin-top:10px">Pagado completo ✓</p>'}
      <div class="fc-acc"><button class="btn sec chat">${ico('chat')}Abrir chat</button><a class="btn sec" href="#/viajes">${ico('maleta')}Ver el viaje</a></div></div>`;
  return `<div class="fc-cab">${av(p, 'gr')}<div><h2>${p.nombre}</h2><small>${p.origen} · ${p.suc}</small></div></div>
  <div class="fc-chips"><span class="chip ${D.esCliente(p) ? 'ok' : D.enVentas(p) ? 'mg' : 'az'}">${D.ETAPAS[p.etapa]}</span>${p.prox && p.prox.est === 'ro' ? '<span class="chip ro">Cuota vencida</span>' : ''}${p.vuelve ? `<span class="chip ok">${p.vuelve}.º viaje con Babel</span>` : ''}</div>
  <div class="fc-blk card glass"><h3>${ico('maleta')}El viaje</h3>
    <div class="dato"><span>Destino</span><b>${p.viaje}</b></div><div class="dato"><span>Viajan</span><b>${p.pax}</b></div><div class="dato"><span>Cuándo</span><b>${p.cuando}</b></div><div class="dato"><span>Valor</span><b class="mono">${usd(p.valor)}</b></div>
    <div class="dato"><span>Asesora</span>${ROL === 'admin' ? `<select class="sel-as"><option value="">Sin asignar</option>${ases.map(a => `<option value="${a.id}" ${a.id === p.as ? 'selected' : ''}>${a.nombre}</option>`).join('')}</select>` : `<b>${as ? as.nombre : 'Sin asignar'}</b>`}</div></div>
  ${accion}
  <label class="campo"><span>Nota interna (no la ve el cliente)</span><textarea rows="2" class="nota" placeholder="Ej.: prefiere que la llamen después de las 18">${esc(p.nota || '')}</textarea></label>
  <div class="fc-blk"><div class="eti" style="margin-bottom:8px">Historial</div><div class="linea-t">${p.hist.map(x => `<div>${x[0]}<small>${x[1]}</small></div>`).join('')}</div></div>`;
}
function abrirFicha(p) {
  if (!p) return;
  abrirPanel(htmlFicha(p), { alMontar: f => {
    f.querySelectorAll('.chat').forEach(b => b.addEventListener('click', () => { cerrarPanel(); location.hash = '#/bandeja/' + p.id; }));
    f.querySelectorAll('.cotizar').forEach(b => b.addEventListener('click', () => abrirCotizador(ctx, p)));
    $('.sel-as', f)?.addEventListener('change', e => { p.as = e.target.value; D.guardarPersona(p, ['as']); fx.aviso(p.as ? `${p.nombre} quedó con ${D.persona(p.as).nombre}` : `${p.nombre} quedó sin asignar`); refrescar(); });
    $('.nota', f).addEventListener('change', e => { p.nota = e.target.value; D.guardarPersona(p, ['nota']); fx.aviso('Nota guardada'); });
    $('.etapa-t', f) && ($('.etapa-t', f)._cb = v => { p.etapa = v; D.guardarPersona(p, ['etapa']); fx.aviso(`${p.nombre} · ${D.ETAPAS[v]}`); refrescar(); });
    $('.sena', f)?.addEventListener('click', e => { const r = e.currentTarget.getBoundingClientRect(); confeti.estallar(r.left + r.width / 2, r.top, 90);
      p.etapa = 'cliente'; D.senaPagada(p); D.guardarPersona(p, ['etapa', 'pagado']); fx.aviso(`¡Vendido! ${p.nombre} pasó a Clientes`); setTimeout(() => { cerrarPanel(); refrescar(); }, 700); });
    $('.link', f)?.addEventListener('click', async e => { await fx.botonListo(e.currentTarget, 'Link enviado'); fx.aviso(`Link de pago enviado a ${p.nombre} por WhatsApp`); });
  } });
}
function cerrarFicha() { cerrarPanel(); }
document.addEventListener('click', e => {
  const f = e.target.closest('[data-cli]'); if (!f || e.target.closest('button:not([data-cli]), a, select, input')) return;
  abrirFicha(D.cli(f.dataset.cli));
});

// ---------- celular: barra de abajo y menú completo ----------
const lateral = $('.lateral');
function cerrarMenuMovil() { lateral.classList.remove('abierta'); if (!ficha.classList.contains('on')) velo.classList.remove('on'); }
document.addEventListener('click', e => { if (e.target.closest('.abajo .mas')) { lateral.classList.add('abierta'); velo.classList.add('on'); } });

// ---------- arranque ----------
armarMenu(); pintarYo(); pintarSuc(); pintarCampana();
ir(ruta());
requestAnimationFrame(() => moverIndicador(ruta().split('/')[0]));
addEventListener('resize', () => moverIndicador(ruta().split('/')[0]));
