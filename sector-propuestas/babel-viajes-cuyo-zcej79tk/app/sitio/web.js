// Lo que comparten todas las páginas del sitio: barra, pie, animaciones, tarjetas de salidas,
// la animación de despegue al tocar un destino y la ficha de cada salida.
import * as D from '../assets/datos.js';
import * as S from '../assets/store.js';
import { ico, iconos } from '../assets/iconos.js';
import { ESTATICAS } from './estaticas.js';

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const src = p => !p ? '' : /^(data:|https?:|blob:|\.\.\/)/.test(p) ? p : '../' + p;
export const esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export { D, S, ico, iconos };
export const WA = { 'San Luis': '542664315538', Mendoza: '' }; // el de Mendoza, a confirmar con Babel
export const wa = (txt, suc = 'San Luis') => `https://wa.me/${WA[suc] || ''}?text=${encodeURIComponent(txt)}`;
export const publicadas = () => D.salidas().filter(s => s.publicada);
const usd = n => 'USD ' + Number(n).toLocaleString('es-AR');

// ---------------------------------------------------------------- logo
export const logo = (blanco = false) => `<a class="logo${blanco ? ' blanco' : ''}" href="index.html" aria-label="Babel Viajes Cuyo, inicio"><span class="lg-wrap"><img class="lg-g" src="../img/marca/globo-${blanco ? 'blanco' : 'azul'}.png" alt=""><img class="lg-p" src="../img/marca/palabra-${blanco ? 'blanco' : 'azul'}.png" alt="Babel Viajes"></span><span class="lg-c">Cuyo</span></a>`;

// ---------------------------------------------------------------- barra y pie
const PAGS = [['index', 'Inicio'], ['salidas', 'Salidas'], ['familias', 'En familia'], ['nosotros', 'Nosotros'], ['sucursales', 'Sucursales']];
const G_SVG = '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';
export { G_SVG };
const sesion = () => { const id = S.get('clienteSesion'); return id && D.cli(id); };

