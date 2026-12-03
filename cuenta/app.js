// Panel Vectyo · interfaz. Todo el texto de los usuarios se pinta con textContent
// (nunca innerHTML), así nadie puede meter código en una ficha.
import { datos, MODO_DEMO } from './datos.js';

const cfg = window.VECTYO_CONFIG || {};
const $app = document.getElementById('app');
let yo = null;
const esAdmin = () => yo?.rol === 'admin';
// Botones de IA: en el demo siempre; en el real, cuando config.js tiene ia: true.
const iaActiva = () => MODO_DEMO || cfg.ia === true;
const esUsuario = () => yo?.rol === 'usuario'; // cuenta abierta (no admin)
// Personales y compartidos (fase 2). La base es la que hace cumplir la privacidad;
// esto solo decide qué botones y listas mostrar.
const soyDueno = (c) => c?.dueno_id === yo?.id;
const soyIntegrante = (c) => c?.tipo === 'compartido' && (c.miembros_ids || []).includes(yo?.id);
const esMio = (c) => soyDueno(c) || soyIntegrante(c);
const puedoBorrarEn = (c) => esAdmin() || soyDueno(c);

// ------------------------------------------------------------------
// Constantes
// ------------------------------------------------------------------
const ETAPAS = [
  ['consulta', 'Consulta'], ['auditoria', 'Auditoría'], ['llamada', 'Llamada'], ['propuesta', 'Propuesta'],
  ['ganado', 'Ganado'], ['en-produccion', 'En producción'], ['entregado', 'Entregado'], ['perdido', 'Perdido'], ['frio', 'Frío'],
];
const nombreEtapa = (e) => (ETAPAS.find((x) => x[0] === e) || [e, e])[1];
const SERVICIOS = ['Páginas web', 'Marketing y redes', 'Automatización e IA', 'Branding y diseño'];
const CAT_GASTO = ['Publicidad', 'Herramienta IA', 'Dominios', 'Hosting', 'Base de datos', 'Otro'];
const FRECUENCIAS = [['unico', 'Único'], ['mensual', 'Mensual'], ['anual', 'Anual']];
const CAT_INGRESO = ['Seña', 'Pago de proyecto', 'Abono mensual', 'Otro'];
const MESES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
const MESES_LARGOS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const TIPO_ACUERDO = { proyecto: 'Proyecto (pago único)', mensual: 'Abono mensual', otro: 'Otro' };

// ------------------------------------------------------------------
// Utilidades
// ------------------------------------------------------------------
function h(tag, props, ...hijos) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'text') el.textContent = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'href') el.setAttribute('href', enlaceSeguro(v));
    else if (k === 'value') el.value = v;
    else if (k === 'checked') el.checked = !!v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of hijos.flat(Infinity)) {
    if (c == null || c === false) continue;
    el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return el;
}
// Reemplaza el contenido de un elemento salteando los vacíos (null/false),
// que replaceChildren escribiría como texto "null".
function poner(el, ...hijos) { el.replaceChildren(...hijos.flat(Infinity).filter((x) => x != null && x !== false)); }
function enlaceSeguro(u) {
  const s = String(u).trim();
  if (s.startsWith('#') || /^https:\/\//i.test(s) || /^mailto:/i.test(s)) return s;
  if (/^http:\/\//i.test(s)) return s;
  return '#';
}
const svgNS = 'http://www.w3.org/2000/svg';
function s(tag, attrs, ...hijos) {
  const el = document.createElementNS(svgNS, tag);
  for (const [k, v] of Object.entries(attrs || {})) if (v != null) el.setAttribute(k, v);
  for (const c of hijos.flat()) if (c != null) el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  return el;
}
// Íconos de trazo (estilo iPhone), dibujados acá para no cargar nada de afuera
const ICONOS = {
  clientes: 'M9 11.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z|M2.5 19.5c.8-3.4 3.4-5.2 6.5-5.2s5.7 1.8 6.5 5.2|M16 4.7a3.3 3.3 0 0 1 0 6.4|M18.2 14.6c1.8.7 2.9 2.3 3.3 4.9',
  finanzas: 'M3 21h18|M6 17v-5|M11 17V7|M16 17v-8|M20.5 17V4',
  registro: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z|M12 7v5l3.2 2',
  mas: 'M12 5v14|M5 12h14',
  clip: 'M20.5 11.5 12 20a5.5 5.5 0 0 1-7.8-7.8l8.9-8.9a3.7 3.7 0 0 1 5.2 5.2l-8.9 8.9a1.8 1.8 0 0 1-2.6-2.6l8.1-8.1',
  ingreso: 'M17 7 7 17|M15 17H7V9',
  gasto: 'M7 17 17 7|M9 7h8v8',
  editar: 'M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17v3z',
  borrar: 'M4 7h16|M10 11v6|M14 11v6|M6 7l1 13h10l1-13|M9 7V4h6v3',
  salir: 'M15 4h4v16h-4|M10 8l-4 4 4 4|M6 12h10',
  izq: 'M15 5l-7 7 7 7',
  der: 'M9 5l7 7-7 7',
  whatsapp: 'M4 20l1.4-4A8 8 0 1 1 8.2 18.7z|M9 9.5c.3 2 1.6 3.6 3.6 4.5l1.2-1.1 2 .9',
  subir: 'M12 15V4|M7 9l5-5 5 5|M5 20h14',
  pago: 'M3 7h18v11H3z|M3 11h18|M7 15h3',
  web: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z|M3 12h18|M12 3c2.5 2.6 3.7 5.6 3.7 9s-1.2 6.4-3.7 9c-2.5-2.6-3.7-5.6-3.7-9S9.5 5.6 12 3z',
  mail: 'M3 6h18v12H3z|M3 7l9 6 9-6',
  camara: 'M4 8h3l2-3h6l2 3h3v11H4z|M12 16.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z',
  volver: 'M19 12H5|M11 6l-6 6 6 6',
  mapa: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z|M3.6 9h16.8|M3.6 15h16.8|M12 3c2.3 2.5 3.4 5.5 3.4 9s-1.1 6.5-3.4 9c-2.3-2.5-3.4-5.5-3.4-9S9.7 5.5 12 3z',
  pin: 'M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z|M12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  perfil: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z|M4.5 20.5c1-3.8 4-5.8 7.5-5.8s6.5 2 7.5 5.8',
  celular: 'M8 2.5h8a1.5 1.5 0 0 1 1.5 1.5v16a1.5 1.5 0 0 1-1.5 1.5H8A1.5 1.5 0 0 1 6.5 20V4A1.5 1.5 0 0 1 8 2.5z|M11 18.5h2',
  candado: 'M6 11h12v10H6z|M8.5 11V8a3.5 3.5 0 0 1 7 0v3',
  check: 'M5 12.5l4.5 4.5L19 7',
  chispa: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z|M19 15.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z',
  red: 'M12 7.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z|M5.5 21a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z|M18.5 21a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z|M10.8 7.2 6.7 16.2|M13.2 7.2l4.1 9|M8 18.5h8',
  mensaje: 'M4 5h16v11H9l-5 4z|M8 9.5h8|M8 12.5h5',
  enviar: 'M4 12 20 4l-6 16-2.5-6.5z|M11.5 13.5 20 4',
  copiar: 'M9 9h11v11H9z|M5 15H4V4h11v1',
  usuarioMas: 'M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z|M3 20c.8-3.6 3.6-5.6 7-5.6 1.4 0 2.7.3 3.8 1|M19 14v6|M16 17h6',
  agenda: 'M4 5.5h16v15H4z|M4 10h16|M8.5 3v4.5|M15.5 3v4.5|M8 14h2|M14 14h2|M8 17h2',
  imagen: 'M3 5h18v14H3z|M3 16l5-5 4 4 3-3 6 6|M15.5 9.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z',
  organigrama: 'M9 3h6v5H9z|M3 16h6v5H3z|M15 16h6v5h-6z|M12 8v4|M6 16v-4h12v4',
  abajo: 'M6 9l6 6 6-6',
  campana: 'M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15z|M10 20.5a2 2 0 0 0 4 0',
  carpeta: 'M3 6h6l2 2h10v11H3z',
  terminal: 'M3 5h18v14H3z|M7 10l3 2-3 2|M12 15h5',
  mano: 'M8 13V5.5a1.5 1.5 0 0 1 3 0V11|M11 10V4.5a1.5 1.5 0 0 1 3 0V11|M14 10.5V6a1.5 1.5 0 0 1 3 0v8a7 7 0 0 1-7 7h-.5a6 6 0 0 1-4.6-2.2L3 15.5a1.5 1.5 0 0 1 2.3-1.9L8 16',
  lupa: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14z|M20 20l-4-4',
};
function icono(nombre) {
  return s('svg', { class: 'ico', viewBox: '0 0 24 24', 'aria-hidden': 'true', focusable: 'false' },
    (ICONOS[nombre] || '').split('|').map((d) => s('path', { d })));
}

// Servicios para entrar o crear la cuenta. Se activan en Supabase (ver INSTALACION.md → "Entrar con Google")
// y se listan en config.js → accesos. [nombre visible, [color, trazo]...]
const ACCESOS = {
  google: ['Google', ['#4285F4', 'M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z'],
    ['#34A853', 'M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z'],
    ['#FBBC05', 'M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z'],
    ['#EA4335', 'M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z']],
  facebook: ['Facebook', ['#1877F2', 'M24 12a12 12 0 1 0-13.88 11.85v-8.38H7.08V12h3.04V9.36c0-3 1.79-4.67 4.53-4.67 1.31 0 2.69.24 2.69.24v2.95h-1.52c-1.49 0-1.96.93-1.96 1.88V12h3.33l-.53 3.47h-2.8v8.38A12 12 0 0 0 24 12z']],
  azure: ['Microsoft', ['#F25022', 'M1 1h10v10H1z'], ['#7FBA00', 'M13 1h10v10H13z'], ['#00A4EF', 'M1 13h10v10H1z'], ['#FFB900', 'M13 13h10v10H13z']],
  github: ['GitHub', ['currentColor', 'M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.7 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5z']],
  apple: ['Apple', ['currentColor', 'M16.37 12.6c-.03-2.6 2.12-3.85 2.22-3.91-1.21-1.77-3.09-2.01-3.76-2.04-1.6-.16-3.12.94-3.93.94-.81 0-2.06-.92-3.39-.89-1.74.03-3.35 1.01-4.25 2.57-1.81 3.14-.46 7.79 1.3 10.34.86 1.25 1.89 2.65 3.24 2.6 1.3-.05 1.79-.84 3.36-.84 1.57 0 2.01.84 3.38.81 1.4-.02 2.29-1.27 3.14-2.53.99-1.45 1.4-2.86 1.42-2.93-.03-.01-2.72-1.04-2.75-4.14zM13.79 4.98c.72-.87 1.2-2.07 1.07-3.27-1.03.04-2.28.69-3.02 1.55-.66.77-1.24 2-1.09 3.18 1.15.09 2.32-.58 3.04-1.46z']],
};
function logoMarca(nombre) {
  return s('svg', { class: 'ico-marca', viewBox: '0 0 24 24', 'aria-hidden': 'true', focusable: 'false' },
    ACCESOS[nombre].slice(1).map(([fill, d]) => s('path', { d, fill })));
}

const formatos = {};
function plata(n, moneda = 'ARS') {
  const k = moneda;
  formatos[k] ||= new Intl.NumberFormat('es-AR', { style: 'currency', currency: moneda, minimumFractionDigits: 0, maximumFractionDigits: 2 });
  return formatos[k].format(Number(n) || 0);
}
const compacto = new Intl.NumberFormat('es-AR', { notation: 'compact', maximumFractionDigits: 1 });
function hoyISO() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
function fechaLinda(iso) { if (!iso) return ''; const [a, m, d] = String(iso).slice(0, 10).split('-'); return `${d}/${m}/${a}`; }
function iniciales(n) { return (n || '?').replace(/\(.*?\)/g, '').trim().split(/\s+/).slice(0, 2).map((p) => p[0]).join('').toUpperCase(); }
function urlWhatsapp(num) {
  let d = String(num || '').replace(/\D/g, '');
  if (!d) return null;
  if (!d.startsWith('54')) d = '549' + d.replace(/^0/, '');
  return 'https://wa.me/' + d;
}
function urlInstagram(u) { const x = String(u || '').trim().replace(/^@/, '').replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/\/.*$/, ''); return x ? 'https://instagram.com/' + encodeURIComponent(x) : null; }
function urlWeb(u) { const x = String(u || '').trim(); if (!x) return null; return /^https?:\/\//i.test(x) ? x : 'https://' + x; }
function aviso(msg, mal = false) {
  const box = document.getElementById('aviso');
  const d = h('div', { class: mal ? 'mal' : '', text: msg });
  poner(box, d);
  setTimeout(() => d.remove(), mal ? 6000 : 3000);
}
async function intentar(fn, ok) {
  try { const r = await fn(); if (ok) aviso(ok); return r; } catch (e) { console.error(e); aviso(e.message || 'Algo salió mal.', true); throw e; }
}
function descargar(nombre, contenido, tipo) {
  const url = URL.createObjectURL(new Blob([contenido], { type: tipo }));
  const a = h('a', { download: nombre });
  a.href = url; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
function sumar(lista) { return lista.reduce((t, x) => t + Number(x.monto || 0), 0); }

// ------------------------------------------------------------------
// Campos de formulario
// ------------------------------------------------------------------
const campo = (etiqueta, control, extra) => h('label', { class: 'campo' + (extra ? ' ' + extra : '') }, etiqueta, control);
const inp = (name, value, attrs = {}) => h('input', { name, value: value ?? '', ...attrs });
const area = (name, value, attrs = {}) => h('textarea', { name, ...attrs }, value ?? '');
function sel(name, opciones, valor, attrs = {}) {
  return h('select', { name, ...attrs }, opciones.map((o) => {
    const [v, t] = Array.isArray(o) ? o : [o, o];
    const op = h('option', { value: v, text: t });
    if (String(v) === String(valor ?? '')) op.selected = true;
    return op;
  }));
}

// Selector tipo iPhone (opciones excluyentes) y chips
function segmento(name, opciones, valor, clase = '') {
  return h('div', { class: 'segmento ' + clase, role: 'radiogroup' }, opciones.map(([v, t]) =>
    h('label', {}, h('input', { type: 'radio', name, value: v, checked: String(v) === String(valor ?? '') }), h('span', { text: t }))));
}
function chipsRadio(name, opciones, valor) {
  return h('div', { class: 'chips', role: 'radiogroup' }, opciones.map((v) =>
    h('label', {}, h('input', { type: 'radio', name, value: v, checked: v === valor }), h('span', { text: v }))));
}

// Diálogo genérico: arma el formulario, llama a alGuardar(FormData) y se cierra si sale bien.
function dialogo({ titulo, cuerpo, textoGuardar = 'Guardar', alGuardar, peligro = false }) {
  return new Promise((resolver) => {
    const error = h('p', { class: 'error' });
    const guardar = h('button', { class: 'btn' + (peligro ? ' peligro' : ''), type: 'submit', text: textoGuardar });
    const form = h('form', { method: 'dialog', novalidate: true },
      h('h2', { text: titulo }), cuerpo, error,
      h('div', { class: 'acciones' },
        h('button', { class: 'btn sec', type: 'button', text: 'Cancelar', onclick: () => { dlg.close(); } }),
        guardar));
    const dlg = h('dialog', {}, form);
    form.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      error.textContent = '';
      const req = [...form.querySelectorAll('[required]')].find((x) => !String(x.value).trim());
      if (req) { error.textContent = 'Completá los campos obligatorios.'; req.focus(); return; }
      guardar.disabled = true;
      try { const r = await alGuardar(new FormData(form), form); dlg.close(); resolver(r ?? true); }
      catch (e) { console.error(e); error.textContent = e.message || 'Algo salió mal.'; }
      finally { guardar.disabled = false; }
    });
    dlg.addEventListener('close', () => { dlg.remove(); resolver(null); });
    document.body.append(dlg);
    dlg.showModal();
    const primero = form.querySelector('input:not([type=hidden]):not([type=checkbox]), textarea, select');
    if (primero && matchMedia('(min-width: 700px)').matches) primero.focus();
  });
}
const confirmar = (titulo, texto, boton = 'Sí, borrar') =>
  dialogo({ titulo, cuerpo: h('p', { class: 'suave', text: texto }), textoGuardar: boton, peligro: true, alGuardar: async () => true });

function elegirArchivo(accept, multiple = false) {
  return new Promise((resolver) => {
    const i = h('input', { type: 'file', accept, hidden: true, multiple });
    i.addEventListener('change', () => { resolver([...i.files]); i.remove(); });
    document.body.append(i);
    i.click();
  });
}

// ------------------------------------------------------------------
// Avatar con foto firmada
// ------------------------------------------------------------------
function avatar(c, grande = false) {
  const clase = 'avatar' + (grande ? ' grande' : '');
  const ini = h('div', { class: clase, text: iniciales(c.nombre), 'aria-hidden': 'true' });
  if (!c.foto_path) return ini;
  const img = h('img', { class: clase, alt: '', loading: 'lazy' });
  datos.urlFoto(c.foto_path).then((u) => { if (u) { img.src = u; ini.replaceWith(img); } }).catch(() => {});
  return ini;
}

// ------------------------------------------------------------------
// Arranque, login y 2 pasos
// ------------------------------------------------------------------
async function iniciar() {
  if (!datos) return pantallaSinConfigurar();
  // Al volver del mail de confirmación, Supabase deja datos en la dirección: se borran.
  if (/access_token|error_description|type=signup/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search);
  // Link de amigo (#/amigo/CODIGO): se recuerda para después de entrar o de armar el perfil.
  const codLink = location.hash.match(/^#\/amigo\/([^/?#]+)/)?.[1];
  if (codLink) sessionStorage.setItem('vy-amigo', decodeURIComponent(codLink));
  // Link de acceso de cliente (#/vincular/CODIGO): se guarda y se canjea al entrar.
  const codInv = location.hash.match(/^#\/vincular\/([^/?#]+)/)?.[1];
  if (codInv) { sessionStorage.setItem('vy-invita', decodeURIComponent(codInv)); history.replaceState(null, '', location.pathname + location.search); }
  try {
    await datos.completarRetorno(); // al volver de Google, Facebook, etc.
  } catch (e) { return pantallaLogin(e.message); }
  try {
    const ses = await datos.sesion();
    // Desde la web (auditoría) se llega a #/crear: abre directo el registro.
    if (!ses) return location.hash === '#/crear' || sessionStorage.getItem('vy-invita') ? pantallaRegistro() : pantallaLogin();
    // La sesión sobrevive al cierre de la pestaña, pero se corta tras X horas sin uso.
    const ultimo = Number(localStorage.getItem('vy-ultimo') || 0);
    if (ultimo && Date.now() - ultimo > limiteInactividad()) return salir('Se cerró la sesión por inactividad.');
    marcarActividad();
    // Los 2 pasos se piden a quien entró con mail y contraseña. Quien entró con Google,
    // Facebook, SMS, etc. pasa directo (17-acceso-social.sql), salvo el admin: si la base
    // no le da el perfil y tiene el código activado, se lo pide igual.
    const mfa = await datos.estadoMfa();
    if (mfa.nivel !== 'aal2' && await datos.entroConClave()) return pantallaMfa(mfa);
    const invita = sessionStorage.getItem('vy-invita');
    if (invita) {
      sessionStorage.removeItem('vy-invita');
      try { await datos.canjearInvitacion(invita); sessionStorage.setItem('vy-aviso', '¡Listo! Ya tenés tu panel de cliente en Vectyo.'); }
      catch (e) { sessionStorage.setItem('vy-error-invita', e.message); }
    }
    yo = await datos.perfil();
    if (!yo && mfa.nivel !== 'aal2' && mfa.factor) return pantallaMfa(mfa);
    if (!yo) return pantallaSinPermiso();
    yo.exclusivos = esCliente() || !datos.misAccesosExclusivos ? [] : await datos.misAccesosExclusivos().catch(() => []);
    if (location.hash === '#/crear') history.replaceState(null, '', location.pathname + location.search);
    // El estilo de la cuenta manda; si la base todavía no lo tiene, queda el de este dispositivo.
    await aplicarTema(yo.tema || localStorage.getItem('vy-tema'), yo.fondo_path);
    aplicarMenu(yo.menu_pos || localStorage.getItem('vy-menu'));
    if (!sessionStorage.getItem('vy-ingreso')) { sessionStorage.setItem('vy-ingreso', '1'); datos.registrarIngreso().catch(() => {}); }
    vigilarInactividad();
    if (!yo.perfil_completo && !esCliente()) return pantallaBienvenida();
    entrarAlPanel();
    for (const [k, mal] of [['vy-aviso', false], ['vy-error-invita', true]]) {
      const m = sessionStorage.getItem(k);
      if (m) { sessionStorage.removeItem(k); setTimeout(() => aviso(m, mal), 400); }
    }
  } catch (e) {
    console.error(e);
    pantallaLogin(e.message);
  }
}

function caja(...hijos) {
  return h('div', { class: 'login' }, h('div', { class: 'panel' }, h('img', { class: 'logo', src: 'isotipo.svg', alt: 'Vectyo' }), ...hijos));
}

function pantallaSinConfigurar() {
  poner($app, caja(h('h1', { text: 'Falta configurar' }),
    h('p', { class: 'suave', text: 'Este panel todavía no está conectado a la base de datos. Seguí los pasos de INSTALACION.md.' })));
}

// Botón oficial de Google (Google Identity Services) dentro de la web: la ventana de Google dice
// "Continuar a vectyo.com". Si el script de Google no carga, queda el botón de siempre (vía Supabase).
let gsiCarga = null;
function cargarGoogle() {
  gsiCarga ||= new Promise((ok, mal) => {
    const sc = document.createElement('script');
    sc.src = 'https://accounts.google.com/gsi/client';
    sc.async = true;
    sc.onload = () => (window.google?.accounts?.id ? ok(window.google) : mal(new Error('Google no respondió.')));
    sc.onerror = () => { gsiCarga = null; mal(new Error('No se pudo cargar Google.')); };
    document.head.append(sc);
  });
  return gsiCarga;
}
const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
function botonGoogle(error, respaldo) {
  const lugar = h('div', { class: 'google-btn' });
  (async () => {
    try {
      const g = await cargarGoogle();
      // nonce: a Google va cifrado (SHA-256) y a Supabase sin cifrar, así nadie reusa el comprobante.
      const crudo = hex(crypto.getRandomValues(new Uint8Array(32)));
      const cifrado = hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(crudo)));
      g.accounts.id.initialize({
        client_id: cfg.googleClientId,
        nonce: cifrado,
        ux_mode: 'popup',
        use_fedcm_for_button: true,
        callback: async (r) => {
          error.textContent = '';
          try { await datos.entrarConGoogle(r.credential, crudo); await iniciar(); }
          catch (e) { error.textContent = e.message; }
        },
      });
      g.accounts.id.renderButton(lugar, {
        type: 'standard', theme: 'outline', size: 'large', shape: 'pill', text: 'continue_with',
        logo_alignment: 'center', locale: 'es', width: Math.min(400, Math.max(240, lugar.offsetWidth || 358)),
      });
    } catch (e) {
      console.warn(e);
      lugar.replaceWith(respaldo);
    }
  })();
  return lugar;
}

// Botones "Seguir con Google", "Seguir con tu celular"... (los de config.js → accesos).
function botonesAcceso(error) {
  const lista = MODO_DEMO ? [...Object.keys(ACCESOS), 'celular'] : (cfg.accesos || []).filter((a) => ACCESOS[a] || a === 'celular');
  if (!lista.length) return null;
  return h('div', { class: 'accesos' },
    lista.map((a) => {
      if (a === 'celular') return h('button', { class: 'btn sec ancho acceso', type: 'button', onclick: () => pantallaCelular() }, icono('celular'), 'Seguir con tu celular');
      const b = h('button', { class: 'btn sec ancho acceso', type: 'button' }, logoMarca(a), 'Seguir con ' + ACCESOS[a][0]);
      b.addEventListener('click', async () => {
        b.disabled = true; error.textContent = '';
        try { await datos.entrarCon(a); if (MODO_DEMO) await iniciar(); }
        catch (e) { error.textContent = e.message; b.disabled = false; }
      });
      if (a === 'google' && cfg.googleClientId && !MODO_DEMO) return botonGoogle(error, b);
      return b;
    }),
    h('p', { class: 'separador chico suave' }, h('span', { text: 'o con tu mail' })));
}

// Entrar o crear la cuenta con el número de celular: SMS con un código de 6 números.
function pantallaCelular(telefono) {
  const error = h('p', { class: 'error' });
  const volver = h('button', { class: 'btn sec ancho', type: 'button', text: 'Volver', onclick: () => pantallaLogin() });
  if (!telefono) {
    const tel = inp('telefono', '', { type: 'tel', autocomplete: 'tel', inputmode: 'tel', required: true, placeholder: '+54 9 261 123 4567' });
    const nombre = inp('nombre', '', { autocomplete: 'name', maxlength: 80 });
    const btn = h('button', { class: 'btn ancho', type: 'submit', text: 'Mandarme el código' });
    const form = h('form', { novalidate: true },
      campo('Tu celular, con el código de país', tel),
      campo('Tu nombre (si es tu primera vez)', nombre),
      error, btn, volver);
    form.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      let t = tel.value.replace(/[\s()-]/g, '');
      if (t.startsWith('00')) t = '+' + t.slice(2);
      if (!/^\+\d{8,15}$/.test(t)) { error.textContent = 'Escribilo con el código de país, por ejemplo +54 9 261 123 4567.'; tel.focus(); return; }
      btn.disabled = true; error.textContent = '';
      try { await datos.enviarSms(t, nombre.value.trim()); pantallaCelular(t); }
      catch (e) { error.textContent = e.message; btn.disabled = false; }
    });
    poner($app, caja(h('h1', { text: 'Seguí con tu celular' }),
      h('p', { class: 'suave', text: 'Te mandamos un SMS con un código. Si es tu primera vez, se crea tu cuenta.' }), form));
    tel.focus();
    return;
  }
  const codigo = inp('code', '', { class: 'codigo', inputmode: 'numeric', autocomplete: 'one-time-code', pattern: '[0-9]*', maxlength: 6, required: true, 'aria-label': 'Código de 6 números' });
  const btn = h('button', { class: 'btn ancho', type: 'submit', text: 'Confirmar' });
  const form = h('form', {}, codigo, error, btn,
    h('button', { class: 'btn sec ancho', type: 'button', text: 'Cambiar el número', onclick: () => pantallaCelular() }));
  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    btn.disabled = true; error.textContent = '';
    try { await datos.verificarSms(telefono, codigo.value.replace(/\D/g, '')); await iniciar(); }
    catch (e) { error.textContent = e.message; btn.disabled = false; codigo.select(); }
  });
  poner($app, caja(h('h1', { text: 'Escribí el código' }),
    h('p', { class: 'suave', text: `Te lo mandamos por SMS al ${telefono}. Puede tardar un minuto.` }), form));
  codigo.focus();
}

function pantallaLogin(msg) {
  const error = h('p', { class: 'error', text: msg || '' });
  const btn = h('button', { class: 'btn ancho', type: 'submit', text: 'Entrar' });
  const form = h('form', {},
    campo('Mail', inp('email', '', { type: 'email', autocomplete: 'username', required: true, inputmode: 'email' })),
    campo('Contraseña', inp('password', '', { type: 'password', autocomplete: 'current-password', required: true })),
    error, btn);
  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const fd = new FormData(form);
    btn.disabled = true; error.textContent = '';
    try { await datos.iniciarSesion(String(fd.get('email')).trim(), String(fd.get('password'))); await iniciar(); }
    catch (e) { error.textContent = e.message; btn.disabled = false; }
  });
  const registro = cfg.registroAbierto === false ? null :
    h('p', { class: 'chico suave pie-login' }, '¿No tenés cuenta? ', h('button', { class: 'link', type: 'button', text: 'Crear cuenta', onclick: () => pantallaRegistro() }));
  const accesos = botonesAcceso(error);
  poner($app, caja(h('h1', { text: 'Entrá a Vectyo' }),
    h('p', { class: 'suave', text: sessionStorage.getItem('vy-invita') ? 'Entrá para abrir tu panel de cliente. Si todavía no tenés cuenta, creala abajo.'
      : accesos ? 'Elegí cómo entrar.' : 'Entrá con tu mail y contraseña.' }), accesos, form, registro));
}

function pantallaRegistro() {
  const error = h('p', { class: 'error' });
  const btn = h('button', { class: 'btn ancho', type: 'submit', text: 'Crear cuenta' });
  const pass = inp('password', '', { type: 'password', autocomplete: 'new-password', required: true, minlength: 8 });
  const ver = h('input', { type: 'checkbox', onchange: () => { pass.type = ver.checked ? 'text' : 'password'; } });
  const form = h('form', { novalidate: true },
    campo('Tu nombre', inp('nombre', '', { autocomplete: 'name', required: true, maxlength: 80 })),
    campo('Mail', inp('email', '', { type: 'email', autocomplete: 'email', required: true, inputmode: 'email' })),
    campo('Contraseña (mínimo 8 caracteres)', pass),
    h('label', { class: 'check' }, ver, 'Mostrar la contraseña'),
    h('p', { class: 'chico suave nota-icono' }, icono('candado'), h('span', { text: 'Después vas a activar el código de seguridad en tu celular. Sin ese código nadie entra a tu cuenta, aunque sepa la contraseña.' })),
    error, btn,
    h('button', { class: 'btn sec ancho', type: 'button', text: 'Ya tengo cuenta', onclick: () => pantallaLogin() }));
  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const fd = new FormData(form);
    const nombre = String(fd.get('nombre')).trim(), email = String(fd.get('email')).trim(), clave = String(fd.get('password'));
    error.textContent = '';
    if (!nombre || !email || !clave) { error.textContent = 'Completá los campos obligatorios.'; return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { error.textContent = 'Revisá el mail.'; return; }
    if (clave.length < 8) { error.textContent = 'La contraseña tiene que tener al menos 8 caracteres.'; pass.focus(); return; }
    btn.disabled = true;
    try {
      const r = await datos.registrarse(nombre, email, clave);
      if (r.necesitaConfirmar) {
        poner($app, caja(h('h1', { text: 'Revisá tu mail' }),
          h('p', { class: 'suave', text: `Si ${email} no tenía cuenta, te mandamos un link para confirmarla. Tocalo y después entrá con tu mail y contraseña.` }),
          h('p', { class: 'chico suave bloque-arriba', text: 'Si no llega en unos minutos, mirá en spam o promociones.' }),
          h('form', {}, h('button', { class: 'btn ancho', type: 'button', text: 'Ir a entrar', onclick: () => pantallaLogin() }))));
      } else await iniciar();
    } catch (e) { error.textContent = e.message; btn.disabled = false; }
  });
  const invitado = !!sessionStorage.getItem('vy-invita');
  poner($app, caja(h('h1', { text: invitado ? 'Creá tu cuenta de cliente' : 'Creá tu cuenta de socio' }),
    h('p', { class: 'suave', text: invitado
      ? 'Vectyo te invitó a tu panel: vas a poder completar los datos de tu empresa, ver cómo va tu proyecto y escribirnos.'
      : 'Sumate a la comunidad Vectyo. Después armás tu perfil, y lo que cargues como personal lo ven solo vos y el administrador.' }),
    botonesAcceso(error), form));
}

async function pantallaMfa(mfa) {
  const error = h('p', { class: 'error' });
  const codigo = inp('code', '', { class: 'codigo', inputmode: 'numeric', autocomplete: 'one-time-code', pattern: '[0-9]*', maxlength: 6, required: true, 'aria-label': 'Código de 6 números' });
  const btn = h('button', { class: 'btn ancho', type: 'submit', text: 'Confirmar' });
  const salir = h('button', { class: 'btn sec ancho', type: 'button', text: 'Volver', onclick: async () => { await datos.cerrarSesion(); pantallaLogin(); } });
  let factorId = mfa.factor?.id;
  const partes = [];
  if (factorId) {
    partes.push(h('h1', { text: 'Código de seguridad' }),
      h('p', { class: 'suave', text: 'Abrí Google Authenticator en tu celular y escribí el código de 6 números de "Panel Vectyo".' }));
  } else {
    poner($app, caja(h('p', { class: 'suave', text: 'Preparando…' })));
    let ins;
    try { ins = await datos.inscribirMfa(); } catch (e) { return pantallaLogin(e.message); }
    factorId = ins.factorId;
    partes.push(h('h1', { text: 'Activá el código de seguridad' }),
      h('p', { class: 'suave', text: 'Se hace una sola vez. Desde ahora, además de la contraseña, vas a necesitar un código que cambia cada 30 segundos en tu celular.' }),
      h('ol', { class: 'chico' },
        h('li', { text: 'Instalá "Google Authenticator" en el celular (Play Store o App Store).' }),
        h('li', { text: 'Tocá el "+" y elegí "Escanear código QR". Apuntá a este cuadro:' })),
      h('img', { class: 'qr', src: ins.qr, alt: 'Código QR para Google Authenticator' }),
      h('p', { class: 'chico suave', text: '¿Estás en el celular y no podés escanear? En la app elegí "Ingresar clave de configuración" y copiá esta:' }),
      h('p', { class: 'secreto', text: ins.secreto }),
      h('ol', { class: 'chico', start: 3 }, h('li', { text: 'Escribí acá abajo el código de 6 números que muestra la app.' })));
  }
  const form = h('form', {}, codigo, error, btn, salir);
  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    btn.disabled = true; error.textContent = '';
    try { await datos.verificarMfa(factorId, codigo.value.replace(/\D/g, '')); await iniciar(); }
    catch (e) { error.textContent = e.message; btn.disabled = false; codigo.select(); }
  });
  poner($app, caja(...partes, form));
  codigo.focus();
}

function pantallaSinPermiso() {
  const errInv = sessionStorage.getItem('vy-error-invita');
  sessionStorage.removeItem('vy-error-invita');
  poner($app, caja(h('h1', { text: 'Tu cuenta está esperando aprobación' }),
    errInv ? h('p', { class: 'error', text: errInv }) : null,
    h('p', { class: 'suave', text: 'Ya está creada. Luciano tiene que aprobarla para que puedas ver el panel. Avisale, y cuando la apruebe volvé a entrar.' }),
    h('button', { class: 'btn sec ancho', text: 'Salir', onclick: salir })));
}

async function salir(msg) {
  try { dejarDeEscuchar?.(); } catch { /* nada */ }
  try { dejarTareas?.(); } catch { /* nada */ }
  dejarDeEscuchar = null; dejarTareas = null; chatAbierto = null; avisosWork = 0; estadoConocido.clear();
  try { await datos.cerrarSesion(); } catch { /* igual salimos */ }
  sessionStorage.clear();
  localStorage.removeItem('vy-ultimo');
  yo = null;
  pantallaLogin(typeof msg === 'string' ? msg : '');
  history.replaceState(null, '', location.pathname + location.search);
}

const limiteInactividad = () => (cfg.minutosInactividad || 480) * 60000;
let ultimaMarca = 0;
function marcarActividad() {
  const ahora = Date.now();
  if (ahora - ultimaMarca < 15000) return; // no escribir a cada movimiento
  ultimaMarca = ahora;
  localStorage.setItem('vy-ultimo', String(ahora));
}
let vigilando = false;
function vigilarInactividad() {
  if (vigilando) return;
  vigilando = true;
  for (const ev of ['pointerdown', 'keydown', 'scroll', 'touchstart']) addEventListener(ev, marcarActividad, { passive: true });
  setInterval(() => {
    const ultimo = Number(localStorage.getItem('vy-ultimo') || Date.now());
    if (yo && Date.now() - ultimo > limiteInactividad()) salir('Se cerró la sesión por inactividad.');
  }, 60000);
}

