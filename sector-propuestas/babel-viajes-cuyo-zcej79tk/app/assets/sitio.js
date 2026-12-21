// Sitio de Babel Viajes San Luis y Mendoza. Las salidas salen de la vidriera del panel:
// cuando Renzo publica, el sitio se actualiza solo (también con el sitio abierto en otra pestaña).
import * as D from './datos.js';
import * as S from './store.js';
import { ico, iconos } from './iconos.js';
import { tarjeta, pagina } from './web-salida.js';
import { esc } from './util.js';

const $ = (s, r = document) => r.querySelector(s);
const WA = { 'San Luis': '542664315538', Mendoza: '' }; // el de Mendoza, a confirmar con Babel
const waLink = (suc = 'San Luis') => `https://wa.me/${WA[suc] || ''}?text=`;
let region = 'Todas';

const pub = () => D.salidas().filter(s => s.publicada);
function pintar() {
  const l = pub(), dest = l.filter(s => s.destacada).slice(0, 5);
  $('#destacadas').innerHTML = dest.map(tarjeta).join(''); $('#destacadas').classList.toggle('mosaico', dest.length >= 5);
  const regs = ['Todas', ...new Set(l.map(s => s.region))];
  $('#filtro').innerHTML = regs.map(r => `<button class="${r === region ? 'on' : ''}" data-r="${r}">${r}</button>`).join('');
  $('#salidas').innerHTML = l.filter(s => region === 'Todas' || s.region === region).map(tarjeta).join('');
  iconos();
}

// ---------- ventana de una salida ----------
const modal = $('#modal');
function abrirSalida(id) {
  const s = D.salidas().find(x => x.id === id && x.publicada); if (!s) return;
  modal.innerHTML = `<div class="caja web"><button class="cerrar" aria-label="Cerrar">${ico('x')}</button>${pagina(s, { wa: waLink() })}</div>`;
  modal.classList.add('on'); document.body.style.overflow = 'hidden';
  const sp = S.get('vistasSitio', {}); sp[id] = (sp[id] || 0) + 1; S.set('vistasSitio', sp);
}
function cerrar() { modal.classList.remove('on'); modal.innerHTML = ''; document.body.style.overflow = ''; if (location.hash.startsWith('#salida/')) history.replaceState(null, '', location.pathname); }
modal.addEventListener('click', e => { if (e.target === modal || e.target.closest('.cerrar')) cerrar(); });
addEventListener('keydown', e => e.key === 'Escape' && cerrar());
document.addEventListener('click', e => { const c = e.target.closest('.w-card'); if (c && !modal.contains(c)) { history.replaceState(null, '', '#salida/' + c.dataset.id); abrirSalida(c.dataset.id); } });
$('#filtro').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; region = b.dataset.r; pintar(); });

