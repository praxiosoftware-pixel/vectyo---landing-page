// Panel del cliente de Babel (entra desde el sitio con Google): su viaje, sus pagos, sus documentos,
// las promos y su asesora. Lo que hace acá (pagar, subir un documento) le aparece al equipo en el panel.
import * as D from './datos.js';
import * as S from './store.js';
import { ico, iconos } from './iconos.js';
import { esc } from './util.js';

const $ = (s, r = document) => r.querySelector(s);
const usd = n => 'USD ' + Math.round(n).toLocaleString('es-AR');
const id = S.get('clienteSesion');
let p = id && D.cli(id);
if (!p) location.replace('sitio/ingresar.html');
const WA = { 'San Luis': '542664315538', Mendoza: '' };
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
function fecha(t) { const m = (t || '').toLowerCase().match(/(\d{1,2}) de (\w+) de (\d{4})/); if (!m) return null; const i = MESES.indexOf(m[2]); return i < 0 ? null : new Date(+m[3], i, +m[1]); }
const sal = () => p.sal != null ? D.salidas()[p.sal] : null;
const ases = () => D.persona(p.as);
const av = (x, cls = '') => x?.foto ? `<span class="c-av ${cls}"><img src="${x.foto}" alt=""></span>` : `<span class="c-av ${cls}">${esc(x?.ini || '?')}</span>`;
const waA = txt => `https://wa.me/${WA[p.suc] || ''}?text=${encodeURIComponent(txt)}`;

// ---------------------------------------------------------------- pestañas
const TABS = [['viaje', 'Mi viaje', 'avion'], ['pagos', 'Pagos', 'tarjeta'], ['docs', 'Documentos', 'doc'], ['promos', 'Promos', 'regalo'], ['perfil', 'Perfil', 'persona']];
function ir(t) {
  if (!TABS.find(x => x[0] === t)) t = 'viaje';
  document.querySelectorAll('.c-nav a').forEach(a => a.classList.toggle('on', a.dataset.t === t));
  $('#c-vista').innerHTML = VISTAS[t](); iconos($('#c-vista')); MONTAR[t]?.(); scrollTo(0, 0);
}
addEventListener('hashchange', () => ir(location.hash.slice(1)));