function barra(pag, oscura) {
  const yo = sesion();
  return `<header class="nav${oscura ? ' oscura' : ''}" id="nav">${logo()}
    <ul>${PAGS.map(([p, n]) => `<li><a href="${p}.html" class="${p === pag ? 'on' : ''}">${n}</a></li>`).join('')}<span class="pastilla" aria-hidden="true"></span></ul>
    <div class="der"><a class="btn ${oscura ? 'vid-osc' : 'vid'} chico ent" href="${yo ? '../cliente.html' : 'ingresar.html'}">${yo ? `<span style="width:24px;height:24px;border-radius:50%;display:grid;place-items:center;background:var(--az);color:#fff;font:700 11px var(--f-txt)">${esc(yo.ini)}</span><span>Mi viaje</span>` : `${ico('persona')}<span>Mi viaje</span>`}</a>
      <button class="hamb" aria-label="Menú"><i></i></button></div></header>`;
}
const RED = {
  ig: '<svg viewBox="0 0 24 24" class="ic"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".6" fill="currentColor"/></svg>',
  fb: '<svg viewBox="0 0 24 24" class="ic"><path d="M14 8.5V7c0-.8.5-1.5 1.5-1.5H17V2.5h-2.5C11.9 2.5 11 4.3 11 6.6v1.9H8.5v3H11V21.5h3V11.5h2.6l.4-3z"/></svg>',
  wa: '<svg viewBox="0 0 24 24" class="ic"><path d="M4 20l1.2-3.8A8 8 0 1 1 8 19z"/><path d="M9 8.8c.2 1.9 2.3 4.6 5 5.4l1.3-1.2 1.6.9c-.3 1.2-1.3 1.8-2.4 1.6-3.3-.6-6.2-3.5-6.6-6.6-.1-1.1.6-2 1.7-2.3l.9 1.6z"/></svg>',
  tt: '<svg viewBox="0 0 24 24" class="ic"><path d="M14 3v11.5a3.5 3.5 0 1 1-3-3.46M14 3c.4 2.6 2.3 4.4 5 4.6"/></svg>',
};
function pie() {
  return `<footer class="pie"><div class="envase">
    <div class="arriba">
      <div class="marca">${logo(true)}<p>Agencia de viajes y turismo de la red Babel Viajes, con casa en San Luis y en Mendoza. Te armamos el viaje y te acompañamos hasta que volvés.</p>
        <div class="redes"><a href="https://www.instagram.com/babelviajes.sanluis/" target="_blank" rel="noopener" aria-label="Instagram">${RED.ig}</a><a href="#" aria-label="Facebook (a confirmar)">${RED.fb}</a><a href="${wa('¡Hola! Quiero consultar por un viaje 🙌')}" target="_blank" rel="noopener" aria-label="WhatsApp">${RED.wa}</a><a href="#" aria-label="TikTok (a confirmar)">${RED.tt}</a></div></div>
      <div><h4>Viajes</h4><ul><li><a href="salidas.html">Todas las salidas</a></li><li><a href="salidas.html#f=Brasil">Brasil</a></li><li><a href="salidas.html#f=Grupales">Grupales</a></li><li><a href="salidas.html#f=Europa">Europa</a></li><li><a href="salidas.html#f=Caribe">Caribe</a></li></ul></div>
      <div><h4>La agencia</h4><ul><li><a href="nosotros.html">Nosotros</a></li><li><a href="nosotros.html#equipo">El equipo</a></li><li><a href="familias.html">Viajar en familia</a></li><li><a href="familias.html#preguntas">Preguntas frecuentes</a></li></ul></div>
      <div><h4>Contacto</h4><ul><li><a href="sucursales.html#san-luis">Casa en San Luis</a></li><li><a href="sucursales.html#mendoza">Casa en Mendoza</a></li><li><a href="${wa('¡Hola! Quiero consultar por un viaje 🙌')}" target="_blank" rel="noopener">WhatsApp 0266 431-5538</a></li><li><a href="ingresar.html">Mi viaje</a></li></ul></div>
      <div><h4>Legales</h4><ul><li><a href="legales.html#privacidad">Política de privacidad</a></li><li><a href="legales.html#terminos">Términos y condiciones</a></li><li><a href="legales.html#cookies">Cookies</a></li><li><a href="legales.html#arrepentimiento">Botón de arrepentimiento</a></li></ul></div>
    </div>
    <div class="pagos"><span class="pg-t">Medios de pago</span>${['Visa', 'Mastercard', 'American Express', 'Cabal', 'Naranja X', 'Transferencia', 'Efectivo en la oficina'].map(x => `<span class="pg">${x}</span>`).join('')}<span class="pg-n">Cuotas sin interés con tarjetas bancarias · medios a confirmar con Babel</span></div>
    <div class="simbolos">
      <div class="s"><img class="bandera" src="../img/simbolos/argentina.svg" alt="Bandera argentina">Argentina</div>
      <div class="s"><img src="../img/simbolos/escudo-san-luis.png" alt="Escudo de San Luis">San Luis</div>
      <div class="s"><img src="../img/simbolos/escudo-mendoza.png" alt="Escudo de Mendoza">Mendoza</div>
      <div class="der"><a class="arrepent" href="legales.html#arrepentimiento">Botón de arrepentimiento</a><div class="qr-fiscal" title="Data fiscal: se carga el código de AFIP/ARCA">DATA<br>FISCAL<br>a cargar</div></div>
    </div>
    <div class="abajo"><span>© ${new Date().getFullYear()} Babel Viajes Cuyo · Franquicia de la red Babel Viajes · Legajo EVT 17290</span>
      <nav><a href="https://www.argentina.gob.ar/produccion/defensadelconsumidor/formulario" target="_blank" rel="noopener">Defensa de las y los consumidores. Para reclamos ingresá acá</a></nav>
      <a class="vectyo" href="https://vectyo.com" target="_blank" rel="noopener">Diseño y desarrollo <img src="../img/vectyo-logo-horizontal-blanco.svg" alt="Vectyo"></a></div>
    <p class="marca-prot">Prototipo hecho por Vectyo para Babel Viajes · fotos de destinos ilustrativas (Unsplash), créditos en <a href="legales.html#fotos" style="text-decoration:underline">Legales</a>.</p>
  </div></footer>`;
}

// ---------------------------------------------------------------- arranque de cada página
export function armar(pag, { oscura = false } = {}) {
  document.body.insertAdjacentHTML('afterbegin', barra(pag, oscura));
  document.body.insertAdjacentHTML('beforeend', pie());
  waFlotante(pag);
  iconos();
  navegacion(oscura);
  aparecer(document);
  ondas();
  addEventListener('pageshow', e => e.persisted && aparecer(document));
}

function navegacion(oscura) {
  const nav = $('#nav'), ul = $('ul', nav), pas = $('.pastilla', nav);
  const mover = a => { if (!a) { pas.style.opacity = 0; return; } pas.style.opacity = 1; pas.style.left = a.offsetLeft + 'px'; pas.style.width = a.offsetWidth + 'px'; };
  const activo = () => $('a.on', ul);
  requestAnimationFrame(() => mover(activo()));
  document.fonts?.ready.then(() => mover(activo()));
  $$('a', ul).forEach(a => a.addEventListener('mouseenter', () => mover(a)));
  ul.addEventListener('mouseleave', () => mover(activo()));
  addEventListener('resize', () => mover(activo()));
  $('.hamb', nav).addEventListener('click', () => nav.classList.toggle('abierta'));
  const alto = () => ($('.heroe, .cab-pag.foto')?.offsetHeight || 0) - 90;
  const scroll = () => { const y = scrollY; nav.classList.toggle('chica', y > 40); if (oscura) { const o = y < alto(); nav.classList.toggle('oscura', o); $('.ent', nav).className = `btn ${o ? 'vid-osc' : 'vid'} chico ent`; } };
  addEventListener('scroll', scroll, { passive: true }); scroll();
}