// ---------- Mi viaje: entrar con Google ----------
// Prototipo: simula la ventana de Google. En la versión real es "Iniciar sesión con Google" (OAuth) con Supabase.
function ingresar() {
  const sesion = S.get('clienteSesion');
  if (sesion && D.cli(sesion)) return location.href = 'cliente.html';
  modal.innerHTML = `<div class="g-cuentas"><div class="g-logo"><b style="font:800 18px Montserrat;color:#4285F4">G</b>Iniciar sesión con Google</div>
    <h3>Elegí una cuenta</h3><p>para continuar a Babel Viajes</p>
    <button class="cta" data-c="esteban"><span class="g-av">E</span><span>Esteban G.<small>cuenta de ejemplo · ya compró Turquía 2027</small></span></button>
    <button class="cta" data-c="nueva"><span class="g-av" style="background:#E6E9F4;color:#5B6488">${ico('mas')}</span><span>Usar otra cuenta<small>registrarme por primera vez</small></span></button>
    <p class="aclara">Prototipo: en la versión real se abre la ventana de Google y Babel solo recibe tu nombre, tu mail y tu foto.</p></div>`;
  modal.classList.add('on');
  modal.querySelector('[data-c=esteban]').onclick = () => { S.set('clienteSesion', 'esteban'); location.href = 'cliente.html'; };
  modal.querySelector('[data-c=nueva]').onclick = registro;
}
function registro() {
  const ops = pub().map(s => `<option>${esc(s.nombre)}</option>`).join('');
  modal.innerHTML = `<form class="g-cuentas reg"><div class="g-logo"><img src="img/logo-babel-azul.png" alt="Babel Viajes" style="height:22px"></div>
    <h3>¡Bienvenida, bienvenido!</h3><p>Completá esto una sola vez y una asesora te escribe.</p>
    <label class="campo-s"><span>Tu nombre</span><input name="n" required placeholder="Ej.: Lucía Gómez"></label>
    <label class="campo-s"><span>¿Qué viaje te interesa?</span><select name="v"><option value="">Todavía no sé</option>${ops}</select></label>
    <label class="campo-s"><span>Sucursal</span><select name="s"><option>San Luis</option><option>Mendoza</option></select></label>
    <button class="s-btn" style="width:100%;justify-content:center;margin-top:14px">Crear mi cuenta</button>
    <p class="aclara">Prototipo: tu cuenta queda solo en este navegador. Entra como consulta nueva en la bandeja del panel.</p></form>`;
  const f = modal.querySelector('form');
  f.onsubmit = e => {
    e.preventDefault();
    const n = f.n.value.trim(), v = f.v.value, suc = f.s.value, sal = D.salidas().findIndex(s => s.nombre === v);
    const ini = n.split(/\s+/).map(x => x[0]).join('').slice(0, 2).toUpperCase(), corto = n.split(/\s+/)[0] + (n.split(/\s+/)[1] ? ' ' + n.split(/\s+/)[1][0] + '.' : '');
    const hora = new Date().toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit', hour12: false });
    const p = D.sumarPersona({ id: 'web-' + Date.now().toString(36), nombre: corto, ini, color: 'g', canal: 'web', origen: 'Sitio web · cuenta Google', suc, as: null, viaje: v || 'A definir', sal: sal < 0 ? null : sal, pax: 'A definir', cuando: 'A definir', valor: 0, etapa: 'consulta',
      conv: { nl: 1, esp: 1, msjs: [['el', `¡Hola! Me registré en la web${v ? ` y me interesa ${v}` : ''}.`, hora], ['bo', D.rellenar(D.cfg().bienvenida.texto, { nombre: n.split(/\s+/)[0], sucursal: suc, asesora: 'una asesora', salida: v, horario: D.cfg().horario[suc] }), hora]] },
      hist: [['Se registró en el sitio con Google', 'Hoy ' + hora]] });
    S.set('clienteSesion', p.id); location.href = 'cliente.html';
  };
}
document.querySelectorAll('[data-ingresar]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); ingresar(); }));

// ---------- sucursales ----------
const c = D.cfg();
$('#suc').innerHTML = D.SUCS.map(s => `<article><span class="w-reg" style="position:static;justify-self:start;background:#E6E9F4">${s === 'San Luis' ? 'Casa en San Luis' : 'Casa en Mendoza'}</span><h3>Babel Viajes ${s}</h3><p>${ico('reloj')} ${esc(c.horario[s])}</p>
  ${WA[s] ? `<p>${ico('wa')} 0266 431-5538</p>` : `<p>${ico("wa")} Atención por WhatsApp</p>`}
  <a class="s-btn wa" href="${waLink(s)}${encodeURIComponent('¡Hola! Quiero consultar por un viaje 🙌')}" target="_blank" rel="noopener">${ico('wa')}Escribir a ${s}</a></article>`).join('');

// el botón de WhatsApp de arriba
$('#wa-hero').href = waLink() + encodeURIComponent('¡Hola! Quiero consultar por un viaje 🙌');
const ses = S.get('clienteSesion'), yo = ses && D.cli(ses);
if (yo) document.querySelectorAll('.ent').forEach(b => b.innerHTML = `<span class="av-g">${esc(yo.ini)}</span><span>Mi viaje</span>`);

pintar(); iconos();
if (location.hash.startsWith('#salida/')) abrirSalida(location.hash.split('/')[1]);
addEventListener('hashchange', () => location.hash.startsWith('#salida/') && abrirSalida(location.hash.split('/')[1]));
// lo que se publica en el panel aparece acá sin recargar
S.on(k => (k === '*' || k === 'salidas') && pintar());