const VISTAS = {
  viaje() {
    const s = sal(), a = ases(), f = fecha(p.cuando), dias = f ? Math.ceil((f - new Date()) / 864e5) : null;
    if (p.etapa === 'consulta' || !['cliente', 'viajo', 'cotizada', 'decide', 'sena'].includes(p.etapa)) return `
      <section class="c-hero" style="--img:url('${s?.img || 'img/palmeras.jpg'}')"><div><span class="c-chip">Consulta recibida</span><h1>¡Hola, ${esc(p.nombre.split(' ')[0])}!</h1><p>${s ? `Te interesa <b>${esc(s.nombre)}</b>. ` : ''}Una asesora de ${p.suc} te escribe por WhatsApp en horario de atención.</p></div></section>
      <section class="c-card"><h3>${ico('reloj')}Qué sigue</h3><ol class="c-pasos"><li class="ok">Creaste tu cuenta</li><li>Una asesora te arma la cotización</li><li>Reservás con la seña desde acá</li><li>Tu viaje, tus pagos y tus documentos aparecen en esta pantalla</li></ol></section>
      ${s ? `<section class="c-card"><h3>${ico('maleta')}${esc(s.nombre)}</h3><p class="c-sub">${esc(s.dias)} · ${D.precioTxt(s)}</p><a class="c-btn sec" href="sitio/salidas.html#${s.id}">Ver la salida</a></section>` : ''}
      <section class="c-card"><h3>${ico('chat')}¿Tenés apuro?</h3><a class="c-btn wa" href="${waA('¡Hola! Me registré en la web y quería consultar.')}" target="_blank" rel="noopener">${ico('wa')}Escribir a Babel ${p.suc}</a></section>`;
    return `
      <section class="c-hero" style="--img:url('${s?.img || 'img/palmeras.jpg'}')"><div><span class="c-chip">${p.etapa === 'viajo' ? 'Ya viajaste' : esc(p.cuando)}</span><h1>${esc(p.viaje)}</h1>
        ${dias != null && dias > 0 ? `<div class="c-cuenta"><b>${dias}</b><span>días para viajar</span></div>` : `<p>${esc(p.pax)}</p>`}</div></section>
      ${a ? `<section class="c-card c-as">${av(a, 'gr')}<div><small>Tu asesora</small><b>${esc(a.nombre)}</b><p>${esc(a.desc || a.puesto)}</p></div><a class="c-btn wa ch" href="${waA(`¡Hola ${a.nombre.split(' ')[0]}! Te escribo por mi viaje a ${p.viaje}.`)}" target="_blank" rel="noopener" aria-label="Escribirle">${ico('wa')}</a></section>` : ''}
      <section class="c-card"><h3>${ico('check')}Lo que falta</h3>${checklist().map(([t, ok, ir]) => `<a class="c-ck${ok ? ' ok' : ''}" ${ir ? `href="#${ir}"` : ''}><span class="bx">${ok ? ico('check') : ''}</span>${t}${ir && !ok ? ico('ir', 'fl') : ''}</a>`).join('')}</section>
      ${s?.it?.length ? `<section class="c-card"><h3>${ico('mapa')}Itinerario</h3><ol class="c-it">${s.it.map(d => `<li><span>${esc(d.d)}</span><b>${esc(d.t)}</b><p>${esc(d.x)}</p></li>`).join('')}</ol></section>` : ''}
      ${s?.inc?.length ? `<section class="c-card"><h3>${ico('maleta')}Incluye</h3>${s.inc.map(x => `<p class="c-inc">${ico('check')}${esc(x)}</p>`).join('')}</section>` : ''}`;
  },
  pagos() {
    if (!p.valor || !p.cuotas) return `<section class="c-card c-vacio">${ico('tarjeta')}<b>Todavía no hay pagos</b><p>Cuando tu asesora te mande la cotización, la reserva con seña se hace desde acá.</p></section>`;
    const pct = Math.min(100, p.pagado / p.valor * 100);
    return `<section class="c-card c-total"><small>Pagaste</small><b>${usd(p.pagado)}</b><span>de ${usd(p.valor)} · ${esc(p.viaje)}</span><div class="c-barra"><i style="width:${pct}%"></i></div>
      ${p.prox ? `<button class="c-btn pagar">${ico('tarjeta')}Pagar ${esc(p.prox.n.toLowerCase())} · ${usd(p.prox.monto)}</button><p class="c-sub" style="text-align:center">${esc(p.prox.vence)}</p>` : `<p class="c-listo">${ico('check')}¡Viaje pagado completo!</p>`}</section>
      <section class="c-card"><h3>${ico('cal')}Tus cuotas</h3>${p.cuotas.map((m, i) => `<div class="c-cuota${i < p.pagas ? ' ok' : ''}"><span>${i === 0 ? 'Seña' : `Cuota ${i} de ${p.cuotas.length - 1}`}</span><b>${usd(m)}</b><em>${i < p.pagas ? 'Pagada' : i === p.pagas ? 'Próxima' : 'Pendiente'}</em></div>`).join('')}</section>`;
  },
  docs() {
    const docs = p.docs || [];
    const req = [['Pasaporte o DNI de cada pasajero', 'pasaporte'], ['Comprobante de la seña', 'sena'], ['Autorización de viaje (si viajan menores)', 'menores']];
    return `<section class="c-card"><h3>${ico('doc')}Lo que te pedimos</h3><p class="c-sub">Sacale una foto y subila. Le llega a tu asesora.</p>
      ${req.map(([t, k]) => { const d = docs.find(x => x.k === k); return `<label class="c-doc${d ? ' ok' : ''}"><span class="bx">${d ? ico('check') : ico('camara')}</span><span class="q"><b>${t}</b><small>${d ? `Subido · ${esc(d.n)}` : 'Tocá para subir'}</small></span><input type="file" accept="image/*,application/pdf" data-k="${k}" hidden></label>`; }).join('')}</section>
      <section class="c-card"><h3>${ico('descarga')}De Babel para vos</h3>${p.etapa === 'cliente' || p.etapa === 'viajo' ? `<div class="c-doc"><span class="bx">${ico('doc')}</span><span class="q"><b>Propuesta y condiciones</b><small>PDF · se carga desde el panel</small></span></div><div class="c-doc"><span class="bx">${ico('avion')}</span><span class="q"><b>Vouchers del viaje</b><small>Te llegan 15 días antes de salir</small></span></div>` : '<p class="c-sub">Acá van a aparecer tus vouchers y la documentación del viaje.</p>'}</section>`;
  },
  promos() {
    const l = D.salidas().filter(s => s.publicada && s.destacada);
    return `<section class="c-card c-promo">${ico('regalo')}<div><b>Para tu próximo viaje</b><p>Las salidas que Babel destaca este mes. Las promos para clientes las carga el equipo desde su panel.</p></div></section>
      ${l.map(s => `<a class="c-sal" href="sitio/salidas.html#${s.id}"><img src="${s.img}" alt="" class="${s.espejo ? 'espejo' : ''}"><span><small>${esc(s.region)}</small><b>${esc(s.nombre)}</b><em>${D.precioTxt(s)}</em></span>${ico('ir')}</a>`).join('')}`;
  },
  perfil() {
    return `<section class="c-card c-perfil">${av(p, 'xl')}<b>${esc(p.nombre)}</b><small>Entraste con Google · cuenta de ejemplo</small></section>
      <section class="c-card"><div class="c-fila"><span>Sucursal</span><b>Babel Viajes ${p.suc}</b></div><div class="c-fila"><span>Viaje</span><b>${esc(p.viaje)}</b></div><div class="c-fila"><span>Pasajeros</span><b>${esc(p.pax)}</b></div></section>
      <button class="c-btn sec salir">${ico('salir')}Cerrar sesión</button><p class="c-sub" style="text-align:center;margin-top:16px">Prototipo · datos de ejemplo</p>`;
  },
};
function checklist() {
  const d = p.docs || [];
  return [['Seña pagada', (p.pagas || 0) >= 1, 'pagos'], ['Documentos de los pasajeros', d.some(x => x.k === 'pasaporte'), 'docs'], ['Pago total', p.pagado >= p.valor, 'pagos'], ['Vouchers (15 días antes)', false]];
}