// títulos que suben palabra por palabra y bloques que aparecen
export function partir(el) {
  if (el.dataset.partido) return; el.dataset.partido = 1; el.classList.add('partido');
  let i = 0;
  const rec = n => [...n.childNodes].forEach(c => {
    if (c.nodeType === 3) { const f = document.createDocumentFragment(); c.textContent.split(/(\s+)/).forEach(w => { if (!w) return; if (/^\s+$/.test(w)) { f.append(w); return; } const s = document.createElement('span'); s.className = 'pal'; s.innerHTML = `<span style="--i:${i++}">${esc(w)}</span>`; f.append(s); }); c.replaceWith(f); }
    else if (c.nodeType === 1 && c.tagName !== 'BR') { if (c.classList.contains('ser') || c.tagName === 'EM') { const s = document.createElement('span'); s.className = 'pal'; c.replaceWith(s); const in2 = document.createElement('span'); in2.style.setProperty('--i', i++); in2.append(c); s.append(in2); } else rec(c); }
  });
  rec(el);
}
let io;
export function aparecer(raiz) {
  io ||= new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); } }), { threshold: .14, rootMargin: '0px 0px -6% 0px' });
  $$('[data-partir]', raiz).forEach(partir);
  $$('[data-aparece], .partido', raiz).forEach(el => el.classList.contains('visto') || io.observe(el));
}
function ondas() {
  document.addEventListener('pointerdown', e => {
    const b = e.target.closest('.btn'); if (!b) return;
    const r = b.getBoundingClientRect(), d = Math.max(r.width, r.height), o = document.createElement('span');
    o.className = 'onda'; o.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
    b.append(o); setTimeout(() => o.remove(), 650);
  });
  document.addEventListener('pointermove', e => { const c = e.target.closest?.('.sal'); if (!c) return; const r = c.getBoundingClientRect(); c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px'); }, { passive: true });
}

// ---------------------------------------------------------------- tarjeta de una salida
export function tarjeta(s, i = 0) {
  return `<a class="sal" href="salida-${s.id}.html" data-id="${s.id}" style="--i:${i}"><img src="${src(chica(s.img))}" alt="${esc(s.nombre)}" loading="lazy" class="${s.espejo ? 'espejo' : ''}"><span class="brillo"></span>
    <div class="arr"><span class="chip">${esc(s.region)}</span>${s.destacada ? `<span class="chip mg">${ico('estrella')}Destacada</span>` : ''}</div>
    <div class="abj"><h3>${esc(s.nombre)}</h3><div class="dias">${esc(s.dias)}</div>
      <div class="precio"><div>${s.precio ? `<small>desde · ${esc(s.base || 'por persona')}</small><b>${usd(s.precio)}</b>` : '<small>Precio</small><b>A consultar</b>'}</div><span class="ver">${ico('ir')}</span></div></div></a>`;
}

// ---------------------------------------------------------------- despegue + ficha
// al tocar un destino: la foto crece hasta ocupar la pantalla, cruza un avión y aparece el nombre; después se abre la ficha
export function conectarSalidas() {
  document.addEventListener('click', e => {
    const c = e.target.closest('.sal[data-id], [data-destino]'); if (!c || e.ctrlKey || e.metaKey) return;
    e.preventDefault(); despegar(c.dataset.id || c.dataset.destino, c);
  });
}
export function despegar(id, desde) {
  const s = D.salidas().find(x => x.id === id && x.publicada); if (!s) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !desde) return abrirFicha(s);
  const r = desde.getBoundingClientRect(), d = document.createElement('div');
  d.className = 'despegue';
  d.innerHTML = `<div class="foto" style="left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px"><img src="${src(s.img)}" alt=""></div>
    <svg class="estela" viewBox="0 0 1800 600" preserveAspectRatio="none" style="top:calc(62% - 520px)"><path d="M 0 520 C 300 480 600 300 1800 0"/></svg>
    <svg class="avion" viewBox="0 0 24 24" fill="currentColor"><path d="M21 15.5v-1.7l-8-5V3.5c0-.8-.7-1.5-1.5-1.5S10 2.7 10 3.5v5.3l-8 5v1.7l8-2.5v5.2l-2 1.5V21l3.5-1 3.5 1v-1.3l-2-1.5V13z" transform="rotate(90 12 12)"/></svg>
    <div class="rumbo"><small>Rumbo a</small><b>${esc(s.nombre)}</b></div>`;
  document.body.append(d);
  requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('va')));
  // la ficha se abre debajo y la animación se desvanece de a poco encima (sin corte seco)
  setTimeout(() => { abrirFicha(s, true); d.classList.add('sale'); setTimeout(() => d.remove(), 950); }, 1500);
}
let volverA = null; // el elemento que abrió la ficha: al cerrarla vuelve el foco ahí
// ---------------------------------------------------------------- WhatsApp flotante: en todas las páginas, con un mensaje según la página
const WA_MSJ = { inicio: '¡Hola! Quiero consultar por un viaje 🙌', salidas: '¡Hola! Estoy viendo las salidas y quiero consultar 🙌', familias: '¡Hola! Queremos viajar en familia y nos gustaría que nos asesoren 🙌', nosotros: '¡Hola! Quiero hablar con una asesora 🙌', sucursales: '¡Hola! Quiero pasar por la oficina, ¿qué horario tienen? 🙌' };
function waFlotante(pag) {
  if (pag === 'ingresar') return;
  document.body.insertAdjacentHTML('beforeend', `<div class="wa-flota"><span class="wa-globo" role="status">¿Te ayudamos a elegir? <button type="button" aria-label="Cerrar el aviso">${ico('x')}</button></span>
    <a class="wa-bot" href="${wa(WA_MSJ[pag] || WA_MSJ.inicio)}" target="_blank" rel="noopener" aria-label="Escribinos por WhatsApp">${RED.wa}<span>Escribinos</span></a></div>`);
  const c = $('.wa-flota'); iconos(c);
  const visto = sessionStorage.getItem('babel-wa-globo');
  if (!visto) setTimeout(() => c.classList.add('globo'), 6000);
  $('.wa-globo button', c).addEventListener('click', () => { c.classList.remove('globo'); sessionStorage.setItem('babel-wa-globo', '1'); });
  $('.wa-bot', c).addEventListener('click', () => sessionStorage.setItem('babel-wa-globo', '1'));
  // aparece después de bajar un poco y se esconde sobre el pie, para no tapar los links legales
  const pieEl = $('.pie');
  const mirar = () => { const y = scrollY > 300, sobrePie = pieEl && pieEl.getBoundingClientRect().top < innerHeight - 40; c.classList.toggle('ve', y && !sobrePie); };
  addEventListener('scroll', mirar, { passive: true }); mirar();
}