// ------------------------------------------------------------------
// Marco y rutas
// ------------------------------------------------------------------
let $main;
function secciones() {
  if (esCliente()) return [['#/empresa', 'Mi empresa', 'clientes'], ['#/chat', 'Chat con Vectyo', 'enviar']];
  const l = [['#/clientes', 'Clientes', 'clientes'], ['#/work', 'Work Now', 'agenda'], ['#/finanzas', 'Finanzas', 'finanzas']];
  if (esAdmin()) l.push(['#/mapa', 'Mapa', 'mapa'], ['#/registro', 'Registro', 'registro']);
  // Secciones exclusivas de una cuenta (SQL 23 y 24): el organigrama es solo de Juan Manuel.
  if (tieneExclusivo('organigrama')) l.push(['#/organigrama', 'Organigrama', 'organigrama']);
  l.push(['#/red', 'Red', 'red']); // Perfil va en el menú de la foto (arriba a la derecha)
  return l;
}
// Entra al panel ya armado. Si llegó con un link de amigo, va directo a esa solicitud.
function entrarAlPanel(destino) {
  armarMarco();
  if (!esCliente()) { escucharRed(); escucharTareasEnVivo(); }
  const cod = esCliente() ? null : sessionStorage.getItem('vy-amigo');
  const nuevo = cod ? '#/amigo/' + encodeURIComponent(cod) : destino;
  if (nuevo && location.hash !== nuevo) location.hash = nuevo; // el cambio de dirección dispara ruta()
  else ruta();
}
function armarMarco() {
  const links = secciones();
  const nav = h('nav', { class: 'nav', 'aria-label': 'Secciones' }, links.map(([href, t, ic]) => h('a', { href, title: t }, icono(ic), h('span', { class: 'nav-txt', text: t }))));
  // En el celular entran hasta 6: si sobran, se va Registro (queda en el menú de la foto).
  const enTabbar = links.length > 6 ? links.filter(([href]) => href !== '#/registro') : links;
  const tabbar = h('nav', { class: 'tabbar', 'aria-label': 'Secciones' }, enTabbar.map(([href, t, ic]) => h('a', { href, title: t }, icono(ic), h('span', { class: 'tab-txt', text: t }))));
  $main = h('main', { id: 'contenido' });
  poner($app, 
    h('header', { class: 'barra' },
      h('a', { class: 'marca', href: esCliente() ? '#/empresa' : '#/clientes' }, h('img', { class: 'logo-claro', src: 'isotipo-ciruela.svg', alt: '' }), h('img', { class: 'logo-oscuro', src: 'isotipo.svg', alt: '' }), 'VECTYO'),
      nav,
      menuUsuario()),
    MODO_DEMO ? h('div', { class: 'demo', text: 'Modo demo: datos inventados, solo en esta compu. Nada se guarda.' }) : null,
    $main,
    tabbar,
    esCliente() ? null : h('button', { class: 'fab', 'aria-label': 'Cargar algo nuevo', title: 'Cargar algo nuevo', onclick: hojaNuevo }, icono('mas')));
  if (!esCliente()) { actualizarAvisosRed(); pintarAvisosWork(); }
}
// Menú de la foto: Mi perfil (o Mi empresa), Registro en el celular y Salir.
function menuUsuario() {
  const items = [
    esCliente() ? h('a', { href: '#/empresa', role: 'menuitem' }, icono('clientes'), 'Mi empresa')
      : h('a', { href: '#/perfil', role: 'menuitem' }, icono('perfil'), 'Mi perfil'),
    esAdmin() ? h('a', { href: '#/registro', role: 'menuitem', class: 'solo-celu' }, icono('registro'), 'Registro') : null,
    h('button', { type: 'button', role: 'menuitem', class: 'salir', onclick: () => salir() }, icono('salir'), 'Salir'),
  ].filter(Boolean);
  const menu = h('div', { class: 'menu-usuario', role: 'menu', hidden: true },
    h('div', { class: 'menu-quien' }, h('strong', { text: yo.nombre }), h('span', { class: 'chico suave', text: NOMBRE_ROL[yo.rol] || '' })), items);
  const boton = h('button', { class: 'yo-mini', type: 'button', 'aria-haspopup': 'menu', 'aria-expanded': 'false', title: 'Tu cuenta' },
    avatarPerfil(yo, 'mini'), h('span', { class: 'quien suave chico', text: yo.nombre }), icono('abajo'));
  const caja = h('div', { class: 'usuario' }, boton, menu);
  // El clic afuera solo se escucha mientras el menú está abierto (la barra se rearma seguido).
  const afuera = (ev) => { if (!caja.contains(ev.target)) cerrar(); };
  const cerrar = () => { menu.hidden = true; boton.setAttribute('aria-expanded', 'false'); document.removeEventListener('click', afuera); };
  boton.addEventListener('click', (ev) => {
    ev.stopPropagation();
    if (!menu.hidden) return cerrar();
    menu.hidden = false; boton.setAttribute('aria-expanded', 'true');
    document.addEventListener('click', afuera);
    menu.querySelector('[role="menuitem"]')?.focus();
  });
  menu.addEventListener('click', (ev) => { if (ev.target.closest('[role="menuitem"]')) cerrar(); });
  caja.addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && !menu.hidden) { cerrar(); boton.focus(); } });
  return caja;
}
function marcarNav() {
  let actual = location.hash.split('?')[0].split('/')[1] || 'clientes';
  if (actual === 'cliente') actual = 'clientes';
  if (actual === 'plata' || actual === 'analytics') actual = 'finanzas';
  if (actual === 'persona' || actual === 'amigo') actual = 'red';
  document.querySelectorAll('.nav a, .tabbar a').forEach((a) => {
    if (a.getAttribute('href') === '#/' + actual) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
}
// ------------------------------------------------------------------
// Transición entre secciones
//   1. Salida: lo que está en pantalla se corre y se desvanece hacia un costado.
//   2. Si la carga tarda, una cinta de luz recorre el borde de arriba.
//   3. Llegada: la sección nueva se arma por partes (bloques, y adentro tarjetas y filas en cascada).
// Solo al cambiar de sección (no al refrescar la misma) y nunca con "reducir animaciones".
// ------------------------------------------------------------------
const sinMovimiento = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
let rutaPrevia = null;
function ordenSeccion(seccion) {
  const s = { cliente: 'clientes', plata: 'finanzas', analytics: 'finanzas', persona: 'red', amigo: 'red' }[seccion] || seccion;
  const i = secciones().findIndex(([href]) => href === '#/' + s);
  return i < 0 ? 0 : i + (seccion === 'cliente' || seccion === 'persona' ? .5 : 0);
}
function salidaContenido(dir) {
  const hijos = [...$main.children];
  if (!hijos.length) return Promise.resolve();
  return Promise.all(hijos.map((el, i) => el.animate(
    [{ opacity: 1, transform: 'none', filter: 'blur(0)' }, { opacity: 0, transform: `translateX(${-28 * dir}px) scale(.985)`, filter: 'blur(6px)' }],
    { duration: 210, delay: Math.min(i, 4) * 18, easing: 'cubic-bezier(.4, 0, 1, 1)', fill: 'forwards' }).finished.catch(() => {})));
}
// Cascada de llegada: cada bloque de la sección y, adentro, tarjetas, filas y paneles.
function entradaContenido(dir) {
  const piezas = [];
  [...$main.children].forEach((bloque) => {
    piezas.push(bloque);
    bloque.querySelectorAll(':scope .tarjetas > *, :scope .personas > *, :scope .lista > li, :scope .kpis > *, :scope .red-hoja-cuerpo > *, :scope .mapa-lado > *')
      .forEach((x, i) => { if (i < 18) piezas.push(x); });
  });
  piezas.forEach((el, i) => el.animate(
    [{ opacity: 0, transform: `translate(${22 * dir}px, 14px) scale(.985)`, filter: 'blur(6px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }],
    { duration: 460, delay: 40 + Math.min(i, 22) * 32, easing: 'cubic-bezier(.2, .8, .2, 1)', fill: 'backwards' }));
}

async function ruta() {
  if (!yo || !$main) return;
  if (typeof mapaPanel !== 'undefined' && mapaPanel) { try { mapaPanel.remove(); } catch { /* nada */ } mapaPanel = null; }
  if (organigramaActivo) { const o = organigramaActivo; organigramaActivo = null; o.cerrar().catch(() => {}); }
  const [, seccionCruda, id, id2] = location.hash.split('?')[0].split('/');
  const seccion = seccionCruda || 'clientes';
  const clave = location.hash.split('?')[0] || '#/clientes';
  const animar = !sinMovimiento() && clave !== rutaPrevia;
  const primera = rutaPrevia == null;
  const dir = primera ? 1 : (ordenSeccion(seccion) >= ordenSeccion(rutaPrevia.split('/')[1] || 'clientes') ? 1 : -1);
  rutaPrevia = clave;
  chatAbierto = null; redActiva = null;
  document.body.dataset.vista = seccion === 'red' && id === 'chat' ? 'chat' : seccion;
  marcarNav();
  if (seccion === 'work' && avisosWork) { avisosWork = 0; pintarAvisosWork(); }
  let cinta = null;
  if (animar && !primera) {
    await salidaContenido(dir);
    cinta = h('div', { class: 'cinta-datos', 'aria-hidden': 'true' });
    document.body.append(cinta);
  }
  poner($main, h('p', { class: 'cargando', text: 'Cargando…' }));
  try {
    if (esCliente()) await vistaPortal(seccion === 'chat' ? 'chat' : 'empresa');
    else if (seccion === 'cliente' && id) await vistaFicha(decodeURIComponent(id));
    else if (seccion === 'work') await vistaWorkNow();
    else if (['finanzas', 'plata', 'analytics'].includes(seccion)) await vistaFinanzas();
    else if (seccion === 'mapa' && esAdmin()) await vistaMapa();
    else if (seccion === 'registro' && esAdmin()) await vistaRegistro();
    else if (seccion === 'organigrama' && tieneExclusivo('organigrama')) await vistaOrganigrama();
    else if (seccion === 'perfil') await vistaPerfil();
    else if (seccion === 'red' && id === 'chat' && id2) await vistaRed(decodeURIComponent(id2));
    else if (seccion === 'red') await vistaRed();
    else if (seccion === 'persona' && id) await vistaPersona(decodeURIComponent(id));
    else if (seccion === 'amigo' && id) await vistaCodigoAmigo(decodeURIComponent(id));
    else await vistaClientes();
  } catch (e) {
    console.error(e);
    poner($main, h('div', { class: 'panel' }, h('p', { class: 'error', text: e.message || 'No se pudo cargar.' })));
  }
  cinta?.remove();
  window.scrollTo(0, 0);
  if (animar) entradaContenido(dir);
}
addEventListener('hashchange', ruta);

// Botón "+": hoja con las tres cargas más comunes
function hojaNuevo() {
  const opcion = (ic, color, titulo, sub, accion) => h('button', { type: 'button', onclick: async () => { dlg.close(); if (await accion()) ruta(); } },
    h('span', { class: 'icono-caja' + ' ' + color }, icono(ic)), h('span', {}, titulo, h('small', { text: sub })));
  const dlg = h('dialog', { 'aria-label': 'Cargar algo nuevo' }, h('div', { class: 'contenido' },
    h('h2', { text: '¿Qué querés cargar?' }),
    h('div', { class: 'hoja' },
      opcion('ingreso', 'fondo-azul', 'Ingreso', 'Plata que entró: un cobro, una seña, un abono', () => formMovimiento({ tipo: 'ingreso' })),
      opcion('gasto', 'fondo-gasto', 'Gasto', 'Plata que salió: publicidad, herramientas, hosting…', () => formMovimiento({ tipo: 'gasto' })),
      iaActiva() && opcion('chispa', 'fondo-ia', 'Cargar con IA', 'Una frase o la foto del ticket, y la IA completa el formulario', () => dialogoGastoIA()),
      opcion('clientes', 'fondo-ciruela', 'Cliente nuevo', 'Su ficha con datos y forma de trabajar', async () => { const c = await formCliente(); if (c) { location.hash = '#/cliente/' + c.id; return false; } return false; })),
    h('div', { class: 'acciones' }, h('button', { class: 'btn sec ancho', type: 'button', text: 'Cancelar', onclick: () => dlg.close() }))));
  dlg.addEventListener('close', () => dlg.remove());
  document.body.append(dlg);
  dlg.showModal();
}

// ------------------------------------------------------------------
// Estilos de la interfaz (temas.css). Cada cuenta elige el suyo.
// ------------------------------------------------------------------
const TEMAS = [
  ['vectyo', 'Vectyo', 'Claro, con vidrio blanco, ciruela y azul. El de la marca.', 'claro', '#F4F2F5'],
  ['asal', 'Asal Design', 'Oscuro, con degradé violeta, rosa y azul, y botones blancos.', 'oscuro', '#0D0A10'],
  ['ice', 'Ice Water', 'Vidrio gris esmerilado sobre una foto desenfocada, con detalles crema.', 'oscuro', '#2A2826'],
  ['focus', 'Focus Power', 'Negro con verde neón y brillo, estilo terminal.', 'oscuro', '#040705'],
];
const temaValido = (t) => (TEMAS.some((x) => x[0] === t) ? t : 'vectyo');
async function aplicarTema(tema, fondoPath = null) {
  const t = temaValido(tema);
  const [, , , modo, color] = TEMAS.find((x) => x[0] === t);
  const raiz = document.documentElement;
  if (t === 'vectyo') { raiz.removeAttribute('data-tema'); raiz.removeAttribute('data-modo'); }
  else { raiz.setAttribute('data-tema', t); raiz.setAttribute('data-modo', modo); }
  try { localStorage.setItem('vy-tema', t); } catch { /* sin almacenamiento */ }
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', color);
  // Foto de fondo propia (Ice Water). Se pone por CSSOM: la política de seguridad no deja estilos en línea.
  raiz.style.removeProperty('--foto-fondo');
  if (t === 'ice' && fondoPath) {
    const u = await datos.urlImagenPerfil(fondoPath).catch(() => null);
    if (u) raiz.style.setProperty('--foto-fondo', `url("${u}")`);
  }
}
// Tarjetas para elegir estilo. alElegir(tema) guarda; el cambio se ve en el momento.
function selectorTemas(alElegir) {
  const actual = temaValido(yo?.tema || localStorage.getItem('vy-tema'));
  const grilla = h('div', { class: 'temas', role: 'group', 'aria-label': 'Estilo del panel' });
  const pintar = (elegido) => poner(grilla, TEMAS.map(([id, nombre, desc]) => h('button', {
    type: 'button', class: 'tema-op', 'aria-pressed': String(id === elegido),
    onclick: async () => { pintar(id); await aplicarTema(id, yo?.fondo_path); await alElegir(id); },
  },
  h('span', { class: 'muestra', 'data-m': id, 'aria-hidden': 'true' }, h('i', { class: 'm-lat' }), h('i', { class: 'm-tit' }), h('i', { class: 'm-tar' }), h('i', { class: 'm-bot' })),
  h('strong', {}, nombre, id === elegido ? icono('check') : null),
  h('small', { text: desc }))));
  pintar(actual);
  return grilla;
}
// Posición del menú en la compu (en el celular siempre va abajo).
const POSICIONES_MENU = [['izquierda', 'Izquierda'], ['derecha', 'Derecha'], ['arriba', 'Arriba'], ['abajo', 'Abajo']];
const posMenuValida = (m) => (POSICIONES_MENU.some((x) => x[0] === m) ? m : 'izquierda');
function aplicarMenu(pos) {
  const m = posMenuValida(pos);
  if (m === 'izquierda') document.documentElement.removeAttribute('data-menu');
  else document.documentElement.setAttribute('data-menu', m);
  try { localStorage.setItem('vy-menu', m); } catch { /* sin almacenamiento */ }
}
function selectorMenu() {
  const seg = segmento('menu-pos', POSICIONES_MENU, posMenuValida(yo?.menu_pos || localStorage.getItem('vy-menu')));
  seg.addEventListener('change', async (ev) => {
    aplicarMenu(ev.target.value);
    try { yo = { ...yo, ...await datos.guardarPerfil({ menu_pos: ev.target.value }) }; }
    catch (e) { yo = { ...yo, menu_pos: ev.target.value }; aviso(e.message, true); }
  });
  return h('div', { class: 'menu-pos' },
    h('h3', { text: 'Dónde va el menú' }),
    h('p', { class: 'chico suave', text: 'En la compu, elegí si el menú va a la izquierda, a la derecha, arriba o abajo. En el celular siempre va abajo.' }),
    seg);
}
async function guardarTema(t) {
  try { yo = { ...yo, ...await datos.guardarPerfil({ tema: t }) }; }
  catch (e) { yo = { ...yo, tema: t }; aviso(e.message, true); }
}

// ------------------------------------------------------------------
// Perfil de cuenta
// ------------------------------------------------------------------
const limpiarArroba = (u, dominio) => String(u || '').trim().replace(dominio, '').replace(/^@/, '').replace(/[/?#].*$/, '');
const REDES = [
  ['instagram', 'Instagram', '@usuario', urlInstagram],
  ['tiktok', 'TikTok', '@usuario', (u) => { const x = limpiarArroba(u, /^https?:\/\/(www\.)?tiktok\.com\/@?/i); return x ? 'https://www.tiktok.com/@' + encodeURIComponent(x) : null; }],
  ['linkedin', 'LinkedIn', 'Link a tu perfil', (u) => { const x = String(u || '').trim(); if (!x) return null; return /^https:\/\/([a-z]+\.)?linkedin\.com\//i.test(x) ? x : 'https://www.linkedin.com/in/' + encodeURIComponent(limpiarArroba(x, /^https?:\/\/[^/]+\/(in\/)?/i)); }],
  ['x', 'X (Twitter)', '@usuario', (u) => { const x = limpiarArroba(u, /^https?:\/\/(www\.)?(x|twitter)\.com\//i); return x ? 'https://x.com/' + encodeURIComponent(x) : null; }],
  ['web', 'Web', 'tusitio.com', urlWeb],
  ['whatsapp', 'WhatsApp', 'Ej: 2664639451', urlWhatsapp],
];
function edad(iso) {
  if (!iso) return null;
  const [a, m, d] = String(iso).slice(0, 10).split('-').map(Number);
  const hoy = new Date();
  let e = hoy.getFullYear() - a;
  if (hoy.getMonth() + 1 < m || (hoy.getMonth() + 1 === m && hoy.getDate() < d)) e--;
  return e;
}
function avatarPerfil(p, tam = '') {
  const clase = 'avatar' + (tam ? ' ' + tam : '');
  const ini = h('div', { class: clase, text: iniciales(p.nombre), 'aria-hidden': 'true' });
  if (!p.foto_path) return ini;
  const img = h('img', { class: clase, alt: '' });
  datos.urlImagenPerfil(p.foto_path).then((u) => { if (u) { img.src = u; ini.replaceWith(img); } }).catch(() => {});
  return ini;
}
function bannerPerfil(p) {
  const b = h('div', { class: 'banner', 'aria-hidden': 'true' });
  if (p.banner_path) {
    const img = h('img', { alt: '' });
    datos.urlImagenPerfil(p.banner_path).then((u) => { if (u) { img.src = u; b.append(img); } }).catch(() => {});
  }
  return b;
}
async function cambiarImagen(tipo) {
  let [f] = await elegirArchivo('image/jpeg,image/png,image/webp');
  if (!f) return false;
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(f.type)) { aviso('Usá una imagen JPG, PNG o WebP.', true); return false; }
  if (f.size > 15 * 1024 * 1024) { aviso('La imagen pesa más de 15 MB. Probá con una más chica.', true); return false; }
  // La foto y el banner se encuadran antes de subir (así no quedan cortadas ni estiradas).
  if (tipo !== 'fondo') {
    f = await recortarImagen(f, tipo === 'banner' ? { forma: 'banner', ancho: 1500, alto: 500 } : { forma: 'circulo', ancho: 600, alto: 600 });
    if (!f) return false;
  }
  if (f.size > 5 * 1024 * 1024) { aviso('La imagen pesa más de 5 MB. Probá con una más chica.', true); return false; }
  const nuevo = await intentar(() => datos.subirImagenPerfil(yo, tipo, f), { banner: 'Banner actualizado.', fondo: 'Foto de fondo actualizada.' }[tipo] || 'Foto actualizada.');
  yo = { ...yo, ...nuevo };
  return true;
}
// Ventana para encuadrar una imagen: se arrastra para moverla y se acerca con la barra o la ruedita.
// Devuelve un archivo JPG ya recortado al tamaño final, o null si se cancela. Sin librerías externas.
function recortarImagen(archivo, { forma = 'circulo', ancho = 600, alto = 600 } = {}) {
  return new Promise((resolver) => {
    const url = URL.createObjectURL(archivo);
    const img = new Image();
    img.onerror = () => { URL.revokeObjectURL(url); aviso('No se pudo abrir esa imagen.', true); resolver(null); };
    img.onload = () => {
      const prop = ancho / alto;
      const lienzo = h('canvas', { class: 'recorte-lienzo', 'aria-label': 'Arrastrá para mover la imagen', role: 'img' });
      const W = prop >= 1 ? 560 : 360, H = Math.round(W / prop); // tamaño visible del marco
      const pad = 24; // borde oscurecido alrededor del marco
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      lienzo.width = (W + pad * 2) * dpr; lienzo.height = (H + pad * 2) * dpr;
      const ctx = lienzo.getContext('2d');
      const base = Math.max(W / img.naturalWidth, H / img.naturalHeight); // escala mínima que cubre el marco
      let zoom = 1, cx = img.naturalWidth / 2, cy = img.naturalHeight / 2; // centro de la imagen que cae en el centro del marco
      const escala = () => base * zoom;
      const limitar = () => {
        const mw = W / 2 / escala(), mh = H / 2 / escala();
        cx = Math.min(Math.max(cx, mw), img.naturalWidth - mw);
        cy = Math.min(Math.max(cy, mh), img.naturalHeight - mh);
      };
      const dibujar = () => {
        limitar();
        const e = escala();
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, W + pad * 2, H + pad * 2);
        ctx.drawImage(img, pad + W / 2 - cx * e, pad + H / 2 - cy * e, img.naturalWidth * e, img.naturalHeight * e);
        ctx.save();
        ctx.fillStyle = 'rgba(20, 14, 18, .62)';
        ctx.beginPath();
        ctx.rect(0, 0, W + pad * 2, H + pad * 2);
        if (forma === 'circulo') ctx.arc(pad + W / 2, pad + H / 2, Math.min(W, H) / 2, 0, Math.PI * 2, true);
        else ctx.rect(pad + W, pad, -W, H);
        ctx.fill('evenodd');
        ctx.strokeStyle = 'rgba(255, 255, 255, .9)'; ctx.lineWidth = 2;
        ctx.beginPath();
        if (forma === 'circulo') ctx.arc(pad + W / 2, pad + H / 2, Math.min(W, H) / 2, 0, Math.PI * 2);
        else ctx.rect(pad, pad, W, H);
        ctx.stroke();
        ctx.restore();
      };
      // Arrastrar (mouse, dedo o lápiz)
      let arrastre = null;
      lienzo.addEventListener('pointerdown', (ev) => { lienzo.setPointerCapture(ev.pointerId); arrastre = { x: ev.clientX, y: ev.clientY, cx, cy }; });
      lienzo.addEventListener('pointermove', (ev) => {
        if (!arrastre) return;
        const k = (W + pad * 2) / lienzo.getBoundingClientRect().width; // px de pantalla → px del marco
        cx = arrastre.cx - (ev.clientX - arrastre.x) * k / escala();
        cy = arrastre.cy - (ev.clientY - arrastre.y) * k / escala();
        dibujar();
      });
      const soltar = () => { arrastre = null; };
      lienzo.addEventListener('pointerup', soltar); lienzo.addEventListener('pointercancel', soltar);
      // Zoom
      const barra = h('input', { type: 'range', min: '1', max: '4', step: '0.01', value: '1', 'aria-label': 'Acercar o alejar' });
      const ponerZoom = (z) => { zoom = Math.min(4, Math.max(1, z)); barra.value = String(zoom); dibujar(); };
      barra.addEventListener('input', () => ponerZoom(Number(barra.value)));
      lienzo.addEventListener('wheel', (ev) => { ev.preventDefault(); ponerZoom(zoom * (ev.deltaY < 0 ? 1.08 : 1 / 1.08)); }, { passive: false });
      // Teclado: flechas mueven, + y - acercan
      lienzo.tabIndex = 0;
      lienzo.addEventListener('keydown', (ev) => {
        const paso = 20 / escala();
        const m = { ArrowLeft: [-paso, 0], ArrowRight: [paso, 0], ArrowUp: [0, -paso], ArrowDown: [0, paso] }[ev.key];
        if (m) { ev.preventDefault(); cx += m[0]; cy += m[1]; dibujar(); }
        if (ev.key === '+' || ev.key === '=') ponerZoom(zoom * 1.1);
        if (ev.key === '-') ponerZoom(zoom / 1.1);
      });
      const usar = h('button', { class: 'btn', type: 'button', text: 'Usar esta' });
      const cancelar = h('button', { class: 'btn sec', type: 'button', text: 'Cancelar' });
      const dlg = h('dialog', { class: 'dlg-recorte' },
        h('div', { class: 'contenido' },
          h('h2', { text: forma === 'circulo' ? 'Encuadrá tu foto' : 'Encuadrá el banner' }),
          h('p', { class: 'chico suave', text: 'Arrastrá la imagen para moverla y usá la barra (o la ruedita del mouse) para acercarla. Lo que queda adentro del marco es lo que se ve.' }),
          h('div', { class: 'recorte-marco' + (forma === 'circulo' ? ' circulo' : '') }, lienzo),
          h('label', { class: 'recorte-zoom' }, h('span', { class: 'chico suave', text: 'Alejar' }), barra, h('span', { class: 'chico suave', text: 'Acercar' })),
          h('div', { class: 'acciones' }, cancelar, usar)));
      let resultado = null;
      dlg.addEventListener('close', () => { URL.revokeObjectURL(url); dlg.remove(); resolver(resultado); });
      cancelar.onclick = () => dlg.close();
      usar.onclick = () => {
        usar.disabled = true;
        const out = document.createElement('canvas');
        out.width = ancho; out.height = alto;
        const o = out.getContext('2d');
        o.imageSmoothingQuality = 'high';
        const e = escala(), sw = W / e, sh = H / e;
        o.fillStyle = '#fff'; o.fillRect(0, 0, ancho, alto); // los PNG transparentes quedan sobre blanco
        o.drawImage(img, cx - sw / 2, cy - sh / 2, sw, sh, 0, 0, ancho, alto);
        out.toBlob((b) => {
          if (!b) { usar.disabled = false; aviso('No se pudo preparar la imagen.', true); return; }
          resultado = new File([b], (forma === 'circulo' ? 'foto' : 'banner') + '.jpg', { type: 'image/jpeg' });
          dlg.close();
        }, 'image/jpeg', 0.9);
      };
      document.body.append(dlg);
      dlg.showModal();
      dibujar();
      lienzo.focus();
    };
    img.src = url;
  });
}

// Lee del formulario solo los campos del perfil que están en él, y los valida.
function camposPerfil(form) {
  const fd = new FormData(form), out = {};
  for (const k of ['nombre', 'usuario', 'descripcion', 'fecha_nacimiento', ...REDES.map((r) => r[0])]) {
    if (!form.elements[k]) continue;
    out[k] = String(fd.get(k) ?? '').trim() || null;
  }
  if (form.elements.mostrar_edad) out.mostrar_edad = form.elements.mostrar_edad.checked;
  if (out.usuario) out.usuario = out.usuario.replace(/^@/, '').toLowerCase();
  if ('nombre' in out && !out.nombre) throw new Error('Poné tu nombre.');
  if ('usuario' in out && !out.usuario) throw new Error('Elegí tu @usuario.');
  if (out.usuario && !/^[a-z0-9._]{3,30}$/.test(out.usuario)) throw new Error('El @usuario va de 3 a 30 caracteres: letras minúsculas, números, punto o guion bajo.');
  if (out.descripcion && out.descripcion.length > 160) throw new Error('La descripción puede tener hasta 160 caracteres.');
  if (out.fecha_nacimiento) { const e = edad(out.fecha_nacimiento); if (!(e >= 13 && e <= 120)) throw new Error('La fecha de nacimiento no es válida (hay que tener al menos 13 años).'); }
  return out;
}
const campoUsuario = (v) => h('div', { class: 'con-arroba' }, h('span', { text: '@', 'aria-hidden': 'true' }),
  inp('usuario', v, { required: true, maxlength: 30, autocapitalize: 'none', autocomplete: 'off', spellcheck: 'false', placeholder: 'tunombre', 'aria-label': 'Usuario' }));
function campoDescripcion(v) {
  const t = area('descripcion', v, { maxlength: 160, rows: 3, placeholder: 'Ej: Diseño webs para comercios de San Luis.' });
  const cuenta = h('span', { class: 'cuenta chico suave' });
  const act = () => { cuenta.textContent = `${t.value.length}/160`; };
  t.addEventListener('input', act); act();
  return h('div', { class: 'con-cuenta' }, t, cuenta);
}
const camposSobreVos = (p) => [
  campo('Descripción corta', campoDescripcion(p.descripcion), 'entera'),
  campo('Fecha de nacimiento', inp('fecha_nacimiento', p.fecha_nacimiento, { type: 'date', max: hoyISO(), min: '1900-01-01' })),
  h('label', { class: 'check' }, h('input', { type: 'checkbox', name: 'mostrar_edad', checked: p.mostrar_edad !== false }), 'Mostrar mi edad en el perfil'),
];
const camposRedes = (p) => REDES.map(([k, t, ph]) => campo(t, inp(k, p[k], { placeholder: ph, maxlength: k === 'whatsapp' ? 40 : 200, ...(k === 'whatsapp' ? { inputmode: 'tel' } : { autocapitalize: 'none', spellcheck: 'false' }) })));

// Paso a paso obligatorio la primera vez que se entra (también para las cuentas viejas).
function pantallaBienvenida(paso = 1) {
  const TOTAL = 5;
  const error = h('p', { class: 'error' });
  const progreso = h('div', { class: 'pasos', 'aria-hidden': 'true' }, Array.from({ length: TOTAL }, (_, i) => h('span', { class: i < paso ? 'hecho' : '' })));
  const ir = (n) => pantallaBienvenida(n);
  const terminar = () => entrarAlPanel('#/perfil');
  let titulo, texto, cuerpo, opcional = false;
  if (paso === 1) {
    titulo = 'Armemos tu perfil';
    texto = 'Así te van a reconocer las personas con las que compartas clientes. Lo podés cambiar cuando quieras.';
    cuerpo = h('div', { class: 'grilla-form' },
      campo('Nombre y apellido', inp('nombre', yo.nombre, { required: true, maxlength: 80, autocomplete: 'name' }), 'entera'),
      campo('Tu @usuario', campoUsuario(yo.usuario), 'entera'),
      h('p', { class: 'chico suave entera', text: 'Con tu @usuario te van a poder sumar a un cliente compartido. Va en minúscula, sin espacios.' }));
  } else if (paso === 2) {
    titulo = 'Tu foto y tu banner';
    texto = 'Una foto donde se te vea bien la cara y un banner que cuente algo de vos o de tu trabajo.';
    opcional = true;
    const subir = (tipo) => async () => { if (await cambiarImagen(tipo).catch(() => false)) ir(2); };
    cuerpo = h('div', {},
      h('div', { class: 'perfil-previa' }, bannerPerfil(yo), avatarPerfil(yo, 'grande')),
      h('div', { class: 'acciones izq' },
        h('button', { class: 'btn sec', type: 'button', onclick: subir('foto') }, icono('camara'), yo.foto_path ? 'Cambiar foto' : 'Subir foto'),
        h('button', { class: 'btn sec', type: 'button', onclick: subir('banner') }, icono('imagen'), yo.banner_path ? 'Cambiar banner' : 'Subir banner')),
      h('p', { class: 'chico suave bloque-arriba', text: 'JPG, PNG o WebP. Al elegirla se abre una ventana para encuadrarla, así no queda cortada ni estirada.' }));
  } else if (paso === 3) {
    titulo = 'Contanos de vos';
    texto = 'Una línea que diga qué hacés. La edad es opcional y la podés ocultar.';
    opcional = true;
    cuerpo = h('div', { class: 'grilla-form' }, camposSobreVos(yo));
  } else if (paso === 4) {
    titulo = 'Tus redes';
    texto = 'Completá las que uses. Se muestran como links en tu perfil.';
    opcional = true;
    cuerpo = h('div', { class: 'grilla-form' }, camposRedes(yo));
  } else {
    titulo = 'Elegí tu estilo';
    texto = 'Así se va a ver tu panel. Tocá uno para probarlo; lo podés cambiar cuando quieras desde tu perfil.';
    cuerpo = selectorTemas(guardarTema);
  }
  const ultimo = paso === TOTAL;
  const btn = h('button', { class: 'btn', type: 'submit', text: ultimo ? 'Terminar' : 'Siguiente' });
  const form = h('form', { novalidate: true }, cuerpo, error,
    h('div', { class: 'acciones' },
      paso > 1 ? h('button', { class: 'btn sec', type: 'button', text: 'Atrás', onclick: () => ir(paso - 1) }) : null,
      opcional && !ultimo ? h('button', { class: 'btn sec', type: 'button', text: 'Después', onclick: () => ir(paso + 1) }) : null,
      btn));
  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    error.textContent = '';
    btn.disabled = true;
    try {
      const campos = paso === 2 || paso === 5 ? {} : camposPerfil(form);
      if (ultimo) campos.perfil_completo = true;
      if (Object.keys(campos).length) yo = { ...yo, ...await datos.guardarPerfil(campos) };
      if (ultimo) { terminar(); aviso('¡Listo! Tu perfil quedó armado.'); } else ir(paso + 1);
    } catch (e) { error.textContent = e.message; btn.disabled = false; }
  });
  poner($app, h('div', { class: 'login' }, h('div', { class: 'panel bienvenida' + (paso === 5 ? ' ancha' : '') },
    progreso, h('p', { class: 'chico suave paso', text: `Paso ${paso} de ${TOTAL}` }),
    h('h1', { text: titulo }), h('p', { class: 'suave', text: texto }), form,
    h('p', { class: 'pie-login' }, h('button', { class: 'link chico', type: 'button', text: 'Salir', onclick: () => salir() })))));
  const primero = form.querySelector('input:not([type=checkbox]), textarea');
  if (primero && matchMedia('(min-width: 700px)').matches) primero.focus();
}

function formPerfil() {
  const grupo = (titulo, ...campos) => h('fieldset', { class: 'grupo' }, h('legend', { text: titulo }), h('div', { class: 'grilla-form' }, ...campos));
  const cuerpo = h('div', { class: 'grupos' },
    grupo('Quién sos',
      campo('Nombre y apellido *', inp('nombre', yo.nombre, { required: true, maxlength: 80 })),
      campo('@usuario *', campoUsuario(yo.usuario))),
    grupo('Sobre vos', ...camposSobreVos(yo)),
    grupo('Redes', ...camposRedes(yo)));
  return dialogo({
    titulo: 'Editar perfil', cuerpo,
    alGuardar: async (_fd, form) => { yo = { ...yo, ...await datos.guardarPerfil(camposPerfil(form)) }; aviso('Perfil guardado.'); return yo; },
  });
}

function panelEstilo() {
  const extra = h('div');
  const pintarExtra = () => {
    if (temaValido(yo.tema || localStorage.getItem('vy-tema')) !== 'ice') return poner(extra);
    poner(extra, h('div', { class: 'fondo-propio' },
      h('p', { class: 'chico suave', text: yo.fondo_path ? 'Fondo: tu foto (solo la ves vos).' : 'Fondo: la foto de Vectyo. Podés poner una tuya; se desenfoca sola y solo la ves vos.' }),
      h('button', { class: 'btn sec mini', onclick: async () => {
        if (await cambiarImagen('fondo').catch(() => false)) { await aplicarTema('ice', yo.fondo_path); pintarExtra(); }
      } }, icono('imagen'), yo.fondo_path ? 'Cambiar mi foto' : 'Subir mi foto'),
      yo.fondo_path ? h('button', { class: 'btn sec mini', text: 'Usar la de Vectyo', onclick: async () => {
        await intentar(async () => { yo = { ...yo, ...await datos.guardarPerfil({ fondo_path: null }) }; }, 'Volviste a la foto de Vectyo.').catch(() => {});
        await aplicarTema('ice', null); pintarExtra();
      } }) : null));
  };
  pintarExtra();
  return h('section', { class: 'panel' }, h('h2', {}, icono('imagen'), 'Estilo del panel'),
    h('p', { class: 'suave chico bloque-abajo', text: 'Elegí cómo se ve tu panel. Se guarda en tu cuenta y te sigue en la compu y en el celular. Los demás no ven tu elección.' }),
    selectorTemas(async (t) => { await guardarTema(t); pintarExtra(); armarMarcoSinPerder(); }),
    extra,
    selectorMenu());
}
// Rehace el menú (logo claro u oscuro) sin recargar la vista actual.
function armarMarcoSinPerder() {
  const contenido = $main ? [...$main.childNodes] : [];
  armarMarco();
  poner($main, contenido);
  marcarNav();
}

async function vistaPerfil() {
  const recargar = () => { armarMarco(); ruta(); };
  const e = yo.mostrar_edad !== false ? edad(yo.fecha_nacimiento) : null;
  const redes = REDES.map(([k, t, , url]) => { const u = url(yo[k]); return u ? h('a', { class: 'enlace', href: u, target: '_blank', rel: 'noopener noreferrer', text: t }) : null; }).filter(Boolean);
  const ROL = { admin: 'Administrador', equipo: 'Equipo Vectyo', usuario: 'Cuenta personal', cliente: 'Cliente' };
  const subir = (tipo) => async () => { if (await cambiarImagen(tipo).catch(() => false)) recargar(); };
  poner($main,
    h('div', { class: 'encabezado' }, h('h1', { text: 'Mi perfil' }),
      h('button', { class: 'btn', onclick: async () => { if (await formPerfil()) recargar(); } }, icono('editar'), 'Editar perfil')),
    h('section', { class: 'perfil vidrio' },
      h('div', { class: 'perfil-banner' }, bannerPerfil(yo),
        h('button', { class: 'btn sec mini cambiar-banner', onclick: subir('banner') }, icono('imagen'), 'Cambiar banner')),
      h('div', { class: 'perfil-cuerpo' },
        h('div', { class: 'foto-cambiar' }, avatarPerfil(yo, 'grande'),
          h('button', { class: 'btn sec btn-icono', 'aria-label': 'Cambiar foto', title: 'Cambiar foto', onclick: subir('foto') }, icono('camara'))),
        h('div', { class: 'perfil-info' },
          h('h2', { class: 'perfil-nombre', text: yo.nombre }),
          h('p', { class: 'suave' }, yo.usuario ? '@' + yo.usuario : 'Sin @usuario', e != null ? ` · ${e} años` : '', ' ', h('span', { class: 'chip', text: ROL[yo.rol] || yo.rol })),
          h('p', { class: 'texto-largo' + (yo.descripcion ? '' : ' suave'), text: yo.descripcion || 'Todavía no escribiste una descripción.' }),
          redes.length ? h('div', { class: 'enlaces' }, redes) : h('p', { class: 'chico suave', text: 'Sin redes cargadas.' })))),
    panelTareasCompletadas(yo.id, { siVacio: yo.rol === 'equipo' ? 'Cuando termines una tarea designada, aparece acá.' : null }),
    panelEstilo(),
    h('section', { class: 'panel' }, h('h2', {}, icono('candado'), 'Quién ve tu perfil'),
      h('p', { class: 'suave', text: 'Tu perfil (foto, banner, nombre, @usuario, descripción, tu edad si la mostrás y tus redes) lo ven todas las cuentas del panel en la Red. No es público ni aparece en la web. Tu fecha de nacimiento, tu mail y tu foto de fondo no los ve nadie. Escribirte solo pueden tus amigos.' })),
    null);
}

// ------------------------------------------------------------------
// Red: las personas que trabajan en Vectyo, amigos por código y chat
// ------------------------------------------------------------------
// Todos ven el perfil de todos. Para ser amigos hace falta el código de la otra
// persona y que acepte. Mensajes, solo entre amigos (la base bloquea el resto).
const linkAmigo = (cod) => location.origin + location.pathname + '#/amigo/' + encodeURIComponent(cod);
const nombreRol = (r) => (r === 'admin' ? 'Fundador de Vectyo' : 'Creador en Vectyo');
// Estado de la relación con cada persona: amigo, enviada (pedí yo), recibida (me pidió).
function relaciones(amistades) {
  const m = new Map();
  for (const a of amistades) {
    const otro = a.de === yo.id ? a.para : a.de;
    m.set(otro, { id: a.id, estado: a.estado === 'aceptada' ? 'amigo' : a.de === yo.id ? 'enviada' : 'recibida', desde: a.respondida_en || a.creado_en });
  }
  return m;
}
async function copiar(texto, ok) {
  try { await navigator.clipboard.writeText(texto); aviso(ok); }
  catch { await dialogo({ titulo: 'Copialo de acá', cuerpo: inp('copiar', texto, { readonly: true, onfocus: (e) => e.target.select() }), textoGuardar: 'Listo', alGuardar: async () => true }); }
}
function enlacesRedes(p) {
  return REDES.map(([k, t, , url]) => { const u = url(p[k]); return u ? h('a', { class: 'enlace', href: u, target: '_blank', rel: 'noopener noreferrer', text: t }) : null; }).filter(Boolean);
}
async function responder(rel, aceptar, nombre) {
  await intentar(() => datos.responderSolicitud(rel.id, aceptar), aceptar ? `Ahora sos amigo de ${nombre}.` : 'Solicitud rechazada.').catch(() => {});
  actualizarAvisosRed(); ruta();
}
async function dejarAmistad(rel, nombre, texto) {
  if (!await confirmar(texto === 'cancelar' ? '¿Cancelar la solicitud?' : `¿Dejar de ser amigo de ${nombre}?`,
    texto === 'cancelar' ? `${nombre} ya no la va a ver.` : 'Ya no se van a poder escribir. Los mensajes viejos quedan. Para volver a ser amigos, hace falta su código otra vez.',
    texto === 'cancelar' ? 'Sí, cancelar' : 'Sí, dejar de ser amigos')) return;
  await intentar(() => datos.eliminarAmistad(rel.id), texto === 'cancelar' ? 'Solicitud cancelada.' : 'Ya no son amigos.').catch(() => {});
  actualizarAvisosRed(); ruta();
}
// Botones según la relación (tarjeta, perfil y solicitudes)
function accionesRelacion(p, rel, { grande = false } = {}) {
  const t = grande ? '' : ' mini';
  if (p.id === yo.id) return [h('a', { class: 'btn sec' + t, href: '#/perfil' }, icono('perfil'), 'Es tu perfil')];
  if (rel?.estado === 'amigo') return [
    h('a', { class: 'btn' + t, href: '#/red/chat/' + encodeURIComponent(p.id) }, icono('mensaje'), 'Mensaje'),
    grande ? h('button', { class: 'btn peligro' + t, onclick: () => dejarAmistad(rel, p.nombre) }, 'Dejar de ser amigos') : null];
  if (rel?.estado === 'recibida') return [
    h('button', { class: 'btn' + t, onclick: () => responder(rel, true, p.nombre) }, icono('check'), 'Aceptar'),
    h('button', { class: 'btn sec' + t, onclick: () => responder(rel, false, p.nombre) }, 'Rechazar')];
  if (rel?.estado === 'enviada') return [
    h('span', { class: 'chip', text: 'Solicitud enviada' }),
    grande ? h('button', { class: 'btn sec' + t, onclick: () => dejarAmistad(rel, p.nombre, 'cancelar') }, 'Cancelar solicitud') : null];
  return [h('span', { class: 'chico suave', text: 'Para ser amigos, pedile su código.' })];
}

function tarjetaPersona(p, rel) {
  const estado = rel?.estado === 'amigo' ? 'Amigo' : null; // las solicitudes ya se ven en los botones de abajo
  return h('article', { class: 'persona vidrio' },
    h('a', { class: 'persona-cab', href: '#/persona/' + encodeURIComponent(p.id), 'aria-label': 'Ver el perfil de ' + p.nombre },
      bannerPerfil(p), avatarPerfil(p)),
    h('div', { class: 'persona-cuerpo' },
      h('h3', {}, h('a', { href: '#/persona/' + encodeURIComponent(p.id), text: p.nombre + (p.id === yo.id ? ' (vos)' : '') })),
      h('p', { class: 'chico suave', text: [p.usuario ? '@' + p.usuario : null, p.edad != null ? p.edad + ' años' : null].filter(Boolean).join(' · ') }),
      h('p', {}, h('span', { class: 'chip tipo' + (p.rol === 'admin' ? ' compartido' : '') , text: nombreRol(p.rol) }), estado ? [' ', h('span', { class: 'chip estado-' + rel.estado, text: estado })] : null),
      p.descripcion ? h('p', { class: 'chico desc', text: p.descripcion }) : null,
      h('div', { class: 'enlaces' }, enlacesRedes(p)),
      h('div', { class: 'acciones-li' }, accionesRelacion(p, rel))));
}

// Red estilo WhatsApp (2026-12-03): a la izquierda los chats (foto, último mensaje, sin leer) y a la
// derecha la conversación abierta. "Añadir amigos" despliega el código, el link y los integrantes de la Red.
let redActiva = null; // { refrescarLista() } mientras la Red está en pantalla
async function vistaRed(chatId = null) {
  const params = new URLSearchParams(location.hash.split('?')[1] || '');
  const sumar = !chatId && ['sumar', 'personas'].includes(params.get('ver'));
  const [personas, amistades, codigo] = await Promise.all([
    datos.listarRed(), datos.listarAmistades(), datos.miCodigoAmigo().catch(() => null)]);
  let rel = relaciones(amistades);
  const porId = new Map(personas.map((p) => [p.id, p]));
  const otros = personas.filter((p) => p.id !== yo.id);

  // ---------- Columna de chats ----------
  const buscar = inp('q', '', { type: 'search', placeholder: 'Buscar un chat', 'aria-label': 'Buscar un chat', autocomplete: 'off' });
  const lista = h('ul', { class: 'red-chats', 'aria-label': 'Chats' });
  const solicitudes = h('div', { class: 'red-solicitudes' });
  let msgs = [];
  async function refrescarLista() {
    try { [msgs, rel] = await Promise.all([datos.resumenMensajes().catch(() => []), datos.listarAmistades().then(relaciones)]); } catch { /* queda lo que había */ }
    pintarLista();
  }
  function pintarLista() {
    const ultimo = new Map(), sinLeer = new Map();
    for (const m of msgs) {
      const otro = m.de === yo.id ? m.para : m.de;
      if (!ultimo.has(otro)) ultimo.set(otro, m);
      if (m.para === yo.id && !m.leido_en) sinLeer.set(otro, (sinLeer.get(otro) || 0) + 1);
    }
    const q = buscar.value.trim().toLowerCase();
    const amigos = otros.filter((p) => rel.get(p.id)?.estado === 'amigo')
      .filter((p) => !q || [p.nombre, p.usuario].join(' ').toLowerCase().includes(q))
      .sort((a, b) => String(ultimo.get(b.id)?.creado_en || '').localeCompare(String(ultimo.get(a.id)?.creado_en || '')) || a.nombre.localeCompare(b.nombre));
    poner(lista, amigos.length ? amigos.map((p) => {
      const u = ultimo.get(p.id), n = sinLeer.get(p.id) || 0;
      return h('li', {}, h('a', { class: 'chat-fila' + (p.id === chatId ? ' activa' : ''), href: '#/red/chat/' + encodeURIComponent(p.id), 'aria-current': p.id === chatId ? 'true' : null },
        avatarPerfil(p, 'mini'),
        h('span', { class: 'chat-fila-txt' },
          h('span', { class: 'chat-fila-arriba' }, h('strong', { class: 'recorte', text: p.nombre }), u ? h('span', { class: 'chico suave', text: haceCuanto(u.creado_en) }) : null),
          h('span', { class: 'chat-fila-abajo' },
            h('span', { class: 'chico suave recorte', text: u ? (u.de === yo.id ? 'Vos: ' : '') + u.texto : 'Todavía no se escribieron.' }),
            n ? h('span', { class: 'badge', text: String(n), 'aria-label': n + ' sin leer' }) : null))));
    }) : h('li', { class: 'red-vacio chico suave', text: q ? 'Ningún chat coincide.' : 'Todavía no tenés amigos en la Red. Tocá "Añadir amigos".' }));
    const recibidas = [...rel.entries()].filter(([, r]) => r.estado === 'recibida');
    poner(solicitudes, recibidas.length ? [h('p', { class: 'red-sub', text: `Solicitudes (${recibidas.length})` }),
      h('ul', { class: 'red-chats' }, recibidas.map(([id, r]) => {
        const p = porId.get(id) || { id, nombre: 'Cuenta' };
        return h('li', { class: 'chat-fila solicitud' }, avatarPerfil(p, 'mini'),
          h('span', { class: 'chat-fila-txt' }, h('a', { class: 'recorte', href: '#/persona/' + encodeURIComponent(id), text: p.nombre }),
            h('span', { class: 'chico suave recorte', text: 'Te pidió amistad · ' + haceCuanto(r.desde) })),
          h('span', { class: 'acciones-li' },
            h('button', { class: 'btn mini btn-icono', type: 'button', title: 'Aceptar', 'aria-label': 'Aceptar a ' + p.nombre, onclick: () => responder(r, true, p.nombre) }, icono('check')),
            h('button', { class: 'btn sec mini btn-icono', type: 'button', title: 'Rechazar', 'aria-label': 'Rechazar a ' + p.nombre, onclick: () => responder(r, false, p.nombre) }, '✕')));
      }))] : []);
  }
  buscar.addEventListener('input', pintarLista);
  const nRecibidas = [...rel.values()].filter((r) => r.estado === 'recibida').length;
  const columna = h('aside', { class: 'red-col' },
    h('div', { class: 'red-col-cab' }, buscar,
      h('a', { class: 'btn mini' + (sumar ? ' activo' : ''), href: sumar ? '#/red' : '#/red?ver=sumar', 'aria-pressed': sumar ? 'true' : 'false' }, icono('usuarioMas'), 'Añadir amigos')),
    solicitudes, lista);

  // ---------- Panel de la derecha ----------
  let derecho;
  if (chatId) derecho = await armarChat(chatId, porId.get(chatId), rel.get(chatId)?.estado === 'amigo');
  else if (sumar) derecho = panelAnadirAmigos({ codigo, otros, rel, porId });
  else derecho = h('section', { class: 'red-vacio-panel' }, icono('mensaje'),
    h('h2', { text: 'Tus chats de Vectyo' }),
    h('p', { class: 'suave', text: 'Elegí una conversación de la izquierda. Para sumar a alguien, tocá "Añadir amigos": ahí está tu código, el link para copiar y toda la gente de la Red.' }),
    nRecibidas ? h('p', { class: 'chico', text: `Tenés ${nRecibidas} ${nRecibidas === 1 ? 'solicitud' : 'solicitudes'} de amistad arriba de tus chats.` }) : null);

  poner($main,
    h('div', { class: 'encabezado' }, h('h1', { text: 'Red' }), h('span', { class: 'suave chico', text: 'Las personas que trabajan en Vectyo' })),
    h('div', { class: 'red-wa vidrio' + (chatId || sumar ? ' con-panel' : '') }, columna, h('div', { class: 'red-derecha' }, derecho)));
  redActiva = { refrescarLista };
  await refrescarLista();
}

// Panel "Añadir amigos": tu código y link, agregar con un código, solicitudes enviadas y los integrantes.
function panelAnadirAmigos({ codigo, otros, rel, porId }) {
  const codigoBox = h('strong', { class: 'codigo-amigo', text: codigo || '—' });
  const campoCod = inp('cod', '', { placeholder: 'Ej: K7QH-3MXP', autocapitalize: 'characters', spellcheck: 'false', maxlength: 9, 'aria-label': 'Código de amigo' });
  const formCod = h('form', { class: 'sumar-integrante' }, campoCod, h('button', { class: 'btn mini', type: 'submit' }, icono('lupa'), 'Buscar'));
  formCod.addEventListener('submit', (ev) => { ev.preventDefault(); const c = campoCod.value.trim().toUpperCase(); if (c) location.hash = '#/amigo/' + encodeURIComponent(c); else campoCod.focus(); });
  const enviadas = [...rel.entries()].filter(([, r]) => r.estado === 'enviada');
  const buscar = inp('qp', '', { type: 'search', placeholder: 'Buscar por nombre, @usuario o lo que hace', 'aria-label': 'Buscar integrantes' });
  const grilla = h('div', { class: 'personas' });
  const pintar = () => {
    const q = buscar.value.trim().toLowerCase();
    const l = otros.filter((p) => !q || [p.nombre, p.usuario, p.descripcion].join(' ').toLowerCase().includes(q));
    poner(grilla, l.length ? l.map((p) => tarjetaPersona(p, rel.get(p.id)))
      : h('p', { class: 'vacio', text: otros.length ? 'Nadie coincide con esa búsqueda.' : 'Todavía no hay otras personas en la Red.' }));
  };
  buscar.addEventListener('input', pintar);
  pintar();
  return h('section', { class: 'red-sumar' },
    h('div', { class: 'red-sumar-cab' },
      h('a', { class: 'btn sec mini btn-icono solo-celu', href: '#/red', 'aria-label': 'Volver a los chats' }, icono('volver')),
      h('h2', { text: 'Añadir amigos' })),
    h('div', { class: 'red-codigo' },
      h('div', { class: 'red-codigo-mio' },
        h('h3', {}, icono('candado'), 'Tu código de amigo'),
        codigoBox,
        h('p', { class: 'chico suave', text: 'Pasáselo solo a quien quieras como amigo. Con él te manda la solicitud y vos la aceptás. Nadie que no sea tu amigo te puede escribir.' }),
        codigo ? h('div', { class: 'acciones izq' },
          h('button', { class: 'btn mini', type: 'button', onclick: () => copiar(linkAmigo(codigo), 'Link copiado. Pasalo por WhatsApp o por donde quieras.') }, icono('copiar'), 'Copiar link'),
          h('button', { class: 'btn sec mini', type: 'button', onclick: () => copiar(codigo, 'Código copiado.') }, 'Copiar código'),
          h('button', { class: 'btn sec mini', type: 'button', onclick: async () => {
            if (!await confirmar('¿Cambiar tu código?', 'El código y el link viejos dejan de servir. Tus amigos siguen siendo tus amigos.', 'Sí, cambiarlo')) return;
            const n = await intentar(() => datos.renovarCodigoAmigo(), 'Código nuevo listo.').catch(() => null);
            if (n) codigoBox.textContent = n;
          } }, 'Cambiar código')) : null),
      h('div', { class: 'red-codigo-otro' },
        h('h3', {}, icono('usuarioMas'), 'Agregar con un código'),
        h('p', { class: 'chico suave', text: 'Escribí el código que te pasó la otra persona (o abrí su link).' }),
        formCod,
        enviadas.length ? h('div', { class: 'red-enviadas' }, h('p', { class: 'red-sub', text: `Esperando respuesta (${enviadas.length})` }),
          h('ul', { class: 'red-chats' }, enviadas.map(([id, r]) => {
            const p = porId.get(id) || { id, nombre: 'Cuenta' };
            return h('li', { class: 'chat-fila solicitud' }, avatarPerfil(p, 'mini'),
              h('span', { class: 'chat-fila-txt' }, h('span', { class: 'recorte', text: p.nombre }), h('span', { class: 'chico suave', text: haceCuanto(r.desde) })),
              h('button', { class: 'btn sec mini', type: 'button', onclick: () => dejarAmistad(r, p.nombre, 'cancelar') }, 'Cancelar'));
          }))) : null)),
    h('div', { class: 'red-integrantes' },
      h('h3', {}, icono('red'), `Integrantes de la Red (${otros.length})`),
      h('div', { class: 'filtros' }, buscar),
      grilla));
}

async function vistaPersona(id) {
  const [personas, amistades] = await Promise.all([datos.listarRed(), datos.listarAmistades()]);
  const p = personas.find((x) => x.id === id);
  if (!p) throw new Error('Esa persona no está en la Red.');
  const rel = relaciones(amistades).get(id);
  const redes = enlacesRedes(p);
  poner($main,
    h('a', { class: 'volver', href: '#/red' }, icono('volver'), 'Red'),
    h('section', { class: 'perfil vidrio' },
      h('div', { class: 'perfil-banner' }, bannerPerfil(p)),
      h('div', { class: 'perfil-cuerpo' },
        h('div', { class: 'foto-cambiar' }, avatarPerfil(p, 'grande')),
        h('div', { class: 'perfil-info' },
          h('h2', { class: 'perfil-nombre', text: p.nombre }),
          h('p', { class: 'suave' }, p.usuario ? '@' + p.usuario : '', p.edad != null ? ` · ${p.edad} años` : '', ' ', h('span', { class: 'chip', text: nombreRol(p.rol) })),
          h('p', { class: 'texto-largo' + (p.descripcion ? '' : ' suave'), text: p.descripcion || 'Sin descripción.' }),
          redes.length ? h('div', { class: 'enlaces' }, redes) : h('p', { class: 'chico suave', text: 'Sin redes cargadas.' }),
          h('div', { class: 'acciones izq' }, accionesRelacion(p, rel, { grande: true }))))),
    // Solo el admin ve lo que completó cada persona (la base no le muestra a nadie más las tareas de otro).
    esAdmin() && p.id !== yo.id ? panelTareasCompletadas(p.id, { titulo: 'Tareas que completó', siVacio: p.rol === 'equipo' ? 'Todavía no completó ninguna tarea designada.' : null }) : null);
}

// Link de amigo: #/amigo/CODIGO → ver a quién y mandar la solicitud.
async function vistaCodigoAmigo(cod) {
  sessionStorage.removeItem('vy-amigo');
  const c = String(cod || '').trim().toUpperCase();
  let p;
  try { p = await datos.perfilPorCodigo(c); }
  catch (e) {
    return poner($main, h('a', { class: 'volver', href: '#/red' }, icono('volver'), 'Red'),
      h('section', { class: 'panel' }, h('h2', { text: 'Código de amigo' }), h('p', { class: 'error', text: e.message })));
  }
  const btn = h('button', { class: 'btn', onclick: async () => {
    btn.disabled = true;
    const r = await intentar(() => datos.enviarSolicitud(c)).catch(() => null);
    btn.disabled = false;
    if (r) { aviso(r === 'aceptada' ? `¡Ya son amigos con ${p.nombre}!` : `Solicitud enviada a ${p.nombre}.`); actualizarAvisosRed(); location.hash = r === 'aceptada' ? '#/red/chat/' + encodeURIComponent(p.id) : '#/red?ver=sumar'; }
  } }, icono('usuarioMas'), 'Mandar solicitud de amistad');
  poner($main,
    h('a', { class: 'volver', href: '#/red' }, icono('volver'), 'Red'),
    h('section', { class: 'panel codigo-recibido' },
      avatarPerfil(p, 'grande'),
      h('h2', { class: 'perfil-nombre', text: p.nombre }),
      p.usuario ? h('p', { class: 'suave', text: '@' + p.usuario }) : null,
      p.descripcion ? h('p', { class: 'texto-largo', text: p.descripcion }) : null,
      p.id === yo.id ? h('p', { class: 'suave', text: 'Este es tu propio código.' }) : h('div', { class: 'acciones' }, btn),
      h('p', { class: 'chico suave', text: 'Cuando acepte, van a poder escribirse y sumarse a clientes compartidos.' })));
}

// ---------- Chat ----------
let chatAbierto = null; // { id, agregar(fila) } mientras hay una conversación en pantalla
function burbuja(m) {
  const mia = m.de === yo.id;
  const hora = new Date(m.creado_en).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' });
  return h('li', { class: 'burbuja' + (mia ? ' mia' : '') }, h('p', { class: 'texto-largo', text: m.texto }),
    h('span', { class: 'hora', text: hora + (mia && m.leido_en ? ' · Visto' : '') }));
}
function etiquetaDia(iso) {
  const d = new Date(iso), hoy = new Date();
  const ayer = new Date(); ayer.setDate(hoy.getDate() - 1);
  if (d.toDateString() === hoy.toDateString()) return 'Hoy';
  if (d.toDateString() === ayer.toDateString()) return 'Ayer';
  return fechaLinda(iso);
}
async function armarChat(id, p, amigo) {
  p ||= { id, nombre: 'Cuenta' };
  const mensajes = await datos.listarMensajes(id);
  const lista = h('ol', { class: 'burbujas', 'aria-live': 'polite' });
  let ultimoDia = '';
  const agregar = (m) => {
    const dia = etiquetaDia(m.creado_en);
    if (dia !== ultimoDia) { lista.append(h('li', { class: 'dia', text: dia })); ultimoDia = dia; }
    lista.append(burbuja(m));
    lista.scrollTop = lista.scrollHeight;
  };
  if (mensajes.length) mensajes.forEach(agregar);
  else lista.append(h('li', { class: 'dia', text: amigo ? 'Todavía no se escribieron. Arrancá vos.' : 'Sin mensajes.' }));
  const texto = area('texto', '', { rows: 1, maxlength: 2000, placeholder: amigo ? 'Escribí un mensaje…' : 'Solo podés escribirle a tus amigos', disabled: !amigo, 'aria-label': 'Mensaje' });
  const enviar = h('button', { class: 'btn btn-icono', type: 'submit', 'aria-label': 'Enviar', title: 'Enviar', disabled: !amigo }, icono('enviar'));
  const form = h('form', { class: 'chat-form' }, texto, enviar);
  const mandar = async () => {
    const t = texto.value.trim();
    if (!t) return texto.focus();
    enviar.disabled = true;
    try {
      const m = await datos.enviarMensaje(id, t);
      if (!mensajes.length && lista.firstChild?.classList.contains('dia') && !ultimoDia) lista.replaceChildren();
      agregar(m); texto.value = ''; texto.style.height = '';
      redActiva?.refrescarLista();
    } catch (e) { aviso(e.message, true); }
    finally { enviar.disabled = false; texto.focus(); }
  };
  form.addEventListener('submit', (ev) => { ev.preventDefault(); mandar(); });
  // Enter manda; Shift+Enter hace un renglón nuevo. El cuadro crece con el texto.
  texto.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' && !ev.shiftKey && !ev.isComposing) { ev.preventDefault(); mandar(); } });
  texto.addEventListener('input', () => { texto.style.height = ''; texto.style.height = Math.min(texto.scrollHeight, 160) + 'px'; });
  const nodo = h('section', { class: 'chat' },
    h('header', { class: 'chat-cab' },
      h('a', { class: 'btn sec mini btn-icono solo-celu', href: '#/red', 'aria-label': 'Volver a los chats' }, icono('volver')),
      h('a', { class: 'chat-quien', href: '#/persona/' + encodeURIComponent(id) }, avatarPerfil(p, 'mini'),
        h('span', {}, h('strong', { class: 'recorte', text: p.nombre }), h('small', { class: 'suave', text: p.usuario ? '@' + p.usuario : 'Ver perfil' })))),
    lista,
    amigo ? form : h('p', { class: 'chico suave chat-aviso', text: 'Ya no son amigos: no se pueden escribir. Para volver a hablar, hace falta su código otra vez.' }));
  chatAbierto = { id, agregar: (m) => { agregar(m); datos.marcarLeidos(id).then(() => { actualizarAvisosRed(); redActiva?.refrescarLista(); }).catch(() => {}); } };
  requestAnimationFrame(() => { lista.scrollTop = lista.scrollHeight; if (amigo && matchMedia('(min-width: 700px)').matches) texto.focus(); });
  datos.marcarLeidos(id).then(() => { actualizarAvisosRed(); redActiva?.refrescarLista(); }).catch(() => {});
  return nodo;
}

// ---------- Avisos de la Red (número en el menú y mensajes en vivo) ----------
async function actualizarAvisosRed() {
  try {
    const { mensajes, solicitudes } = await datos.contarAvisosRed();
    const n = mensajes + solicitudes;
    document.querySelectorAll('a[href="#/red"]').forEach((a) => {
      a.querySelector('.badge')?.remove();
      if (n) a.append(h('span', { class: 'badge', text: n > 99 ? '99+' : String(n), 'aria-label': `${mensajes} mensajes y ${solicitudes} solicitudes nuevas` }));
    });
  } catch { /* sin Red todavía (falta 10-red.sql): no se muestra nada */ }
}
let dejarDeEscuchar = null;
async function escucharRed() {
  if (dejarDeEscuchar) return;
  try {
    dejarDeEscuchar = await datos.escucharRed(async (ev) => {
      if (ev.tipo === 'mensaje') {
        if (chatAbierto && ev.fila.de === chatAbierto.id && location.hash.startsWith('#/red/chat/')) chatAbierto.agregar(ev.fila);
        else {
          redActiva?.refrescarLista();
          const quien = (await datos.listarRed().catch(() => [])).find((x) => x.id === ev.fila.de);
          aviso(`💬 ${quien?.nombre || 'Un amigo'}: ${ev.fila.texto.slice(0, 60)}`);
          notificarChrome(quien?.nombre || 'Mensaje nuevo', ev.fila.texto.slice(0, 120), '#/red/chat/' + encodeURIComponent(ev.fila.de), 'chat-' + ev.fila.de);
          actualizarAvisosRed();
        }
      } else {
        actualizarAvisosRed();
        if (redActiva) redActiva.refrescarLista();
      }
    });
  } catch { dejarDeEscuchar = null; }
}

// ------------------------------------------------------------------
// Panel en vivo (SQL 26): tareas nuevas, entregas, correcciones y mensajes llegan sin recargar.
// Aviso dentro del panel, contador en Work Now y, si la persona lo permitió, notificación de Chrome.
// ------------------------------------------------------------------
let dejarTareas = null, avisosWork = 0, refrescoTareas = null;
const estadoConocido = new Map(); // "tarea:usuario" → estado, para avisar solo cuando cambia de verdad
const titulosTarea = new Map();
const puedeNotificar = () => 'Notification' in window && Notification.permission === 'granted';
function notificarChrome(titulo, cuerpo, destino, etiqueta) {
  if (!puedeNotificar() || (document.visibilityState === 'visible' && document.hasFocus())) return;
  try {
    const n = new Notification(titulo, { body: cuerpo, icon: 'favicon.svg', tag: etiqueta || undefined, lang: 'es-AR' });
    n.onclick = () => { window.focus(); if (destino) location.hash = destino; n.close(); };
  } catch { /* algunos navegadores solo notifican desde un service worker */ }
}
async function pedirPermisoAvisos() {
  if (!('Notification' in window)) { aviso('Este navegador no permite notificaciones.', true); return false; }
  const r = await Notification.requestPermission();
  if (r === 'granted') aviso('Listo: te van a llegar los avisos de Chrome aunque estés en otra pestaña.');
  else aviso('Chrome no dio permiso. Lo podés activar desde el candado de la barra de direcciones.', true);
  return r === 'granted';
}
function botonActivarAvisos() {
  if (!('Notification' in window) || Notification.permission !== 'default') return null;
  const b = h('button', { class: 'btn sec mini', type: 'button', onclick: async () => { await pedirPermisoAvisos(); b.remove(); } }, icono('campana'), 'Activar avisos de Chrome');
  return b;
}
function pintarAvisosWork() {
  if (location.hash.startsWith('#/work')) avisosWork = 0;
  document.querySelectorAll('a[href="#/work"]').forEach((a) => {
    a.querySelector('.badge')?.remove();
    if (avisosWork) a.append(h('span', { class: 'badge', text: avisosWork > 99 ? '99+' : String(avisosWork), 'aria-label': `${avisosWork} novedades de tareas` }));
  });
}
// Refresca lo que esté en pantalla (tablero, designadas y la tarea abierta), agrupando ráfagas.
function refrescarTareasEnPantalla(idTarea) {
  clearTimeout(refrescoTareas);
  refrescoTareas = setTimeout(() => {
    if (tableroActivo?.nodo.isConnected) tableroActivo.pintar();
    if (designadasActivo?.nodo.isConnected) designadasActivo.pintar();
    if (tareaAbierta && (!idTarea || tareaAbierta.id === idTarea)) tareaAbierta.recargar();
  }, 250);
}
function recordarTitulos(lista) { for (const t of lista || []) titulosTarea.set(t.id, t.titulo); }
function escucharTareasEnVivo() {
  if (dejarTareas || !datos.escucharTareas) return;
  try {
    dejarTareas = datos.escucharTareas((ev) => {
      const f = ev.fila || {};
      const idTarea = f.tarea_id || f.id;
      const titulo = f.titulo || titulosTarea.get(idTarea) || 'una tarea';
      let msg = null;
      if (ev.tipo === 'tarea') {
        if (f.titulo) titulosTarea.set(f.id, f.titulo);
        if (ev.evento === 'INSERT' && f.autor_id !== yo.id && f.modo === 'bolsa') msg = `Nueva tarea en la bolsa: ${f.titulo}`;
      } else if (ev.tipo === 'destinatario' && f.usuario_id) {
        const clave = idTarea + ':' + f.usuario_id;
        const antes = estadoConocido.get(clave);
        estadoConocido.set(clave, f.estado);
        const cambio = antes !== f.estado;
        if (ev.evento === 'INSERT') {
          if (f.usuario_id === yo.id && f.estado === 'pendiente') msg = `Te designaron una tarea: ${titulo}`;
          else if (esAdmin() && f.usuario_id !== yo.id && f.estado === 'en_curso') msg = `${f.nombre || 'Alguien'} tomó "${titulo}"`;
        } else if (ev.evento === 'UPDATE' && cambio) {
          if (esAdmin() && f.estado === 'en_revision') msg = `${f.nombre || 'Alguien'} entregó "${titulo}" para revisar`;
          else if (!esAdmin() && f.usuario_id === yo.id && f.estado === 'cambios') msg = `Luciano te pidió cambios en "${titulo}"`;
          else if (!esAdmin() && f.usuario_id === yo.id && f.estado === 'terminada' && antes) msg = `¡Te aprobaron "${titulo}"!`;
          else if (esAdmin() && f.estado === 'terminada' && f.usuario_id !== yo.id && antes && antes !== 'en_revision') msg = `${f.nombre || 'Alguien'} terminó "${titulo}"`;
        }
      } else if (ev.tipo === 'mensaje' && f.autor_id !== yo.id && tareaAbierta?.id !== f.tarea_id) {
        msg = `💬 ${f.autor_nombre || 'Alguien'} en "${titulo}": ${(f.texto || 'mandó un archivo').slice(0, 60)}`;
      }
      if (msg) {
        aviso(msg);
        notificarChrome('Vectyo · Tareas', msg, '#/work', 'tarea-' + idTarea);
        if (!location.hash.startsWith('#/work')) { avisosWork++; pintarAvisosWork(); }
      }
      refrescarTareasEnPantalla(idTarea);
    });
  } catch (e) { console.warn(e); dejarTareas = null; }
  // Al volver a la pestaña se refresca por si se cortó la conexión mientras estaba dormida.
  if (!escucharTareasEnVivo.visible) {
    escucharTareasEnVivo.visible = true;
    document.addEventListener('visibilitychange', () => { if (yo && document.visibilityState === 'visible') refrescarTareasEnPantalla(); });
  }
}

// ------------------------------------------------------------------
// IA (Claude) · siempre pasa por la función "ia" de Supabase
// ------------------------------------------------------------------
// La IA propone; la persona revisa y confirma. Nada se guarda ni se manda solo.
function hojaIA(titulo, ...cuerpo) {
  const dlg = h('dialog', { class: 'dialogo-ia', 'aria-label': titulo });
  const cont = h('div', { class: 'contenido' }, h('h2', {}, icono('chispa'), titulo), ...cuerpo);
  dlg.append(cont);
  dlg.addEventListener('close', () => dlg.remove());
  document.body.append(dlg);
  dlg.showModal();
  return { dlg, cont };
}
async function lineaUsoIA() {
  const p = h('p', { class: 'chico suave uso-ia' });
  datos.iaMiUso().then((u) => { p.textContent = `Te quedan ${u.restantes} de ${u.limite} usos de IA hoy.`; }).catch(() => {});
  return p;
}
const textoUso = (r) => (r != null ? `Te quedan ${r} usos de IA hoy.` : '');
function cargandoIA(boton, texto) {
  const original = [...boton.childNodes];
  boton.disabled = true;
  poner(boton, h('span', { class: 'girando', 'aria-hidden': 'true' }), texto);
  return () => { boton.disabled = false; poner(boton, original); };
}

// ---------- Redactar un mensaje para un cliente ----------
const PEDIDOS_RAPIDOS = [
  'Hacerle seguimiento a la propuesta que le mandamos',
  'Pedirle la seña para arrancar',
  'Recordarle un pago pendiente, con buena onda',
  'Avisarle que su trabajo está listo para ver',
  'Pedirle el material que falta (logo, fotos, textos)',
  'Agradecerle y pedirle una reseña o recomendación',
];
async function dialogoRedactar(c) {
  const pedido = area('pedido', '', { rows: 3, maxlength: 1500, placeholder: 'Ej: recordarle que mañana mandamos la primera versión y pedirle el logo en alta', 'aria-label': 'Qué le querés decir' });
  const rapidos = h('div', { class: 'chips-ia' }, PEDIDOS_RAPIDOS.map((t) => h('button', { type: 'button', class: 'chip-ia', text: t, onclick: () => { pedido.value = t; pedido.focus(); } })));
  const resultado = h('div', { class: 'resultado-ia', 'aria-live': 'polite' });
  const error = h('p', { class: 'error' });
  const uso = await lineaUsoIA();
  const boton = h('button', { class: 'btn', type: 'button' }, icono('chispa'), 'Redactar');
  const { dlg } = hojaIA('Redactar mensaje para ' + c.nombre,
    h('p', { class: 'suave chico', text: `La IA usa la ficha y el historial de ${c.nombre} para escribir como le gusta. Revisá el mensaje antes de mandarlo.` }),
    h('label', { class: 'campo' }, '¿Qué le querés decir?', pedido),
    rapidos, error, resultado,
    h('div', { class: 'acciones' }, uso, h('button', { class: 'btn sec', type: 'button', text: 'Cerrar', onclick: () => dlg.close() }), boton));
  const tarjeta = (v) => {
    const texto = area('texto', v.texto, { rows: Math.min(8, Math.max(3, Math.ceil(v.texto.length / 60))), 'aria-label': v.titulo });
    const wsp = urlWhatsapp(c.whatsapp);
    return h('div', { class: 'version-ia' },
      h('strong', { text: v.titulo }), texto,
      h('div', { class: 'acciones izq' },
        wsp ? h('a', { class: 'btn verde mini', href: wsp, target: '_blank', rel: 'noopener noreferrer',
          onclick: (ev) => { ev.currentTarget.href = wsp + '?text=' + encodeURIComponent(texto.value); } }, icono('whatsapp'), 'Abrir en WhatsApp') : null,
        h('button', { class: 'btn sec mini', type: 'button', onclick: () => copiar(texto.value, 'Mensaje copiado.') }, icono('copiar'), 'Copiar'),
        h('button', { class: 'btn sec mini', type: 'button', onclick: async (ev) => {
          ev.currentTarget.disabled = true;
          await intentar(() => datos.guardarHistorial({ cliente_id: c.id, fecha: hoyISO(), texto: 'Mensaje por WhatsApp: ' + texto.value.trim() }), 'Anotado en el historial.').catch(() => { ev.currentTarget.disabled = false; });
        } }, 'Anotar en el historial')));
  };
  boton.addEventListener('click', async () => {
    error.textContent = '';
    if (!pedido.value.trim()) { error.textContent = 'Contá qué le querés decir (o tocá una de las opciones).'; return pedido.focus(); }
    const listo = cargandoIA(boton, 'Redactando…');
    try {
      const r = await datos.ia('redactar', { cliente_id: c.id, pedido: pedido.value.trim() });
      const { versiones = [], consejo } = r.resultado || {};
      poner(resultado, versiones.slice(0, 2).map(tarjeta), consejo ? h('p', { class: 'chico consejo-ia' }, icono('chispa'), h('span', { text: consejo })) : null);
      uso.textContent = textoUso(r.restantes);
      poner(boton, icono('chispa'), 'Otra vez');
      boton.disabled = false;
    } catch (e) { listo(); error.textContent = e.message; }
  });
  if (matchMedia('(min-width: 700px)').matches) pedido.focus();
}

// ---------- Cargar un gasto o ingreso con una frase o una foto ----------
// La foto se achica en el navegador (máx. 1568 px, JPG) antes de mandarla: pesa menos y cuesta menos.
async function imagenParaIA(archivo) {
  let bmp;
  try { bmp = await createImageBitmap(archivo); }
  catch { throw new Error('No pude abrir esa imagen. Probá con una foto JPG o PNG (en iPhone: compartila como "Más compatible").'); }
  const escala = Math.min(1, 1568 / Math.max(bmp.width, bmp.height));
  const cv = document.createElement('canvas');
  cv.width = Math.round(bmp.width * escala); cv.height = Math.round(bmp.height * escala);
  cv.getContext('2d').drawImage(bmp, 0, 0, cv.width, cv.height);
  const url = cv.toDataURL('image/jpeg', 0.85);
  return { media_type: 'image/jpeg', data: url.split(',')[1], vista: url };
}
async function dialogoGastoIA() {
  const texto = area('texto', '', { rows: 3, maxlength: 1500, placeholder: 'Ej: pagué 25 lucas de Artlist, es mensual · cobré 300 dólares de seña de la web de La Espiga', 'aria-label': 'Qué pagaste o cobraste' });
  let imagen = null;
  const vista = h('div', { class: 'vista-ia' });
  const error = h('p', { class: 'error' });
  const uso = await lineaUsoIA();
  const boton = h('button', { class: 'btn', type: 'button' }, icono('chispa'), 'Leer con IA');
  const subir = h('button', { class: 'btn sec mini', type: 'button', onclick: async () => {
    const [f] = await elegirArchivo('image/*');
    if (!f) return;
    error.textContent = '';
    try {
      imagen = await imagenParaIA(f);
      poner(vista, h('img', { src: imagen.vista, alt: 'Foto del comprobante' }),
        h('button', { class: 'btn sec mini', type: 'button', text: 'Quitar foto', onclick: () => { imagen = null; poner(vista); } }));
    } catch (e) { error.textContent = e.message; }
  } }, icono('camara'), 'Foto del ticket o factura');
  const { dlg } = hojaIA('Cargar con IA',
    h('p', { class: 'suave chico', text: 'Escribilo como te salga o sacale una foto al comprobante. La IA completa el formulario y vos lo revisás antes de guardar.' }),
    h('label', { class: 'campo' }, '¿Qué pagaste o cobraste?', texto),
    h('div', { class: 'acciones izq' }, subir), vista, error,
    h('div', { class: 'acciones' }, uso, h('button', { class: 'btn sec', type: 'button', text: 'Cancelar', onclick: () => dlg.close() }), boton));
  return new Promise((resolver) => {
    let siguiendo = false; // al pasar al formulario, el cierre de este cuadro no cuenta como "cancelar"
    dlg.addEventListener('close', () => { if (!siguiendo) resolver(false); });
    boton.addEventListener('click', async () => {
      error.textContent = '';
      if (!texto.value.trim() && !imagen) { error.textContent = 'Escribí qué pagaste o cobraste, o subí una foto.'; return texto.focus(); }
      const listo = cargandoIA(boton, 'Leyendo…');
      try {
        const r = await datos.ia('gasto', { texto: texto.value.trim(), imagen: imagen ? { media_type: imagen.media_type, data: imagen.data } : undefined });
        const m = r.resultado;
        siguiendo = true;
        dlg.close();
        if (m.dudas) aviso('Revisá: ' + m.dudas);
        // Se abre el formulario de siempre, ya completo, para confirmar.
        const ok = await formMovimiento({ tipo: m.tipo, descripcion: m.descripcion, monto: m.monto ?? '', moneda: m.moneda, categoria: m.categoria,
          frecuencia: m.frecuencia, fecha: m.fecha || hoyISO(), medio_pago: m.medio_pago || '' });
        resolver(!!ok);
      } catch (e) { listo(); error.textContent = e.message; }
    });
    if (matchMedia('(min-width: 700px)').matches) texto.focus();
  });
}

// ------------------------------------------------------------------
// Clientes
// ------------------------------------------------------------------
// Etiqueta de privacidad de un cliente (tarjeta y ficha)
function chipTipo(c, nombres = {}) {
  if (c.tipo === 'compartido') {
    const n = (c.miembros_ids || []).length;
    return h('span', { class: 'chip tipo compartido' }, icono('clientes'), 'Compartido' + (n > 1 ? ' · ' + n : ''));
  }
  const ajeno = !soyDueno(c);
  return h('span', { class: 'chip tipo personal' + (ajeno ? ' ajeno' : '') }, icono('candado'), ajeno ? 'Personal de ' + (nombres[c.dueno_id] || 'otra cuenta') : 'Personal');
}

// Cargar varios logos juntos: cada archivo se reconoce por su nombre
// ("CEP Cuyo.png" va a la ficha "CEP Cuyo"). Antes de subir, se puede corregir a qué cliente va cada uno.
const normalizarNombre = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/\.[a-z0-9]{2,5}$/, '').replace(/[^a-z0-9]+/g, ' ').trim();
async function cargarLogos(clientes) {
  const propios = clientes.filter((c) => esMio(c));
  if (!propios.length) { aviso('Todavía no tenés clientes para cargarles el logo.', true); return false; }
  const archivos = (await elegirArchivo('image/png,image/jpeg,image/webp', true)).filter((f) => /^image\/(png|jpeg|webp)$/.test(f.type));
  if (!archivos.length) return false;
  const buscar = (f) => {
    const n = normalizarNombre(f.name);
    return propios.find((c) => normalizarNombre(c.nombre) === n)
      || propios.find((c) => { const m = normalizarNombre(c.nombre); return m.startsWith(n) || n.startsWith(m); }) || null;
  };
  const urls = archivos.map((f) => URL.createObjectURL(f));
  const cuerpo = h('div', { class: 'logos-lote' },
    h('p', { class: 'suave chico', text: 'Revisá a qué cliente va cada logo. Si tiene uno anterior, se reemplaza.' }),
    h('ul', { class: 'lista' }, archivos.map((f, i) => {
      const c = buscar(f);
      return h('li', {}, h('img', { class: 'avatar', src: urls[i], alt: '' }),
        h('div', { class: 'cuerpo' }, h('p', { class: 'chico suave', text: f.name }),
          sel('cliente_' + i, [['', '— No subir —'], ...propios.map((x) => [x.id, x.nombre])], c ? c.id : '', { 'aria-label': 'Cliente para ' + f.name })));
    })));
  const ok = await dialogo({
    titulo: archivos.length === 1 ? 'Cargar 1 logo' : `Cargar ${archivos.length} logos`, cuerpo, textoGuardar: 'Subir logos',
    alGuardar: async (fd) => {
      let n = 0;
      for (let i = 0; i < archivos.length; i++) {
        const id = fd.get('cliente_' + i);
        if (!id) continue;
        const c = propios.find((x) => x.id === id);
        if (archivos[i].size > 5 * 1024 * 1024) throw new Error(archivos[i].name + ' pesa más de 5 MB.');
        c.foto_path = await datos.subirFoto(c, archivos[i]);
        n++;
      }
      if (!n) throw new Error('Elegí al menos un cliente.');
      aviso(n === 1 ? 'Logo cargado' : n + ' logos cargados');
      return n;
    },
  });
  urls.forEach((u) => URL.revokeObjectURL(u));
  return ok;
}

async function vistaClientes() {
  const [todos, mias] = await Promise.all([datos.listarClientes(), datos.listarMisTareas().catch(() => [])]);
  // El admin también recibe los clientes de las demás cuentas: se muestran solo si lo pide.
  const hayAjenos = esAdmin() && todos.some((c) => !esMio(c));
  const nombres = hayAjenos ? Object.fromEntries((await datos.listarPerfiles()).map((p) => [p.id, p.nombre])) : {};
  const buscar = inp('q', '', { type: 'search', placeholder: 'Buscar por nombre, rubro o ciudad', 'aria-label': 'Buscar' });
  const etapa = sel('etapa', [['', 'Todas las etapas'], ...ETAPAS], '', { 'aria-label': 'Etapa' });
  const tipo = segmento('tipo-vista', [['', 'Todos'], ['personal', 'Personales'], ['compartido', 'Compartidos']], sessionStorage.getItem('vy-tipo') || '');
  const verAjenos = hayAjenos ? h('input', { type: 'checkbox', checked: sessionStorage.getItem('vy-ajenos') === '1' }) : null;
  const grilla = h('div', { class: 'tarjetas' });
  const cuenta = h('span', { class: 'suave chico' });
  function pintar() {
    const q = buscar.value.trim().toLowerCase();
    const t = tipo.querySelector('input:checked')?.value || '';
    sessionStorage.setItem('vy-tipo', t);
    if (verAjenos) sessionStorage.setItem('vy-ajenos', verAjenos.checked ? '1' : '0');
    const base = todos.filter((c) => esMio(c) || verAjenos?.checked);
    const lista = base.filter((c) => (!etapa.value || c.etapa === etapa.value) && (!t || c.tipo === t) &&
      (!q || [c.nombre, c.rubro, c.ciudad, c.contacto].join(' ').toLowerCase().includes(q)));
    cuenta.textContent = base.length + (base.length === 1 ? ' cliente' : ' clientes');
    // Tarjeta con filas fijas: logo · nombre (hasta 2 renglones, siempre el mismo alto) ·
    // rubro y ciudad (1 renglón) · etiquetas abajo de todo, una debajo de la otra.
    // Así las etiquetas quedan alineadas en toda la fila, sea cual sea el largo del nombre.
    poner(grilla, ...lista.map((c) => h('a', { class: 'tarjeta' + (esMio(c) ? '' : ' ajena'), href: '#/cliente/' + encodeURIComponent(c.id), title: c.nombre },
      avatar(c),
      h('span', { class: 'nombre', text: c.nombre }),
      h('span', { class: 'tarjeta-meta', text: [c.rubro, c.ciudad].filter(Boolean).join(' · ') || ' ' }),
      h('span', { class: 'tarjeta-chips' }, h('span', { class: 'chip etapa-' + c.etapa, text: nombreEtapa(c.etapa) }), chipTipo(c, nombres)))));
    if (!lista.length) poner(grilla, h('p', { class: 'vacio', text: base.length ? 'No hay clientes con ese filtro.' : 'Todavía no tenés clientes. Tocá "Nuevo cliente". Si alguien te suma a un cliente compartido, también aparece acá.' }));
  }
  buscar.addEventListener('input', pintar);
  etapa.addEventListener('change', pintar);
  tipo.addEventListener('change', pintar);
  verAjenos?.addEventListener('change', pintar);
  pintar();
  poner($main,
    h('div', { class: 'encabezado' }, h('h1', { text: 'Clientes' }), cuenta,
      h('div', { class: 'botones-encabezado' },
        h('button', { class: 'btn sec', onclick: async () => { if (await cargarLogos(todos)) ruta(); } }, icono('camara'), 'Cargar logos'),
        h('button', { class: 'btn', onclick: async () => { const c = await formCliente(); if (c) location.hash = '#/cliente/' + c.id; } }, icono('mas'), 'Nuevo cliente'))),
    panelMisTareas(mias),
    h('div', { class: 'filtros' }, tipo, buscar, etapa,
      verAjenos ? h('label', { class: 'check chico' }, verAjenos, 'Ver también los de otras cuentas (admin)') : null),
    grilla);
}

function formCliente(c = {}, { integrantes = [] } = {}) {
  const servs = new Set(c.servicios || []);
  const nuevo = !c.id;
  const notaTipo = h('p', { class: 'chico suave entera' });
  const tipoSeg = nuevo ? segmento('tipo', [['personal', 'Personal'], ['compartido', 'Compartido']], 'personal') : null;
  const explicarTipo = () => {
    const t = tipoSeg.querySelector('input:checked')?.value;
    notaTipo.textContent = t === 'compartido'
      ? 'Un trato con otras personas: después de guardarlo sumás a los integrantes por su @usuario o mail. Lo ven ustedes y el administrador del panel.'
      : 'Es tuyo: lo ves solo vos y el administrador del panel. Más adelante lo podés convertir en compartido.';
  };
  if (tipoSeg) { tipoSeg.addEventListener('change', explicarTipo); explicarTipo(); }
  // Responsable: quien está a cargo. En un compartido se elige entre los integrantes.
  const opcionesResp = [...new Set([...(integrantes.length ? integrantes.map((x) => x.nombre) : [yo.nombre]), c.responsable].filter(Boolean))];
  const extras = [...servs].filter((x) => !SERVICIOS.includes(x));
  const grupo = (titulo, ...campos) => h('fieldset', { class: 'grupo' }, h('legend', { text: titulo }), h('div', { class: 'grilla-form' }, ...campos));
  const cuerpo = h('div', { class: 'grupos' },
    nuevo ? grupo('¿De quién es?', h('div', { class: 'entera' }, tipoSeg), notaTipo) : null,
    grupo('Negocio',
      campo('Nombre del negocio *', inp('nombre', c.nombre, { required: true, maxlength: 200 }), 'entera'),
      campo('Rubro', inp('rubro', c.rubro, { placeholder: 'Ej: Panadería' })),
      campo('Ciudad', inp('ciudad', c.ciudad, { placeholder: 'Ej: San Luis' })),
      campo('Cómo nos conoció', inp('origen', c.origen, { placeholder: 'Instagram, referido…' }), 'entera')),
    grupo('Contacto',
      campo('Persona de contacto', inp('contacto', c.contacto)),
      campo('WhatsApp', inp('whatsapp', c.whatsapp, { inputmode: 'tel', placeholder: 'Ej: 2664639451' })),
      campo('Mail', inp('email', c.email, { type: 'email', inputmode: 'email', placeholder: 'nombre@negocio.com' })),
      campo('Instagram', inp('instagram', c.instagram, { placeholder: '@usuario' })),
      campo('Web', inp('web', c.web, { placeholder: 'negocio.com' }), 'entera')),
    grupo('Seguimiento',
      campo('Etapa', sel('etapa', ETAPAS, c.etapa || 'consulta')),
      campo('Responsable', sel('responsable', opcionesResp, c.responsable || yo.nombre)),
      campo('Próxima acción', inp('proxima_accion', c.proxima_accion, { placeholder: 'Qué hay que hacer' })),
      campo('Para cuándo', inp('fecha_proxima_accion', c.fecha_proxima_accion, { type: 'date' }))),
    grupo('Servicios que le hacemos',
      h('div', { class: 'chips entera' }, [...SERVICIOS, ...extras].map((sv) => h('label', {}, h('input', { type: 'checkbox', name: 'servicios', value: sv, checked: servs.has(sv) }), h('span', { text: sv }))))),
    grupo('Cómo es y cómo le gusta trabajar',
      campo('Personalidad', area('personalidad', c.personalidad, { placeholder: 'Ej: detallista, decide rápido, le importa el precio…' }), 'entera'),
      campo('Forma de trabajar que le gusta', area('forma_trabajo', c.forma_trabajo, { placeholder: 'Ej: prefiere audios, reuniones cortas, todo por escrito…' }), 'entera'),
      campo('Canal preferido', inp('canal_preferido', c.canal_preferido, { placeholder: 'WhatsApp, mail, llamada…' })),
      campo('Horarios', inp('horarios', c.horarios, { placeholder: 'Cuándo conviene escribirle' })),
      campo('Cosas a evitar', area('evitar', c.evitar, { rows: 2 }), 'entera')),
    grupo('Notas', campo('Notas internas', area('notas', c.notas), 'entera')));
  return dialogo({
    titulo: c.id ? 'Editar cliente' : 'Nuevo cliente',
    cuerpo,
    alGuardar: async (fd) => {
      const fila = { servicios: fd.getAll('servicios') };
      for (const k of ['nombre', 'contacto', 'whatsapp', 'email', 'instagram', 'web', 'rubro', 'ciudad', 'origen', 'etapa', 'responsable', 'proxima_accion', 'fecha_proxima_accion', 'personalidad', 'forma_trabajo', 'canal_preferido', 'horarios', 'evitar', 'notas']) {
        const v = String(fd.get(k) ?? '').trim();
        fila[k] = v || null;
      }
      if (c.id) fila.id = c.id;
      else fila.tipo = fd.get('tipo') === 'compartido' ? 'compartido' : 'personal';
      const r = await datos.guardarCliente(fila);
      aviso('Cliente guardado.');
      return r;
    },
  });
}

async function vistaFicha(id) {
  const [c, historial, acuerdos, movs, archivos] = await Promise.all([
    datos.obtenerCliente(id), datos.listarHistorial(id), datos.listarAcuerdos(id),
    datos.listarMovimientos({ clienteId: id }), datos.listarArchivos(id),
  ]);
  if (!c) throw new Error('No se encontró ese cliente, o no tenés acceso.');
  const compartido = c.tipo === 'compartido';
  const [integrantes, tareas, feed] = compartido
    ? await Promise.all([datos.listarIntegrantes(id), datos.listarTareas(id), datos.listarFeed(id)])
    : [[], [], []];
  // Amigos de la Red que se pueden sumar (si soy el dueño o el admin de un compartido).
  let amigosParaSumar = [];
  if (compartido && (soyDueno(c) || esAdmin())) {
    const [red, amistades] = await Promise.all([datos.listarRed().catch(() => []), datos.listarAmistades().catch(() => [])]);
    const amigosIds = new Set(amistades.filter((a) => a.estado === 'aceptada').map((a) => (a.de === yo.id ? a.para : a.de)));
    amigosParaSumar = red.filter((x) => amigosIds.has(x.id) && x.usuario && !integrantes.some((m) => m.usuario_id === x.id));
  }
  const nombreDueno = soyDueno(c) ? yo.nombre : (integrantes.find((x) => x.usuario_id === c.dueno_id)?.nombre
    || (esAdmin() ? (await datos.listarPerfiles()).find((p) => p.id === c.dueno_id)?.nombre : null) || 'otra cuenta');
  const recargar = () => ruta();
  const nuevoPago = async () => { if (await formMovimiento({ tipo: 'ingreso', cliente_id: c.id, categoria: 'Pago de proyecto' }, { cliente: c, acuerdos })) recargar(); };
  const subirPdf = async () => {
    const fs = await elegirArchivo('application/pdf', true);
    for (const f of fs) {
      if (f.size > 25 * 1024 * 1024) { aviso(f.name + ' pesa más de 25 MB.', true); continue; }
      await intentar(() => datos.subirArchivo(c.id, f), 'Subido: ' + f.name).catch(() => {});
    }
    if (fs.length) recargar();
  };

  // Cabecera
  const fotoBox = h('div', { class: 'foto-cambiar' }, avatar(c, true),
    h('button', { class: 'btn sec btn-icono', 'aria-label': 'Cambiar foto', title: 'Cambiar foto', onclick: async () => {
      const [f] = await elegirArchivo('image/jpeg,image/png,image/webp');
      if (!f) return;
      if (f.size > 5 * 1024 * 1024) return aviso('La foto pesa más de 5 MB. Probá con una más chica.', true);
      await intentar(() => datos.subirFoto(c, f), 'Foto actualizada.');
      recargar();
    } }, icono('camara')));
  const links = [
    urlWhatsapp(c.whatsapp) && h('a', { class: 'btn verde', href: urlWhatsapp(c.whatsapp), target: '_blank', rel: 'noopener noreferrer' }, icono('whatsapp'), 'WhatsApp'),
    h('button', { class: 'btn', onclick: nuevoPago }, icono('pago'), 'Cargar pago'),
    h('button', { class: 'btn sec', onclick: subirPdf }, icono('subir'), 'Subir PDF'),
    iaActiva() && h('button', { class: 'btn sec boton-ia', onclick: () => dialogoRedactar(c) }, icono('chispa'), 'Redactar con IA'),
    h('button', { class: 'btn sec', onclick: async () => { if (await formCliente(c, { integrantes })) recargar(); } }, icono('editar'), 'Editar'),
  ];
  const enlaces = [
    urlInstagram(c.instagram) && h('a', { class: 'enlace', href: urlInstagram(c.instagram), target: '_blank', rel: 'noopener noreferrer', text: 'Instagram' }),
    urlWeb(c.web) && h('a', { class: 'enlace', href: urlWeb(c.web), target: '_blank', rel: 'noopener noreferrer' }, icono('web'), 'Web'),
    c.email && h('a', { class: 'enlace', href: 'mailto:' + c.email }, icono('mail'), c.email),
  ].filter(Boolean);
  const cab = h('div', { class: 'ficha-cab vidrio' }, fotoBox,
    h('div', { class: 'info' },
      h('h1', { text: c.nombre }),
      h('div', {}, chipTipo(c, { [c.dueno_id]: nombreDueno }), ' ', h('span', { class: 'chip etapa-' + c.etapa, text: nombreEtapa(c.etapa) }), ' ',
        (c.servicios || []).map((sv) => [h('span', { class: 'chip', text: sv }), ' '])),
      h('div', { class: 'botones' }, links),
      enlaces.length ? h('div', { class: 'enlaces' }, enlaces) : null,
      h('div', { class: 'botones' },
        puedoBorrarEn(c) && h('button', { class: 'btn peligro mini borrar-cliente', onclick: async () => {
          if (!await confirmar('¿Borrar ' + c.nombre + '?', 'Se borra la ficha con su historial, tratos y PDF' + (c.tipo === 'compartido' ? ', también para los demás integrantes' : '') + '. Los pagos quedan en Finanzas, sin cliente. No se puede deshacer.')) return;
          await intentar(() => datos.borrarCliente(c), 'Cliente borrado.');
          location.hash = '#/clientes';
        } }, icono('borrar'), 'Borrar'))));

  // Personalidad
  const bloque = (t, v) => h('div', { class: 'bloque' }, h('h3', { text: t }), h('p', { class: 'texto-largo' + (v ? '' : ' suave'), text: v || 'Sin cargar.' }));
  const pPersona = h('section', { class: 'panel' }, h('h2', { text: 'Cómo es y cómo le gusta trabajar' }),
    bloque('Personalidad', c.personalidad), bloque('Forma de trabajar que le gusta', c.forma_trabajo),
    bloque('Canal preferido', c.canal_preferido), bloque('Horarios', c.horarios), bloque('Cosas a evitar', c.evitar));

  // Datos
  const vencida = c.fecha_proxima_accion && c.fecha_proxima_accion < hoyISO();
  const fila = (k, v) => v ? [h('dt', { text: k }), h('dd', {}, v)] : null;
  const pDatos = h('section', { class: 'panel' }, h('h2', { text: 'Datos y seguimiento' }),
    h('dl', { class: 'datos' },
      fila('Contacto', c.contacto), fila('WhatsApp', c.whatsapp), fila('Mail', c.email), fila('Instagram', c.instagram), fila('Web', c.web),
      fila('Rubro', c.rubro), fila('Ciudad', c.ciudad), fila('Nos conoció por', c.origen), fila('Responsable', c.responsable),
      fila('Próxima acción', c.proxima_accion ? [c.proxima_accion, c.fecha_proxima_accion ? h('span', { class: vencida ? 'debe' : 'suave', text: ' · ' + fechaLinda(c.fecha_proxima_accion) + (vencida ? ' (vencida)' : '') }) : null] : null),
      fila('Alta', fechaLinda(c.creado_en)),
      esAdmin() && fila('Mapa de la web', [c.mapa_publicar ? `Se muestra en ${[c.mapa_ciudad, c.mapa_pais].filter(Boolean).join(', ')} ` : 'No se muestra ',
        h('a', { class: 'btn sec mini', href: '#/mapa?cliente=' + encodeURIComponent(c.id) }, icono('pin'), c.mapa_publicar ? 'Mover' : 'Ubicar en el mapa')])));

  // Tratos económicos
  const ingresos = movs.filter((m) => m.tipo === 'ingreso');
  const totales = {};
  const filasAcuerdo = acuerdos.map((a) => {
    const cobrado = sumar(ingresos.filter((m) => m.acuerdo_id === a.id && m.moneda === a.moneda));
    const saldo = a.tipo === 'mensual' ? null : Math.max(0, Number(a.monto) - cobrado);
    if (a.estado !== 'cancelado' && a.tipo !== 'mensual') {
      const t = (totales[a.moneda] ||= { acordado: 0, cobrado: 0, debe: 0 });
      t.acordado += Number(a.monto); t.cobrado += cobrado; t.debe += saldo;
    }
    let detalle;
    if (a.tipo === 'mensual') {
      const mes = hoyISO().slice(0, 7);
      const esteMes = sumar(ingresos.filter((m) => m.acuerdo_id === a.id && m.fecha.startsWith(mes)));
      detalle = h('span', { class: esteMes >= Number(a.monto) ? 'al-dia' : 'debe', text: esteMes >= Number(a.monto) ? 'Mes actual cobrado' : 'Mes actual sin cobrar' + (esteMes ? ' completo (' + plata(esteMes, a.moneda) + ')' : '') });
    } else {
      detalle = h('span', { class: saldo > 0 ? 'debe' : 'al-dia', text: saldo > 0 ? 'Debe ' + plata(saldo, a.moneda) : 'Pagado completo' });
    }
    return h('li', { class: 'li-trato' },
      h('div', { class: 'cuerpo' },
        h('p', { class: 'trato-cab' }, h('strong', { text: a.concepto }), h('span', { class: 'monto', text: plata(a.monto, a.moneda) + (a.tipo === 'mensual' ? ' /mes' : '') })),
        h('p', { class: 'chico suave', text: [TIPO_ACUERDO[a.tipo], 'desde ' + fechaLinda(a.fecha), a.estado !== 'vigente' ? a.estado : null, a.condiciones].filter(Boolean).join(' · ') }),
        h('p', { class: 'chico' }, 'Cobrado ' + plata(cobrado, a.moneda) + ' · ', detalle)),
      h('div', { class: 'acciones-li' },
        h('button', { class: 'btn sec mini', onclick: async () => { if (await formAcuerdo(c, a)) recargar(); } }, icono('editar'), 'Editar'),
        puedoBorrarEn(c) && h('button', { class: 'btn peligro mini btn-icono', 'aria-label': 'Borrar trato', title: 'Borrar trato', onclick: async () => {
          if (!await confirmar('¿Borrar el trato?', 'Se borra "' + a.concepto + '". Los pagos ya cargados quedan.')) return;
          await intentar(() => datos.borrarAcuerdo(a.id), 'Trato borrado.'); recargar();
        } }, icono('borrar'))));
  });
  const resumen = Object.entries(totales).map(([mon, t]) => h('div', { class: 'saldo' },
    h('div', {}, h('span', { text: 'Acordado (' + mon + ')' }), h('strong', { text: plata(t.acordado, mon) })),
    h('div', {}, h('span', { text: 'Cobrado' }), h('strong', { text: plata(t.cobrado, mon) })),
    h('div', {}, h('span', { text: 'Debe' }), h('strong', { class: t.debe > 0 ? 'debe' : 'al-dia', text: plata(t.debe, mon) }))));
  const pPlata = h('section', { class: 'panel' },
    h('h2', {}, 'Tratos económicos', h('button', { class: 'btn mini', text: '+ Trato', onclick: async () => { if (await formAcuerdo(c)) recargar(); } })),
    resumen,
    acuerdos.length ? h('ul', { class: 'lista' }, filasAcuerdo) : h('p', { class: 'suave', text: 'Todavía no hay tratos. Cargá lo que acordaron: monto, si es pago único o abono mensual y las condiciones (seña, cuotas).' }),
    h('h3', { class: 'bloque', text: 'Pagos recibidos' }),
    h('div', { class: 'acciones' }, h('button', { class: 'btn mini', onclick: nuevoPago }, icono('mas'), 'Cargar pago')),
    ingresos.length ? h('ul', { class: 'lista' }, ingresos.map((m) => h('li', {},
      h('span', { class: 'fecha', text: fechaLinda(m.fecha) }),
      h('div', { class: 'cuerpo' }, h('p', {}, h('strong', { text: plata(m.monto, m.moneda) }), ' · ' + m.categoria), m.descripcion ? h('p', { class: 'chico suave', text: m.descripcion }) : null),
      h('button', { class: 'btn sec mini btn-icono', 'aria-label': 'Editar pago', onclick: async () => { if (await formMovimiento(m, { cliente: c, acuerdos })) recargar(); } }, icono('editar'))))) :
      h('p', { class: 'suave chico', text: 'Sin pagos cargados.' }));

  // Archivos
  const pArchivos = h('section', { class: 'panel' },
    h('h2', {}, 'Archivos PDF', h('button', { class: 'btn mini', onclick: subirPdf }, icono('subir'), 'Subir PDF')),
    archivos.length ? h('ul', { class: 'lista' }, archivos.map((a) => h('li', {},
      h('div', { class: 'cuerpo' }, h('p', { text: a.nombre }), h('p', { class: 'chico suave', text: fechaLinda(a.creado_en) + (a.tamano ? ' · ' + (a.tamano / 1048576).toFixed(1) + ' MB' : '') })),
      h('button', { class: 'btn sec mini', text: 'Abrir', onclick: async () => {
        const w = window.open('', '_blank');
        try { const u = await datos.urlArchivo(a.path); if (w) { w.opener = null; w.location.href = u; } else location.href = u; }
        catch (e) { if (w) w.close(); aviso(e.message, true); }
      } }),
      puedoBorrarEn(c) && h('button', { class: 'btn peligro mini', text: 'Borrar', 'aria-label': 'Borrar ' + a.nombre, onclick: async () => {
        if (!await confirmar('¿Borrar el PDF?', 'Se borra "' + a.nombre + '" del panel. No se puede deshacer.')) return;
        await intentar(() => datos.borrarArchivo(a), 'PDF borrado.'); recargar();
      } })))) :
      h('p', { class: 'suave', text: 'Sin archivos. Subí propuestas, contratos, briefs o facturas en PDF (hasta 25 MB).' }));

  // Historial
  const texto = area('texto', '', { placeholder: 'Qué pasó (ej: le mandé la propuesta por WhatsApp)', required: true, rows: 2 });
  const fechaH = inp('fecha', hoyISO(), { type: 'date', required: true });
  const formH = h('form', { class: 'grilla-form' }, campo('Novedad', texto, 'entera'), campo('Fecha', fechaH),
    h('div', { class: 'acciones' }, h('button', { class: 'btn mini', type: 'submit', text: 'Agregar al historial' })));
  formH.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    if (!texto.value.trim()) return texto.focus();
    await intentar(() => datos.guardarHistorial({ cliente_id: c.id, fecha: fechaH.value || hoyISO(), texto: texto.value.trim() }), 'Agregado al historial.');
    recargar();
  });
  const pHistorial = h('section', { class: 'panel' }, h('h2', { text: 'Historial' }), formH,
    historial.length ? h('ul', { class: 'lista bloque' }, historial.map((x) => h('li', {},
      h('span', { class: 'fecha', text: fechaLinda(x.fecha) }), h('div', { class: 'cuerpo' }, h('p', { class: 'texto-largo', text: x.texto })),
      puedoBorrarEn(c) && h('button', { class: 'btn peligro mini', text: '×', 'aria-label': 'Borrar entrada', onclick: async () => {
        if (!await confirmar('¿Borrar esta entrada?', x.texto.slice(0, 140))) return;
        await intentar(() => datos.borrarHistorial(x.id)); recargar();
      } })))) : h('p', { class: 'suave bloque', text: 'Sin novedades cargadas.' }));

  const pNotas = c.notas ? h('section', { class: 'panel' }, h('h2', { text: 'Notas' }), h('p', { class: 'texto-largo', text: c.notas })) : null;

  poner($main, 
    h('a', { class: 'volver', href: '#/clientes' }, icono('volver'), 'Clientes'),
    cab,
    compartido ? h('div', { class: 'trabajo-grupo' },
      panelAporte(tareas, integrantes),
      h('div', { class: 'ficha-columnas' }, panelTareas(c, integrantes, tareas, recargar), panelFeed(feed, integrantes))) : null,
    h('div', { class: 'ficha-columnas' },
      h('div', { class: 'columna' }, panelPrivacidad(c, integrantes, nombreDueno, recargar, amigosParaSumar), pPersona, pDatos, pNotas),
      h('div', { class: 'columna' }, panelDatosDelCliente(c), pPlata, pArchivos, pHistorial)));
}

// Privacidad del cliente: quién lo ve, integrantes y cambio personal ↔ compartido.
function panelPrivacidad(c, integrantes, nombreDueno, recargar, amigosParaSumar = []) {
  const dueno = soyDueno(c);
  const cambiarTipo = async (tipo) => {
    const ok = tipo === 'compartido'
      ? await dialogo({ titulo: 'Convertir en compartido', textoGuardar: 'Convertir',
          cuerpo: h('p', { class: 'suave', text: 'Vas a poder sumar integrantes por su @usuario o mail. Van a ver y trabajar todo el cliente: datos, historial, tratos, pagos y PDF. Vos seguís siendo el dueño.' }),
          alGuardar: () => datos.guardarCliente({ id: c.id, tipo: 'compartido' }) })
      : await dialogo({ titulo: 'Volver a personal', textoGuardar: 'Volver a personal', peligro: true,
          cuerpo: h('p', { class: 'suave', text: `Los demás integrantes (${Math.max(0, integrantes.length - 1)}) dejan de verlo en el momento. Lo que cargaron queda en la ficha.` }),
          alGuardar: () => datos.guardarCliente({ id: c.id, tipo: 'personal' }) });
    if (ok) { aviso(tipo === 'compartido' ? 'Ahora es compartido. Sumá a los integrantes.' : 'Volvió a ser personal.'); recargar(); }
  };
  if (c.tipo !== 'compartido') {
    return h('section', { class: 'panel privacidad' }, h('h2', {}, icono('candado'), 'Personal'),
      h('p', { class: 'suave', text: dueno ? 'Este cliente lo ves solo vos y el administrador del panel.' : `Es un cliente personal de ${nombreDueno}. Lo ves porque sos administrador del panel.` }),
      dueno ? h('div', { class: 'acciones izq' }, h('button', { class: 'btn sec mini', onclick: () => cambiarTipo('compartido') }, icono('clientes'), 'Convertir en compartido')) : null);
  }
  const lista = h('ul', { class: 'lista integrantes' }, integrantes.map((m) => {
    const esDueno = m.rol === 'dueno', soyYo = m.usuario_id === yo.id;
    return h('li', {},
      avatarPerfil(m, 'mini'),
      h('div', { class: 'cuerpo' }, h('p', {}, h('strong', { text: m.nombre + (soyYo ? ' (vos)' : '') })),
        h('p', { class: 'chico suave', text: [m.usuario ? '@' + m.usuario : null, esDueno ? 'Dueño' : 'Integrante'].filter(Boolean).join(' · ') })),
      !esDueno && (dueno || esAdmin()) && !soyYo ? h('button', { class: 'btn peligro mini', text: 'Sacar', 'aria-label': 'Sacar a ' + m.nombre, onclick: async () => {
        if (!await confirmar('¿Sacar a ' + m.nombre + '?', 'Deja de ver este cliente en el momento. Lo que cargó queda en la ficha.', 'Sí, sacar')) return;
        await intentar(() => datos.quitarIntegrante(c.id, m.usuario_id), 'Integrante sacado.'); recargar();
      } }) : null);
  }));
  let sumar = null;
  if (dueno || esAdmin()) {
    // Solo amigos de la Red. El admin además puede escribir un @usuario o mail.
    const quien = esAdmin()
      ? inp('buscado', '', { placeholder: 'Elegí un amigo o escribí @usuario o mail', autocapitalize: 'none', spellcheck: 'false', list: 'amigos-sumar', 'aria-label': 'A quién sumar' })
      : sel('buscado', [['', amigosParaSumar.length ? 'Elegí a un amigo' : 'No tenés amigos para sumar'], ...amigosParaSumar.map((x) => ['@' + x.usuario, x.nombre + ' (@' + x.usuario + ')'])], '', { 'aria-label': 'Amigo para sumar', disabled: !amigosParaSumar.length });
    const opciones = esAdmin() ? h('datalist', { id: 'amigos-sumar' }, amigosParaSumar.map((x) => h('option', { value: '@' + x.usuario, text: x.nombre }))) : null;
    sumar = h('form', { class: 'sumar-integrante' }, quien, opciones, h('button', { class: 'btn mini', type: 'submit' }, icono('mas'), 'Sumar'));
    sumar.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      if (!quien.value.trim()) return quien.focus();
      const r = await intentar(() => datos.agregarIntegrante(c.id, quien.value.trim())).catch(() => null);
      if (r) { aviso(r.nombre + ' ahora es integrante.'); recargar(); }
    });
  }
  return h('section', { class: 'panel privacidad' }, h('h2', {}, icono('clientes'), 'Compartido'),
    h('p', { class: 'suave chico', text: 'Lo ven y lo trabajan sus integrantes y el administrador del panel. Nadie más.' }),
    lista, sumar,
    sumar ? h('p', { class: 'chico suave' }, 'Solo podés sumar a tus amigos de la ', h('a', { href: '#/red', text: 'Red' }), '. Si todavía no lo son, pedile su código de amigo.') : null,
    h('div', { class: 'acciones izq' },
      dueno ? h('button', { class: 'btn peligro mini', onclick: () => cambiarTipo('personal') }, 'Volver a personal') : null,
      !dueno && soyIntegrante(c) ? h('button', { class: 'btn peligro mini', onclick: async () => {
        if (!await confirmar('¿Salir de ' + c.nombre + '?', 'Dejás de verlo en el momento. Para volver, el dueño te tiene que sumar de nuevo.', 'Sí, salir')) return;
        await intentar(() => datos.quitarIntegrante(c.id, yo.id), 'Saliste del cliente.');
        location.hash = '#/clientes';
      } }, 'Salir de este cliente') : null));
}

// ------------------------------------------------------------------
// Trabajo en grupo (clientes compartidos): tareas, feed y aporte semanal
// ------------------------------------------------------------------
// Importancia = puntos. Los puntos son de quien completa la tarea, en la semana
// (lunes a domingo) en que la completó. La base pone quién y cuándo.
const IMPORTANCIA = [[1, 'Baja'], [2, 'Media'], [3, 'Alta'], [5, 'Crítica']];
const nombreImportancia = (n) => (IMPORTANCIA.find((x) => x[0] === Number(n)) || [n, ''])[1];
// Colores por integrante (validados para daltonismo). Siguen a la
// persona por su orden de entrada al cliente, nunca por el puesto en el ranking.
// Cada estilo define sus 4 colores en temas.css (--int-1 a --int-4), validados contra su fondo.
const COLORES_INTEGRANTES = ['var(--int-1)', 'var(--int-2)', 'var(--int-3)', 'var(--int-4)'];
const COLOR_OTROS = 'var(--int-otros)';
function inicioSemana(d = new Date()) {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
  return x;
}
const sumarDias = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const fechaCorta = (d) => `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
function haceCuanto(iso) {
  const min = Math.round((Date.now() - new Date(iso)) / 60000);
  if (min < 1) return 'recién';
  if (min < 60) return `hace ${min} min`;
  if (min < 24 * 60) return `hace ${Math.round(min / 60)} h`;
  if (min < 7 * 24 * 60) { const d = Math.round(min / 1440); return d === 1 ? 'ayer' : `hace ${d} días`; }
  return fechaLinda(iso);
}
const chipImportancia = (n, prefijo = '') => h('span', { class: 'chip imp imp-' + n, text: `${prefijo}${nombreImportancia(n)} · ${n} ${Number(n) === 1 ? 'pt' : 'pts'}` });

function formTarea(c, integrantes, t = {}) {
  const hecha = t.estado === 'hecha';
  const opcionesAsignar = [['', 'Sin asignar (la toma quien pueda)'], ...integrantes.map((m) => [m.usuario_id, m.nombre + (m.usuario_id === yo.id ? ' (vos)' : '')])];
  const cuerpo = h('div', { class: 'grilla-form' },
    campo('Qué hay que hacer *', inp('titulo', t.titulo, { required: true, maxlength: 200, placeholder: 'Ej: Diseñar el logo en 3 versiones' }), 'entera'),
    campo('Detalle', area('detalle', t.detalle, { rows: 2, maxlength: 2000, placeholder: 'Opcional: links, criterios, a quién preguntar…' }), 'entera'),
    h('div', { class: 'campo entera' }, h('span', { class: 'suave chico', text: 'Importancia (son los puntos que suma al completarla)' }),
      segmento('importancia', IMPORTANCIA.map(([v, n]) => [v, `${n} · ${v}`]), t.importancia || 2, 'importancia')),
    campo('Asignada a', sel('asignada_a', opcionesAsignar, t.asignada_a || '')),
    campo('Para cuándo', inp('vence', t.vence, { type: 'date' })),
    hecha ? h('p', { class: 'chico suave entera', text: 'Ya está hecha: la importancia y la asignación no se cambian, para no mover puntos ya ganados.' }) : null);
  if (hecha) cuerpo.querySelectorAll('[name=importancia], [name=asignada_a]').forEach((x) => { x.disabled = true; });
  return dialogo({
    titulo: t.id ? 'Editar tarea' : 'Nueva tarea en ' + c.nombre, cuerpo,
    alGuardar: async (fd) => {
      const fila = { titulo: String(fd.get('titulo') || '').trim(), detalle: String(fd.get('detalle') || '').trim() || null, vence: fd.get('vence') || null };
      if (!fila.titulo) throw new Error('Escribí qué hay que hacer.');
      if (!hecha) { fila.importancia = Number(fd.get('importancia') || 2); fila.asignada_a = fd.get('asignada_a') || null; }
      if (t.id) fila.id = t.id; else fila.cliente_id = c.id;
      await datos.guardarTarea(fila);
      aviso(t.id ? 'Tarea guardada.' : 'Tarea creada.');
    },
  });
}

// Barra de aporte: puntos por integrante en una semana.
function panelAporte(tareas, integrantes) {
  const colorDe = new Map(integrantes.map((m, i) => [m.usuario_id, i < COLORES_INTEGRANTES.length ? COLORES_INTEGRANTES[i] : COLOR_OTROS]));
  const nombreDe = (id) => integrantes.find((m) => m.usuario_id === id)?.nombre || 'Ex integrante';
  let inicio = inicioSemana();
  const cont = h('div', { class: 'aporte-cuerpo' });
  const titulo = h('strong', { class: 'semana' });
  const sig = h('button', { class: 'btn sec mini btn-icono', 'aria-label': 'Semana siguiente', onclick: () => { inicio = sumarDias(inicio, 7); pintar(); } }, icono('der'));
  function pintar() {
    const fin = sumarDias(inicio, 7);
    const esEsta = +inicio === +inicioSemana();
    titulo.textContent = (esEsta ? 'Esta semana' : 'Semana') + ` · ${fechaCorta(inicio)} al ${fechaCorta(sumarDias(fin, -1))}`;
    sig.disabled = esEsta;
    const porPersona = new Map();
    for (const t of tareas) {
      if (t.estado !== 'hecha' || !t.completada_en) continue;
      const d = new Date(t.completada_en);
      if (d < inicio || d >= fin) continue;
      const x = porPersona.get(t.completada_por) || { id: t.completada_por, puntos: 0, tareas: 0 };
      x.puntos += Number(t.importancia); x.tareas += 1;
      porPersona.set(t.completada_por, x);
    }
    // Todos los integrantes aparecen (también con 0), en su orden fijo; después los ex integrantes.
    const filas = [...integrantes.map((m) => porPersona.get(m.usuario_id) || { id: m.usuario_id, puntos: 0, tareas: 0 }),
      ...[...porPersona.values()].filter((x) => !colorDe.has(x.id))];
    const total = filas.reduce((s, x) => s + x.puntos, 0);
    const pct = (x) => (total ? Math.round(x.puntos / total * 100) : 0);
    if (!total) {
      poner(cont, h('div', { class: 'barra-aporte vacia' }), h('p', { class: 'suave chico', text: esEsta ? 'Todavía nadie completó tareas esta semana.' : 'Esa semana no se completaron tareas.' }));
      return;
    }
    const max = Math.max(...filas.map((x) => x.puntos));
    const lideres = filas.filter((x) => x.puntos === max);
    const titular = lideres.length > 1
      ? `Empate: ${lideres.map((x) => nombreDe(x.id)).join(' y ')} con ${max} pts cada uno`
      : `${esEsta ? 'Va aportando más' : 'Aportó más'}: ${nombreDe(lideres[0].id)} · ${max} pts (${pct(lideres[0])}%)`;
    const tip = h('div', { class: 'tip-aporte', role: 'tooltip', hidden: true });
    const barra = h('div', { class: 'barra-aporte', role: 'img', 'aria-label': filas.filter((x) => x.puntos).map((x) => `${nombreDe(x.id)} ${x.puntos} pts`).join(', ') },
      filas.filter((x) => x.puntos).map((x) => {
        // Estilos por CSSOM (la política de seguridad no deja usar el atributo style).
        const seg = h('span', { class: 'seg', tabindex: 0 });
        seg.style.flexGrow = String(x.puntos); seg.style.background = colorDe.get(x.id) || COLOR_OTROS;
        const mostrar = () => { tip.textContent = `${nombreDe(x.id)}: ${x.puntos} pts · ${x.tareas} ${x.tareas === 1 ? 'tarea' : 'tareas'} · ${pct(x)}%`; tip.hidden = false; tip.style.left = (seg.offsetLeft + seg.offsetWidth / 2) + 'px'; };
        seg.addEventListener('pointerenter', mostrar); seg.addEventListener('focus', mostrar);
        seg.addEventListener('pointerleave', () => { tip.hidden = true; }); seg.addEventListener('blur', () => { tip.hidden = true; });
        return seg;
      }));
    const muestra = (id) => { const i = h('i'); i.style.background = colorDe.get(id) || COLOR_OTROS; return i; };
    const leyenda = h('ul', { class: 'leyenda-aporte' }, filas.map((x) => h('li', {},
      muestra(x.id),
      h('span', { class: 'quien', text: nombreDe(x.id) + (x.id === yo.id ? ' (vos)' : '') }),
      h('span', { class: 'mono', text: `${x.puntos} pts` }),
      h('span', { class: 'suave chico', text: `${x.tareas} ${x.tareas === 1 ? 'tarea' : 'tareas'} · ${pct(x)}%` }))));
    poner(cont, h('p', { class: 'titular-aporte', text: titular }), h('div', { class: 'barra-env' }, barra, tip), leyenda);
  }
  pintar();
  return h('section', { class: 'panel aporte' },
    h('h2', {}, 'Aporte de la semana',
      h('span', { class: 'mes-nav' },
        h('button', { class: 'btn sec mini btn-icono', 'aria-label': 'Semana anterior', onclick: () => { inicio = sumarDias(inicio, -7); pintar(); } }, icono('izq')),
        titulo, sig)),
    cont,
    h('p', { class: 'chico suave bloque', text: 'Cada tarea completada suma su importancia (Baja 1, Media 2, Alta 3, Crítica 5) a quien la completó. La semana va de lunes a domingo.' }));
}

function panelTareas(c, integrantes, tareas, recargar) {
  const nombreDe = (id) => integrantes.find((m) => m.usuario_id === id)?.nombre || 'Ex integrante';
  const perfilDe = (id) => integrantes.find((m) => m.usuario_id === id) || { nombre: '?' };
  let filtro = sessionStorage.getItem('vy-filtro-tareas') || 'pendientes';
  const lista = h('ul', { class: 'lista tareas' });
  const pend = tareas.filter((t) => t.estado === 'pendiente');
  const seg = segmento('filtro-tareas', [['pendientes', `Pendientes (${pend.length})`], ['mias', `Mías (${pend.filter((t) => t.asignada_a === yo.id).length})`], ['hechas', 'Hechas']], filtro);
  seg.addEventListener('change', (ev) => { filtro = ev.target.value; sessionStorage.setItem('vy-filtro-tareas', filtro); pintar(); });
  const hoy = hoyISO();
  function fila(t) {
    const hecha = t.estado === 'hecha';
    const puedeCompletar = !hecha && (!t.asignada_a || t.asignada_a === yo.id);
    const puedeReabrir = hecha && (t.completada_por === yo.id || soyDueno(c) || esAdmin());
    const puedeBorrar = (t.creado_por === yo.id && !hecha) || soyDueno(c) || esAdmin();
    const vencida = !hecha && t.vence && t.vence < hoy;
    const check = h('button', { class: 'check-tarea' + (hecha ? ' hecha' : ''), type: 'button', disabled: !puedeCompletar && !hecha,
      'aria-label': hecha ? 'Hecha' : puedeCompletar ? 'Marcar como hecha: ' + t.titulo : 'Asignada a ' + nombreDe(t.asignada_a),
      title: hecha ? 'Hecha' : puedeCompletar ? 'Marcar como hecha' : 'La completa ' + nombreDe(t.asignada_a),
      onclick: hecha ? null : async () => { await intentar(() => datos.completarTarea(t.id), `¡Hecha! +${t.importancia} ${t.importancia === 1 ? 'punto' : 'puntos'}`).catch(() => {}); recargar(); } }, icono('check'));
    return h('li', { class: hecha ? 'hecha' : '' }, check,
      h('div', { class: 'cuerpo' },
        h('p', {}, h('strong', { text: t.titulo })),
        t.detalle ? h('p', { class: 'chico suave texto-largo', text: t.detalle }) : null,
        h('p', { class: 'chico meta-tarea' }, chipImportancia(t.importancia), ' ',
          hecha
            ? h('span', { class: 'suave', text: `Hecha por ${nombreDe(t.completada_por)} · ${fechaLinda(t.completada_en)}` })
            : t.asignada_a
              ? h('span', { class: 'asignada' }, avatarPerfil(perfilDe(t.asignada_a), 'micro'), nombreDe(t.asignada_a) + (t.asignada_a === yo.id ? ' (vos)' : ''))
              : h('span', { class: 'suave', text: 'Sin asignar' }),
          !hecha && t.vence ? h('span', { class: vencida ? 'debe' : 'suave', text: ' · ' + (vencida ? 'venció ' : 'para el ') + fechaLinda(t.vence) }) : null)),
      h('div', { class: 'acciones-li' },
        h('button', { class: 'btn sec mini btn-icono', 'aria-label': 'Editar ' + t.titulo, title: 'Editar', onclick: async () => { if (await formTarea(c, integrantes, t)) recargar(); } }, icono('editar')),
        puedeReabrir ? h('button', { class: 'btn sec mini', text: 'Reabrir', onclick: async () => {
          if (!await confirmar('¿Reabrir "' + t.titulo + '"?', `Vuelve a pendiente y ${nombreDe(t.completada_por)} pierde los ${t.importancia} pts de esa semana.`, 'Sí, reabrir')) return;
          await intentar(() => datos.reabrirTarea(t.id), 'Tarea reabierta.').catch(() => {}); recargar();
        } }) : null,
        puedeBorrar ? h('button', { class: 'btn peligro mini btn-icono', 'aria-label': 'Borrar ' + t.titulo, title: 'Borrar', onclick: async () => {
          if (!await confirmar('¿Borrar "' + t.titulo + '"?', hecha ? `Ya está hecha: ${nombreDe(t.completada_por)} pierde sus ${t.importancia} pts. No se puede deshacer.` : 'No se puede deshacer.')) return;
          await intentar(() => datos.borrarTarea(t.id), 'Tarea borrada.').catch(() => {}); recargar();
        } }, icono('borrar')) : null));
  }
  function pintar() {
    const orden = (a, b) => (b.importancia - a.importancia) || String(a.vence || '9999').localeCompare(String(b.vence || '9999'));
    const l = filtro === 'hechas' ? tareas.filter((t) => t.estado === 'hecha').sort((a, b) => String(b.completada_en).localeCompare(String(a.completada_en)))
      : filtro === 'mias' ? pend.filter((t) => t.asignada_a === yo.id).sort(orden) : [...pend].sort(orden);
    poner(lista, l.length ? l.map(fila) : h('li', { class: 'vacio-li' }, h('p', { class: 'suave', text:
      filtro === 'hechas' ? 'Todavía no hay tareas hechas.' : filtro === 'mias' ? 'No tenés tareas pendientes en este cliente.' : 'No hay tareas pendientes. Creá una con "+ Tarea".' })));
  }
  pintar();
  return h('section', { class: 'panel' },
    h('h2', {}, 'Tareas', h('button', { class: 'btn mini', onclick: async () => { if (await formTarea(c, integrantes)) recargar(); } }, icono('mas'), 'Tarea')),
    seg, lista);
}

function panelFeed(feed, integrantes) {
  const nombreDe = (id) => (id ? integrantes.find((m) => m.usuario_id === id)?.nombre || 'Ex integrante' : 'Alguien');
  const perfilDe = (id) => integrantes.find((m) => m.usuario_id === id) || { nombre: nombreDe(id) };
  const q = (t) => `«${t}»`;
  const texto = (f) => {
    const A = nombreDe(f.autor), O = nombreDe(f.otro);
    switch (f.tipo) {
      case 'tarea_creada': return `${A} creó ${q(f.texto)}` + (f.otro ? ` y se la asignó a ${O}` : '');
      case 'tarea_asignada': return `${A} le asignó ${q(f.texto)} a ${O}`;
      case 'tarea_hecha': return `${A} completó ${q(f.texto)}`;
      case 'tarea_reabierta': return `${A} reabrió ${q(f.texto)}`;
      case 'novedad': return `${A} anotó en el historial:`;
      case 'integrante_entro': return `${A} sumó a ${O}`;
      case 'integrante_salio': return f.autor === f.otro ? `${O} salió del cliente` : `${A} sacó a ${O}`;
      default: return f.texto || '';
    }
  };
  return h('section', { class: 'panel' }, h('h2', { text: 'Feed' }),
    feed.length ? h('ul', { class: 'feed' }, feed.map((f) => h('li', { class: 'feed-' + f.tipo },
      avatarPerfil(perfilDe(f.autor), 'mini'),
      h('div', { class: 'cuerpo' },
        h('p', {}, texto(f), f.tipo === 'tarea_hecha' && f.puntos ? [' ', h('span', { class: 'chip puntos', text: `+${f.puntos}` })] : null),
        f.tipo === 'novedad' && f.texto ? h('p', { class: 'cita texto-largo', text: f.texto }) : null,
        h('p', { class: 'chico suave', text: haceCuanto(f.creado_en) }))))) :
      h('p', { class: 'suave', text: 'Acá van a aparecer las tareas que se crean y se completan, las novedades y quién entra o sale.' }));
}

// Tareas pendientes asignadas a mí, en todos los clientes (arriba de la lista de clientes).
function panelMisTareas(mias) {
  if (!mias.length) return null;
  const hoy = hoyISO();
  return h('section', { class: 'panel mis-tareas' },
    h('h2', { text: `Tus tareas pendientes (${mias.length})` }),
    h('ul', { class: 'lista tareas' }, mias.map((t) => h('li', {},
      h('button', { class: 'check-tarea', type: 'button', 'aria-label': 'Marcar como hecha: ' + t.titulo, title: 'Marcar como hecha',
        onclick: async () => { await intentar(() => datos.completarTarea(t.id), `¡Hecha! +${t.importancia} ${t.importancia === 1 ? 'punto' : 'puntos'}`).catch(() => {}); ruta(); } }, icono('check')),
      h('div', { class: 'cuerpo' },
        h('p', {}, h('strong', { text: t.titulo })),
        h('p', { class: 'chico meta-tarea' }, chipImportancia(t.importancia), ' ',
          h('a', { href: '#/cliente/' + encodeURIComponent(t.cliente_id), text: t.clientes?.nombre || 'Cliente' }),
          t.vence ? h('span', { class: t.vence < hoy ? 'debe' : 'suave', text: ' · ' + (t.vence < hoy ? 'venció ' : 'para el ') + fechaLinda(t.vence) }) : null))))));
}

function formAcuerdo(c, a = {}) {
  return dialogo({
    titulo: a.id ? 'Editar trato' : 'Nuevo trato con ' + c.nombre,
    cuerpo: h('div', { class: 'grilla-form' },
      campo('Concepto *', inp('concepto', a.concepto, { required: true, placeholder: 'Ej: Web institucional' }), 'entera'),
      campo('Tipo', sel('tipo', Object.entries(TIPO_ACUERDO), a.tipo || 'proyecto')),
      campo('Monto total (o por mes) *', inp('monto', a.monto, { type: 'number', min: 0, step: '0.01', inputmode: 'decimal', required: true })),
      campo('Moneda', sel('moneda', ['ARS', 'USD'], a.moneda || 'ARS')),
      campo('Fecha del acuerdo', inp('fecha', a.fecha || hoyISO(), { type: 'date' })),
      campo('Estado', sel('estado', [['vigente', 'Vigente'], ['terminado', 'Terminado'], ['cancelado', 'Cancelado']], a.estado || 'vigente')),
      campo('Condiciones', area('condiciones', a.condiciones, { placeholder: 'Ej: 50% de seña y 50% contra entrega. Cobro del 1 al 10.' }), 'entera')),
    alGuardar: async (fd) => {
      const monto = Number(fd.get('monto'));
      if (!(monto >= 0)) throw new Error('El monto tiene que ser un número.');
      await datos.guardarAcuerdo({ ...(a.id ? { id: a.id } : { cliente_id: c.id }), concepto: String(fd.get('concepto')).trim(), tipo: fd.get('tipo'), monto, moneda: fd.get('moneda'), fecha: fd.get('fecha') || hoyISO(), estado: fd.get('estado'), condiciones: String(fd.get('condiciones')).trim() || null });
      aviso('Trato guardado.');
    },
  });
}

// ------------------------------------------------------------------
// Finanzas: carga de ingresos y gastos (únicos, mensuales o anuales)
// ------------------------------------------------------------------
// Un movimiento mensual se carga una vez y cuenta todos los meses desde su fecha
// hasta la baja (fecha_fin). Uno anual cuenta una vez por año, en el mes de su fecha.
const mesDe = (iso) => String(iso).slice(0, 7);
function cuentaEnMes(m, pref) {
  const ini = mesDe(m.fecha);
  if (pref < ini) return false;
  if (m.fecha_fin && pref > mesDe(m.fecha_fin)) return false;
  const f = m.frecuencia || 'unico';
  if (f === 'mensual') return true;
  if (f === 'anual') return pref.slice(5) === ini.slice(5);
  return pref === ini;
}
// Activo = se va a seguir cobrando el mes que viene (sin baja, o con baja en un mes futuro).
const activoHoy = (m) => !m.fecha_fin || mesDe(m.fecha_fin) > mesDe(hoyISO());
const nombreFrecuencia = (f) => (FRECUENCIAS.find((x) => x[0] === f) || FRECUENCIAS[0])[1];
const tituloMov = (m) => m.descripcion || m.categoria;
function sumarMes(movs, pref, filtro = () => true) { return sumar(movs.filter((m) => filtro(m) && cuentaEnMes(m, pref))); }
function prefMes(anio, mes) { return `${anio}-${String(mes).padStart(2, '0')}`; }
function moverMes(pref, delta) { const [a, m] = pref.split('-').map(Number); const d = new Date(a, m - 1 + delta, 1); return prefMes(d.getFullYear(), d.getMonth() + 1); }
function nombreMes(pref) { const [a, m] = pref.split('-').map(Number); return MESES_LARGOS[m - 1] + ' ' + a; }

async function formMovimiento(m = {}, { cliente, acuerdos } = {}) {
  const esPagoCliente = !!cliente;
  const tipoInicial = esPagoCliente ? 'ingreso' : (m.tipo || 'gasto');
  const contDestino = h('div', { class: 'entera' });
  const ayudaFecha = h('span');
  const notaRecurrente = h('p', { class: 'chico suave entera' });
  const tipoSeg = esPagoCliente ? h('input', { type: 'hidden', name: 'tipo', value: 'ingreso' }) : segmento('tipo', [['ingreso', 'Ingreso'], ['gasto', 'Gasto']], tipoInicial, 'ingreso-gasto');
  const freqSeg = segmento('frecuencia', FRECUENCIAS, m.frecuencia || 'unico');
  const leer = (n, form) => form.querySelector(`[name="${n}"]:checked`)?.value || form.querySelector(`[name="${n}"]`)?.value;

  // Opciones extra: cliente, trato y medio de pago
  let clienteSel = null, acuerdoSel = null;
  if (esPagoCliente) {
    if (acuerdos?.length) acuerdoSel = sel('acuerdo_id', [['', 'Sin trato asociado'], ...acuerdos.filter((a) => a.estado !== 'cancelado').map((a) => [a.id, a.concepto + ' (' + a.moneda + ')'])], m.acuerdo_id || (acuerdos.find((a) => a.estado === 'vigente')?.id ?? ''));
  } else {
    const cl = (await datos.listarClientes()).filter((x) => esMio(x) || x.id === m.cliente_id);
    clienteSel = sel('cliente_id', [['', 'Ninguno'], ...cl.map((x) => [x.id, x.nombre])], m.cliente_id || '');
  }
  const extras = h('details', { class: 'entera' }, h('summary', { class: 'chico', text: 'Más opciones (cliente, medio de pago)' }),
    h('div', { class: 'grilla-form bloque' },
      clienteSel ? campo('Cliente (si corresponde)', clienteSel) : null,
      acuerdoSel ? campo('Corresponde al trato', acuerdoSel) : null,
      campo('Medio de pago', inp('medio_pago', m.medio_pago, { placeholder: 'Transferencia, efectivo, Mercado Pago…' }))));
  if (esPagoCliente) extras.open = true;

  const cuerpo = h('div', { class: 'grilla-form' },
    esPagoCliente ? tipoSeg : h('div', { class: 'entera' }, tipoSeg),
    campo('Título *', inp('descripcion', m.descripcion, { required: true, maxlength: 120, placeholder: 'Ej: Claude Pro, Dominio vectyo.com, Seña web' }), 'entera'),
    campo('Monto *', inp('monto', m.monto, { class: 'grande', type: 'number', min: '0.01', step: '0.01', inputmode: 'decimal', required: true, placeholder: '0' })),
    h('div', { class: 'campo' }, h('span', { class: 'suave chico', text: 'Moneda' }), segmento('moneda', [['ARS', 'Pesos'], ['USD', 'Dólares']], m.moneda || 'ARS')),
    esPagoCliente ? h('input', { type: 'hidden', name: 'frecuencia', value: 'unico' }) : h('div', { class: 'entera campo' }, h('span', { class: 'suave chico', text: '¿Cada cuánto?' }), freqSeg),
    notaRecurrente,
    contDestino,
    campo(ayudaFecha, inp('fecha', m.fecha || hoyISO(), { type: 'date', required: true })),
    extras);

  const actualizar = () => {
    const form = cuerpo;
    const tipo = leer('tipo', form) || tipoInicial;
    const freq = leer('frecuencia', form) || 'unico';
    const opciones = tipo === 'gasto' ? CAT_GASTO : CAT_INGRESO;
    const actual = contDestino.querySelector('[name="categoria"]:checked')?.value || m.categoria;
    const lista = actual && !opciones.includes(actual) && (m.tipo || tipoInicial) === tipo ? [...opciones, actual] : opciones;
    poner(contDestino, h('span', { class: 'suave chico campo', text: tipo === 'gasto' ? 'Destino del gasto *' : 'Tipo de ingreso *' }),
      chipsRadio('categoria', lista, lista.includes(actual) ? actual : ''));
    ayudaFecha.textContent = freq === 'mensual' ? 'Desde (primer mes)' : freq === 'anual' ? 'Fecha del pago anual' : 'Fecha';
    notaRecurrente.textContent = freq === 'mensual' ? 'Se cuenta solo todos los meses, hasta que le des de baja. No hace falta volver a cargarlo.'
      : freq === 'anual' ? 'Se cuenta una vez por año, en el mes de esta fecha, hasta que le des de baja.' : '';
    notaRecurrente.hidden = freq === 'unico';
  };
  cuerpo.addEventListener('change', (ev) => { if (['tipo', 'frecuencia'].includes(ev.target.name)) actualizar(); });
  if (acuerdoSel) acuerdoSel.addEventListener('change', () => { const a = acuerdos.find((x) => x.id === acuerdoSel.value); if (a) { const r = cuerpo.querySelector(`[name="moneda"][value="${a.moneda}"]`); if (r) r.checked = true; } });
  actualizar();

  return dialogo({
    titulo: m.id ? 'Editar movimiento' : esPagoCliente ? 'Pago de ' + cliente.nombre : '¿Qué cargamos?',
    cuerpo,
    alGuardar: async (fd) => {
      const monto = Number(fd.get('monto'));
      if (!(monto > 0)) throw new Error('Poné un monto mayor a cero.');
      const categoria = fd.get('categoria');
      if (!categoria) throw new Error('Elegí ' + (fd.get('tipo') === 'gasto' ? 'el destino del gasto.' : 'el tipo de ingreso.'));
      const fila = {
        tipo: fd.get('tipo'), descripcion: String(fd.get('descripcion') || '').trim() || null, monto,
        moneda: fd.get('moneda') || 'ARS', frecuencia: fd.get('frecuencia') || 'unico', categoria,
        fecha: fd.get('fecha') || hoyISO(), medio_pago: String(fd.get('medio_pago') || '').trim() || null,
        cliente_id: esPagoCliente ? cliente.id : (fd.get('cliente_id') || null),
        acuerdo_id: esPagoCliente ? (fd.get('acuerdo_id') || null) : (fd.get('cliente_id') && fd.get('cliente_id') === m.cliente_id ? m.acuerdo_id || null : null),
      };
      if (m.id) fila.id = m.id;
      await datos.guardarMovimiento(fila);
      aviso(fila.tipo === 'ingreso' ? 'Ingreso guardado' : 'Gasto guardado');
    },
  });
}

async function darDeBaja(m) {
  const fin = hoyISO() < m.fecha ? m.fecha : hoyISO();
  const ok = await dialogo({
    titulo: 'Dar de baja "' + tituloMov(m) + '"',
    cuerpo: h('p', { class: 'suave', text: `Se sigue contando en ${nombreMes(mesDe(fin))} y deja de contarse desde el mes que viene. Los meses anteriores no cambian.` }),
    textoGuardar: 'Dar de baja',
    peligro: true,
    alGuardar: () => datos.guardarMovimiento({ id: m.id, fecha_fin: fin }),
  });
  if (ok) { aviso('Dado de baja'); ruta(); }
}

function filaMovimiento(m, nombres, { pref } = {}) {
  const puedeEditar = esAdmin() || m.dueno_id === yo.id;
  const recurrente = (m.frecuencia || 'unico') !== 'unico';
  return h('li', {},
    h('span', { class: 'icono-mov ' + m.tipo }, icono(m.tipo)),
    h('div', { class: 'cuerpo' },
      h('p', {}, h('strong', { text: tituloMov(m) })),
      h('p', { class: 'chico suave' },
        h('span', { class: 'chip', text: m.categoria }), ' ',
        recurrente ? h('span', { class: 'chip ' + m.frecuencia, text: nombreFrecuencia(m.frecuencia) + (m.fecha_fin ? ' · baja ' + fechaLinda(m.fecha_fin) : '') }) : null, ' ',
        m.cliente_id && nombres[m.cliente_id] ? nombres[m.cliente_id] + ' · ' : '',
        recurrente ? 'desde ' + fechaLinda(m.fecha) : fechaLinda(m.fecha))),
    h('span', { class: 'monto ' + (m.tipo === 'ingreso' ? 'pos' : 'neg'), text: (m.tipo === 'ingreso' ? '+ ' : '− ') + plata(m.monto, m.moneda) }),
    puedeEditar ? h('button', { class: 'btn sec mini btn-icono', 'aria-label': 'Editar ' + tituloMov(m), title: 'Editar', onclick: async () => { if (await formMovimiento(m)) ruta(); } }, icono('editar')) : null,
    recurrente && activoHoy(m) && puedeEditar ? h('button', { class: 'btn sec mini', onclick: () => darDeBaja(m) }, 'Dar de baja') : null,
    puedeEditar ? h('button', { class: 'btn peligro mini btn-icono', 'aria-label': 'Borrar ' + tituloMov(m), title: 'Borrar', onclick: async () => {
      if (!await confirmar('¿Borrar "' + tituloMov(m) + '"?', recurrente ? 'Se borra de todos los meses, también de los pasados. Si solo dejó de pagarse, usá "Dar de baja".' : `${plata(m.monto, m.moneda)} del ${fechaLinda(m.fecha)}. No se puede deshacer.`)) return;
      await intentar(() => datos.borrarMovimiento(m.id), 'Borrado'); ruta();
    } }, icono('borrar')) : null);
}

// ------------------------------------------------------------------
// Work Now: agenda personal (calendario) y checklist de cosas chicas.
// Solo las ve su dueño. En el calendario también aparecen, para mirar,
// las tareas de clientes asignadas a mí con fecha y la próxima acción de mis clientes.
// ------------------------------------------------------------------
const DIAS_CORTOS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
const DIAS_LARGOS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const isoDe = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const fechaDe = (iso) => { const [a, m, d] = iso.split('-').map(Number); return new Date(a, m - 1, d); };
const diaLargo = (iso) => { const d = fechaDe(iso); return `${DIAS_LARGOS[d.getDay()]} ${d.getDate()} de ${MESES_LARGOS[d.getMonth()]}`; };
const horaCorta = (t) => (t ? String(t).slice(0, 5) : '');

function formEvento(ev = {}) {
  return dialogo({
    titulo: ev.id ? 'Editar en la agenda' : 'Agregar a la agenda',
    cuerpo: h('div', { class: 'grilla-form' },
      campo('Qué *', inp('titulo', ev.titulo, { required: true, maxlength: 200, placeholder: 'Ej: Llamada con Marta' }), 'entera'),
      campo('Día *', inp('fecha', ev.fecha || hoyISO(), { type: 'date', required: true })),
      campo('Hora', inp('hora', horaCorta(ev.hora), { type: 'time' })),
      campo('Nota', area('nota', ev.nota, { rows: 3, maxlength: 1000, placeholder: 'Opcional' }), 'entera')),
    alGuardar: (fd) => datos.guardarAgenda({
      ...(ev.id ? { id: ev.id } : { tipo: 'evento' }),
      titulo: fd.get('titulo').trim(), fecha: fd.get('fecha'), hora: fd.get('hora') || null, nota: fd.get('nota').trim() || null,
    }),
  });
}

// ------------------------------------------------------------------
// Tareas designadas al equipo (SQL 19): el admin las da; cada destinatario
// responde, adjunta y marca su parte. Se ven en Work Now.
// ------------------------------------------------------------------
const ESTADOS_TD = { pendiente: 'Pendiente', en_curso: 'En curso', en_revision: 'Para revisar', cambios: 'Con cambios', terminada: 'Terminada' };
const pesoLindo = (b) => (b < 1048576 ? Math.max(1, Math.round(b / 1024)) + ' KB' : (b / 1048576).toFixed(1).replace('.', ',') + ' MB');
const chipEstadoTd = (e) => h('span', { class: 'chip td-' + e, text: ESTADOS_TD[e] || e });

// Tarjeta de un enlace con su vista previa (la trae la función "enlace" al cargarlo).
function tarjetaEnlace(e, { quitar, cargando } = {}) {
  const seguro = /^https?:\/\//i.test(e.url || '') ? e.url : null;
  let sitio = e.sitio;
  if (!sitio) { try { sitio = new URL(e.url).hostname.replace(/^www\./, ''); } catch { sitio = ''; } }
  const img = typeof e.imagen === 'string' && e.imagen.startsWith('data:image/') ? h('img', { class: 'enl-img', src: e.imagen, alt: '', loading: 'lazy' })
    : h('span', { class: 'enl-img enl-sin-img', 'aria-hidden': 'true', text: (sitio || '?').slice(0, 1).toUpperCase() });
  const txt = h('span', { class: 'enl-txt' },
    h('span', { class: 'enl-sitio chico suave', text: cargando ? 'Buscando vista previa…' : sitio }),
    h('strong', { class: 'enl-titulo', text: e.titulo || e.url }),
    e.descripcion ? h('span', { class: 'enl-desc chico suave', text: e.descripcion }) : null);
  const tarjeta = seguro && !cargando
    ? h('a', { class: 'enl', href: seguro, target: '_blank', rel: 'noopener noreferrer' }, img, txt)
    : h('div', { class: 'enl' + (cargando ? ' cargando' : '') }, img, txt);
  if (!quitar) return tarjeta;
  return h('div', { class: 'enl-editar' }, tarjeta,
    h('button', { class: 'btn sec mini btn-icono', type: 'button', 'aria-label': 'Quitar enlace', title: 'Quitar enlace', onclick: quitar }, '✕'));
}
const listaEnlaces = (enlaces) => (enlaces?.length ? h('div', { class: 'enl-lista' }, enlaces.map((e) => tarjetaEnlace(e))) : null);

// Editor de enlaces del formulario: pegás un link y aparece la vista previa sola.
function editorEnlaces(iniciales = []) {
  const enlaces = iniciales.map((e) => ({ ...e }));
  const MAX = 6;
  const cont = h('div', { class: 'enl-lista' });
  const entrada = inp('enlace_nuevo', '', { type: 'url', inputmode: 'url', placeholder: 'Pegá un link (web, Drive, YouTube, Instagram…)', autocomplete: 'off' });
  const agregarBtn = h('button', { class: 'btn sec mini', type: 'button' }, icono('mas'), 'Agregar');
  const error = h('p', { class: 'error chico' });
  const pintar = () => {
    poner(cont, enlaces.map((e) => tarjetaEnlace(e, { cargando: e._cargando, quitar: () => { enlaces.splice(enlaces.indexOf(e), 1); pintar(); } })));
    entrada.disabled = agregarBtn.disabled = enlaces.length >= MAX;
  };
  async function agregar() {
    let url = entrada.value.trim();
    error.textContent = '';
    if (!url) return;
    if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
    try { url = new URL(url).href; } catch { error.textContent = 'Ese link no es válido.'; return; }
    if (enlaces.some((e) => e.url === url)) { error.textContent = 'Ese link ya está.'; return; }
    if (enlaces.length >= MAX) { error.textContent = `Hasta ${MAX} enlaces por tarea.`; return; }
    entrada.value = '';
    const e = { url, titulo: '', descripcion: '', imagen: null, sitio: '', _cargando: true };
    enlaces.push(e); pintar();
    try { Object.assign(e, await datos.vistaPreviaEnlace(url)); }
    catch (err) { error.textContent = err.message + ' Se guarda igual, sin vista previa.'; }
    e._cargando = false; pintar();
  }
  entrada.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') { ev.preventDefault(); agregar(); } });
  entrada.addEventListener('paste', () => setTimeout(agregar, 0));
  agregarBtn.onclick = agregar;
  pintar();
  return {
    nodo: h('div', { class: 'campo entera' }, h('span', { text: 'Enlaces' }),
      h('div', { class: 'enl-nuevo' }, entrada, agregarBtn), error, cont),
    valor() {
      if (enlaces.some((e) => e._cargando)) throw new Error('Esperá a que terminen de cargar las vistas previas.');
      return enlaces.map(({ url, titulo, descripcion, imagen, sitio }) => ({ url, titulo: titulo || '', descripcion: descripcion || '', imagen: imagen || null, sitio: sitio || '' }));
    },
  };
}

// Tareas que completó una persona (en su perfil; el admin las ve en el perfil de cada uno).
function panelTareasCompletadas(usuarioId, { titulo = 'Tareas completadas', siVacio } = {}) {
  const seccion = h('section', { class: 'panel', hidden: true });
  (async () => {
    let lista;
    try { lista = await datos.tareasCompletadas(usuarioId); } catch (e) { console.warn(e); return; }
    if (!lista.length && !siVacio) return;
    seccion.hidden = false;
    poner(seccion, h('h2', {}, icono('check'), titulo, h('span', { class: 'chip td-terminada', text: String(lista.length) })),
      lista.length ? h('ul', { class: 'td-lista' }, lista.map((t) => h('li', {},
        h('button', { class: 'td-item', type: 'button', onclick: () => abrirTareaDesignada(t.id) },
          h('span', { class: 'td-item-txt' }, h('strong', { text: t.titulo }),
            h('span', { class: 'suave chico', text: `Terminada ${fechaLinda(String(t.terminado_en).slice(0, 10))}` + ((t.enlaces || []).length ? ` · ${t.enlaces.length} ${t.enlaces.length === 1 ? 'enlace' : 'enlaces'}` : '') })),
          chipEstadoTd('terminada')))))
        : h('p', { class: 'suave chico', text: siVacio }));
  })();
  return seccion;
}

let designadasActivo = null;
function panelTareasDesignadas() {
  const seccion = h('section', { class: 'panel td-panel', hidden: true });
  async function pintar() {
    let lista;
    try { lista = (await datos.listarTareasDesignadas()).filter((t) => t.modo !== 'bolsa'); }
    catch (e) {
      console.warn(e);
      if (!esAdmin()) return;
      seccion.hidden = false;
      poner(seccion, h('h2', { text: 'Tareas para el equipo' }),
        h('p', { class: 'suave chico', text: 'Para usar esto falta correr 19-tareas-designadas.sql en Supabase (ver INSTALACION.md).' }));
      return;
    }
    recordarTitulos(lista);
    if (!esAdmin() && !lista.length) { seccion.hidden = true; return; }
    seccion.hidden = false;
    const abiertas = lista.filter((t) => !t.cerrada), cerradas = lista.filter((t) => t.cerrada);
    const mia = (t) => (t.tarea_destinatarios || []).find((d) => d.usuario_id === yo.id);
    const fila = (t) => {
      const dest = t.tarea_destinatarios || [];
      const listos = dest.filter((d) => d.estado === 'terminada').length;
      const yoD = mia(t);
      const sub = esAdmin()
        ? (t.para_todos ? 'Todo el equipo' : dest.map((d) => d.nombre).join(', ')) + ` · ${listos} de ${dest.length} ${dest.length === 1 ? 'la terminó' : 'la terminaron'}`
        : 'Designado por ' + (t.autor_nombre || 'Luciano');
      return h('li', {},
        h('button', { class: 'td-item' + (t.cerrada ? ' cerrada' : ''), type: 'button', onclick: async () => { await abrirTareaDesignada(t.id); pintar(); } },
          h('span', { class: 'td-item-txt' },
            h('strong', {}, t.titulo, t.prioridad === 'alta' ? h('span', { class: 'chip td-alta', text: 'Prioridad alta' }) : null,
              yoD && !yoD.visto_en ? h('span', { class: 'chip td-nueva', text: 'Nueva' }) : null),
            h('span', { class: 'suave chico', text: sub + (t.vence ? ` · vence ${fechaLinda(t.vence)}` : '')
            + ((t.enlaces || []).length ? ` · ${t.enlaces.length} ${t.enlaces.length === 1 ? 'enlace' : 'enlaces'}` : '') })),
          t.cerrada ? h('span', { class: 'chip', text: 'Cerrada' }) : yoD ? chipEstadoTd(yoD.estado)
            : h('span', { class: 'chip ' + (listos === dest.length && dest.length ? 'td-terminada' : 'td-pendiente'), text: `${listos}/${dest.length}` })));
    };
    const contador = h('span', { class: 'chip', text: String(abiertas.length) });
    const btn = esAdmin() ? h('button', { class: 'btn mini', type: 'button', onclick: async () => { if (await formDesignarTarea()) pintar(); } }, icono('mas'), 'Designar tarea') : null;
    poner(seccion,
      h('h2', {}, esAdmin() ? 'Tareas designadas a alguien' : 'Tareas designadas para vos', contador, btn),
      abiertas.length ? h('ul', { class: 'td-lista' }, abiertas.map(fila))
        : h('p', { class: 'suave chico', text: esAdmin() ? 'No hay tareas designadas abiertas. Para una persona puntual usá "Designar tarea"; para que la tome cualquiera, cargala en la bolsa.' : 'No tenés tareas abiertas.' }),
      cerradas.length ? h('details', { class: 'td-cerradas' }, h('summary', { text: `Cerradas (${cerradas.length})` }), h('ul', { class: 'td-lista' }, cerradas.map(fila))) : null);
  }
  pintar();
  designadasActivo = { nodo: seccion, pintar };
  return seccion;
}

async function formDesignarTarea() {
  let equipo;
  try { equipo = await datos.equipoParaTareas(); } catch (e) { aviso(e.message, true); return null; }
  if (!equipo.length) { aviso('Todavía no hay cuentas con rol "equipo" aprobadas para designarles tareas.', true); return null; }
  const todos = h('input', { type: 'checkbox', name: 'para_todos' });
  const personas = equipo.map((p) => h('label', { class: 'check' }, h('input', { type: 'checkbox', name: 'para', value: p.id }), h('span', { text: p.nombre + (p.usuario ? ` (@${p.usuario})` : '') })));
  todos.addEventListener('change', () => personas.forEach((l) => { const c = l.querySelector('input'); c.checked = todos.checked; c.disabled = todos.checked; }));
  const editor = editorEnlaces();
  const cuerpo = h('div', { class: 'grilla-form' },
    campo('Título *', inp('titulo', '', { required: true, maxlength: 200, placeholder: 'Ej: Subir las 3 historias del cliente Pizzería Roma' }), 'entera'),
    campo('Descripción', area('descripcion', '', { rows: 4, maxlength: 4000, placeholder: 'Qué esperás, pasos, criterios…' }), 'entera'),
    editor.nodo,
    campo('Para cuándo', inp('vence', '', { type: 'date' })),
    h('div', { class: 'campo' }, h('span', { class: 'suave chico', text: 'Prioridad' }), segmento('prioridad', [['normal', 'Normal'], ['alta', 'Alta']], 'normal')),
    h('fieldset', { class: 'campo entera td-para' }, h('legend', { class: 'suave chico', text: 'Para quién *' }),
      h('label', { class: 'check td-todos' }, todos, h('strong', { text: 'Todo el equipo' })), personas));
  return dialogo({
    titulo: 'Designar tarea', cuerpo, textoGuardar: 'Designar',
    alGuardar: async (fd) => {
      const ids = todos.checked ? equipo.map((p) => p.id) : fd.getAll('para').map(String);
      if (!ids.length) throw new Error('Elegí a quién va la tarea, o "Todo el equipo".');
      const t = { titulo: String(fd.get('titulo') || '').trim(), descripcion: String(fd.get('descripcion') || '').trim() || null,
        vence: fd.get('vence') || null, prioridad: fd.get('prioridad') === 'alta' ? 'alta' : 'normal', para_todos: todos.checked };
      if (!t.titulo) throw new Error('Escribí el título de la tarea.');
      const enlaces = editor.valor();
      if (enlaces.length) t.enlaces = enlaces; // sin enlaces no se manda la columna (anda aunque falte el SQL 22)
      await datos.crearTareaDesignada(t, ids);
      aviso(ids.length === 1 ? 'Tarea designada.' : `Tarea designada a ${ids.length} personas.`);
      return true;
    },
  });
}

// Ventana de una tarea: datos, quién la tiene, la conversación y los botones de estado.
let tareaAbierta = null;
function abrirTareaDesignada(id) {
  return new Promise((resolver) => {
    const contenido = h('div', { class: 'contenido td-ventana' });
    const dlg = h('dialog', { class: 'dlg-ancho' }, contenido);
    dlg.addEventListener('close', () => { if (tareaAbierta?.id === id) tareaAbierta = null; dlg.remove(); resolver(); });
    document.body.append(dlg);
    dlg.showModal();
    let t, mensajes = [];
    // Si llega algo en vivo de esta tarea, se recarga (sin pisar lo que la persona está escribiendo).
    tareaAbierta = { id, async recargar() {
      const caja = contenido.querySelector('textarea'), borrador = caja?.value || '';
      if (await cargar().catch(() => false)) { pintar(); const n = contenido.querySelector('textarea'); if (n && borrador) n.value = borrador; }
    } };

    async function cargar() {
      t = (await datos.listarTareasDesignadas()).find((x) => x.id === id);
      if (!t && datos.listarBolsa) t = (await datos.listarBolsa().catch(() => [])).find((x) => x.id === id);
      if (!t) { aviso('Esa tarea ya no existe.', true); dlg.close(); return false; }
      mensajes = await datos.mensajesDeTarea(id);
      return true;
    }
    function burbuja(m) {
      const mio = m.autor_id === yo.id;
      const adj = m.adjunto_path ? h('button', { class: 'td-adjunto', type: 'button', onclick: async () => {
        try { const u = await datos.urlAdjuntoTarea(m.adjunto_path); if (u) window.open(u, '_blank', 'noopener'); }
        catch (e) { aviso(e.message, true); } } }, icono('clip'), h('span', { text: m.adjunto_nombre || 'Archivo' }),
        m.adjunto_tamano ? h('span', { class: 'suave chico', text: pesoLindo(m.adjunto_tamano) }) : null) : null;
      return h('li', { class: 'td-msj' + (mio ? ' mio' : '') },
        h('span', { class: 'td-msj-quien chico suave', text: (mio ? 'Vos' : m.autor_nombre || 'Alguien') + ' · ' + haceCuanto(m.creado_en) }),
        m.texto ? h('p', { class: 'td-msj-texto', text: m.texto }) : null, adj);
    }
    function pintar() {
      const dest = t.tarea_destinatarios || [];
      const yoD = dest.find((d) => d.usuario_id === yo.id);
      const error = h('p', { class: 'error' });
      const texto = area('texto', '', { rows: 2, maxlength: 4000, placeholder: t.cerrada ? 'La tarea está cerrada.' : 'Escribí un mensaje…', disabled: t.cerrada });
      const archivo = h('input', { type: 'file', hidden: true, accept: '.pdf,.jpg,.jpeg,.png,.webp,.doc,.docx,.xls,.xlsx,.txt,.csv' });
      const nombreArch = h('span', { class: 'chico suave td-arch-nombre' });
      archivo.addEventListener('change', () => { const f = archivo.files[0]; nombreArch.textContent = f ? `${f.name} · ${pesoLindo(f.size)}` : ''; });
      const enviar = h('button', { class: 'btn', type: 'submit', disabled: t.cerrada }, icono('enviar'), 'Enviar');
      const form = h('form', { class: 'td-escribir', novalidate: true }, texto,
        h('div', { class: 'td-escribir-pie' },
          h('button', { class: 'btn sec mini', type: 'button', disabled: t.cerrada, onclick: () => archivo.click() }, icono('clip'), 'Adjuntar'),
          nombreArch, archivo, enviar), error);
      form.addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const f = archivo.files[0], tx = texto.value.trim();
        if (!tx && !f) { error.textContent = 'Escribí algo o adjuntá un archivo.'; return; }
        enviar.disabled = true; error.textContent = '';
        try { await datos.enviarMensajeTarea(t.id, tx, f); await cargar(); pintar(); }
        catch (e) { error.textContent = e.message; enviar.disabled = false; }
      });
      const accion = async (fn, ok) => { try { await fn(); if (ok) aviso(ok); if (await cargar()) pintar(); } catch (e) { aviso(e.message, true); } };
      // Lo escrito en la caja de mensaje viaja con la entrega o con el pedido de cambios.
      const conMensaje = async (fn, { obligatorio, ok } = {}) => {
        const tx = texto.value.trim(), f = archivo.files[0];
        if (obligatorio && !tx) { error.textContent = obligatorio; texto.focus(); return; }
        error.textContent = '';
        await accion(async () => { if (tx || f) await datos.enviarMensajeTarea(t.id, tx, f); await fn(); }, ok);
      };
      const botones = [];
      const bolsa = t.modo === 'bolsa';
      const tomada = dest[0];
      if (bolsa && !t.cerrada) {
        if (!tomada && yo.rol === 'equipo') botones.push(h('button', { class: 'btn', type: 'button', onclick: () => accion(() => datos.tomarTarea(t.id), '¡Es tuya! Ya figura en "En curso".') }, icono('mano'), 'Tomar tarea'));
        if (yoD && ['en_curso', 'cambios', 'pendiente'].includes(yoD.estado)) {
          botones.push(h('button', { class: 'btn', type: 'button', onclick: () => conMensaje(() => datos.cambiarEstadoTarea(t.id, 'en_revision'), { ok: 'Entregada. Luciano la va a revisar.' }) }, icono('enviar'), 'Entregar para revisión'));
          botones.push(h('button', { class: 'btn sec', type: 'button', onclick: async () => {
            if (await confirmar('¿Soltar la tarea?', 'Vuelve a "Disponibles" para que la tome otra persona. Los mensajes quedan.', 'Sí, soltarla')) accion(() => datos.soltarTarea(t.id), 'Tarea soltada.');
          } }, 'Soltar'));
        }
        if (yoD?.estado === 'en_revision') botones.push(h('button', { class: 'btn sec', type: 'button', text: 'Retirar la entrega', onclick: () => accion(() => datos.cambiarEstadoTarea(t.id, 'en_curso'), 'Volvió a "En curso".') }));
        if (esAdmin() && tomada) {
          if (tomada.estado !== 'terminada') botones.push(h('button', { class: 'btn', type: 'button', onclick: () => conMensaje(() => datos.cambiarEstadoTarea(t.id, 'terminada', tomada.usuario_id), { ok: `Aprobada. ${tomada.nombre} suma ${t.puntos || 1} ${Number(t.puntos || 1) === 1 ? 'punto' : 'puntos'}.` }) }, icono('check'), 'Aprobar'));
          if (tomada.estado === 'en_revision') botones.push(h('button', { class: 'btn sec', type: 'button', onclick: () => conMensaje(() => datos.cambiarEstadoTarea(t.id, 'cambios', tomada.usuario_id), { obligatorio: 'Escribí qué hay que corregir y después tocá "Pedir cambios".', ok: 'Le pediste cambios.' }) }, icono('editar'), 'Pedir cambios'));
          if (tomada.estado === 'terminada') botones.push(h('button', { class: 'btn sec', type: 'button', text: 'Reabrir', onclick: () => accion(() => datos.cambiarEstadoTarea(t.id, 'cambios', tomada.usuario_id), 'Reabierta: volvió a "En curso".') }));
          else botones.push(h('button', { class: 'btn sec', type: 'button', onclick: async () => {
            if (await confirmar('¿Liberar la tarea?', `${tomada.nombre} deja de tenerla y vuelve a "Disponibles".`, 'Sí, liberar')) accion(() => datos.liberarTarea(t.id), 'Tarea liberada.');
          } }, 'Liberar'));
        }
      }
      if (!bolsa && yoD && !t.cerrada) {
        if (yoD.estado === 'pendiente') botones.push(h('button', { class: 'btn sec', type: 'button', text: 'Empecé', onclick: () => accion(() => datos.cambiarEstadoTarea(t.id, 'en_curso'), 'Marcada en curso.') }));
        botones.push(yoD.estado === 'terminada'
          ? h('button', { class: 'btn sec', type: 'button', text: 'Reabrir mi parte', onclick: () => accion(() => datos.cambiarEstadoTarea(t.id, 'en_curso')) })
          : h('button', { class: 'btn', type: 'button', onclick: () => accion(() => datos.cambiarEstadoTarea(t.id, 'terminada'), '¡Listo! Tarea terminada.') }, icono('check'), 'Marcar como terminada'));
      }
      if (esAdmin()) {
        botones.push(h('button', { class: 'btn sec', type: 'button', text: t.cerrada ? 'Reabrir tarea' : 'Cerrar tarea',
          onclick: () => accion(() => datos.guardarTareaDesignada({ id: t.id, cerrada: !t.cerrada }), t.cerrada ? 'Tarea reabierta.' : 'Tarea cerrada.') }));
        botones.push(h('button', { class: 'btn sec peligro', type: 'button', onclick: async () => {
          const ok = await dialogo({ titulo: 'Borrar la tarea', peligro: true, textoGuardar: 'Borrar',
            cuerpo: h('p', { text: `Se borra "${t.titulo}" con todos sus mensajes y archivos. No se puede deshacer.` }),
            alGuardar: () => datos.borrarTareaDesignada(t.id) });
          if (ok) { aviso('Tarea borrada.'); dlg.close(); }
        } }, icono('borrar'), 'Borrar'));
      }
      poner(contenido,
        h('div', { class: 'td-cabeza' },
          h('h2', { text: t.titulo }),
          h('button', { class: 'btn sec mini btn-icono', type: 'button', 'aria-label': 'Cerrar', onclick: () => dlg.close() }, '✕')),
        h('p', { class: 'td-designado' }, bolsa ? 'Cargada en la bolsa por ' : 'Designado por ', h('strong', { text: t.autor_nombre || 'Luciano' }),
          h('span', { class: 'suave', text: ' · ' + haceCuanto(t.creado_en) + (t.vence ? ` · vence ${fechaLinda(t.vence)}` : '') }),
          bolsa ? chipImportancia(t.puntos || 1) : null,
          t.prioridad === 'alta' ? h('span', { class: 'chip td-alta', text: 'Prioridad alta' }) : null,
          t.cerrada ? h('span', { class: 'chip', text: 'Cerrada' }) : null),
        t.descripcion ? h('p', { class: 'td-desc', text: t.descripcion }) : null,
        listaEnlaces(t.enlaces),
        bolsa && !dest.length ? h('div', { class: 'td-quienes' }, h('span', { class: 'chip td-disponible', text: 'Disponible: la puede tomar cualquiera del equipo' }))
          : h('div', { class: 'td-quienes' }, h('span', { class: 'chico suave', text: bolsa ? 'La tomó:' : t.para_todos ? 'Para todo el equipo:' : 'Para:' }),
            dest.map((d) => h('span', { class: 'td-quien' }, h('span', { text: d.usuario_id === yo.id ? 'Vos' : d.nombre }), chipEstadoTd(d.estado)))),
        h('h3', { class: 'td-sub', text: 'Mensajes' }),
        mensajes.length ? h('ul', { class: 'td-hilo' }, mensajes.map(burbuja))
          : h('p', { class: 'suave chico', text: bolsa ? 'Todavía no hay mensajes. Lo que escribas abajo (y el archivo) viaja junto con la entrega o el pedido de cambios.' : 'Todavía no hay mensajes. Escribí acá para dejar indicaciones o preguntar.' }),
        form,
        botones.length ? h('div', { class: 'acciones td-acciones' }, botones) : null);
      const hilo = contenido.querySelector('.td-hilo');
      if (hilo) hilo.scrollTop = hilo.scrollHeight;
    }

    poner(contenido, h('p', { class: 'suave', text: 'Cargando…' }));
    (async () => {
      try {
        if (!(await cargar())) return;
        if ((t.tarea_destinatarios || []).some((d) => d.usuario_id === yo.id && !d.visto_en)) datos.marcarTareaVista(t.id).catch(() => {});
        pintar();
      } catch (e) { aviso(e.message, true); dlg.close(); }
    })();
  });
}

// ------------------------------------------------------------------
// Portal de clientes (SQL 20): "Mi empresa", estado del proyecto y chat con Vectyo.
// El cliente entra con rol "cliente" y solo ve esto. Vectyo lo maneja desde la ficha.
// ------------------------------------------------------------------
const esCliente = () => yo?.rol === 'cliente';
const ESTADOS_PROYECTO = [['sin-empezar', 'Sin empezar'], ['en-curso', 'En curso'], ['en-revision', 'En revisión'], ['entregado', 'Entregado'], ['en-pausa', 'En pausa']];
const nombreEstadoProyecto = (v) => (ESTADOS_PROYECTO.find(([k]) => k === v) || [v, 'Sin empezar'])[1];
const CAMPOS_EMPRESA = [
  ['Datos del negocio', [
    ['nombre_comercial', 'Nombre comercial'], ['razon_social', 'Razón social'], ['cuit', 'CUIT'], ['rubro', 'Rubro'],
    ['que_vende', 'Qué vendés u ofrecés', 'area'], ['direccion', 'Dirección'], ['horarios', 'Horarios de atención'],
    ['contacto_nombre', 'Persona de contacto'], ['contacto_telefono', 'Teléfono de contacto'], ['contacto_email', 'Mail de contacto']]],
  ['Redes y web', [
    ['instagram', 'Instagram'], ['facebook', 'Facebook'], ['tiktok', 'TikTok'], ['web', 'Página web'],
    ['google_maps', 'Link de Google Maps'], ['whatsapp', 'WhatsApp del negocio']]],
  ['Público y objetivos', [
    ['publico', 'A quién le vendés (tu cliente ideal)', 'area'], ['competencia', 'Tu competencia (nombres, links)', 'area'],
    ['objetivos', 'Qué querés lograr con Vectyo', 'area']]],
];
const TODOS_CAMPOS_EMPRESA = CAMPOS_EMPRESA.flatMap(([, cs]) => cs.map(([k]) => k));

// Formulario "Mi empresa" (lo usan el cliente y Vectyo).
function formEmpresa(p = {}) {
  return h('div', { class: 'empresa-form' }, CAMPOS_EMPRESA.map(([titulo, cs]) =>
    h('fieldset', { class: 'empresa-grupo' }, h('legend', { text: titulo }),
      h('div', { class: 'grilla-form' }, cs.map(([k, et, tipo]) => campo(et,
        tipo === 'area' ? area(k, p[k], { rows: 3, maxlength: 2000 }) : inp(k, p[k], { maxlength: 300, type: k === 'contacto_email' ? 'email' : 'text' }),
        tipo === 'area' ? 'entera' : ''))))));
}
function leerEmpresa(form) {
  const fd = new FormData(form), out = {};
  for (const k of TODOS_CAMPOS_EMPRESA) if (form.elements[k]) out[k] = String(fd.get(k) ?? '').trim() || null;
  return out;
}
const completitud = (p) => (p ? TODOS_CAMPOS_EMPRESA.filter((k) => p[k]).length : 0);

// Chat del portal (mismo hilo para el cliente y para Vectyo).
function chatPortal(cid, { alto = 420 } = {}) {
  const hilo = h('ul', { class: 'td-hilo portal-hilo' });
  hilo.style.maxHeight = alto + 'px';
  const error = h('p', { class: 'error' });
  const texto = area('texto', '', { rows: 2, maxlength: 4000, placeholder: esCliente() ? 'Escribí tu pedido, cambio o información…' : 'Escribile al cliente…' });
  const archivo = h('input', { type: 'file', hidden: true, accept: '.pdf,.jpg,.jpeg,.png,.webp,.svg,.doc,.docx,.xls,.xlsx,.txt,.csv,.zip' });
  const nombreArch = h('span', { class: 'chico suave td-arch-nombre' });
  archivo.addEventListener('change', () => { const f = archivo.files[0]; nombreArch.textContent = f ? `${f.name} · ${pesoLindo(f.size)}` : ''; });
  const enviar = h('button', { class: 'btn', type: 'submit' }, icono('enviar'), 'Enviar');
  const form = h('form', { class: 'td-escribir', novalidate: true }, texto,
    h('div', { class: 'td-escribir-pie' },
      h('button', { class: 'btn sec mini', type: 'button', onclick: () => archivo.click() }, icono('clip'), 'Adjuntar'),
      nombreArch, archivo, enviar), error,
    h('p', { class: 'chico suave portal-aviso' }, icono('candado'), h('span', { text: 'No mandes contraseñas ni claves por acá. Si hace falta un acceso, lo coordinamos por otro medio.' })));
  let ultimo = '';
  async function cargar() {
    const msjs = await datos.chatDeCliente(cid);
    const firma = msjs.map((m) => m.id).join();
    if (firma === ultimo) return;
    ultimo = firma;
    poner(hilo, msjs.length ? msjs.map((m) => {
      const mio = m.autor_id === yo.id;
      const quien = mio ? 'Vos' : (m.autor_nombre || (m.de_cliente ? 'Cliente' : 'Vectyo')) + (!esCliente() && m.de_cliente ? ' (cliente)' : '');
      const adj = m.adjunto_path ? h('button', { class: 'td-adjunto', type: 'button', onclick: async () => {
        try { const u = await datos.urlAdjuntoPortal(m.adjunto_path); if (u) window.open(u, '_blank', 'noopener'); } catch (e) { aviso(e.message, true); } } },
        icono('clip'), h('span', { text: m.adjunto_nombre || 'Archivo' }), m.adjunto_tamano ? h('span', { class: 'suave chico', text: pesoLindo(m.adjunto_tamano) }) : null) : null;
      return h('li', { class: 'td-msj' + (mio ? ' mio' : '') + (m.de_cliente ? ' de-cliente' : '') },
        h('span', { class: 'td-msj-quien chico suave', text: quien + ' · ' + haceCuanto(m.creado_en) }),
        m.texto ? h('p', { class: 'td-msj-texto', text: m.texto }) : null, adj);
    }) : h('li', { class: 'suave chico', text: esCliente() ? 'Todavía no hay mensajes. Escribinos lo que necesites.' : 'Todavía no hay mensajes con este cliente.' }));
    hilo.scrollTop = hilo.scrollHeight;
  }
  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const f = archivo.files[0], tx = texto.value.trim();
    if (!tx && !f) { error.textContent = 'Escribí algo o adjuntá un archivo.'; return; }
    enviar.disabled = true; error.textContent = '';
    try { await datos.enviarChatCliente(cid, tx, f); texto.value = ''; archivo.value = ''; nombreArch.textContent = ''; await cargar(); }
    catch (e) { error.textContent = e.message; }
    finally { enviar.disabled = false; }
  });
  const caja = h('div', { class: 'portal-chat' }, hilo, form);
  cargar().catch((e) => { error.textContent = e.message; });
  // Se actualiza solo mientras está en pantalla.
  const reloj = setInterval(() => { if (!caja.isConnected) clearInterval(reloj); else cargar().catch(() => {}); }, 20000);
  return caja;
}

// ----- Del lado de Vectyo: recuadro "Datos del cliente" en la ficha -----
function panelDatosDelCliente(c) {
  const seccion = h('section', { class: 'panel portal-panel' }, h('h2', {}, icono('perfil'), 'Datos del cliente'), h('p', { class: 'suave chico', text: 'Cargando…' }));
  async function pintar() {
    let portal, accesos;
    try { [portal, accesos] = await Promise.all([datos.portalDeCliente(c.id), datos.accesosDeCliente(c.id)]); }
    catch (e) {
      console.warn(e);
      poner(seccion, h('h2', {}, icono('perfil'), 'Datos del cliente'),
        h('p', { class: 'suave chico', text: esAdmin() ? 'Para usar esto falta correr 20-portal-clientes.sql en Supabase (ver INSTALACION.md).' : 'Todavía no está disponible.' }));
      return;
    }
    const n = completitud(portal), total = TODOS_CAMPOS_EMPRESA.length;
    const estado = sel('estado_proyecto', ESTADOS_PROYECTO, portal?.estado_proyecto || 'sin-empezar');
    const nota = inp('estado_nota', portal?.estado_nota || '', { maxlength: 500, placeholder: 'Ej: Diseñando la home. La vemos el viernes.' });
    const guardarEstado = h('button', { class: 'btn sec mini', type: 'button', text: 'Guardar estado', onclick: async () => {
      try { await datos.guardarPortal(c.id, { estado_proyecto: estado.value, estado_nota: nota.value.trim() || null }); aviso('Estado guardado. El cliente lo ve en su panel.'); }
      catch (e) { aviso(e.message, true); } } });
    poner(seccion,
      h('h2', {}, icono('perfil'), 'Datos del cliente',
        h('span', { class: 'chip ' + (accesos.length ? 'td-terminada' : ''), text: accesos.length ? 'Con acceso' : 'Sin acceso' })),
      accesos.length ? h('ul', { class: 'portal-accesos' }, accesos.map((a) => h('li', {},
        h('span', {}, h('strong', { text: a.nombre }), h('span', { class: 'suave chico', text: ' · ' + (a.contacto || '') })),
        esAdmin() ? h('button', { class: 'btn sec mini', type: 'button', text: 'Quitar acceso', onclick: async () => {
          const ok = await dialogo({ titulo: 'Quitar el acceso', peligro: true, textoGuardar: 'Quitar',
            cuerpo: h('p', { text: `${a.nombre} deja de ver el panel de ${c.nombre}. El chat y "Mi empresa" quedan guardados.` }),
            alGuardar: () => datos.quitarAccesoCliente(c.id, a.usuario_id) });
          if (ok) { aviso('Acceso quitado.'); pintar(); }
        } }) : null)))
        : h('p', { class: 'suave chico', text: 'Este cliente todavía no tiene cuenta en Vectyo. Con un link de invitación entra a su panel: completa los datos de su empresa y te escribe por el chat.' }),
      esAdmin() ? h('button', { class: 'btn mini', type: 'button', onclick: () => invitarCliente(c) }, icono('mas'), accesos.length ? 'Otro link de acceso' : 'Dar acceso a Vectyo') : null,
      h('div', { class: 'portal-estado' },
        h('span', { class: 'suave chico', text: 'Estado del proyecto (lo ve el cliente)' }),
        h('div', { class: 'portal-estado-fila' }, estado, guardarEstado), nota),
      h('div', { class: 'portal-fila' },
        h('span', {}, h('strong', { text: 'Mi empresa' }), h('span', { class: 'suave chico', text: ` · ${n} de ${total} datos completos` + (portal?.actualizado_en ? ` · ${haceCuanto(portal.actualizado_en)}` : '') })),
        h('button', { class: 'btn sec mini', type: 'button', text: 'Ver y editar', onclick: async () => { if (await dialogoEmpresa(c, portal)) pintar(); } })),
      h('div', { class: 'portal-fila' },
        h('strong', { text: 'Chat con el cliente' }),
        h('button', { class: 'btn sec mini', type: 'button', onclick: () => dialogoChatCliente(c) }, icono('enviar'), 'Abrir chat')));
  }
  pintar();
  return seccion;
}

function dialogoEmpresa(c, portal) {
  return dialogo({
    titulo: 'Mi empresa · ' + c.nombre, cuerpo: formEmpresa(portal || {}),
    alGuardar: async (_fd, form) => { await datos.guardarPortal(c.id, leerEmpresa(form)); aviso('Datos de la empresa guardados.'); return true; },
  });
}

function dialogoChatCliente(c) {
  const contenido = h('div', { class: 'contenido' });
  const dlg = h('dialog', { class: 'dlg-ancho' }, contenido);
  dlg.addEventListener('close', () => dlg.remove());
  poner(contenido,
    h('div', { class: 'td-cabeza' }, h('h2', { text: 'Chat con ' + c.nombre }),
      h('button', { class: 'btn sec mini btn-icono', type: 'button', 'aria-label': 'Cerrar', onclick: () => dlg.close() }, '✕')),
    chatPortal(c.id, { alto: 380 }));
  document.body.append(dlg);
  dlg.showModal();
}

async function invitarCliente(c) {
  let cod;
  try { cod = await datos.crearInvitacionCliente(c.id); } catch (e) { aviso(e.message, true); return; }
  const link = location.origin + location.pathname + '#/vincular/' + cod;
  const msj = `¡Hola! Te comparto el acceso a tu panel de Vectyo para ${c.nombre}. Ahí podés completar los datos de tu empresa, ver cómo va el proyecto y escribirnos: ${link}`;
  const tel = String(c.whatsapp || '').replace(/\D/g, '');
  const campoLink = inp('link', link, { readonly: true });
  const contenido = h('div', { class: 'contenido' },
    h('h2', { text: 'Link de acceso para ' + c.nombre }),
    h('p', { class: 'suave', text: 'Mandáselo al cliente. Con este link crea su cuenta (con Google o con su mail) y queda vinculado a su empresa. Sirve una sola vez y vence en 7 días.' }),
    campoLink,
    h('div', { class: 'acciones' },
      h('button', { class: 'btn sec', type: 'button', text: 'Copiar link', onclick: async () => {
        try { await navigator.clipboard.writeText(link); aviso('Link copiado.'); } catch { campoLink.select(); aviso('Seleccioné el link: copialo con Ctrl+C.'); } } }),
      h('a', { class: 'btn', href: `https://wa.me/${tel}?text=${encodeURIComponent(msj)}`, target: '_blank', rel: 'noopener' }, icono('enviar'), 'Mandar por WhatsApp'),
      h('button', { class: 'btn sec', type: 'button', text: 'Cerrar', onclick: () => dlg.close() })));
  const dlg = h('dialog', {}, contenido);
  dlg.addEventListener('close', () => dlg.remove());
  document.body.append(dlg);
  dlg.showModal();
}

