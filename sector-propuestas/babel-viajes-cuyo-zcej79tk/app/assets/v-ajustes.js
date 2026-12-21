// Ajustes de Renzo (equipo y accesos, mensajes automáticos, permisos, su cuenta) y el perfil de cada asesora.
import * as D from './datos.js';
import * as S from './store.js';
import { ico } from './iconos.js';
import { $, $$, cab, av, esc } from './util.js';

const PESTANAS = [['equipo', 'Equipo y accesos', 'gente'], ['mensajes', 'Mensajes automáticos', 'chat'], ['permisos', 'Permisos por rol', 'candado'], ['cuenta', 'Mi cuenta', 'persona']];
const PERM = [['margenes', 'Ver costos y márgenes'], ['ambas', 'Ver las dos sucursales'], ['vidriera', 'Editar la vidriera'], ['cobrar', 'Mandar links de pago']];
const VARS = ['nombre', 'sucursal', 'asesora', 'salida', 'horario', 'vence'];

// ---------- piezas que comparten Renzo y las asesoras ----------
function bloquePerfil(y, publico) {
  return `<div class="perfil-cab"><label class="foto-ed" title="Cambiar foto">${av(y, 'xl')}<span class="cam">${ico('camara')}</span><input type="file" accept="image/*" hidden class="in-foto"></label>
    <div class="q"><label class="campo"><span>Nombre</span><input class="in-nom" value="${esc(y.nombre)}"></label>
    <label class="campo"><span>${publico ? 'Descripción (la ven tus clientes)' : 'Puesto'}</span><textarea class="in-desc" rows="2" maxlength="140" placeholder="Ej.: Especialista en Brasil y Caribe">${esc(publico ? y.desc : y.puesto)}</textarea></label></div></div>`;
}
function bloqueTema(y) {
  return `<div class="temas">${Object.entries(D.TEMAS).map(([k, t]) => `<button class="tema-b${(y.tema || 'azul') === k ? ' on' : ''}" data-t="${k}" style="--a:${t.a};--b:${t.b};--f1:${t.fondo[1]};--f2:${t.fondo[2]}"><span class="mu"><i></i><i></i><i></i></span><b>${t.n}</b></button>`).join('')}</div>
    <div class="regla"><span>Modo</span><div class="tabs modo-osc"><button data-v="claro" class="${document.documentElement.classList.contains('osc') ? '' : 'on'}">${ico('sol')}Claro</button><button data-v="osc" class="${document.documentElement.classList.contains('osc') ? 'on' : ''}">${ico('luna')}Oscuro</button></div></div>`;
}
function montarPerfil(r, ctx, id, publico) {
  const g = c => { D.guardarPerfil(id, c); ctx.aplicarTema(); };
  $('.in-foto', r).addEventListener('change', async e => { const f = e.target.files[0]; if (!f) return; const url = await S.achicar(f, 320, .85); g({ foto: url }); $('.foto-ed .av', r).outerHTML = av(D.persona(id), 'xl'); ctx.aviso('Foto actualizada', ico('camara')); pintarVista(); });
  $('.in-nom', r).addEventListener('change', e => { const n = e.target.value.trim(); if (!n) return; g({ nombre: n, ini: n.split(/\s+/).map(x => x[0]).join('').slice(0, 2).toUpperCase() }); ctx.aviso('Nombre guardado'); pintarVista(); });
  $('.in-desc', r).addEventListener('change', e => { g(publico ? { desc: e.target.value } : { puesto: e.target.value }); ctx.aviso('Guardado'); pintarVista(); });
  r.addEventListener('click', e => { const b = e.target.closest('.tema-b'); if (!b) return; $$('.tema-b', r).forEach(x => x.classList.toggle('on', x === b)); g({ tema: b.dataset.t }); ctx.aviso(`Tema ${D.TEMAS[b.dataset.t].n}`, ico('sol')); });
  const t = $('.modo-osc', r); if (t) t._cb = v => { if ((v === 'osc') !== document.documentElement.classList.contains('osc')) document.querySelector('.tema').click(); };
  function pintarVista() { const v = $('.como-te-ven', r); if (v) v.innerHTML = tarjetaAsesora(D.persona(id)); }
}
const tarjetaAsesora = y => `<div class="t-as">${av(y, 'gr')}<div><b>${esc(y.nombre)}</b><small>${esc(y.puesto)} · Babel Viajes ${y.suc}</small><p>${esc(y.desc || 'Contá en qué te especializás')}</p><span class="w-mini">${ico('wa')}Escribirle</span></div></div>`;