// qué salida muestra la dirección: salida-<id>.html o #<id>
const idDeUrl = () => location.pathname.match(/salida-([\w-]+)\.html$/)?.[1] || (D.salidas().some(x => x.id === location.hash.slice(1)) ? location.hash.slice(1) : '');
// la página desde la que se abrió la ficha (para volver al cerrarla); en una página de salida, Salidas
const BASE = /salida-[\w-]+\.html$/.test(location.pathname) ? '' : location.pathname.split('/').pop() + location.search;
export function abrirFicha(s, desdeDespegue = false) {
  let f = $('#ficha-v');
  if (!f) { f = document.createElement('div'); f.id = 'ficha-v'; f.className = 'ficha-v'; f.setAttribute('role', 'dialog'); f.setAttribute('aria-modal', 'true'); document.body.append(f);
    f.addEventListener('click', e => { if (e.target.closest('.cerrar')) cerrarFicha(); const g = e.target.closest('[data-foto]'); if (g) abrirVisor(D.salidas().find(x => x.id === f.dataset.sal), +g.dataset.foto); });
    addEventListener('keydown', e => e.key === 'Escape' && !visor?.classList.contains('on') && cerrarFicha()); }
  f.dataset.sal = s.id; f.innerHTML = fichaHtml(s); f.scrollTop = 0; iconos(f); montarFicha(f, s);
  if (!f.classList.contains('on')) volverA = document.activeElement;
  f.classList.toggle('sin-fundido', desdeDespegue); f.classList.add('on'); document.documentElement.style.overflow = 'hidden';
  setTimeout(() => f.querySelector('.cerrar')?.focus({ preventScroll: true }), 60);
  // la dirección pasa a ser la página propia de la salida (si existe), así el link se comparte con su foto y su precio
  const url = ESTATICAS.includes(s.id) ? `salida-${s.id}.html` : '#' + s.id;
  if (idDeUrl() !== s.id) history.pushState({ ficha: s.id }, '', url);
  aparecer(f);
  const vistas = S.get('vistasSitio', {}); vistas[s.id] = (vistas[s.id] || 0) + 1; S.set('vistasSitio', vistas);
}
// ---------------------------------------------------------------- galería de la ficha + visor
const chica = p => /img\/fotos\/([\w-]+\/\d+|[\w-]+)\.webp$/.test(p) && !/-c\.webp$/.test(p) ? p.replace(/\.webp$/, '-c.webp') : p;
const fotosDe = s => [...new Set([s.img, ...(s.fotos || [])].filter(Boolean))];
function galeria(s) {
  const f = fotosDe(s); if (f.length < 2) return '';
  const vis = f.slice(0, 5), resto = f.length - vis.length;
  return `<div class="fv-galeria n${vis.length}" data-aparece>${vis.map((p, i) => `<button data-foto="${i}"${i === 2 && f.length > 3 ? ` data-mas="+${f.length - 3} fotos"` : ''} aria-label="Ver foto ${i + 1} de ${f.length}"><img src="${src(i ? chica(p) : p)}" alt="${esc(s.nombre)}, foto ${i + 1}" loading="lazy">${i === vis.length - 1 && resto > 0 ? `<span class="mas">+${resto} fotos</span>` : ''}</button>`).join('')}</div>`;
}
let visor;
function abrirVisor(s, i) {
  const f = fotosDe(s);
  if (!visor) {
    visor = document.createElement('div'); visor.className = 'visor'; visor.setAttribute('role', 'dialog'); visor.setAttribute('aria-modal', 'true'); document.body.append(visor);
    visor.addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) mover(b.dataset.v === 'x' ? 0 : +b.dataset.v); else if (e.target === visor || e.target.classList.contains('v-escena')) mover(0); });
    addEventListener('keydown', e => { if (!visor.classList.contains('on')) return; if (e.key === 'Escape') { e.stopImmediatePropagation(); mover(0); } if (e.key === 'ArrowRight') mover(1); if (e.key === 'ArrowLeft') mover(-1); }, true);
    let x0 = null; visor.addEventListener('pointerdown', e => (x0 = e.clientX)); visor.addEventListener('pointerup', e => { if (x0 !== null && Math.abs(e.clientX - x0) > 50) mover(e.clientX < x0 ? 1 : -1); x0 = null; });
  }
  let n = i;
  const pintar = () => {
    visor.innerHTML = `<div class="v-escena"><img src="${src(f[n])}" alt="${esc(s.nombre)}, foto ${n + 1}"></div>
      <div class="v-barra"><span>${esc(s.nombre)} · ${n + 1} / ${f.length}</span><button data-v="x" aria-label="Cerrar">${ico('x')}</button></div>
      <button class="v-fl izq" data-v="-1" aria-label="Anterior">${ico('ir', 'espejo')}</button><button class="v-fl der" data-v="1" aria-label="Siguiente">${ico('ir')}</button>
      <div class="v-tiras">${f.map((p, k) => `<i class="${k === n ? 'on' : ''}"></i>`).join('')}</div>`;
  };
  function mover(d) {
    if (!d) { visor.classList.remove('on'); return; }
    n = (n + d + f.length) % f.length; pintar();
    $('img', visor).animate([{ opacity: 0, transform: `translateX(${d * 30}px) scale(.98)` }, { opacity: 1, transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.22,1,.36,1)' });
  }
  visor._mover = mover; pintar(); requestAnimationFrame(() => visor.classList.add('on'));
}

export function cerrarFicha() {
  const f = $('#ficha-v'); if (!f?.classList.contains('on')) return;
  f.classList.remove('on'); document.documentElement.style.overflow = '';
  if (volverA?.isConnected) volverA.focus({ preventScroll: true });
  if (idDeUrl()) history.pushState(null, '', /salida-[\w-]+\.html$/.test(location.pathname) ? (BASE || 'salidas.html') : location.pathname + location.search);
}
addEventListener('popstate', () => { const id = idDeUrl(), s = id && D.salidas().find(x => x.id === id); s ? abrirFicha(s) : cerrarFicha(); });

// ---------------------------------------------------------------- ficha completa: datos clave, vuelo, hotel y calendario
const fechasConDia = s => (s.fechas || []).filter(f => f.fd);
const clsEstado = f => { const e = D.estadoFecha(f); return /agotad/i.test(e) ? 'no' : /pocos/i.test(e) ? 'poco' : ''; };
const ejemploTxt = '<p class="fv-ejemplo" data-aparece>Prototipo · vuelo, hotel y cupos con datos de ejemplo hasta que Babel cargue los reales</p>';
function datosClave(s) {
  const d = [['cal', 'Duración', s.dias], ['avion', 'Sale desde', s.vuelo?.aeropuerto], ['casa', D.hotelesDe(s).length > 1 ? 'Hoteles' : 'Régimen', D.hotelesDe(s).length > 1 ? D.hotelesDe(s).map(h => h.ciudad || h.nombre).join(' y ') : D.hotelesDe(s)[0]?.regimen], ['mapa', 'Vuelo', s.vuelo?.escalas]].filter(x => x[2]);
  if (d.length < 2) return '';
  return `${s.ejemplo ? ejemploTxt : ''}<div class="fv-claves" data-aparece>${d.map(([i, t, v]) => `<div>${ico(i)}<small>${t}</small><b>${esc(v)}</b></div>`).join('')}</div>`;
}
function vueloHotel(s) {
  const v = s.vuelo || {}, hs = D.hotelesDe(s);
  if (!v.aeropuerto && !hs.length) return '';
  const fila = (t, x) => x ? `<p><span>${t}</span><b>${esc(x)}</b></p>` : '';
  return `<div class="fv-vh" data-aparece>
    ${v.aeropuerto ? `<article><span class="antetitulo">El vuelo</span><div class="ruta"><b>${esc(v.aeropuerto.replace(/ \(.+/, ''))}</b><i>${ico('avion')}</i><b>${esc((v.destino || s.nombre).replace(/ \(.+/, ''))}</b></div>${fila('Sale desde', v.aeropuerto)}${fila('Llega a', v.destino)}${fila('Aerolínea', v.aerolinea)}${fila('Escalas', v.escalas)}${fila('Duración', v.duracion)}${fila('Equipaje', v.equipaje)}</article>` : ''}
    ${hs.map((h, i) => `<article class="${h.foto ? 'con-foto' : ''}">${h.foto ? `<img class="fv-hfoto" src="${src(h.foto)}" alt="${esc(h.nombre)}" loading="lazy">` : ''}<span class="antetitulo">${hs.length > 1 ? `Hotel ${i + 1}${h.ciudad ? ' · ' + esc(h.ciudad) : ''}` : 'El hotel'}${h.noches ? ` · ${h.noches} noche${h.noches === 1 ? '' : 's'}` : ''}</span><h4>${esc(h.nombre)}${h.estrellas ? ` <span class="estrellas">${'★'.repeat(h.estrellas)}</span>` : ''}</h4>${fila('Régimen', h.regimen)}${fila('Habitación', h.habitacion)}${fila('Ubicación', h.ubicacion)}${h.link ? `<a class="btn vid chico" href="${esc(h.link)}" target="_blank" rel="noopener">Ver el hotel</a>` : ''}</article>`).join('')}
  </div>`;
}
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
function montarFicha(raiz, s) {
  const cal = raiz.querySelector('.fv-cal'); if (!cal) return;
  const fs = fechasConDia(s).sort((a, b) => a.fd.localeCompare(b.fd));
  const meses = [...new Set(fs.map(f => f.fd.slice(0, 7)))];
  const pax = { ad: 2, me: 0 };
  let m = 0, sel = fs.find(f => D.estadoFecha(f) !== 'Agotado') || null;
  const precioDe = f => f?.precio || s.precio;
  function pintarCal() {
    const [a, mm] = meses[m].split('-').map(Number), primero = new Date(a, mm - 1, 1), dias = new Date(a, mm, 0).getDate(), corr = (primero.getDay() + 6) % 7;
    const celdas = Array(corr).fill('<span></span>');
    for (let d = 1; d <= dias; d++) {
      const iso = `${meses[m]}-${String(d).padStart(2, '0')}`, f = fs.find(x => x.fd === iso);
      celdas.push(f ? `<button type="button" class="dia sale ${clsEstado(f)}${f === sel ? ' on' : ''}" data-fd="${iso}" ${D.estadoFecha(f) === 'Agotado' ? 'disabled' : ''}><b>${d}</b><small>${D.estadoFecha(f) === 'Agotado' ? 'Agotado' : precioDe(f) ? usd(precioDe(f)).replace('USD ', 'U$') : '·'}</small></button>` : `<span class="dia">${d}</span>`);
    }
    cal.innerHTML = `<div class="cal-cab"><button type="button" data-m="-1" ${m ? '' : 'disabled'} aria-label="Mes anterior">${ico('ir', 'espejo')}</button><b>${MESES[mm - 1]} ${a}</b><button type="button" data-m="1" ${m < meses.length - 1 ? '' : 'disabled'} aria-label="Mes siguiente">${ico('ir')}</button></div>
      <div class="cal-sem">${['lu', 'ma', 'mi', 'ju', 'vi', 'sá', 'do'].map(x => `<span>${x}</span>`).join('')}</div><div class="cal-dias">${celdas.join('')}</div>
      <div class="cal-ref"><span><i class="ok"></i>Disponible</span><span><i class="poco"></i>Pocos lugares</span><span><i class="no"></i>Agotado</span><span class="cal-n">${fs.length} salidas en ${meses.length === 1 ? '1 mes' : meses.length + ' meses'}</span></div>`;
  }
  function pintarCaja() {
    const f = sel, pm = f?.pm || precioDe(f), total = (precioDe(f) || 0) * pax.ad + (pm || 0) * pax.me, l = f && D.libresDe(f);
    raiz.querySelector('.sel-f').textContent = f ? D.fechaTxt(f) : 'Elegí una fecha en el calendario';
    const e = raiz.querySelector('.sel-e'); e.textContent = f ? D.estadoFecha(f) + (l ? ` · quedan ${l} lugares` : '') : ''; e.className = 'sel-e ' + (f ? clsEstado(f) : '');
    raiz.querySelectorAll('.pax-cont').forEach(c => (c.querySelector('b').textContent = pax[c.dataset.k]));
    raiz.querySelector('.tot').textContent = f && precioDe(f) ? usd(total) : 'A consultar';
    raiz.querySelector('.fv-total small').textContent = f?.pm ? `Adultos ${usd(precioDe(f))} y menores ${usd(f.pm)} por persona. La asesora confirma el precio final.` : 'Estimado para la fecha y los pasajeros elegidos. La asesora confirma el precio final (los menores pueden tener tarifa distinta).';
    const quien = `${pax.ad} adulto${pax.ad === 1 ? '' : 's'}${pax.me ? ` y ${pax.me} menor${pax.me === 1 ? '' : 'es'}` : ''}`;
    raiz.querySelector('.fv-caja .btn.wa').href = wa(`¡Hola! Quiero reservar ${s.nombre}${f ? ` para la salida del ${D.fechaTxt(f)}` : ''}. Somos ${quien}. ¿Me confirman disponibilidad y precio final? 🙌`);
  }
  cal.addEventListener('click', e => {
    const b = e.target.closest('[data-m]'); if (b) { m += +b.dataset.m; pintarCal(); return; }
    const d = e.target.closest('.dia.sale'); if (!d) return;
    sel = fs.find(f => f.fd === d.dataset.fd); pintarCal(); pintarCaja();
    raiz.querySelector('.fv-caja').animate([{ transform: 'scale(.98)' }, { transform: 'none' }], { duration: 400, easing: 'cubic-bezier(.34,1.56,.64,1)' });
  });
  raiz.querySelector('.fv-pax').addEventListener('click', e => {
    const b = e.target.closest('[data-d]'); if (!b) return;
    const k = b.closest('.pax-cont').dataset.k; pax[k] = Math.max(k === 'ad' ? 1 : 0, Math.min(9, pax[k] + +b.dataset.d)); pintarCaja();
  });
  if (sel) m = Math.max(0, meses.indexOf(sel.fd.slice(0, 7)));
  pintarCal(); pintarCaja();
}

function fichaHtml(s) {
  const msj = (s.waMsj || '¡Hola! Quiero info de {salida} 🙌').replace('{salida}', s.nombre);
  const otras = publicadas().filter(x => x.id !== s.id).slice(0, 6);
  const yt = s.video && s.video.match(/(?:youtu\.be\/|v=|shorts\/)([\w-]{11})/);
  return `<button class="cerrar" aria-label="Cerrar">${ico('x')}</button>
  <section class="fv-heroe"><img src="${src(s.img)}" alt="${esc(s.nombre)}" class="${s.espejo ? 'espejo' : ''}">
    <div class="envase"><span class="antetitulo">${esc(s.region)}</span><h2>${esc(s.nombre)}</h2><p>${esc(s.dias)}</p></div></section>
  <div class="envase fv-cuerpo">
    <div class="fv-info">
      ${s.desc ? `<p class="fv-desc" data-aparece>${esc(s.desc)}</p>` : ''}
      ${galeria(s)}
      ${datosClave(s)}
      ${vueloHotel(s)}
      ${yt ? `<div class="fv-video" data-aparece><iframe src="https://www.youtube-nocookie.com/embed/${yt[1]}" title="Video" allowfullscreen loading="lazy"></iframe></div>` : s.video ? `<div class="fv-video" data-aparece><video src="${esc(s.video)}" controls playsinline></video></div>` : ''}
      ${fechasConDia(s).length ? `<h3 data-aparece>Fechas y lugares disponibles</h3><div class="fv-cal" data-aparece></div>` : s.fechas?.length ? `<h3 data-aparece>Fechas de salida</h3><div class="fv-fechas">${s.fechas.map((f, i) => `<div data-aparece style="--d:${i * 60}ms"><b>${esc(D.fechaTxt(f))}</b><span class="cupo ${clsEstado(f)}">${esc(D.estadoFecha(f))}</span></div>`).join('')}</div>` : ''}
      ${s.it?.length ? `<h3 data-aparece>Itinerario</h3><ol class="fv-it">${s.it.map((d, i) => `<li data-aparece style="--d:${i * 50}ms" class="${d.op ? 'op' : ''}${d.foto ? ' con-foto' : ''}"><div><span>${esc(d.d)}${d.op ? '<em>Opcional</em>' : ''}</span><b>${esc(d.t)}</b><p>${esc(d.x)}</p></div>${d.foto ? `<img src="${src(chica(d.foto))}" alt="" loading="lazy">` : ''}</li>`).join('')}</ol>` : ''}
      ${s.inc?.length ? `<div class="fv-inc" data-aparece><div><h3>Incluye</h3>${s.inc.map(x => `<p>${ico('check')}${esc(x)}</p>`).join('')}</div>${s.noInc?.length ? `<div><h3>No incluye</h3>${s.noInc.map(x => `<p class="no">${ico('x')}${esc(x)}</p>`).join('')}</div>` : ''}</div>` : ''}
      ${s.docs || s.cancel ? `<h3 data-aparece>Antes de viajar</h3><div class="preguntas fv-preg">${s.docs ? `<details class="preg" data-aparece open><summary>Documentación<i></i></summary><div class="resp">${esc(s.docs)}</div></details>` : ''}${s.cancel ? `<details class="preg" data-aparece><summary>Cambios y cancelación<i></i></summary><div class="resp">${esc(s.cancel)}</div></details>` : ''}<details class="preg" data-aparece><summary>¿Qué pasa después de consultar?<i></i></summary><div class="resp">Una asesora te confirma la disponibilidad de la fecha, te pasa el precio final para tu familia y, si te gusta, reservás con la seña.</div></details></div>` : ''}
      ${s.flyer ? `<div class="fv-flyer" data-aparece><img src="${src(s.flyer)}" alt="Pieza de ${esc(s.nombre)}"><div><span class="antetitulo">Así lo publicamos</span><p>La pieza de esta salida en nuestro Instagram.</p><a class="btn vid chico" href="https://www.instagram.com/babelviajes.sanluis/" target="_blank" rel="noopener">Ver en Instagram</a></div></div>` : ''}
    </div>
    <aside class="fv-caja"><small>${s.precio ? 'Precio desde' : 'Precio'}</small><b>${s.precio ? usd(s.precio) : 'A consultar'}</b><span>${esc(s.precio ? s.base || 'por persona' : 'Te armamos la cotización a medida')}</span>
      ${s.cuotas ? `<p>${ico('tarjeta')}${esc(s.cuotas)}</p>` : ''}${s.sena ? `<p>${ico('check')}Reservás con ${usd(s.sena)}</p>` : ''}
      ${fechasConDia(s).length ? `<div class="fv-sel"><small>Fecha elegida</small><b class="sel-f">Elegí una fecha en el calendario</b><span class="sel-e"></span></div>
      <div class="fv-pax">${[['ad', 'Adultos', 2], ['me', 'Menores', 0]].map(([k, n, v]) => `<div><span>${n}${k === 'me' ? '<small>hasta 11 años</small>' : ''}</span><div class="pax-cont" data-k="${k}"><button type="button" data-d="-1" aria-label="Menos ${n.toLowerCase()}">−</button><b>${v}</b><button type="button" data-d="1" aria-label="Más ${n.toLowerCase()}">+</button></div></div>`).join('')}</div>
      <div class="fv-total"><span>Total estimado</span><b class="tot">—</b><small>Estimado para la fecha y los pasajeros elegidos. La asesora confirma el precio final (los menores pueden tener tarifa distinta).</small></div>` : ''}
      <a class="btn wa" href="${wa(msj)}" target="_blank" rel="noopener">${RED.wa}Consultar por WhatsApp</a>
      <a class="btn vid" href="ingresar.html">${ico('persona')}Seguirlo desde Mi viaje</a>
      <small class="fv-nota">Te responde una asesora de Babel Viajes Cuyo.</small></aside>
  </div>
  ${otras.length ? `<section class="sec" style="padding-top:20px"><div class="envase"><div class="cab-sec"><h3 class="titulo" style="font-size:clamp(30px,3.4vw,46px)">También te puede <span class="ser">gustar</span></h3></div><div class="carril">${otras.map(tarjeta).join('')}</div></div></section>` : ''}`;
}

// lo que se publica en el panel aparece sin recargar
export function alCambiarSalidas(fn) { S.on(k => (k === '*' || k === 'salidas') && fn()); }