// ----- Del lado del cliente: su panel -----
async function vistaPortal(seccion) {
  const empresas = await datos.misEmpresas();
  if (!empresas.length) {
    poner($main, h('div', { class: 'panel' }, h('h1', { text: 'Tu panel de Vectyo' }),
      h('p', { class: 'suave', text: 'Tu cuenta todavía no está vinculada a una empresa. Pedile a Vectyo un link de acceso.' })));
    return;
  }
  const emp = empresas[0];
  if (seccion === 'chat') {
    poner($main,
      h('div', { class: 'encabezado' }, h('h1', { text: 'Chat con Vectyo' }), h('span', { class: 'suave chico', text: emp.nombre })),
      h('section', { class: 'panel' },
        h('p', { class: 'suave chico', text: 'Mandanos información, pedidos o cambios. Podés adjuntar archivos (logos, fotos, textos) de hasta 10 MB.' }),
        chatPortal(emp.cliente_id, { alto: 520 })));
    return;
  }
  const portal = await datos.portalDeCliente(emp.cliente_id) || {};
  const n = completitud(portal), total = TODOS_CAMPOS_EMPRESA.length;
  const form = h('form', { novalidate: true }, formEmpresa(portal));
  const guardar = h('button', { class: 'btn', type: 'submit', text: 'Guardar mis datos' });
  form.append(h('div', { class: 'acciones' }, guardar));
  form.addEventListener('submit', async (ev) => {
    ev.preventDefault(); guardar.disabled = true;
    try { await datos.guardarPortal(emp.cliente_id, leerEmpresa(form)); aviso('¡Listo! Tus datos quedaron guardados.'); vistaPortal('empresa'); }
    catch (e) { aviso(e.message, true); guardar.disabled = false; }
  });
  poner($main,
    h('div', { class: 'encabezado' }, h('h1', { text: emp.nombre }),
      h('span', { class: 'suave chico', text: `Hola, ${yo.nombre}. Este es tu panel de Vectyo.` })),
    h('section', { class: 'panel portal-estado-cliente' },
      h('span', { class: 'suave chico', text: 'Estado de tu proyecto' }),
      h('div', { class: 'portal-estado-grande' }, h('span', { class: 'chip estado-' + (portal.estado_proyecto || 'sin-empezar'), text: nombreEstadoProyecto(portal.estado_proyecto || 'sin-empezar') }),
        portal.estado_nota ? h('span', { text: portal.estado_nota }) : null),
      h('a', { class: 'btn sec mini', href: '#/chat' }, icono('enviar'), 'Escribirle a Vectyo')),
    h('section', { class: 'panel' },
      h('h2', {}, 'Mi empresa', h('span', { class: 'chip', text: `${n} de ${total}` })),
      h('p', { class: 'suave chico', text: 'Completá lo que sepas: con esto Vectyo arma tu web, tus redes y tus campañas. Lo podés cambiar cuando quieras.' }),
      form));
}