// ============================================================ AJUSTES (Renzo)
const ajustes = {
  html: (p = 'equipo') => { if (!PESTANAS.find(x => x[0] === p)) p = 'equipo';
    return `${cab('Ajustes', 'El equipo, los mensajes que salen solos, quién puede hacer qué y tu cuenta.')}
    <nav class="aj-nav">${PESTANAS.map(([id, n, i]) => `<a href="#/ajustes/${id}" class="${id === p ? 'on' : ''}">${ico(i)}<span>${n}</span></a>`).join('')}</nav>
    <div class="aj-cu">${{ equipo, mensajes, permisos, cuenta }[p]()}</div>`; },
  montar(r, ctx, p = 'equipo') { ({ equipo: mEquipo, mensajes: mMensajes, permisos: () => {}, cuenta: mCuenta }[p] || mEquipo)(r, ctx); },
};

// ---------- equipo y accesos ----------
function equipo() {
  return `<div class="aj-grid">${D.asesoras().map(a => `<section class="card glass miembro${a.acceso ? '' : ' sin'}" data-id="${a.id}">
      <div class="mb-cab">${av(a, 'gr')}<div class="q"><b>${esc(a.nombre)}</b><small>${a.suc} · ${esc(a.puesto)}</small></div></div>
      <p class="sub mb-desc">${esc(a.desc || 'Sin descripción todavía')}</p>
      <div class="regla"><span><b>Acceso al panel</b></span><button class="tg acc${a.acceso ? ' on' : ''}"><i></i></button></div>
      ${PERM.map(([k, n]) => `<div class="regla"><span>${n}</span><button class="tg pm${a.permisos?.[k] ? ' on' : ''}" data-k="${k}"><i></i></button></div>`).join('')}
      <a class="btn sec chico ver-panel" href="empleado.html" target="_blank" data-id="${a.id}">${ico('ojo')}Ver su panel</a></section>`).join('')}
    <section class="card glass miembro invitar"><h3>${ico('mas')}Sumar a alguien</h3><p class="sub">Le llega un link por WhatsApp para entrar a su panel.</p>
      <label class="campo"><span>Nombre</span><input class="i-n" placeholder="Ej.: Lucía G."></label>
      <label class="campo"><span>WhatsApp</span><input class="i-w" placeholder="Ej.: 266 4 000000" inputmode="tel"></label>
      <label class="campo"><span>Sucursal</span><select class="i-s">${D.SUCS.map(s => `<option>${s}</option>`).join('')}</select></label>
      <button class="btn pri i-ok" style="margin-top:12px">${ico('enviar')}Mandar invitación</button><div class="link-inv"></div></section></div>`;
}
function mEquipo(r, ctx) {
  r.addEventListener('cambio', e => { const m = e.target.closest('.miembro'); if (!m?.dataset.id) return; const a = D.persona(m.dataset.id);
    if (e.target.classList.contains('acc')) { D.guardarPerfil(a.id, { acceso: e.detail }); m.classList.toggle('sin', !e.detail); ctx.aviso(e.detail ? `${a.nombre} puede entrar al panel` : `${a.nombre} ya no puede entrar al panel`, ico('candado')); }
    else { D.guardarPerfil(a.id, { permisos: { ...a.permisos, [e.target.dataset.k]: e.detail } }); ctx.aviso(`Permiso actualizado para ${a.nombre}`); } });
  r.addEventListener('click', e => { const v = e.target.closest('.ver-panel'); if (v) S.set('yoEmpleado', v.dataset.id); });
  $('.i-ok', r).addEventListener('click', () => {
    const n = $('.i-n', r).value.trim(); if (!n) return ctx.aviso('Falta el nombre', ico('x'));
    const id = 'as-' + Date.now().toString(36), ini = n.split(/\s+/).map(x => x[0]).join('').slice(0, 2).toUpperCase();
    D.sumarAsesora({ id, nombre: n, ini, color: 'g', rol: 'asesora', suc: $('.i-s', r).value, puesto: 'Asesora de viajes', desc: '', tema: 'azul', acceso: true, estado: 'ok', permisos: { margenes: false, ambas: false, vidriera: false, cobrar: false } });
    $('.link-inv', r).innerHTML = `<div class="link-c">${ico('link')}<span>babelviajes.com/equipo/${id}</span><button class="ib copiar" title="Copiar">${ico('copiar')}</button></div><p class="sub">En la versión real le llega por WhatsApp. ${n} entra con Google o con su mail.</p>`;
    ctx.iconos(r); ctx.aviso(`Invitación lista para ${n}`, ico('enviar'));
    $('.copiar', r).addEventListener('click', () => { navigator.clipboard?.writeText('babelviajes.com/equipo/' + id); ctx.aviso('Link copiado', ico('copiar')); });
    setTimeout(() => ctx.refrescar(), 2500);
  });
}