const MONTAR = {
  pagos() { $('.pagar')?.addEventListener('click', pagar); },
  docs() { document.querySelectorAll('.c-doc input').forEach(i => i.addEventListener('change', () => {
    const f = i.files[0]; if (!f) return;
    p.docs = [...(p.docs || []).filter(x => x.k !== i.dataset.k), { k: i.dataset.k, n: f.name }];
    D.guardarPersona(p, ['docs']); aviso('Documento subido: le llega a tu asesora'); ir('docs');
  })); },
  perfil() { $('.salir').addEventListener('click', () => { S.set('clienteSesion', null); location.href = 'sitio/index.html'; }); },
};

// ---------------------------------------------------------------- pago (simulado)
function pagar() {
  const pr = p.prox, h = $('#hoja');
  h.innerHTML = `<div class="c-hoja"><span class="tirador"></span><h3>Pagar ${esc(pr.n.toLowerCase())}</h3><b class="c-monto">${usd(pr.monto)}</b>
    ${['Mercado Pago', 'Tarjeta de crédito', 'Transferencia'].map((m, i) => `<label class="c-met"><input type="radio" name="m" value="${m}" ${i ? '' : 'checked'}><span>${m}</span></label>`).join('')}
    <button class="c-btn confirmar">Confirmar pago</button><button class="c-btn sec cancelar">Cancelar</button>
    <p class="c-aclara">Prototipo: no se cobra nada. En la versión real se abre el pago seguro (por ejemplo, Mercado Pago) y nunca se escriben datos de tarjeta acá.</p></div>`;
  h.classList.add('on');
  $('.cancelar', h).onclick = () => h.classList.remove('on');
  h.onclick = e => { if (e.target === h) h.classList.remove('on'); };
  $('.confirmar', h).onclick = () => {
    const met = $('input[name=m]:checked', h).value;
    p.pagado += pr.monto; p.pagas += 1;
    const rest = p.cuotas.length - 1;
    p.prox = p.pagas < p.cuotas.length ? { n: `Cuota ${p.pagas} de ${rest}`, monto: p.cuotas[p.pagas], vence: 'En 30 días', est: 'az' } : null;
    D.guardarPersona(p, ['pagado', 'pagas', 'prox']);
    S.set('movNuevos', [...S.get('movNuevos', []), { f: new Date().toISOString().slice(0, 10), tipo: 'ing', concepto: `${pr.n} · ${p.viaje}`, cli: p.nombre, paquete: sal()?.nombre || '', metodo: met === 'Tarjeta de crédito' ? 'Tarjeta' : met === 'Transferencia' ? met : 'Link de pago', suc: p.suc, monto: pr.monto }]);
    h.classList.remove('on'); aviso(`¡Listo! Pagaste ${usd(pr.monto)}. Tu asesora ya lo ve.`); ir('pagos');
  };
}
function aviso(t) { const a = $('#aviso'); a.textContent = t; a.classList.add('on'); clearTimeout(aviso.t); aviso.t = setTimeout(() => a.classList.remove('on'), 3200); }

// ---------------------------------------------------------------- arranque
if (p) {
  $('#c-hola').innerHTML = `${av(p)}<span><small>Hola,</small><b>${esc(p.nombre.split(' ')[0])}</b></span>`;
  $('.c-nav').innerHTML = TABS.map(([t, n, i]) => `<a href="#${t}" data-t="${t}">${ico(i)}<span>${n}</span></a>`).join('');
  ir(location.hash.slice(1));
  // si el equipo cambia algo (le carga la cotización, le asigna asesora), se ve sin recargar
  S.on(k => { if (k === '*') { D.recargarPersonas(); p = D.cli(id) || p; ir(location.hash.slice(1)); } });
}