async function vistaWorkNow() {
  const hoy = hoyISO();
  let mes = sessionStorage.getItem('vy-work-mes') || hoy.slice(0, 7);
  let elegido = sessionStorage.getItem('vy-work-dia') || hoy;
  if (elegido.slice(0, 7) !== mes) elegido = mes === hoy.slice(0, 7) ? hoy : mes + '-01';

  const [checklist, mias, clientes] = await Promise.all([
    datos.listarChecklist(), datos.listarMisTareas().catch(() => []), datos.listarClientes().catch(() => [])]);
  const ACTIVAS = ['consulta', 'auditoria', 'llamada', 'propuesta', 'ganado', 'en-produccion'];
  // Lo que viene de clientes no se edita acá: se mira y se abre la ficha.
  const ajenos = [
    ...mias.filter((t) => t.vence).map((t) => ({ clase: 'ev-tarea', fecha: t.vence, titulo: t.titulo, sub: t.clientes?.nombre || 'Tarea de cliente', tarea: t })),
    ...clientes.filter((c) => esMio(c) && c.fecha_proxima_accion && ACTIVAS.includes(c.etapa))
      .map((c) => ({ clase: 'ev-cliente', fecha: c.fecha_proxima_accion, titulo: c.proxima_accion || 'Próxima acción', sub: c.nombre, cliente: c })),
  ];
  let eventos = [];

  const grilla = h('div', { class: 'cal-grilla', role: 'grid', 'aria-label': 'Calendario' });
  const tituloMes = h('strong');
  const btnHoy = h('button', { class: 'btn sec mini', type: 'button', text: 'Hoy', onclick: () => irA(hoy) });
  const detalle = h('section', { class: 'panel cal-dia' });

  function rango() {
    const primero = fechaDe(mes + '-01');
    const inicio = new Date(primero); inicio.setDate(1 - ((primero.getDay() + 6) % 7)); // arranca en lunes
    const ultimo = new Date(primero.getFullYear(), primero.getMonth() + 1, 0);
    const fin = new Date(ultimo); fin.setDate(ultimo.getDate() + (6 - ((ultimo.getDay() + 6) % 7)));
    return { inicio, fin };
  }
  function delDia(iso) {
    const propios = eventos.filter((e) => e.fecha === iso).map((e) => ({ clase: 'ev-propio' + (e.hecho ? ' hecho' : ''), fecha: e.fecha, titulo: e.titulo, hora: e.hora, ev: e }));
    return [...propios, ...ajenos.filter((x) => x.fecha === iso)].sort((a, b) => (a.hora || '99').localeCompare(b.hora || '99'));
  }
  async function cargarMes() {
    const { inicio, fin } = rango();
    eventos = await datos.listarAgenda({ desde: isoDe(inicio), hasta: isoDe(fin) });
  }
  async function irA(iso) {
    const nuevoMes = iso.slice(0, 7);
    elegido = iso;
    sessionStorage.setItem('vy-work-dia', iso);
    if (nuevoMes !== mes) {
      mes = nuevoMes;
      sessionStorage.setItem('vy-work-mes', mes);
      try { await cargarMes(); } catch (e) { aviso(e.message, true); }
    }
    pintarCalendario(); pintarDetalle();
  }
  function moverMes(n) {
    const d = fechaDe(mes + '-01'); d.setMonth(d.getMonth() + n);
    const m = isoDe(d).slice(0, 7);
    irA(m === hoy.slice(0, 7) ? hoy : m + '-01');
  }
  async function recargar() { try { await cargarMes(); } catch (e) { aviso(e.message, true); } pintarCalendario(); pintarDetalle(); }

  function pintarCalendario() {
    const d = fechaDe(mes + '-01');
    tituloMes.textContent = `${MESES_LARGOS[d.getMonth()]} ${d.getFullYear()}`;
    btnHoy.hidden = elegido === hoy;
    const { inicio, fin } = rango();
    const celdas = [];
    for (const x = new Date(inicio); x <= fin; x.setDate(x.getDate() + 1)) {
      const iso = isoDe(x);
      const cosas = delDia(iso);
      const clase = ['cal-celda', iso.slice(0, 7) !== mes && 'fuera', iso === hoy && 'hoy', iso === elegido && 'elegido', iso < hoy && 'pasado'].filter(Boolean).join(' ');
      celdas.push(h('button', { type: 'button', class: clase, role: 'gridcell', 'aria-selected': iso === elegido ? 'true' : 'false',
        'aria-label': diaLargo(iso) + (cosas.length ? `, ${cosas.length} ${cosas.length === 1 ? 'cosa' : 'cosas'}` : ''), onclick: () => irA(iso) },
        h('span', { class: 'cal-num', text: x.getDate() }),
        h('span', { class: 'cal-cosas' }, cosas.slice(0, 3).map((c) => h('span', { class: 'cal-ev ' + c.clase, text: (c.hora ? horaCorta(c.hora) + ' ' : '') + c.titulo })),
          cosas.length > 3 ? h('span', { class: 'cal-mas', text: `+${cosas.length - 3}` }) : null),
        cosas.length ? h('span', { class: 'cal-puntos', 'aria-hidden': 'true' }, cosas.slice(0, 4).map((c) => h('i', { class: c.clase }))) : null));
    }
    poner(grilla, DIAS_CORTOS.map((t) => h('span', { class: 'cal-cab', role: 'columnheader', text: t })), celdas);
  }

  function filaDia(c) {
    if (c.ev) {
      const e = c.ev;
      return h('li', { class: e.hecho ? 'hecha' : '' },
        h('button', { class: 'check-tarea' + (e.hecho ? ' hecha' : ''), type: 'button', 'aria-pressed': e.hecho ? 'true' : 'false',
          'aria-label': (e.hecho ? 'Desmarcar: ' : 'Marcar como hecho: ') + e.titulo, title: e.hecho ? 'Desmarcar' : 'Marcar como hecho',
          onclick: async () => { await intentar(() => datos.guardarAgenda({ id: e.id, hecho: !e.hecho })).catch(() => {}); recargar(); } }, icono('check')),
        h('div', { class: 'cuerpo' },
          h('p', {}, e.hora ? h('span', { class: 'hora', text: horaCorta(e.hora) }) : null, h('strong', { text: e.titulo })),
          e.nota ? h('p', { class: 'chico suave texto-largo', text: e.nota }) : null),
        h('div', { class: 'acciones-fila' },
          h('button', { class: 'btn sec mini btn-icono', type: 'button', 'aria-label': 'Editar: ' + e.titulo, title: 'Editar', onclick: async () => { const r = await formEvento(e); if (r) irA(r.fecha); } }, icono('editar')),
          h('button', { class: 'btn sec mini btn-icono', type: 'button', 'aria-label': 'Borrar: ' + e.titulo, title: 'Borrar',
            onclick: async () => { if (await confirmar('¿Borrar de la agenda?', `"${e.titulo}" se borra y no se puede recuperar.`)) { await intentar(() => datos.borrarAgenda(e.id), 'Borrado.').catch(() => {}); recargar(); } } }, icono('borrar'))));
    }
    const href = '#/cliente/' + encodeURIComponent(c.tarea?.cliente_id || c.cliente?.id);
    return h('li', { class: 'de-cliente' },
      h('span', { class: 'marca-ev ' + c.clase, 'aria-hidden': 'true' }),
      h('div', { class: 'cuerpo' },
        h('p', {}, h('strong', { text: c.titulo })),
        h('p', { class: 'chico suave' }, c.tarea ? 'Tarea de ' : 'Próxima acción de ', h('a', { href, text: c.sub }))));
  }
  function pintarDetalle() {
    const cosas = delDia(elegido);
    poner(detalle,
      h('h2', {}, h('span', { class: 'cal-dia-titulo', text: (elegido === hoy ? 'Hoy, ' : '') + diaLargo(elegido) }),
        h('button', { class: 'btn mini', type: 'button', onclick: async () => { const r = await formEvento({ fecha: elegido }); if (r) irA(r.fecha); } }, icono('mas'), 'Agregar')),
      cosas.length ? h('ul', { class: 'lista agenda-dia' }, cosas.map(filaDia)) :
        h('p', { class: 'vacio', text: elegido < hoy ? 'No anotaste nada este día.' : 'Día libre. Tocá "Agregar" para anotar algo.' }),
      h('p', { class: 'cal-leyenda chico suave' },
        h('span', {}, h('i', { class: 'ev-propio' }), 'Tu agenda'), h('span', {}, h('i', { class: 'ev-tarea' }), 'Tareas de clientes'), h('span', {}, h('i', { class: 'ev-cliente' }), 'Próxima acción')));
  }

  // ---------- Checklist ----------
  const lista = h('ul', { class: 'lista checklist' });
  const contador = h('span', { class: 'suave chico' });
  const borrarHechas = h('button', { class: 'btn sec mini', type: 'button', text: 'Borrar las tachadas',
    onclick: async () => {
      const n = checklist.filter((x) => x.hecho).length;
      if (!await confirmar('¿Borrar las tachadas?', `Se borran ${n} ${n === 1 ? 'tarea hecha' : 'tareas hechas'} de la lista.`)) return;
      await intentar(() => datos.borrarChecklistHechos(), 'Lista limpia.').catch(() => {});
      checklist.splice(0, checklist.length, ...checklist.filter((x) => !x.hecho)); pintarChecklist();
    } });
  const nuevo = inp('nuevo', '', { placeholder: 'Algo chico para hacer…', maxlength: 200, 'aria-label': 'Nueva tarea del checklist', autocomplete: 'off' });
  const formNuevo = h('form', { class: 'check-nuevo', novalidate: true },
    nuevo, h('button', { class: 'btn', type: 'submit' }, icono('mas'), 'Agregar'));
  formNuevo.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const titulo = nuevo.value.trim();
    if (!titulo) { nuevo.focus(); return; }
    nuevo.value = '';
    try { checklist.unshift(await datos.guardarAgenda({ tipo: 'pendiente', titulo })); pintarChecklist(); }
    catch (e) { nuevo.value = titulo; aviso(e.message, true); }
    nuevo.focus();
  });
  function pintarChecklist() {
    checklist.sort((a, b) => (a.hecho - b.hecho) || String(b.creado_en).localeCompare(String(a.creado_en)));
    const faltan = checklist.filter((x) => !x.hecho).length;
    contador.textContent = checklist.length ? (faltan ? `${faltan} por hacer` : '¡Todo hecho!') : '';
    borrarHechas.hidden = !checklist.some((x) => x.hecho);
    poner(lista, checklist.length ? checklist.map((x) => h('li', { class: x.hecho ? 'hecha' : '' },
      h('button', { class: 'check-tarea' + (x.hecho ? ' hecha' : ''), type: 'button', 'aria-pressed': x.hecho ? 'true' : 'false',
        'aria-label': (x.hecho ? 'Destachar: ' : 'Tachar: ') + x.titulo, title: x.hecho ? 'Destachar' : 'Tachar',
        onclick: async () => {
          x.hecho = !x.hecho; pintarChecklist();
          try { await datos.guardarAgenda({ id: x.id, hecho: x.hecho }); } catch (e) { x.hecho = !x.hecho; pintarChecklist(); aviso(e.message, true); }
        } }, icono('check')),
      h('div', { class: 'cuerpo' }, h('p', {}, h('strong', { text: x.titulo }))),
      h('button', { class: 'btn sec mini btn-icono', type: 'button', 'aria-label': 'Borrar: ' + x.titulo, title: 'Borrar',
        onclick: async () => {
          try { await datos.borrarAgenda(x.id); checklist.splice(checklist.indexOf(x), 1); pintarChecklist(); } catch (e) { aviso(e.message, true); }
        } }, icono('borrar')))) :
      h('li', { class: 'vacio-li suave chico', text: 'Nada pendiente. Anotá acá las cosas chicas que no querés olvidarte.' }));
  }

  await cargarMes();
  pintarCalendario(); pintarDetalle(); pintarChecklist();
  const deHoy = delDia(hoy).filter((c) => !c.ev?.hecho).length;
  // Tres columnas: el pilar (cómo trabaja Vectyo) | la bolsa de tareas | la agenda personal.
  grilla.classList.add('cal-compacto');
  poner($main,
    h('div', { class: 'encabezado' }, h('h1', { text: 'Work Now' }),
      h('span', { class: 'suave chico', text: `Hoy es ${diaLargo(hoy)}` + (deHoy ? ` · ${deHoy} ${deHoy === 1 ? 'cosa' : 'cosas'} para hoy` : '') }),
      h('div', { class: 'botones-encabezado' }, botonActivarAvisos())),
    h('div', { class: 'work-grid' },
      pilarComoTrabaja(),
      h('div', { class: 'work-centro' }, tableroBolsa(), panelTareasDesignadas()),
      h('aside', { class: 'work-lado', 'aria-label': 'Tu agenda' },
        h('section', { class: 'panel cal' },
          h('h2', {}, h('span', { class: 'mes-nav' },
            h('button', { class: 'btn sec mini btn-icono', type: 'button', 'aria-label': 'Mes anterior', onclick: () => moverMes(-1) }, icono('izq')),
            tituloMes,
            h('button', { class: 'btn sec mini btn-icono', type: 'button', 'aria-label': 'Mes siguiente', onclick: () => moverMes(1) }, icono('der'))), btnHoy),
          grilla),
        detalle,
        h('section', { class: 'panel checklist-panel' },
          h('h2', {}, 'Checklist', contador, borrarHechas),
          formNuevo, lista))));
}