// ---------- mensajes automáticos ----------
const MSJ = [['bienvenida', 'Bienvenida', 'Cuando alguien escribe por primera vez'], ['fuera', 'Fuera de horario', 'Cuando escriben fuera del horario de la sucursal'], ['sena', 'Recordatorio de seña', 'Un día antes de que venza la seña']];
function mensajes() {
  const c = D.cfg();
  return `<div class="aj-grid tres">${MSJ.map(([k, n, d]) => `<section class="card glass msj-a" data-k="${k}"><div class="regla" style="border:0;padding-top:0"><span><b>${n}</b><small class="sub" style="display:block">${d}</small></span><button class="tg${c[k].on ? ' on' : ''}"><i></i></button></div>
      <textarea class="in" rows="4">${esc(c[k].texto)}</textarea>
      <div class="vars">${VARS.map(v => `<button data-v="${v}">{${v}}</button>`).join('')}</div>
      <div class="eti" style="margin:12px 0 6px">Así le llega</div><div class="wa-prev"><div class="m bo"><span class="tx"></span><small>ahora</small></div></div>
      <button class="btn pri chico guardar" style="margin-top:12px">${ico('check')}Guardar</button></section>`).join('')}</div>
    <section class="card glass" style="margin-top:16px"><h3>${ico('reloj')}Horario de atención</h3><div class="dos">${D.SUCS.map(s => `<label class="campo"><span>${s}</span><input class="hor" data-s="${s}" value="${esc(c.horario[s])}"></label>`).join('')}</div><button class="btn sec chico g-hor" style="margin-top:10px">Guardar horarios</button></section>`;
}
function mMensajes(r, ctx) {
  const ej = { nombre: 'Micaela', sucursal: 'San Luis', asesora: 'Camila', salida: 'Porto de Galinhas', vence: 'mañana', horario: D.cfg().horario['San Luis'] };
  $$('.msj-a', r).forEach(c => {
    const ta = $('textarea', c), prev = () => $('.wa-prev .tx', c).textContent = D.rellenar(ta.value, ej);
    prev(); ta.addEventListener('input', prev);
    $('.vars', c).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const i = ta.selectionStart ?? ta.value.length; ta.value = ta.value.slice(0, i) + `{${b.dataset.v}}` + ta.value.slice(ta.selectionEnd ?? i); ta.focus(); prev(); });
    $('.guardar', c).addEventListener('click', () => { D.guardarCfg(c.dataset.k, { on: $('.tg', c).classList.contains('on'), texto: ta.value }); ctx.aviso('Mensaje guardado: ya sale así', ico('chat')); });
    $('.tg', c).addEventListener('cambio', e => { D.guardarCfg(c.dataset.k, { on: e.detail, texto: ta.value }); ctx.aviso(e.detail ? 'Mensaje activado' : 'Mensaje desactivado'); });
  });
  $('.g-hor', r).addEventListener('click', () => { const h = {}; $$('.hor', r).forEach(i => h[i.dataset.s] = i.value); D.guardarCfg('horario', h); ctx.aviso('Horarios guardados', ico('reloj')); });
}

