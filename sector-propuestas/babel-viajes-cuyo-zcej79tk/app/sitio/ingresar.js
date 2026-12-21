import { armar, $, $$, D, S, esc, G_SVG, publicadas } from './web.js';
armar('ingresar');

// si ya hay sesión, directo al panel del cliente
if (S.get('clienteSesion') && D.cli(S.get('clienteSesion'))) location.replace('../cliente.html');

// pestañas Ingresar / Crear cuenta
const TX = { entrar: ['Hola de nuevo', 'Entrá para ver tu viaje.'], crear: ['Creá tu cuenta', 'Una sola vez, y una asesora te escribe.'] };
function ir(p) {
  $('#pest').classList.toggle('dos', p === 'crear');
  $$('#pest button').forEach(b => b.classList.toggle('on', b.dataset.p === p));
  $$('.panel-solo').forEach(f => f.classList.toggle('on', f.id === 'f-' + p));
  [$('#tit').textContent, $('#sub').textContent] = TX[p];
  $('#g').innerHTML = G_SVG + (p === 'crear' ? 'Registrarme con Google' : 'Continuar con Google');
}
$('#pest').addEventListener('click', e => { const b = e.target.closest('button'); b && ir(b.dataset.p); });
$$('[data-ir]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); ir(a.dataset.ir); }));
ir(location.hash === '#crear' ? 'crear' : 'entrar');
$('#f-crear').v.insertAdjacentHTML('beforeend', publicadas().map(s => `<option>${esc(s.nombre)}</option>`).join(''));

// selector de cuentas de Google (simulado)
const velo = $('#velo');
$('#g').addEventListener('click', () => {
  velo.innerHTML = `<div class="g-caja" role="dialog" aria-label="Elegí una cuenta">
    <div class="g-arr">${G_SVG}<span>Acceder con Google</span></div>
    <h3>Elegí una cuenta</h3><p>para ir a <b>Babel Viajes Cuyo</b></p>
    <button class="g-cta" data-c="esteban"><span class="g-av">E</span><span>Esteban G.<small>Cuenta de ejemplo · ya reservó Turquía 2027</small></span></button>
    <button class="g-cta" data-c="otra"><span class="g-av" style="background:#E8EAED;color:#444">+</span><span>Usar otra cuenta</span></button>
    <p class="g-pie">Prototipo: no se conecta con Google de verdad.</p></div>`;
  velo.classList.add('on');
});
velo.addEventListener('click', e => {
  const c = e.target.closest('[data-c]');
  if (e.target === velo) return velo.classList.remove('on');
  if (!c) return;
  velo.classList.remove('on');
  if (c.dataset.c === 'esteban') { S.set('clienteSesion', 'esteban'); location.href = '../cliente.html'; }
  else { ir('crear'); $('#f-crear').n.focus(); }
});

$('#f-entrar').addEventListener('submit', e => {
  e.preventDefault();
  const b = $('button', e.target); b.textContent = 'En el prototipo, entrá con Google'; setTimeout(() => (b.textContent = 'Ingresar'), 2200);
});

// alta: entra como consulta nueva en la bandeja del panel
$('#f-crear').addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target, n = f.n.value.trim(), v = f.v.value, suc = f.s.value;
  const sal = D.salidas().findIndex(s => s.nombre === v), partes = n.split(/\s+/);
  const ini = partes.map(x => x[0]).join('').slice(0, 2).toUpperCase(), corto = partes[0] + (partes[1] ? ' ' + partes[1][0] + '.' : '');
  const hora = new Date().toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit', hour12: false });
  const p = D.sumarPersona({ id: 'web-' + Date.now().toString(36), nombre: corto, ini, color: 'g', canal: 'web', origen: 'Sitio web · cuenta nueva', suc, as: null, viaje: v || 'A definir', sal: sal < 0 ? null : sal, pax: 'A definir', cuando: 'A definir', valor: 0, etapa: 'consulta',
    conv: { nl: 1, esp: 1, msjs: [['el', `¡Hola! Me registré en la web${v ? ` y me interesa ${v}` : ''}.`, hora], ['bo', D.rellenar(D.cfg().bienvenida.texto, { nombre: partes[0], sucursal: suc, asesora: 'una asesora', salida: v, horario: D.cfg().horario[suc] }), hora]] },
    hist: [['Se registró en el sitio', 'Hoy ' + hora]] });
  S.set('clienteSesion', p.id);
  location.href = '../cliente.html';
});