// ------------------------------------------------------------------
// Work Now · Pilar "¿Cómo trabaja Vectyo?": la carpeta común, el Drive y el prompt maestro,
// para que el Claude de cada integrante arranque del mismo núcleo y respete la marca.
// El link del Drive va en config.js → driveEquipo.
// ------------------------------------------------------------------
const PROMPT_MAESTRO = `Sos parte del equipo de Vectyo (wordmark "VECTYO"), la agencia de Luciano Duca: páginas web, marketing y redes, automatización e IA, y branding y diseño. Trabajás dentro de la carpeta "VECTYO", que es la fuente de verdad de la marca.

Antes de hacer cualquier cosa:
1. Leé CLAUDE.md de esta carpeta y, si existen, marca/LEEME.md y operacion/README.md.
2. Si la tarea es de un cliente, leé su carpeta en clientes/<cliente>/ antes de proponer nada.

Reglas que no se rompen:
- Respondé siempre en español rioplatense, claro y sin vueltas.
- Escribí "Vectyo" o "VECTYO", nunca "Vectio".
- Identidad: Ciruela Vectyo #542F3C (dominante) y Azul Vector #0057B8 (acción). Nunca texto de uno sobre el otro. Tipografías: Sora (títulos), Inter (texto), JetBrains Mono (datos). Títulos en tipo oración, no en mayúsculas. El logo va siempre de un solo color.
- No inventes precios: si en operacion/servicios.md dice [definir], lo define Luciano.
- No prometas ni publiques resultados que no se hayan medido.
- Nunca guardes contraseñas ni accesos de clientes en la carpeta.
- Si algo no está claro o hay que decidir, preguntá antes de construir. Las decisiones son de Luciano.

Al terminar, dame un resumen corto de lo que hiciste, qué archivos tocaste y qué falta, para pegarlo en la entrega de la tarea en el panel de Vectyo.

Mi tarea de hoy es: `;
function pilarComoTrabaja() {
  const drive = cfg.driveEquipo;
  const guardado = localStorage.getItem('vy-pilar');
  // En el celular arranca plegado (si no, tapa el tablero); después recuerda lo que eligió cada uno.
  const plegado = guardado ? guardado === 'plegado' : matchMedia('(max-width: 760px)').matches;
  const paso = (n, titulo, ...cuerpo) => h('li', { class: 'pilar-paso' }, h('span', { class: 'pilar-num', text: String(n), 'aria-hidden': 'true' }),
    h('div', {}, h('strong', { text: titulo }), ...cuerpo));
  const det = h('details', { class: 'pilar', open: !plegado },
    h('summary', {}, h('span', { class: 'pilar-sobre chico', text: 'Antes de cualquier proyecto' }), h('h2', { text: '¿Cómo trabaja Vectyo?' })),
    h('p', { class: 'pilar-sub', text: 'Todos los que ejecutan tareas parten del mismo núcleo: la misma carpeta, la misma marca y el mismo prompt. Así el Claude de cada uno respeta Vectyo sin que haya que explicárselo cada vez.' }),
    h('ol', { class: 'pilar-pasos' },
      paso(1, 'Creá la carpeta "VECTYO"', h('p', { class: 'chico suave', text: 'En tu computadora, en un lugar fijo (por ejemplo Documentos/VECTYO).' })),
      paso(2, 'Volcá el material del Drive', drive
        ? h('a', { class: 'btn sec mini', href: drive, target: '_blank', rel: 'noopener noreferrer' }, icono('carpeta'), 'Abrir el Drive de Vectyo')
        : h('p', { class: 'chico suave', text: 'El link del Drive te lo pasa Luciano (todavía no está cargado).' }),
        h('p', { class: 'chico suave', text: 'Bajá todo y dejalo adentro de VECTYO, sin cambiar los nombres.' })),
      paso(3, 'Abrí VECTYO en Claude Code', h('p', { class: 'chico suave', text: 'Agregala como carpeta de trabajo (entorno seguro). Que sea siempre esa carpeta, no una copia.' })),
      paso(4, 'Pegá el prompt maestro', h('p', { class: 'chico suave', text: 'Antes de arrancar cualquier conversación. Al final, completá tu tarea.' }))),
    h('div', { class: 'pilar-prompt' },
      h('div', { class: 'pilar-prompt-cab' }, h('span', { class: 'chico' }, icono('terminal'), 'Prompt maestro'),
        h('button', { class: 'btn mini', type: 'button', onclick: () => copiar(PROMPT_MAESTRO, 'Prompt copiado. Pegalo en Claude Code y completá tu tarea al final.') }, icono('copiar'), 'Copiar')),
      h('pre', { class: 'pilar-prompt-txt', tabindex: '0', text: PROMPT_MAESTRO })),
    h('p', { class: 'pilar-para chico' }, h('strong', { text: '¿Para qué sirve? ' }),
      'Para que el trabajo de todos salga con la misma voz, los mismos colores y las mismas reglas, y Luciano corrija menos.'));
  det.addEventListener('toggle', () => localStorage.setItem('vy-pilar', det.open ? 'abierto' : 'plegado'));
  return h('aside', { class: 'work-pilar' }, det);
}