// ---------- permisos por rol ----------
function permisos() {
  return `<section class="card glass"><h3>${ico('candado')}Qué puede hacer cada rol</h3><p class="sub">Esto es lo que viene por defecto. A cada persona le podés cambiar permisos puntuales en Equipo y accesos.</p>
    <div class="tabla-x"><div class="regla perm-cab"><span style="flex:1">Puede…</span><span>Dueño</span><span>Asesora</span><span>Administración</span></div>
    ${[['Ver los costos y márgenes del cotizador', 1, 0, 1], ['Ver Finanzas', 1, 0, 1], ['Editar la vidriera de salidas', 1, 1, 0], ['Ver las conversaciones de las dos sucursales', 1, 0, 0], ['Mandar links de pago', 1, 1, 1], ['Dar acceso a otras personas', 1, 0, 0], ['Exportar clientes y movimientos', 1, 0, 1]].map(([t, ...v]) => `<div class="regla perm"><span style="flex:1">${t}</span>${v.map((x, i) => `<span><button class="tg${x ? ' on' : ''}" ${i === 0 ? 'disabled title="El dueño siempre puede"' : ''}><i></i></button></span>`).join('')}</div>`).join('')}</div></section>`;
}

// ---------- mi cuenta (Renzo) ----------
function cuenta() {
  const y = D.persona('renzo');
  return `<div class="aj-grid dos-c"><section class="card glass"><h3>${ico('persona')}Tu perfil</h3>${bloquePerfil(y, false)}</section>
    <section class="card glass"><h3>${ico('sol')}Apariencia</h3><p class="sub" style="margin-bottom:10px">Solo cambia cómo ves el panel vos. Cada asesora elige el suyo.</p>${bloqueTema(y)}</section>
    <section class="card glass"><h3>${ico('escudo')}Seguridad</h3><div class="regla"><span>Entrar con Google</span><span class="chip ok">Activo</span></div><div class="regla"><span>Verificación en dos pasos</span><span class="chip ok">Activa</span></div><div class="regla"><span>Sesiones abiertas</span><span class="sub">Compu y celular</span></div></section>
    <section class="card glass"><h3>${ico('basura')}Datos del prototipo</h3><p class="sub">Vuelve todo a los datos de ejemplo: conversaciones, salidas, perfiles y mensajes.</p><button class="btn sec reset" style="margin-top:12px">Restablecer datos de ejemplo</button></section></div>`;
}
function mCuenta(r, ctx) {
  montarPerfil(r, ctx, 'renzo', false);
  $('.reset', r).addEventListener('click', () => { if (!confirm('¿Volver a los datos de ejemplo? Se pierden los cambios hechos en el prototipo.')) return; S.reset(); location.reload(); });
}

// ============================================================ MI PERFIL (asesora)
const perfil = {
  html: (_, ctx) => { const y = ctx.yo();
    return `${cab(`Hola, ${esc(y.nombre.split(' ')[0])}`, 'Tu foto, cómo te presentás y los colores de tu panel. Hacelo tuyo.')}
    <div class="aj-grid dos-c">
      <section class="card glass"><h3>${ico('persona')}Tu perfil</h3>${bloquePerfil(y, true)}<div class="eti" style="margin:16px 0 8px">Así te ven los clientes</div><div class="como-te-ven">${tarjetaAsesora(y)}</div></section>
      <section class="card glass"><h3>${ico('sol')}Tus colores</h3><p class="sub" style="margin-bottom:10px">Elegí el que te haga sentir cómoda. Solo cambia tu panel.</p>${bloqueTema(y)}</section>
      <section class="card glass"><h3>${ico('candado')}Tus permisos</h3><p class="sub" style="margin-bottom:6px">Los define Renzo.</p>${PERM.map(([k, n]) => `<div class="regla"><span>${n}</span><span class="chip ${y.permisos?.[k] ? 'ok' : 'gr'}">${y.permisos?.[k] ? 'Sí' : 'No'}</span></div>`).join('')}</section>
      <section class="card glass"><h3>${ico('gente')}Probar con otra cuenta</h3><p class="sub">Solo en el prototipo, para ver el panel de cada asesora.</p><label class="campo"><span>Entrar como</span><select class="otra">${D.asesoras().map(a => `<option value="${a.id}" ${a.id === y.id ? 'selected' : ''}>${a.nombre} · ${a.suc}</option>`).join('')}</select></label></section>
    </div>`; },
  montar(r, ctx) {
    montarPerfil(r, ctx, ctx.yoId(), true);
    $('.otra', r).addEventListener('change', e => { S.set('yoEmpleado', e.target.value); location.hash = '#/inicio'; location.reload(); });
  },
};

export default { ajustes, perfil };