// ------------------------------------------------------------------
// Work Now · Bolsa de tareas (SQL 26): Disponibles → En curso → Para revisar → Aprobadas.
// Luciano carga; cualquiera del equipo toma, entrega; Luciano aprueba o pide cambios.
// ------------------------------------------------------------------
let tableroActivo = null; // para refrescarlo en vivo
function tableroBolsa() {
  const seccion = h('section', { class: 'panel bolsa' });
  const puedeVer = esAdmin() || yo.rol === 'equipo';
  let soloMias = sessionStorage.getItem('vy-bolsa-mias') === '1';
  async function pintar() {
    if (!puedeVer) {
      poner(seccion, h('h2', { text: 'Tareas del equipo' }),
        h('p', { class: 'suave', text: 'Acá aparece la bolsa de tareas cuando Luciano te sume al equipo de Vectyo. Mientras tanto, mirá cómo trabajamos en el pilar de la izquierda.' }));
      return;
    }
    let lista;
    try { lista = await datos.listarBolsa(); }
    catch (e) { poner(seccion, h('h2', { text: 'Bolsa de tareas' }), h('p', { class: 'suave chico', text: e.message })); return; }
    recordarTitulos(lista);
    for (const t of lista) for (const d of t.tarea_destinatarios || []) estadoConocido.set(t.id + ':' + d.usuario_id, d.estado);
    const deQuien = (t) => (t.tarea_destinatarios || [])[0];
    const col = { disp: [], curso: [], rev: [], ok: [] };
    for (const t of lista) {
      const d = deQuien(t);
      if (t.cerrada && !d) continue;
      if (soloMias && d?.usuario_id !== yo.id) continue;
      if (!d) col.disp.push(t);
      else if (d.estado === 'terminada') col.ok.push(t);
      else if (d.estado === 'en_revision') col.rev.push(t);
      else col.curso.push(t);
    }
    col.ok.sort((a, b) => String(deQuien(b).terminado_en).localeCompare(String(deQuien(a).terminado_en)));
    const tarjeta = (t) => {
      const d = deQuien(t), mia = d?.usuario_id === yo.id;
      const vencida = t.vence && t.vence < hoyISO() && d?.estado !== 'terminada';
      const tomar = !d && yo.rol === 'equipo' ? h('button', { class: 'btn mini', type: 'button', onclick: async (ev) => {
        ev.stopPropagation();
        await intentar(() => datos.tomarTarea(t.id), '¡Es tuya! Ya figura en "En curso".').catch(() => {});
        pintar();
      } }, icono('mano'), 'Tomar') : null;
      return h('li', {},
        h('article', { class: 'bolsa-tarjeta' + (mia ? ' mia' : '') + (d?.estado === 'cambios' ? ' cambios' : ''), tabindex: '0', role: 'button',
          'aria-label': 'Abrir la tarea: ' + t.titulo,
          onclick: async () => { await abrirTareaDesignada(t.id); pintar(); },
          onkeydown: (ev) => { if (ev.target === ev.currentTarget && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); ev.currentTarget.click(); } } },
          h('div', { class: 'bolsa-chips' }, chipImportancia(t.puntos || 1),
            t.prioridad === 'alta' ? h('span', { class: 'chip td-alta', text: 'Alta' }) : null,
            d?.estado === 'cambios' ? h('span', { class: 'chip td-cambios', text: 'Con cambios' }) : null),
          h('strong', { class: 'bolsa-titulo', text: t.titulo }),
          t.descripcion ? h('p', { class: 'chico suave bolsa-desc', text: t.descripcion }) : null,
          h('div', { class: 'bolsa-pie' },
            d ? h('span', { class: 'bolsa-quien chico' }, h('span', { class: 'avatar mini', text: iniciales(d.nombre), 'aria-hidden': 'true' }), mia ? 'Vos' : d.nombre)
              : h('span', { class: 'chico suave', text: haceCuanto(t.creado_en) }),
            t.vence ? h('span', { class: 'chico ' + (vencida ? 'bolsa-vencida' : 'suave'), text: (vencida ? 'Venció ' : 'Vence ') + fechaLinda(t.vence).slice(0, 5) }) : null,
            tomar)));
    };
    const columna = (clave, titulo, ayuda, vacio, max = 0) => {
      const l = max ? col[clave].slice(0, max) : col[clave];
      return h('div', { class: 'bolsa-col bolsa-' + clave },
        h('h3', {}, titulo, h('span', { class: 'chip', text: String(col[clave].length) })),
        h('p', { class: 'chico suave bolsa-ayuda', text: ayuda }),
        l.length ? h('ul', { class: 'bolsa-lista' }, l.map(tarjeta)) : h('p', { class: 'bolsa-vacia chico suave', text: vacio }),
        max && col[clave].length > max ? h('p', { class: 'chico suave', text: `Y ${col[clave].length - max} más.` }) : null);
    };
    const filtro = yo.rol === 'equipo' ? h('label', { class: 'check bolsa-mias' },
      h('input', { type: 'checkbox', checked: soloMias, onchange: (ev) => { soloMias = ev.target.checked; sessionStorage.setItem('vy-bolsa-mias', soloMias ? '1' : '0'); pintar(); } }),
      h('span', { class: 'chico', text: 'Solo las mías' })) : null;
    const misPuntos = lista.filter((t) => deQuien(t)?.usuario_id === yo.id && deQuien(t).estado === 'terminada').reduce((n, t) => n + (t.puntos || 1), 0);
    poner(seccion,
      h('h2', {}, 'Bolsa de tareas',
        yo.rol === 'equipo' && misPuntos ? h('span', { class: 'chip td-terminada', text: `Sumaste ${misPuntos} ${misPuntos === 1 ? 'punto' : 'puntos'}` }) : null,
        filtro,
        esAdmin() ? h('button', { class: 'btn mini', type: 'button', onclick: async () => { if (await formTareaBolsa()) pintar(); } }, icono('mas'), 'Cargar tarea') : null),
      h('div', { class: 'bolsa-tablero' },
        columna('disp', 'Disponibles', yo.rol === 'equipo' ? 'Tomá la que quieras hacer.' : 'Esperando que alguien la tome.', esAdmin() ? 'Nada en la bolsa. Cargá una con "Cargar tarea".' : 'No hay tareas libres ahora.'),
        columna('curso', 'En curso', 'Alguien la está haciendo.', 'Nadie está con una tarea.'),
        columna('rev', 'Para revisar', esAdmin() ? 'Aprobala o pedí cambios.' : 'Entregadas, las mira Luciano.', 'Nada para revisar.'),
        columna('ok', 'Aprobadas', 'Listas y sumaron puntos.', 'Todavía ninguna.', 8)));
  }
  seccion.append(h('p', { class: 'cargando', text: 'Cargando tareas…' }));
  pintar();
  tableroActivo = { nodo: seccion, pintar };
  return seccion;
}

async function formTareaBolsa() {
  const editor = editorEnlaces();
  const cuerpo = h('div', { class: 'grilla-form' },
    campo('Título *', inp('titulo', '', { required: true, maxlength: 200, placeholder: 'Ej: Diseñar 3 historias para Gimnasio Pulso' }), 'entera'),
    campo('Qué hay que hacer', area('descripcion', '', { rows: 4, maxlength: 4000, placeholder: 'Qué esperás, pasos, criterios para aprobarla…' }), 'entera'),
    editor.nodo,
    campo('Para cuándo', inp('vence', '', { type: 'date' })),
    h('div', { class: 'campo' }, h('span', { class: 'suave chico', text: 'Prioridad' }), segmento('prioridad', [['normal', 'Normal'], ['alta', 'Alta']], 'normal')),
    h('div', { class: 'campo entera' }, h('span', { class: 'suave chico', text: 'Cuánto vale' }),
      segmento('puntos', IMPORTANCIA.map(([n, t]) => [String(n), `${t} · ${n} ${n === 1 ? 'pt' : 'pts'}`]), '1')),
    h('p', { class: 'chico suave entera', text: 'Va a la bolsa: la ve todo el equipo, la toma una persona y cuando la entrega la revisás vos.' }));
  return dialogo({
    titulo: 'Cargar tarea en la bolsa', cuerpo, textoGuardar: 'Cargar',
    alGuardar: async (fd) => {
      const t = { titulo: String(fd.get('titulo') || '').trim(), descripcion: String(fd.get('descripcion') || '').trim() || null,
        vence: fd.get('vence') || null, prioridad: fd.get('prioridad') === 'alta' ? 'alta' : 'normal', puntos: Number(fd.get('puntos')) || 1 };
      if (!t.titulo) throw new Error('Escribí el título de la tarea.');
      const enlaces = editor.valor();
      if (enlaces.length) t.enlaces = enlaces;
      await datos.crearTareaBolsa(t);
      aviso('Tarea cargada. Al equipo le llega el aviso al instante.');
      return true;
    },
  });
}

async function vistaFinanzas() {
  const params = new URLSearchParams(location.hash.split('?')[1] || '');
  const hoyPref = mesDe(hoyISO());
  const pref = /^\d{4}-\d{2}$/.test(params.get('mes') || '') ? params.get('mes') : hoyPref;
  const [movsVisibles, acuerdosVisibles, clientes] = await Promise.all([datos.listarMovimientos(), datos.listarTodosAcuerdos(), datos.listarClientes()]);
  // Cada cuenta lleva sus Finanzas: solo los movimientos que cargó ella y los tratos de sus clientes.
  const movsTodos = movsVisibles.filter((m) => m.dueno_id === yo.id);
  const misIds = new Set(clientes.filter(esMio).map((c) => c.id));
  const acuerdos = acuerdosVisibles.filter((a) => misIds.has(a.cliente_id));
  const nombres = Object.fromEntries(clientes.map((c) => [c.id, c.nombre]));
  const monedasConDatos = [...new Set(movsTodos.map((x) => x.moneda))];
  const moneda = ['ARS', 'USD'].includes(params.get('moneda')) ? params.get('moneda') : (monedasConDatos.includes('ARS') || !monedasConDatos.length ? 'ARS' : 'USD');
  const ir = (p, mo) => { location.hash = `#/finanzas?mes=${p}&moneda=${mo}`; };
  const movs = movsTodos.filter((x) => x.moneda === moneda);
  const anio = Number(pref.slice(0, 4));
  const esGasto = (m) => m.tipo === 'gasto';
  const esIngreso = (m) => m.tipo === 'ingreso';
  const de = (f) => (m) => (m.frecuencia || 'unico') === f;

  // Costo fijo: mensuales + anuales/12 que siguen activos
  const fijosActivos = movs.filter((m) => esGasto(m) && (m.frecuencia === 'mensual' || m.frecuencia === 'anual') && activoHoy(m));
  const costoFijo = fijosActivos.reduce((t, m) => t + Number(m.monto) / (m.frecuencia === 'anual' ? 12 : 1), 0);
  const ingMes = sumarMes(movs, pref, esIngreso), gasMes = sumarMes(movs, pref, esGasto);
  const mesesAnio = MESES.map((nombre, i) => {
    const p = prefMes(anio, i + 1);
    const futuro = p > hoyPref;
    const v = (f) => (futuro ? 0 : sumarMes(movs, p, f));
    const ingresos = v(esIngreso);
    const mensuales = v((m) => esGasto(m) && de('mensual')(m));
    const anuales = v((m) => esGasto(m) && de('anual')(m));
    const unicos = v((m) => esGasto(m) && de('unico')(m));
    return { nombre, largo: MESES_LARGOS[i], pref: p, futuro, ingresos, mensuales, anuales, unicos, gastos: mensuales + anuales + unicos, resultado: ingresos - mensuales - anuales - unicos };
  });
  const tot = mesesAnio.reduce((t, x) => { for (const k of ['ingresos', 'mensuales', 'anuales', 'unicos', 'gastos', 'resultado']) t[k] += x[k]; return t; }, { ingresos: 0, mensuales: 0, anuales: 0, unicos: 0, gastos: 0, resultado: 0 });

  // Por cobrar a clientes (tratos de proyecto vigentes)
  const cobradoPorAcuerdo = {};
  for (const x of movsTodos) if (x.tipo === 'ingreso' && x.acuerdo_id) cobradoPorAcuerdo[x.acuerdo_id] = (cobradoPorAcuerdo[x.acuerdo_id] || 0) + Number(x.monto);
  const porCobrar = acuerdos.filter((x) => x.moneda === moneda && x.estado === 'vigente' && x.tipo !== 'mensual')
    .reduce((t, x) => t + Math.max(0, Number(x.monto) - (cobradoPorAcuerdo[x.id] || 0)), 0);

  const kpi = (t, v, extra, clase = '') => h('div', { class: 'kpi ' + clase }, h('span', { text: t }), h('strong', { text: v }), extra ? h('small', { text: extra }) : null);
  const resMes = ingMes - gasMes;
  const kpis = h('div', { class: 'kpis' },
    kpi('Costo fijo por mes', plata(costoFijo, moneda), `${fijosActivos.length} gastos mensuales y anuales activos`, 'destacado'),
    kpi('Ingresos de ' + MESES_LARGOS[Number(pref.slice(5)) - 1], plata(ingMes, moneda)),
    kpi('Gastos de ' + MESES_LARGOS[Number(pref.slice(5)) - 1], plata(gasMes, moneda)),
    kpi('Resultado del mes', plata(resMes, moneda), ingMes ? 'Margen ' + Math.round(resMes / ingMes * 100) + '%' : null),
    kpi('Resultado ' + anio, plata(tot.resultado, moneda), anio === Number(hoyPref.slice(0, 4)) ? 'Hasta hoy' : null),
    kpi('Por cobrar a clientes', plata(porCobrar, moneda), 'Saldo de tratos vigentes'));

  // Carga rápida
  const carga = h('section', { class: 'panel' }, h('h2', { text: 'Cargar' }),
    h('div', { class: 'carga-rapida' },
      h('button', { class: 'btn', onclick: async () => { if (await formMovimiento({ tipo: 'ingreso', moneda })) ruta(); } }, icono('ingreso'), 'Ingreso'),
      h('button', { class: 'btn gasto', onclick: async () => { if (await formMovimiento({ tipo: 'gasto', moneda })) ruta(); } }, icono('gasto'), 'Gasto'),
      iaActiva() && h('button', { class: 'btn sec boton-ia', onclick: async () => { if (await dialogoGastoIA()) ruta(); } }, icono('chispa'), 'Con IA: foto o frase')),
    h('p', { class: 'chico suave bloque', text: 'Los gastos mensuales y anuales se cargan una sola vez: el panel los cuenta solo hasta que les des de baja.' }));

  // Movimientos del mes (incluye los recurrentes)
  const delMes = movs.filter((m) => cuentaEnMes(m, pref)).sort((a, b) => (a.tipo === b.tipo ? String(b.fecha).localeCompare(String(a.fecha)) : a.tipo === 'ingreso' ? -1 : 1));
  const mesNav = h('div', { class: 'mes-nav' },
    h('button', { class: 'btn sec mini btn-icono', 'aria-label': 'Mes anterior', onclick: () => ir(moverMes(pref, -1), moneda) }, icono('izq')),
    h('strong', { text: nombreMes(pref) }),
    h('button', { class: 'btn sec mini btn-icono', 'aria-label': 'Mes siguiente', onclick: () => ir(moverMes(pref, 1), moneda) }, icono('der')),
    pref !== hoyPref ? h('button', { class: 'btn sec mini', text: 'Hoy', onclick: () => ir(hoyPref, moneda) }) : null);
  const pMes = h('section', { class: 'panel' },
    h('h2', {}, 'Movimientos', mesNav),
    delMes.length ? h('ul', { class: 'lista' }, delMes.map((m) => filaMovimiento(m, nombres, { pref }))) : h('p', { class: 'vacio', text: 'No hay movimientos en ' + nombreMes(pref) + '. Cargá uno con los botones de arriba.' }));

  // Gastos fijos activos
  const pFijos = h('section', { class: 'panel' },
    h('h2', { text: 'Gastos mensuales y anuales activos' }),
    fijosActivos.length ? h('ul', { class: 'lista' }, fijosActivos.sort((a, b) => b.monto / (b.frecuencia === 'anual' ? 12 : 1) - a.monto / (a.frecuencia === 'anual' ? 12 : 1)).map((m) => filaMovimiento(m, nombres))) :
      h('p', { class: 'suave', text: 'Todavía no hay gastos fijos. Cargá un gasto y elegí "Mensual" o "Anual".' }));

  // Gráficos
  const porDestino = {};
  for (const x of mesesAnio) if (!x.futuro) for (const m of movs) if (esGasto(m) && cuentaEnMes(m, x.pref)) porDestino[m.categoria] = (porDestino[m.categoria] || 0) + Number(m.monto);
  const cats = Object.entries(porDestino).sort((p, q) => q[1] - p[1]);
  const graf1 = h('section', { class: 'panel' }, h('h2', { text: 'Ingresos y gastos · ' + anio }),
    h('div', { class: 'leyenda' }, h('span', {}, h('i', { class: 'serie-ingreso' }), 'Ingresos'), h('span', {}, h('i', { class: 'serie-gasto' }), 'Gastos')),
    graficoMeses(mesesAnio, moneda));
  const graf2 = h('section', { class: 'panel' }, h('h2', { text: 'Gastos por destino · ' + anio }),
    cats.length ? graficoCategorias(cats, moneda, tot.gastos) : h('p', { class: 'vacio', text: 'Sin gastos en ' + anio + '.' }));

  // Resumen mensual y anual
  const celda = (v, clase = '') => h('td', { class: 'num ' + clase, text: plata(v, moneda) });
  const tabla = h('section', { class: 'panel tabla-env' }, h('h2', { text: 'Resumen mensual y anual · ' + anio }),
    h('table', {},
      h('thead', {}, h('tr', {}, h('th', { text: 'Mes' }), ['Ingresos', 'Gastos mensuales', 'Gastos anuales', 'Gastos únicos', 'Resultado'].map((t) => h('th', { class: 'num', text: t })))),
      h('tbody', {}, mesesAnio.filter((x) => !x.futuro).map((x) => h('tr', {}, h('td', {}, h('a', { href: `#/finanzas?mes=${x.pref}&moneda=${moneda}`, text: x.largo })), celda(x.ingresos), celda(x.mensuales), celda(x.anuales), celda(x.unicos), celda(x.resultado, x.resultado >= 0 ? 'pos' : 'neg')))),
      h('tfoot', {}, h('tr', { class: 'total' }, h('td', { text: 'Total ' + anio }), celda(tot.ingresos), celda(tot.mensuales), celda(tot.anuales), celda(tot.unicos), celda(tot.resultado, tot.resultado >= 0 ? 'pos' : 'neg')))));

  const monSeg = segmento('moneda-vista', [['ARS', 'Pesos'], ['USD', 'Dólares']], moneda);
  monSeg.addEventListener('change', (ev) => ir(pref, ev.target.value));

  poner($main, 
    h('div', { class: 'encabezado' }, h('h1', { text: 'Finanzas' }), monSeg),
    h('p', { class: 'suave chico bloque nota-icono' }, icono('candado'), h('span', { text: 'Son las finanzas de tu cuenta: las ves vos y el administrador del panel. Un pago que carga otro integrante en un cliente compartido queda en sus finanzas, no en las tuyas.' + (monedasConDatos.length > 1 ? ' Pesos y dólares se cuentan por separado, sin convertir.' : '') })),
    carga,
    kpis,
    pMes,
    h('div', { class: 'graficos bloque' }, pFijos, graf2),
    h('div', { class: 'bloque' }, graf1),
    h('div', { class: 'bloque' }, tabla));
}

// ------------------------------------------------------------------
// Mapa de la web: tocar el globo, cargar el pin y editarlo
// ------------------------------------------------------------------
// La librería del mapa (MapLibre 5.24.0) está copiada en vendor/ y se carga solo
// en esta pantalla, con verificación de integridad. Los mapas son de OpenFreeMap.
const SERV_MAPA = [['webs', 'Webs'], ['ia', 'IA y bots'], ['redes', 'Redes'], ['marca', 'Marca']];
const ESTILO_MAPA = 'https://tiles.openfreemap.org/styles/positron';
let cargaMapLibre = null;
function cargarMapLibre() {
  if (window.maplibregl) return Promise.resolve(window.maplibregl);
  if (cargaMapLibre) return cargaMapLibre;
  cargaMapLibre = new Promise((ok, no) => {
    const css = h('link', { rel: 'stylesheet', integrity: 'sha384-uTttxo/aOKbdE5RlD/SPzSDoDmNvGlUYPjONi2MN/b7c9HPSvW07OIuyP7uL6jxK' });
    css.href = 'vendor/maplibre-gl-5.24.0.css'; // archivo propio (el filtro de enlaces es para links de usuarios)
    const js = h('script', { src: 'vendor/maplibre-gl-5.24.0.js', integrity: 'sha384-5+cfbwT0iiub6VsQAdn6yz16nr6sDiQoHx6tm4O8OVYXHYOxcffFmCJBL0dgdvGp' });
    js.addEventListener('load', () => ok(window.maplibregl));
    js.addEventListener('error', () => { cargaMapLibre = null; no(new Error('No se pudo cargar el mapa. Revisá internet y recargá.')); });
    document.head.append(css, js);
  });
  return cargaMapLibre;
}

async function lugarDePunto(lat, lng) {
  try {
    const r = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=10&accept-language=es&lat=${lat}&lon=${lng}`, { referrerPolicy: 'no-referrer' });
    const d = await r.json();
    const a = d.address || {};
    return { ciudad: a.city || a.town || a.village || a.municipality || a.county || a.state || '', pais: a.country || '' };
  } catch { return { ciudad: '', pais: '' }; }
}

function pinElemento(c) {
  const img = h('img', { src: 'isotipo.svg', alt: '' });
  const el = h('button', { type: 'button', class: 'pin-mapa' + (c.mapa_estado === 'entregado' ? ' entregado' : ''), 'aria-label': 'Pin de ' + (c.mapa_nombre || c.nombre), title: c.mapa_nombre || c.nombre }, img);
  // con logo cargado, el pin muestra el logo del cliente
  if (c.foto_path) datos.urlFoto(c.foto_path).then((u) => { if (u) { img.src = u; el.classList.add('con-logo'); } }).catch(() => {});
  return el;
}

// Cuadro para cargar o editar un pin
async function formPin({ cliente, lat, lng, clientes, sugerencia }) {
  const nuevo = !cliente;
  const sinPin = clientes.filter((c) => !c.mapa_publicar);
  const elegir = nuevo ? sel('cliente_id', [['__nuevo', '+ Cliente nuevo'], ...sinPin.map((c) => [c.id, c.nombre])], sinPin.length ? sinPin[0].id : '__nuevo') : null;
  const nombreNuevo = inp('nombre_nuevo', '', { placeholder: 'Nombre del negocio', maxlength: 200 });
  const campoNuevo = campo('Nombre del cliente nuevo *', nombreNuevo, 'entera');
  const c = cliente || {};
  const cuerpo = h('div', { class: 'grilla-form' },
    elegir ? campo('¿De qué cliente es?', elegir, 'entera') : null,
    elegir ? campoNuevo : null,
    campo('Nombre que se muestra en la web', inp('mapa_nombre', c.mapa_nombre, { placeholder: 'Si lo dejás vacío, va el nombre del negocio' }), 'entera'),
    campo('Ciudad *', inp('mapa_ciudad', c.mapa_ciudad || sugerencia?.ciudad || '', { required: true })),
    campo('País', inp('mapa_pais', c.mapa_pais || sugerencia?.pais || '')),
    h('div', { class: 'campo entera' }, h('span', { text: 'Servicios que se muestran' }),
      h('div', { class: 'chips' }, SERV_MAPA.map(([v, t]) => h('label', {}, h('input', { type: 'checkbox', name: 'mapa_servicios', value: v, checked: (c.mapa_servicios || []).includes(v) }), h('span', { text: t }))))),
    h('div', { class: 'campo entera' }, h('span', { text: 'Estado' }), segmento('mapa_estado', [['en marcha', 'En marcha'], ['entregado', 'Entregado']], c.mapa_estado || 'en marcha')),
    h('p', { class: 'chico suave entera', text: `Ubicación: ${Number(lat).toFixed(4)}, ${Number(lng).toFixed(4)}. En la web solo se ve el nombre, la ciudad, el país, los servicios y el estado.` }));
  const syncNuevo = () => { campoNuevo.hidden = !elegir || elegir.value !== '__nuevo'; };
  if (elegir) { elegir.addEventListener('change', syncNuevo); syncNuevo(); }
  return dialogo({
    titulo: nuevo ? 'Nuevo pin' : 'Pin de ' + (c.nombre || ''),
    cuerpo,
    textoGuardar: nuevo ? 'Poner el pin' : 'Guardar',
    alGuardar: async (fd) => {
      const ciudad = String(fd.get('mapa_ciudad') || '').trim();
      if (!ciudad) throw new Error('Escribí la ciudad.');
      const datosPin = {
        mapa_publicar: true, mapa_lat: Number(lat), mapa_lng: Number(lng), mapa_ciudad: ciudad,
        mapa_pais: String(fd.get('mapa_pais') || '').trim() || null,
        mapa_nombre: String(fd.get('mapa_nombre') || '').trim() || null,
        mapa_servicios: fd.getAll('mapa_servicios'), mapa_estado: fd.get('mapa_estado') || 'en marcha',
      };
      if (nuevo && fd.get('cliente_id') === '__nuevo') {
        const nombre = String(fd.get('nombre_nuevo') || '').trim();
        if (!nombre) throw new Error('Escribí el nombre del cliente nuevo.');
        await datos.guardarCliente({ nombre, ciudad: [ciudad, datosPin.mapa_pais].filter(Boolean).join(', '), ...datosPin });
      } else {
        await datos.guardarCliente({ id: nuevo ? fd.get('cliente_id') : c.id, ...datosPin });
      }
      aviso(nuevo ? 'Pin agregado' : 'Pin guardado');
    },
  });
}

async function quitarPin(c) {
  if (!await confirmar('¿Sacar a ' + c.nombre + ' del mapa?', 'Deja de verse en la página Clientes de la web. La ficha no se borra.', 'Sacar del mapa')) return false;
  await intentar(() => datos.guardarCliente({ id: c.id, mapa_publicar: false }), 'Sacado del mapa');
  return true;
}

let mapaPanel = null;
// Buscar una ciudad o dirección (OpenStreetMap). Devuelve hasta 5 lugares.
async function buscarLugar(q) {
  const r = await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&accept-language=es&q=${encodeURIComponent(q)}`, { referrerPolicy: 'no-referrer' });
  if (!r.ok) throw new Error('El buscador de lugares no respondió. Probá de nuevo.');
  const d = await r.json();
  return d.map((x) => ({ nombre: x.display_name, lat: Number(x.lat), lng: Number(x.lon) }));
}

// Mapa de la web, pensado en 3 pasos:
//   1. A la derecha, "Por ubicar": tus clientes sin pin. Tocás "Ubicar" y el mapa vuela solo
//      a su ciudad (la de la ficha) y deja un pin verde listo.
//   2. Si hace falta, arrastrás el pin o tocás el lugar exacto (o buscás otra ciudad).
//   3. Revisás los datos que se ven en la web (ya vienen completos) y tocás "Publicar en la web".
// Abajo quedan los pines publicados para verlos, editarlos o sacarlos.
async function vistaMapa() {
  const params = new URLSearchParams(location.hash.split('?')[1] || '');
  const paraCliente = params.get('cliente');
  const clientes = (await datos.listarClientes()).filter((c) => esMio(c) || c.mapa_publicar);
  const conPin = clientes.filter((c) => c.mapa_publicar && c.mapa_lat != null);
  const porUbicar = clientes.filter((c) => esMio(c) && !c.mapa_publicar);

  const lienzo = h('div', { class: 'mapa-lienzo', role: 'application', 'aria-label': 'Globo para ubicar los pines' });
  const ayuda = h('div', { class: 'mapa-ayuda' }, icono('pin'), 'Elegí un cliente en "Por ubicar" o tocá el globo');
  const panelLado = h('div', { class: 'mapa-lado' });

  poner($main,
    h('div', { class: 'encabezado' }, h('h1', { text: 'Mapa de la web' }),
      h('a', { class: 'btn sec', href: 'https://vectyo-landing-page.vercel.app/trabajos.html', target: '_blank', rel: 'noopener noreferrer' }, icono('web'), 'Ver en la web')),
    h('p', { class: 'suave bloque', text: 'Lo que publicás acá aparece al instante en el globo de la página Clientes de la web.' }),
    h('div', { class: 'mapa-layout' },
      h('section', { class: 'mapa-caja vidrio' }, lienzo, ayuda),
      panelLado));

  let ml;
  try { ml = await cargarMapLibre(); } catch (e) { poner(lienzo, h('p', { class: 'vacio', text: e.message })); return; }
  if (mapaPanel) { try { mapaPanel.remove(); } catch { /* ya no existe */ } }
  const mapa = new ml.Map({ container: lienzo, style: ESTILO_MAPA, center: [-64, -30], zoom: 2.4, maxZoom: 12, attributionControl: false });
  mapaPanel = mapa;
  mapa.addControl(new ml.NavigationControl({ showCompass: false }), 'top-right');
  mapa.addControl(new ml.AttributionControl({ compact: true }), 'bottom-left');
  mapa.on('style.load', () => { try { mapa.setProjection({ type: 'globe' }); } catch { /* versión sin globo */ } });

  // ---------- pines publicados ----------
  for (const c of conPin) {
    const marcador = new ml.Marker({ element: pinElemento(c), draggable: true, anchor: 'bottom' }).setLngLat([c.mapa_lng, c.mapa_lat]).addTo(mapa);
    marcador.getElement().addEventListener('click', async (ev) => {
      ev.stopPropagation();
      if (await formPin({ cliente: c, lat: c.mapa_lat, lng: c.mapa_lng, clientes })) ruta();
    });
    marcador.on('dragend', async () => {
      const { lat, lng } = marcador.getLngLat();
      try { await datos.guardarCliente({ id: c.id, mapa_lat: Number(lat.toFixed(5)), mapa_lng: Number(lng.toFixed(5)) }); c.mapa_lat = lat; c.mapa_lng = lng; aviso('Pin movido'); }
      catch (e) { aviso(e.message, true); marcador.setLngLat([c.mapa_lng, c.mapa_lat]); }
    });
  }
  const volarA = (lng, lat, zoom = 6) => mapa.flyTo({ center: [lng, lat], zoom, essential: true });

  // ---------- pin verde que se está ubicando ----------
  let actual = null;      // cliente que se está ubicando
  let temporal = null;    // marcador verde
  function ponerTemporal(lng, lat) {
    if (!temporal) {
      temporal = new ml.Marker({ element: h('span', { class: 'pin-mapa nuevo' }, h('img', { src: 'isotipo.svg', alt: '' })), draggable: true, anchor: 'bottom' }).setLngLat([lng, lat]).addTo(mapa);
      temporal.on('dragend', () => { const p = temporal.getLngLat(); completarLugar(p.lat, p.lng); });
    } else temporal.setLngLat([lng, lat]);
  }
  function sacarTemporal() { if (temporal) { temporal.remove(); temporal = null; } }

  // Al mover el pin a mano, si la ciudad quedó vacía, se completa sola.
  async function completarLugar(lat, lng) {
    const f = panelLado.querySelector('form.ubicar');
    if (!f) return;
    const sug = await lugarDePunto(lat.toFixed(5), lng.toFixed(5));
    if (!f.mapa_ciudad.value && sug.ciudad) f.mapa_ciudad.value = sug.ciudad;
    if (!f.mapa_pais.value && sug.pais) f.mapa_pais.value = sug.pais;
  }

  // ---------- buscador ----------
  function buscador() {
    const q = inp('q', '', { type: 'search', placeholder: 'Buscar ciudad o dirección', 'aria-label': 'Buscar un lugar' });
    const res = h('ul', { class: 'mapa-resultados' });
    const ir = async () => {
      const texto = q.value.trim();
      if (!texto) return;
      poner(res, h('li', { class: 'suave chico', text: 'Buscando…' }));
      try {
        const lugares = await buscarLugar(texto);
        poner(res, lugares.length ? lugares.map((l) => h('li', {}, h('button', { type: 'button', onclick: () => {
          volarA(l.lng, l.lat, 9); poner(res);
          if (actual) ponerTemporal(l.lng, l.lat);
        } }, l.nombre))) : h('li', { class: 'suave chico', text: 'No encontré ese lugar.' }));
      } catch (e) { poner(res, h('li', { class: 'chico', text: e.message })); }
    };
    q.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); ir(); } });
    return h('div', { class: 'mapa-buscar' }, h('div', { class: 'fila-buscar' }, q, h('button', { class: 'btn sec mini', type: 'button', onclick: ir }, 'Buscar')), res);
  }

  // ---------- paso 2 y 3: ubicar un cliente ----------
  async function ubicar(c) {
    actual = c;
    ayuda.lastChild.textContent = 'Arrastrá el pin verde o tocá el lugar exacto';
    const ciudadFicha = c.mapa_ciudad || (c.ciudad || '').replace(/\s*\(.*\)\s*/g, ' ').trim();
    const form = h('form', { class: 'ubicar grilla-form', novalidate: true },
      h('div', { class: 'ubicar-cab entera' }, avatar(c), h('div', {}, h('p', { class: 'chico suave', text: 'Ubicando' }), h('strong', { text: c.nombre }))),
      h('p', { class: 'chico suave entera ubicar-estado', text: 'Buscando su ciudad…' }),
      campo('Nombre que se ve en la web', inp('mapa_nombre', c.mapa_nombre || c.nombre, { maxlength: 200 }), 'entera'),
      campo('Ciudad *', inp('mapa_ciudad', ciudadFicha, { required: true })),
      campo('País', inp('mapa_pais', c.mapa_pais || 'Argentina')),
      h('div', { class: 'campo entera' }, h('span', { text: 'Servicios que se ven' }),
        h('div', { class: 'chips' }, SERV_MAPA.map(([v, t]) => h('label', {}, h('input', { type: 'checkbox', name: 'mapa_servicios', value: v, checked: (c.mapa_servicios || []).includes(v) }), h('span', { text: t }))))),
      h('div', { class: 'campo entera' }, h('span', { text: 'Estado' }), segmento('mapa_estado', [['en marcha', 'En marcha'], ['entregado', 'Entregado']], c.mapa_estado || 'en marcha')),
      h('div', { class: 'acciones entera' },
        h('button', { class: 'btn sec', type: 'button', onclick: () => { actual = null; sacarTemporal(); pintarLado(); } }, 'Cancelar'),
        h('button', { class: 'btn', type: 'submit' }, icono('pin'), 'Publicar en la web')));
    form.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      if (!temporal) return aviso('Primero tocá el globo para poner el pin.', true);
      const fd = new FormData(form);
      const ciudad = String(fd.get('mapa_ciudad') || '').trim();
      if (!ciudad) return aviso('Escribí la ciudad.', true);
      const p = temporal.getLngLat();
      try { await intentar(() => datos.guardarCliente({
        id: c.id, mapa_publicar: true, mapa_lat: Number(p.lat.toFixed(5)), mapa_lng: Number(p.lng.toFixed(5)), mapa_ciudad: ciudad,
        mapa_pais: String(fd.get('mapa_pais') || '').trim() || null,
        mapa_nombre: String(fd.get('mapa_nombre') || '').trim() || null,
        mapa_servicios: fd.getAll('mapa_servicios'), mapa_estado: fd.get('mapa_estado') || 'en marcha',
      }), c.nombre + ' ya está en el mapa'); } catch { return; } // el aviso de error ya se mostró
      if (paraCliente) location.hash = '#/mapa'; else ruta();
    });
    poner(panelLado, h('section', { class: 'panel' }, form));
    const estado = form.querySelector('.ubicar-estado');
    // El mapa vuela solo a la ciudad de la ficha y deja el pin ahí.
    if (c.mapa_lat != null) { ponerTemporal(c.mapa_lng, c.mapa_lat); volarA(c.mapa_lng, c.mapa_lat, 9); estado.textContent = 'Arrastrá el pin si querés moverlo.'; return; }
    const consulta = [ciudadFicha, c.mapa_pais || 'Argentina'].filter(Boolean).join(', ');
    try {
      const [l] = ciudadFicha ? await buscarLugar(consulta) : [];
      if (actual !== c) return; // eligió otro mientras buscaba
      if (l) { ponerTemporal(l.lng, l.lat); volarA(l.lng, l.lat, 9); estado.textContent = `Lo puse en ${ciudadFicha}. Arrastrá el pin si querés afinar el lugar.`; }
      else estado.textContent = 'No encontré su ciudad: tocá el globo donde va (o usá el buscador).';
    } catch { estado.textContent = 'No pude buscar la ciudad: tocá el globo donde va.'; }
  }

  // ---------- panel de la derecha ----------
  function filaPorUbicar(c) {
    return h('li', {}, avatar(c),
      h('div', { class: 'cuerpo' }, h('p', {}, h('strong', { text: c.nombre })),
        h('p', { class: 'chico suave', text: c.mapa_ciudad || c.ciudad || 'Sin ciudad en la ficha' })),
      h('button', { class: 'btn mini', type: 'button', onclick: () => ubicar(c) }, icono('pin'), 'Ubicar'));
  }
  function filaPublicado(c) {
    return h('li', {}, avatar(c),
      h('div', { class: 'cuerpo' }, h('p', {}, h('strong', { text: c.mapa_nombre || c.nombre })),
        h('p', { class: 'chico suave', text: [c.mapa_ciudad, c.mapa_pais].filter(Boolean).join(', ') + ' · ' + (c.mapa_estado === 'entregado' ? 'Entregado' : 'En marcha') })),
      h('button', { class: 'btn sec mini', type: 'button', onclick: () => volarA(c.mapa_lng, c.mapa_lat) }, 'Ver'),
      h('button', { class: 'btn sec mini btn-icono', type: 'button', 'aria-label': 'Editar pin de ' + c.nombre, onclick: async () => { if (await formPin({ cliente: c, lat: c.mapa_lat, lng: c.mapa_lng, clientes })) ruta(); } }, icono('editar')),
      h('button', { class: 'btn peligro mini btn-icono', type: 'button', 'aria-label': 'Sacar del mapa a ' + c.nombre, onclick: async () => { if (await quitarPin(c)) ruta(); } }, icono('borrar')));
  }
  function pintarLado() {
    ayuda.lastChild.textContent = 'Elegí un cliente en "Por ubicar" o tocá el globo';
    poner(panelLado,
      h('section', { class: 'panel' }, buscador()),
      h('section', { class: 'panel' }, h('h2', { text: `Por ubicar (${porUbicar.length})` }),
        h('ul', { class: 'lista' }, porUbicar.length ? porUbicar.map(filaPorUbicar)
          : [h('li', { class: 'vacio-li' }, h('p', { class: 'suave', text: 'Todos tus clientes ya están en el mapa.' }))])),
      h('section', { class: 'panel' }, h('h2', { text: `En la web (${conPin.length})` }),
        h('ul', { class: 'lista' }, conPin.length ? conPin.map(filaPublicado)
          : [h('li', { class: 'vacio-li' }, h('p', { class: 'suave', text: 'Todavía no hay pines publicados.' }))])));
  }
  pintarLado();

  // Tocar el globo: si estás ubicando a alguien, mueve su pin; si no, abre el cuadro de siempre.
  mapa.on('click', async (ev) => {
    const { lat, lng } = ev.lngLat;
    if (actual) { ponerTemporal(lng, lat); completarLugar(lat, lng); return; }
    ponerTemporal(lng, lat);
    const sugerencia = await lugarDePunto(lat.toFixed(5), lng.toFixed(5));
    const ok = await formPin({ lat: lat.toFixed(5), lng: lng.toFixed(5), clientes, sugerencia });
    if (ok) ruta(); else sacarTemporal();
  });

  // Viene desde la ficha ("Ubicar en el mapa"): arranca directo con ese cliente.
  const objetivo = paraCliente ? clientes.find((c) => c.id === paraCliente) : null;
  if (objetivo) ubicar(objetivo);
}

// ------------------------------------------------------------------
// Gráficos
// ------------------------------------------------------------------
// Escala "linda": 0, 250 mil, 500 mil…
function escala(max) {
  if (max <= 0) return { tope: 1, paso: 1 };
  const bruto = max / 4;
  const pot = 10 ** Math.floor(Math.log10(bruto));
  const paso = [1, 2, 2.5, 5, 10].map((x) => x * pot).find((x) => x >= bruto);
  return { tope: Math.ceil(max / paso) * paso, paso };
}
function barra(x, y, w, alto, r = 4) {
  if (alto <= 0) return '';
  const rr = Math.min(r, alto, w / 2);
  return `M${x},${y + alto}V${y + rr}Q${x},${y} ${x + rr},${y}H${x + w - rr}Q${x + w},${y} ${x + w},${y + rr}V${y + alto}Z`;
}
function ponerTooltip(cont, tip, x, y, titulo, filas) {
  poner(tip, h('b', { text: titulo }), ...filas.map(([color, t]) => h('div', {}, color ? h('i', { class: color }) : null, t)));
  tip.hidden = false;
  const r = cont.getBoundingClientRect();
  tip.style.left = Math.max(70, Math.min(r.width - 70, x)) + 'px';
  tip.style.top = y + 'px';
}

function graficoMeses(meses, moneda) {
  const W = 520, H = 280, m = { t: 12, r: 6, b: 30, l: 56 };
  const ancho = W - m.l - m.r, alto = H - m.t - m.b;
  const { tope, paso } = escala(Math.max(...meses.map((x) => Math.max(x.ingresos, x.gastos))));
  const y = (v) => m.t + alto - (v / tope) * alto;
  const banda = ancho / 12;
  const bw = Math.min(18, (banda - 10) / 2);
  const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Ingresos y gastos por mes, en ' + moneda });
  for (let v = 0; v <= tope; v += paso) {
    svg.append(s('line', { class: v === 0 ? 'base' : 'grid', x1: m.l, x2: W - m.r, y1: y(v), y2: y(v) }),
      s('text', { class: 'eje', x: m.l - 8, y: y(v) + 4, 'text-anchor': 'end' }, compacto.format(v)));
  }
  const cont = h('div', { class: 'grafico' });
  const tip = h('div', { class: 'tooltip', hidden: true });
  meses.forEach((x, i) => {
    const cx = m.l + banda * i + banda / 2;
    svg.append(
      s('path', { d: barra(cx - bw - 1, y(x.ingresos), bw, m.t + alto - y(x.ingresos)), class: 'b-ing' }),
      s('path', { d: barra(cx + 1, y(x.gastos), bw, m.t + alto - y(x.gastos)), class: 'b-gas' }),
      s('text', { class: 'eje', x: cx, y: H - 8, 'text-anchor': 'middle' }, x.nombre));
    const hit = s('rect', { x: m.l + banda * i, y: m.t, width: banda, height: alto, fill: 'transparent' });
    const mostrar = () => {
      const esc = cont.getBoundingClientRect().width / W;
      ponerTooltip(cont, tip, cx * esc, y(Math.max(x.ingresos, x.gastos)) * esc, x.largo, [
        ['serie-ingreso', 'Ingresos ' + plata(x.ingresos, moneda)], ['serie-gasto', 'Gastos ' + plata(x.gastos, moneda)], [null, 'Resultado ' + plata(x.resultado, moneda)]]);
    };
    hit.addEventListener('pointerenter', mostrar);
    hit.addEventListener('pointerdown', mostrar);
    hit.addEventListener('pointerleave', () => { tip.hidden = true; });
    svg.append(hit);
  });
  cont.append(svg, tip);
  return cont;
}

function graficoCategorias(cats, moneda, total) {
  // Barras horizontales en HTML: el texto queda legible en el celular.
  const max = cats[0][1];
  return h('div', { class: 'cats', role: 'list' }, cats.map(([nombre, v]) => {
    const relleno = h('span', { class: 'cats-barra serie-gasto' });
    relleno.style.width = Math.max(1, v / max * 100) + '%';
    return h('div', { class: 'cats-fila', role: 'listitem', title: `${nombre}: ${plata(v, moneda)} (${(v / total * 100).toFixed(1)}%)` },
      h('span', { class: 'cats-nombre', text: nombre }),
      h('span', { class: 'cats-pista' }, relleno),
      h('span', { class: 'cats-valor mono', text: plata(v, moneda) + ' · ' + Math.round(v / total * 100) + '%' }));
  }));
}

// ------------------------------------------------------------------
// Registro y copias (solo Luciano)
// ------------------------------------------------------------------
async function vistaRegistro() {
  const [regs, perfiles, pendientes] = await Promise.all([datos.listarAuditoria(), datos.listarPerfiles(),
    datos.cuentasPendientes ? datos.cuentasPendientes().catch(() => null) : null]);
  const quien = Object.fromEntries(perfiles.map((p) => [p.id, p.nombre]));
  const ACC = { insert: 'creó', update: 'editó', delete: 'borró', ingreso: 'entró al panel' };
  const TAB = { clientes: 'cliente', historial: 'historial', acuerdos: 'trato', movimientos: 'movimiento', archivos: 'PDF', sesion: '' };
  const resumen = (r) => {
    const d = r.detalle?.despues || r.detalle || {};
    return d.nombre || d.concepto || (d.categoria ? `${d.categoria} ${plata(d.monto, d.moneda)}` : '') || (d.texto ? d.texto.slice(0, 80) : '');
  };
  const copia = async () => {
    const d = await datos.copia();
    descargar(`vectyo-panel-copia-${hoyISO()}.json`, JSON.stringify(d, null, 2), 'application/json');
  };
  const pipeline = async () => {
    const [todosCl, ac] = await Promise.all([datos.listarClientes(), datos.listarTodosAcuerdos()]);
    const cl = todosCl.filter(esMio);
    const cab = ['id', 'fecha_ingreso', 'negocio', 'rubro', 'ciudad', 'contacto', 'whatsapp', 'instagram', 'web', 'origen', 'servicio_interes', 'etapa', 'responsable', 'proxima_accion', 'fecha_proxima_accion', 'monto_estimado', 'moneda', 'notas'];
    const esc = (v) => { const t = String(v ?? '').replace(/\r?\n/g, ' '); return /[",;]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t; };
    const filas = [...cl].sort((x, y) => String(x.creado_en).localeCompare(String(y.creado_en))).map((c, i) => {
      const a = ac.find((x) => x.cliente_id === c.id && x.estado !== 'cancelado');
      return [i + 1, String(c.creado_en || '').slice(0, 10), c.nombre, c.rubro, c.ciudad, c.contacto, c.whatsapp, c.instagram, c.web, c.origen, (c.servicios || []).join(' + '), c.etapa, c.responsable, c.proxima_accion, c.fecha_proxima_accion, a?.monto, a?.moneda || 'ARS', c.notas].map(esc).join(',');
    });
    descargar('pipeline.csv', '﻿' + [cab.join(','), ...filas].join('\r\n') + '\r\n', 'text/csv;charset=utf-8');
  };
  // Cuentas nuevas: hasta que se aprueban no ven nada del panel (SQL 15).
  const decidir = (c, si) => intentar(async () => { await datos.aprobarCuenta(c.id, si); ruta(); }, si ? `${c.nombre} ya puede entrar.` : 'Listo.').catch(() => {});
  // Desde el SQL 26 nadie espera aprobación. Si quedó alguna (todavía no se corrió), se puede aprobar acá.
  const bloquePendientes = !pendientes?.length ? null :
    h('section', { class: 'panel' }, h('h2', { text: `Cuentas sin aprobar (${pendientes.length})` }),
      h('p', { class: 'suave chico bloque', text: 'Corré 26-bolsa-y-en-vivo.sql en Supabase y todas quedan aprobadas solas, sin este paso.' }),
      h('ul', { class: 'lista' }, pendientes.map((c) => h('li', {},
        h('div', { class: 'cuerpo' }, h('strong', { text: c.nombre || 'Sin nombre' }),
          h('p', { class: 'chico suave', text: `${c.email || ''} · se registró el ${fechaLinda(c.creada)}` })),
        h('div', { class: 'acciones' },
          h('button', { class: 'btn', text: 'Aprobar', onclick: () => decidir(c, true) }))))));
  poner($main,
    h('div', { class: 'encabezado' }, h('h1', { text: 'Registro y copias' })),
    bloquePendientes,
    await bloqueRoles(perfiles),
    h('section', { class: 'panel' }, h('h2', { text: 'Copias de seguridad' }),
      h('p', { class: 'suave bloque', text: 'Una vez por semana: descargá la copia y guardala en la carpeta privada de Drive "Vectyo/Copias del panel". Los PDF no van en la copia: guardá los originales también en Drive.' }),
      h('div', { class: 'acciones' },
        h('button', { class: 'btn', text: 'Descargar copia completa', onclick: () => intentar(copia, 'Copia descargada.').catch(() => {}) }),
        h('button', { class: 'btn sec', text: 'Exportar pipeline.csv', onclick: () => intentar(pipeline, 'pipeline.csv descargado.').catch(() => {}) }))),
    h('section', { class: 'panel tabla-env' }, h('h2', { text: 'Quién hizo qué (últimos 300)' }),
      regs.length ? h('table', {}, h('thead', {}, h('tr', {}, ['Cuándo', 'Quién', 'Qué', 'Detalle'].map((t) => h('th', { text: t })))),
        h('tbody', {}, regs.map((r) => h('tr', {},
          h('td', { class: 'mono chico', text: new Date(r.cuando).toLocaleString('es-AR', { dateStyle: 'short', timeStyle: 'short' }) }),
          h('td', { text: r.quien_nombre || quien[r.quien] || 'Sistema' }),
          h('td', { text: `${ACC[r.accion] || r.accion} ${TAB[r.tabla] ?? r.tabla}`.trim() }),
          h('td', { class: 'chico suave', text: resumen(r) }))))) :
        h('p', { class: 'suave', text: 'Sin registros todavía.' })));
}

// ------------------------------------------------------------------
// Organigrama v0.1 (SQL 23 a 25): espacio compartido de Juan Manuel y Luciano. El editor está en
// organigrama.js y se carga solo al abrir esta pestaña.
// ------------------------------------------------------------------
const tieneExclusivo = (sec) => !!yo?.exclusivos?.includes(sec);
let organigramaActivo = null;
async function vistaOrganigrama() {
  const [{ montarOrganigrama }, guardado, cambios] = await Promise.all([import('./organigrama.js'), datos.leerOrganigrama(),
    datos.cambiosOrganigrama().catch(() => [])]);
  const estado = h('span', { class: 'org-estado chico suave', role: 'status', text: 'Guardado' });
  const ultimo = h('span', { class: 'org-ultimo chico suave' });
  const pintarUltimo = (nombre, cuando) => { ultimo.textContent = nombre && cuando ? `Último cambio: ${nombre}, ${haceCuanto(cuando)}` : ''; };
  pintarUltimo(guardado.actualizado_nombre, guardado.actualizado_en);
  const TXT = { cambios: 'Cambios sin guardar…', guardando: 'Guardando…', guardado: 'Guardado', error: 'No se pudo guardar' };
  const editor = h('div', { class: 'org-raiz' });
  poner($main,
    h('div', { class: 'org-exclusivo', role: 'note' }, icono('candado'), h('strong', { text: 'Acceso exclusivo: Juan Manuel y Luciano' }),
      h('span', { class: 'chico', text: 'Es un espacio de trabajo de los dos: lo que cambia uno lo ve el otro, y queda anotado quién hizo qué.' })),
    h('div', { class: 'encabezado' }, h('h1', {}, 'Organigrama ', h('span', { class: 'chip', text: 'v0.1' })),
      h('div', { class: 'org-estados' }, estado, ultimo)),
    editor);
  const org = montarOrganigrama(editor, {
    inicial: guardado.datos,
    version: guardado.version || 0,
    guardar: async (d, v) => {
      const r = await datos.guardarOrganigrama(d, v);
      if (!r.conflicto) pintarUltimo(r.actualizado_nombre || yo.nombre, r.actualizado_en || new Date().toISOString());
      return r;
    },
    leer: () => datos.leerOrganigrama(),
    registrar: async (texto) => { await datos.registrarCambioOrganigrama(texto); org.mostrarCambios(await datos.cambiosOrganigrama()); },
    miNombre: yo.nombre,
    haceCuanto,
    alEstado: (e, msg) => { estado.textContent = TXT[e] || e; estado.classList.toggle('error', e === 'error'); if (e === 'error' && msg) aviso(msg, true); },
    claveVista: 'vy-org-vista-' + yo.id,
  });
  org.mostrarCambios(cambios);
  // En vivo: si el otro guarda, se trae lo suyo; si anota un cambio, se actualiza la lista.
  let dejar = null;
  try {
    dejar = datos.escucharOrganigrama(async (ev) => {
      try {
        if (ev.tipo === 'registro') org.mostrarCambios(await datos.cambiosOrganigrama());
        else { const r = await datos.leerOrganigrama(); org.aplicarRemoto(r); pintarUltimo(r.actualizado_nombre, r.actualizado_en); }
      } catch (e) { console.warn(e); }
    });
  } catch (e) { console.warn(e); }
  organigramaActivo = { cerrar: async () => { dejar?.(); await org.cerrar(); } };
}

// Roles de todas las cuentas (SQL 21, tabla desde 2026-12-03): una fila por cuenta y el rol se cambia
// ahí mismo (se guarda al elegir). Administrador hay uno solo (Luciano): no se asigna desde acá.
const ROLES_ASIGNABLES = [['equipo', 'Equipo Vectyo'], ['usuario', 'Comunidad'], ['cliente', 'Cliente']];
const NOMBRE_ROL = { admin: 'Administrador', ...Object.fromEntries(ROLES_ASIGNABLES) };
async function bloqueRoles(perfiles = []) {
  if (!datos.cuentasConRol) return null;
  const [cuentas, clientes] = await Promise.all([datos.cuentasConRol().catch(() => null), datos.listarClientes()]);
  if (cuentas === null) return null;
  const fotoDe = new Map(perfiles.map((p) => [p.id, p]));
  const cuenta = (r) => cuentas.filter((c) => c.rol === r).length;
  let filtro = sessionStorage.getItem('vy-filtro-roles') || '';
  if (filtro && !cuenta(filtro)) filtro = '';
  const seg = segmento('filtro-roles', [['', `Todas (${cuentas.length})`], ['equipo', `Equipo (${cuenta('equipo')})`],
    ['cliente', `Clientes (${cuenta('cliente')})`], ['usuario', `Comunidad (${cuenta('usuario')})`]], filtro);
  const buscar = inp('q-roles', '', { type: 'search', placeholder: 'Buscar por nombre, @usuario o mail', 'aria-label': 'Buscar cuentas' });
  const cuerpoTabla = h('tbody');
  seg.addEventListener('change', (ev) => { filtro = ev.target.value; sessionStorage.setItem('vy-filtro-roles', filtro); pintar(); });
  buscar.addEventListener('input', () => pintar());
  const opcionesEmpresa = [['', 'Elegí la empresa…'], ...clientes.map((c) => [c.id, c.nombre])];

  function fila(c) {
    const p = { ...(fotoDe.get(c.id) || {}), ...c };
    const quien = h('td', { class: 'roles-quien' }, avatarPerfil(p, 'mini'),
      h('div', { class: 'roles-nombre' },
        c.rol === 'equipo' || c.rol === 'admin'
          ? h('a', { href: '#/persona/' + encodeURIComponent(c.id), class: 'recorte', text: c.nombre || 'Sin nombre', title: 'Ver perfil y tareas completadas' })
          : h('strong', { class: 'recorte', text: c.nombre || 'Sin nombre' }),
        h('span', { class: 'chico suave recorte', text: [c.usuario ? '@' + c.usuario : null, c.contacto].filter(Boolean).join(' · ') }),
        (c.empresas || []).length ? h('span', { class: 'chico recorte', text: 'Empresa: ' + c.empresas.map((e) => e.nombre).join(', ') }) : null));
    const desde = h('td', { class: 'chico suave mono roles-desde', text: c.creada ? fechaLinda(c.creada) : '—' });
    if (c.rol === 'admin') return h('tr', {}, quien, desde, h('td', {}, h('span', { class: 'chip compartido', text: 'Administrador' }), h('span', { class: 'chico suave roles-nota', text: 'Hay uno solo' })));

    const rol = sel('rol', [['admin', 'Administrador'], ...ROLES_ASIGNABLES], c.rol, { 'aria-label': `Rol de ${c.nombre}` });
    rol.querySelector('option[value="admin"]').disabled = true; // admin hay uno solo
    const empresa = sel('empresa', opcionesEmpresa, '', { 'aria-label': `Empresa de ${c.nombre}` });
    const estado = h('span', { class: 'chico suave roles-estado', role: 'status' });
    const sumarEmp = h('button', { class: 'btn mini', type: 'button', text: c.rol === 'cliente' ? 'Sumar empresa' : 'Guardar' });
    const actualizar = () => {
      const esCli = rol.value === 'cliente';
      empresa.hidden = !esCli; sumarEmp.hidden = !esCli;
      sumarEmp.disabled = !empresa.value;
    };
    const guardar = async () => {
      const nuevo = rol.value;
      if (nuevo === 'cliente' && !empresa.value) { actualizar(); empresa.focus(); estado.textContent = 'Elegí la empresa y tocá Guardar.'; return; }
      if (c.rol === 'cliente' && nuevo !== 'cliente' && !await confirmar('¿Quitarle el portal?', `${c.nombre} va a dejar de ver el portal de ${c.empresas.map((e) => e.nombre).join(', ') || 'su empresa'}.`, 'Sí, cambiar el rol')) { rol.value = c.rol; actualizar(); return; }
      const emp = clientes.find((x) => x.id === empresa.value);
      rol.disabled = true; estado.textContent = 'Guardando…';
      try {
        await datos.asignarRol(c.id, nuevo, nuevo === 'cliente' ? empresa.value : null);
        aviso(nuevo === 'cliente' ? `${c.nombre} ahora es cliente de ${emp?.nombre}.` : `${c.nombre} ahora es ${NOMBRE_ROL[nuevo]}.`);
        ruta();
      } catch (e) { aviso(e.message, true); rol.value = c.rol; estado.textContent = ''; rol.disabled = false; actualizar(); }
    };
    rol.addEventListener('change', () => { actualizar(); if (rol.value !== 'cliente' && rol.value !== c.rol) guardar(); else estado.textContent = rol.value === 'cliente' && c.rol !== 'cliente' ? 'Elegí la empresa.' : ''; });
    empresa.addEventListener('change', actualizar);
    sumarEmp.addEventListener('click', guardar);
    actualizar();
    return h('tr', {}, quien, desde, h('td', {}, h('div', { class: 'roles-control' }, rol, empresa, sumarEmp, estado)));
  }
  function pintar() {
    const q = buscar.value.trim().toLowerCase();
    const vis = cuentas.filter((c) => (!filtro || c.rol === filtro) && (!q || [c.nombre, c.usuario, c.contacto].join(' ').toLowerCase().includes(q)));
    poner(cuerpoTabla, vis.length ? vis.map(fila) : h('tr', {}, h('td', { colspan: 3, class: 'suave', text: 'No hay cuentas que coincidan.' })));
  }
  pintar();
  return h('section', { class: 'panel tabla-env' }, h('h2', { text: `Cuentas y roles (${cuentas.length})` }),
    h('p', { class: 'suave bloque', text: 'Todo el que se registra entra al toque como Comunidad (su panel y la Red). Para que vea y tome tareas, pasalo a Equipo. Cliente: solo Mi empresa, el estado del proyecto y el chat con Vectyo. El rol se guarda apenas lo elegís.' }),
    h('div', { class: 'filtros' }, seg, buscar),
    h('table', { class: 'tabla-roles' },
      h('thead', {}, h('tr', {}, h('th', { text: 'Cuenta' }), h('th', { text: 'Se unió' }), h('th', { text: 'Rol' }))),
      cuerpoTabla));
}

// ------------------------------------------------------------------
datos?.alCambiarSesion?.((ev) => { if (ev === 'SIGNED_OUT' && yo) { yo = null; pantallaLogin(); } });
iniciar();
