// Vidriera: las salidas que se ven en el sitio de Babel. El editor tiene la vista previa en vivo
// (compu y celular) y al publicar el cambio llega al sitio al instante.
import * as D from './datos.js';
import * as S from './store.js';
import { ico } from './iconos.js';
import { $, $$, cab, esc } from './util.js';
import { tarjeta, pagina } from './web-salida.js';

const REG = ['Brasil', 'Caribe', 'Europa', 'Grupales', 'Argentina'];
const puedeEditar = ctx => ctx.rol === 'admin' || ctx.yo().permisos?.vidriera;

const vidriera = {
  html: (id, ctx) => id ? editorHtml(id, ctx) : `${cab('Vidriera de salidas', 'Lo que cargues acá es lo que ven los clientes en el sitio. Tocá una salida para editarla con la vista previa al lado.', `<div class="tabs"><button class="on" data-v="Todas">Todas</button>${REG.slice(0, 4).map(r => `<button data-v="${r}">${r}</button>`).join('')}</div>${puedeEditar(ctx) ? `<button class="btn pri nueva">${ico('mas')}Nueva salida</button>` : ''}`)}
    <div class="vd-grid">${D.salidas().map(s => `<div class="sal glass" data-id="${s.id}" data-reg="${s.region}"><div class="ft"><img src="${s.img}" alt="" class="${s.espejo ? 'espejo' : ''}"><span class="chip vg">${s.region}</span>${puedeEditar(ctx) ? `<button class="dest${s.destacada ? ' on' : ''}" title="Destacar en la portada del sitio">${ico('estrella')}</button>` : ''}${s.publicada ? '' : '<span class="chip al borr">Borrador</span>'}</div><div class="tx"><b>${esc(s.nombre)}</b><small>${esc(s.dias)}</small><div class="pr"><span>${s.consultas || 0} consultas este mes</span><b>${D.precioTxt(s)}</b></div></div></div>`).join('')}</div>`,
  montar(r, ctx, id) {
    if (id) return montarEditor(r, ctx, id);
    const cards = $$('.sal', r);
    ctx.pestanas(r, v => cards.forEach(c => c.style.display = v === 'Todas' || c.dataset.reg === v ? '' : 'none'));
    r.addEventListener('click', e => {
      const d = e.target.closest('.dest'); const c = e.target.closest('.sal');
      if (d) { e.stopPropagation(); const l = D.salidas(), s = l.find(x => x.id === c.dataset.id); s.destacada = !s.destacada; D.guardarSalidas(l); d.classList.toggle('on', s.destacada); ctx.aviso(s.destacada ? `${s.nombre} destacada en la portada del sitio` : `${s.nombre} ya no está destacada`, ico('estrella')); return; }
      if (c) location.hash = '#/vidriera/' + c.dataset.id;
    });
    $('.nueva', r)?.addEventListener('click', () => {
      const l = D.salidas(), s = { id: 'nueva-' + Date.now().toString(36), nombre: 'Nueva salida', region: 'Brasil', img: 'img/palmeras.jpg', fotos: [], video: '', dias: '7 noches · aéreo + hotel', precio: null, base: 'por persona', consultas: 0, publicada: false, it: [], inc: [], noInc: [], fechas: [], cuotas: '' };
      l.unshift(s); D.guardarSalidas(l); location.hash = '#/vidriera/' + s.id;
    });
  },
};

// ---------------------------------------------------------------- editor
const seccion = (t, i, cuerpo, abierta = false) => `<details class="ed-sec card glass"${abierta ? ' open' : ''}><summary>${ico(i)}<b>${t}</b>${ico('flecha', 'fl')}</summary><div class="ed-cu">${cuerpo}</div></details>`;
function editorHtml(id, ctx) {
  const s = D.salidas().find(x => x.id === id); if (!s) return `<p>No existe esa salida. <a href="#/vidriera">Volver</a></p>`;
  const ro = puedeEditar(ctx) ? '' : 'disabled';
  return `<div class="ed-cab"><a class="btn sec chico" href="#/vidriera">${ico('volver')}Vidriera</a><div><h1 class="tit-v ed-tit">${esc(s.nombre)}</h1><p class="sub">${s.publicada ? 'Publicada en el sitio' : 'Borrador: todavía no se ve en el sitio'}${ro ? ' · Solo lectura: Renzo te puede dar permiso para editar' : ''}</p></div></div>
  <div class="editor">
    <form class="ed-form" onsubmit="return false">
      ${seccion('Lo básico', 'doc', `<label class="campo"><span>Nombre de la salida</span><input data-k="nombre" value="${esc(s.nombre)}" ${ro}></label>
        <div class="dos"><label class="campo"><span>Región</span><select data-k="region" ${ro}>${REG.map(r => `<option ${r === s.region ? 'selected' : ''}>${r}</option>`).join('')}</select></label><label class="campo"><span>Duración</span><input data-k="dias" value="${esc(s.dias)}" ${ro}></label></div>
        <label class="campo"><span>Descripción corta</span><textarea data-k="desc" rows="2" placeholder="Lo que la hace especial, en dos líneas" ${ro}>${esc(s.desc || '')}</textarea></label>`, true)}
      ${seccion('Precio, seña y cuotas', 'tarjeta', `<div class="dos"><label class="campo"><span>Precio desde (USD)</span><input type="number" data-k="precio" value="${s.precio || ''}" placeholder="Vacío = Consultar" ${ro}></label><label class="campo"><span>Se cobra</span><input data-k="base" value="${esc(s.base || 'por persona')}" ${ro}></label></div>
        <div class="dos"><label class="campo"><span>Seña para reservar (USD)</span><input type="number" data-k="sena" value="${s.sena || ''}" ${ro}></label><label class="campo"><span>Cuotas</span><input data-k="cuotas" value="${esc(s.cuotas || '')}" placeholder="Ej.: 6 cuotas sin interés" ${ro}></label></div>`, true)}
      ${seccion('Fotos y video', 'camara', `<div class="eti">Foto de portada · tocá una para elegirla</div><div class="ed-fotos">${[...new Set([s.img, ...(s.fotos || []), ...D.FOTOS])].map(f => `<button type="button" class="ef${f === s.img ? ' on' : ''}" data-f="${esc(f)}"><img src="${f}" alt=""></button>`).join('')}
          ${ro ? '' : `<label class="ef subir">${ico('mas')}<span>Subir fotos</span><input type="file" accept="image/*" multiple hidden></label>`}</div>
        <div class="eti" style="margin-top:16px">Galería del sitio · en este orden${ro ? '' : ' · arrastrá o usá las flechas'}</div>
        <div class="gal-ed">${galEd(s, ro)}</div>
        <label class="campo"><span>Video (link de YouTube o de un .mp4)</span><input data-k="video" value="${esc(s.video && !s.video.startsWith('blob:') ? s.video : '')}" placeholder="https://youtube.com/…" ${ro}></label>
        ${ro ? '' : `<label class="btn sec chico subir-v">${ico('video')}Subir un video desde la compu<input type="file" accept="video/*" hidden></label><p class="sub">En el prototipo el video subido se ve solo en esta pantalla; en la versión real se guarda en el servidor.</p>`}`)}
      ${seccion('Vuelo', 'avion', `<div class="dos"><label class="campo"><span>Sale desde</span><select data-k="vuelo.aeropuerto" ${ro}><option value="">Elegí el aeropuerto</option>${D.AEROPUERTOS.map(a => `<option ${a === v(s, 'vuelo.aeropuerto') ? 'selected' : ''}>${a}</option>`).join('')}</select></label>${campo(s, 'vuelo.destino', 'Llega a', 'Ej.: Recife (REC)', ro)}</div>
        <div class="dos">${campo(s, 'vuelo.aerolinea', 'Aerolínea', 'Ej.: Aerolíneas Argentinas', ro)}${campo(s, 'vuelo.escalas', 'Escalas', 'Directo o 1 escala en…', ro)}</div>
        <div class="dos">${campo(s, 'vuelo.duracion', 'Duración del vuelo', 'Ej.: ≈ 8 h', ro)}${campo(s, 'vuelo.equipaje', 'Equipaje incluido', 'Mano + valija de 23 kg', ro)}</div>`)}
      ${seccion('Hoteles', 'casa', `<p class="sub" style="margin:0 0 10px">Si el viaje duerme en varias ciudades, sumá un hotel por ciudad con sus noches.</p>
        <div class="lista-ed hoteles">${hotelesEd(s).map((h, i) => filaHotel(h, i, ro)).join('')}</div>${ro ? '' : `<button type="button" class="btn sec chico mas-h">${ico('mas')}Sumar hotel</button>`}`)}
      ${seccion('Fechas, cupos y precio por fecha', 'cal', `<p class="sub" style="margin:0 0 10px">Con los cupos cargados, el estado sale solo: <b>Pocos lugares</b> cuando queda el 20 % o menos y <b>Agotado</b> en cero. En el sitio se ven en un calendario.</p>
        <div class="lista-ed fechas">${(s.fechas || []).map((f, i) => filaFecha(f, i, ro)).join('')}</div>${ro ? '' : `<button type="button" class="btn sec chico mas-f">${ico('mas')}Sumar fecha</button>`}`)}
      ${seccion('Itinerario', 'mapa', `<div class="lista-ed its">${(s.it || []).map((d, i) => filaDia(d, i, ro, s.fotos || [])).join('')}</div>${ro ? '' : `<button type="button" class="btn sec chico mas-d">${ico('mas')}Sumar día</button>`}`)}
      ${seccion('Qué incluye', 'check', `<div class="eti">Incluye</div><div class="chips-ed" data-l="inc">${(s.inc || []).map(x => chipEd(x, ro)).join('')}${ro ? '' : '<input placeholder="Escribí y apretá Enter">'}</div>
        <div class="eti" style="margin-top:14px">No incluye</div><div class="chips-ed" data-l="noInc">${(s.noInc || []).map(x => chipEd(x, ro)).join('')}${ro ? '' : '<input placeholder="Escribí y apretá Enter">'}</div>`)}
      ${seccion('Documentación y cancelación', 'doc', `<label class="campo"><span>Documentación que hace falta</span><textarea data-k="docs" rows="2" placeholder="DNI, pasaporte, autorización para menores…" ${ro}>${esc(s.docs || '')}</textarea></label>
        <label class="campo"><span>Política de cambios y cancelación</span><textarea data-k="cancel" rows="2" ${ro}>${esc(s.cancel || '')}</textarea></label>
        ${s.ejemplo ? `<div class="regla"><span><b>Mostrar el aviso "datos de ejemplo"</b><small class="sub" style="display:block">Apagalo cuando cargues el vuelo, el hotel y los cupos reales</small></span><button type="button" class="tg on" data-t="ejemplo" ${ro}><i></i></button></div>` : ''}`)}
      ${seccion('Publicación', 'web', `<div class="regla"><span><b>Publicada en el sitio</b><small class="sub" style="display:block">Si la apagás, queda como borrador</small></span><button type="button" class="tg${s.publicada ? ' on' : ''}" data-t="publicada" ${ro}><i></i></button></div>
        <div class="regla"><span><b>Destacada en la portada</b><small class="sub" style="display:block">Sale primera y más grande</small></span><button type="button" class="tg${s.destacada ? ' on' : ''}" data-t="destacada" ${ro}><i></i></button></div>
        <label class="campo"><span>Mensaje del botón de WhatsApp</span><input data-k="waMsj" value="${esc(s.waMsj || '¡Hola! Quiero info de {salida} 🙌')}" ${ro}></label>`)}
    </form>
    <div class="ed-prev">
      <div class="ed-prev-b"><div class="tabs disp"><button data-v="compu" class="on">${ico('compu')}Compu</button><button data-v="celu">${ico('celu')}Celular</button></div><div class="tabs que"><button data-v="pag" class="on">Página</button><button data-v="tar">Tarjeta</button></div></div>
      <div class="marco compu"><div class="marco-barra"><i></i><i></i><i></i><span>babelviajes.com/salidas/${s.id}</span></div><div class="marco-in web"></div></div>
    </div>
  </div>
  ${ro ? '' : `<div class="ed-pie glass"><span class="sub estado-ed">Sin cambios</span><a class="btn sec" href="sitio/salidas.html#${s.id}" target="_blank">${ico('ojo')}Ver en el sitio</a><button class="btn sec borrar">${ico('basura')}</button><button class="btn sec gb">Guardar borrador</button><button class="btn pri pub">${ico('web')}Publicar</button></div>`}`;
}
const v = (s, k) => k.split('.').reduce((o, x) => o?.[x], s) ?? '';
const campo = (s, k, et, ph, ro) => `<label class="campo"><span>${et}</span><input data-k="${k}" value="${esc(v(s, k))}" placeholder="${ph}" ${ro}></label>`;
const estadoTxt = f => `${D.estadoFecha(f)} · ${D.libresDe(f)} libres`;
const estadoCls = f => D.estadoFecha(f) === 'Agotado' ? 'no' : D.estadoFecha(f) === 'Pocos lugares' ? 'poco' : '';
// cada fecha: día, cupos, vendidos y precio; el estado se calcula si hay cupos (si no, lo elige la asesora)
const filaFecha = (f, i, ro) => `<div class="fe" data-i="${i}">${f.fd || !f.f ? `<input type="date" data-k="fd" value="${f.fd || ''}" ${ro}>` : `<input data-k="f" value="${esc(f.f)}" title="Fecha vieja en texto libre" ${ro}>`}${f.cupos > 0 ? `<span class="est-f ${estadoCls(f)}">${estadoTxt(f)}</span>` : `<select data-k="c" ${ro}>${['Disponible', 'Pocos lugares', 'Agotado', 'Consultar cupos'].map(c => `<option ${c === f.c ? 'selected' : ''}>${c}</option>`).join('')}</select>`}${ro ? '<span></span>' : `<button type="button" class="ib quitar">${ico('x')}</button>`}<label class="n"><small>Cupos</small><input type="number" min="0" data-k="cupos" value="${f.cupos ?? ''}" placeholder="Sin cargar" ${ro}></label><label class="n"><small>Vendidos</small><input type="number" min="0" data-k="vend" value="${f.vend ?? ''}" placeholder="0" ${ro}></label><label class="n"><small>Adulto USD</small><input type="number" min="0" data-k="precio" value="${f.precio ?? ''}" placeholder="El de desde" ${ro}></label><label class="n"><small>Menor USD</small><input type="number" min="0" data-k="pm" value="${f.pm ?? ''}" placeholder="Igual" ${ro}></label></div>`;
// cada día del itinerario: título, texto, una foto de la galería y si es opcional (se paga aparte)
const filaDia = (d, i, ro, fotos = []) => `<div class="di${d.op ? ' op' : ''}" data-i="${i}"><input data-k="d" value="${esc(d.d)}" placeholder="Día 1" ${ro}><input data-k="t" value="${esc(d.t)}" placeholder="Título" ${ro}><textarea data-k="x" rows="1" placeholder="Qué se hace" ${ro}>${esc(d.x)}</textarea>${ro ? '' : `<button type="button" class="ib quitar">${ico('x')}</button>`}
  <div class="di-extra"><label class="di-foto"><img src="${d.foto || ''}" alt="" ${d.foto ? '' : 'hidden'}><select data-k="foto" ${ro}><option value="">Sin foto</option>${fotos.map((f, j) => `<option value="${esc(f)}" ${f === d.foto ? 'selected' : ''}>Foto ${j + 1} de la galería</option>`).join('')}</select></label>
  <label class="di-op"><input type="checkbox" data-k="op" ${d.op ? 'checked' : ''} ${ro}> Opcional, se paga aparte</label></div></div>`;
const hotelesEd = s => s.hoteles || (s.hoteles = s.hotel?.nombre ? [s.hotel] : [{ nombre: '' }], delete s.hotel, s.hoteles);
const filaHotel = (h, i, ro) => `<div class="ho" data-i="${i}">
  <label class="ho-foto">${h.foto ? `<img src="${esc(h.foto)}" alt="">` : `${ico('camara')}<span>Foto del hotel</span>`}${ro ? '' : '<input type="file" accept="image/*" hidden>'}</label>
  <div class="ho-campos"><div class="dos"><label class="campo"><span>Ciudad</span><input data-k="ciudad" value="${esc(h.ciudad || '')}" placeholder="Ej.: Estambul" ${ro}></label><label class="campo"><span>Noches</span><input type="number" min="0" data-k="noches" value="${h.noches ?? ''}" ${ro}></label></div>
    <label class="campo"><span>Nombre del hotel</span><input data-k="nombre" value="${esc(h.nombre || '')}" placeholder="Ej.: Pousada Do Sol" ${ro}></label>
    <div class="dos"><label class="campo"><span>Estrellas</span><select data-k="estrellas" ${ro}>${[0, 2, 3, 4, 5].map(n => `<option value="${n}" ${n === +(h.estrellas || 0) ? 'selected' : ''}>${n ? '★'.repeat(n) : 'Sin dato'}</option>`).join('')}</select></label><label class="campo"><span>Régimen</span><select data-k="regimen" ${ro}><option value="">Elegí</option>${D.REGIMENES.map(x => `<option ${x === h.regimen ? 'selected' : ''}>${x}</option>`).join('')}</select></label></div>
    <div class="dos"><label class="campo"><span>Habitación</span><input data-k="habitacion" value="${esc(h.habitacion || '')}" placeholder="Ej.: Doble vista al mar" ${ro}></label><label class="campo"><span>Ubicación</span><input data-k="ubicacion" value="${esc(h.ubicacion || '')}" placeholder="Ej.: A 100 m de la playa" ${ro}></label></div>
    <label class="campo"><span>Link del hotel (opcional)</span><input data-k="link" value="${esc(h.link || '')}" placeholder="https://…" ${ro}></label></div>
  ${ro ? '' : `<button type="button" class="ib quitar" aria-label="Quitar hotel">${ico('x')}</button>`}</div>`;
const galEd = (s, ro) => (s.fotos || []).map((f, i, l) => `<div class="ge" data-i="${i}" ${ro ? '' : 'draggable="true"'}><img src="${f}" alt=""><b>${i + 1}</b>${ro ? '' : `<span><button type="button" data-mv="-1" aria-label="Mover antes" ${i ? '' : 'disabled'}>‹</button><button type="button" data-mv="1" aria-label="Mover después" ${i < l.length - 1 ? '' : 'disabled'}>›</button><button type="button" data-qf aria-label="Sacar de la galería">${ico('x')}</button></span>`}</div>`).join('') || '<p class="sub">Todavía no hay fotos en la galería: subilas arriba.</p>';
const chipEd = (x, ro) => `<span class="ce">${esc(x)}${ro ? '' : `<button type="button">${ico('x')}</button>`}</span>`;

function montarEditor(r, ctx, id) {
  const l = D.salidas(), s = l.find(x => x.id === id); if (!s) return;
  const prev = $('.marco-in', r), marco = $('.marco', r);
  let modo = 'pag', cambios = false, videoLocal = null;
  const pintar = () => { const v = { ...s, video: videoLocal || s.video }; prev.innerHTML = modo === 'pag' ? pagina(v) : `<div class="w-solo">${tarjeta(v)}</div>`; ctx.iconos(prev); $('.ed-tit', r).textContent = s.nombre || 'Sin nombre'; };
  const marcar = () => { cambios = true; const e = $('.estado-ed', r); if (e) e.textContent = 'Cambios sin publicar'; pintar(); };
  pintar();
  const form = $('.ed-form', r);
  form.addEventListener('input', e => {
    const k = e.target.dataset.k;
    if (e.target.closest('.fe')) {
      const fe = e.target.closest('.fe'), f = s.fechas[+fe.dataset.i], num = ['cupos', 'vend', 'precio', 'pm'].includes(k);
      f[k] = num ? (e.target.value === '' ? null : +e.target.value) : e.target.value;
      const est = fe.querySelector('.est-f'); if (est && f.cupos > 0) { est.textContent = estadoTxt(f); est.className = 'est-f ' + estadoCls(f); }
    }
    else if (k && k.includes('.')) { const [a, b] = k.split('.'); s[a] = s[a] || {}; s[a][b] = b === 'estrellas' ? +e.target.value : e.target.value; }
    else if (e.target.closest('.di')) { const di = e.target.closest('.di'), d = s.it[+di.dataset.i]; d[k] = k === 'op' ? e.target.checked : e.target.value; di.classList.toggle('op', !!d.op); if (k === 'foto') { const im = di.querySelector('.di-foto img'); im.src = d.foto; im.hidden = !d.foto; } }
    else if (e.target.closest('.ho')) { const h = s.hoteles[+e.target.closest('.ho').dataset.i]; h[k] = ['estrellas', 'noches'].includes(k) ? (e.target.value === '' ? null : +e.target.value) : e.target.value; }
    else if (k) s[k] = k === 'precio' || k === 'sena' ? (e.target.value ? +e.target.value : null) : e.target.value;
    else return;
    marcar();
  });
  form.addEventListener('change', e => {
    const k = e.target.dataset.k, fe = e.target.closest('.fe');
    if (e.target.closest('.ho, .di')) { marcar(); return; }
    if (fe) { const i = +fe.dataset.i; if (k === 'c') s.fechas[i].c = e.target.value; if (k === 'cupos') { fe.outerHTML = filaFecha(s.fechas[i], i, ''); ctx.iconos(form); } marcar(); return; }
    if (!e.target.matches('select')) return;
    if (k && k.includes('.')) { const [a, b] = k.split('.'); s[a] = s[a] || {}; s[a][b] = b === 'estrellas' ? +e.target.value : e.target.value; }
    else s[k] = e.target.value;
    marcar();
  });
  // repintar listas (después de sumar, quitar u ordenar)
  function pintarIt() { $('.its', r).innerHTML = s.it.map((x, i) => filaDia(x, i, '', s.fotos || [])).join(''); ctx.iconos(form); }
  function pintarHot() { $('.hoteles', r).innerHTML = s.hoteles.map((h, i) => filaHotel(h, i, '')).join(''); ctx.iconos(form); }
  function pintarGal() { $('.gal-ed', r).innerHTML = galEd(s, ''); ctx.iconos(form); pintarIt(); }
  // galería: arrastrar para ordenar (en la compu)
  let arrastra = null;
  $('.gal-ed', r).addEventListener('dragstart', e => { arrastra = e.target.closest('.ge'); arrastra?.classList.add('mueve'); });
  $('.gal-ed', r).addEventListener('dragover', e => { if (arrastra) e.preventDefault(); });
  $('.gal-ed', r).addEventListener('drop', e => { e.preventDefault(); const dst = e.target.closest('.ge'); if (!arrastra || !dst || dst === arrastra) return; const [f] = s.fotos.splice(+arrastra.dataset.i, 1); s.fotos.splice(+dst.dataset.i, 0, f); arrastra = null; pintarGal(); marcar(); });
  $('.gal-ed', r).addEventListener('dragend', () => { arrastra?.classList.remove('mueve'); arrastra = null; });
  // foto de cada hotel
  $('.hoteles', r).addEventListener('change', async e => {
    if (e.target.type !== 'file' || !e.target.files[0]) return;
    const i = +e.target.closest('.ho').dataset.i;
    try { s.hoteles[i].foto = await S.achicar(e.target.files[0]); pintarHot(); marcar(); } catch { ctx.aviso('No se pudo leer esa imagen', ico('x')); }
  });
  form.addEventListener('cambio', e => { s[e.target.dataset.t] = e.detail; marcar(); });
  form.addEventListener('click', e => {
    const f = e.target.closest('.ef[data-f]'); if (f && !f.closest('[disabled]')) { if (!puedeEditar(ctx)) return; s.img = f.dataset.f; s.espejo = false; $$('.ef', r).forEach(x => x.classList.toggle('on', x === f)); marcar(); return; }
    const q = e.target.closest('.quitar');
    if (q) { const fe = q.closest('.fe'), di = q.closest('.di'); if (fe) { s.fechas.splice(+fe.dataset.i, 1); $('.fechas', r).innerHTML = s.fechas.map((x, i) => filaFecha(x, i, '')).join(''); } if (di) { s.it.splice(+di.dataset.i, 1); pintarIt(); } const ho = q.closest('.ho'); if (ho) { s.hoteles.splice(+ho.dataset.i, 1); pintarHot(); } ctx.iconos(form); marcar(); return; }
    const mv = e.target.closest('[data-mv]'), qf = e.target.closest('[data-qf]');
    if (mv || qf) { const i = +e.target.closest('.ge').dataset.i; if (qf) s.fotos.splice(i, 1); else { const j = i + +mv.dataset.mv; [s.fotos[i], s.fotos[j]] = [s.fotos[j], s.fotos[i]]; } pintarGal(); marcar(); return; }
    if (e.target.closest('.mas-h')) { s.hoteles.push({ ciudad: '', noches: null, nombre: '', estrellas: 0, regimen: '', habitacion: '', ubicacion: '', link: '', foto: '' }); pintarHot(); $$('.hoteles .ho', r).at(-1).querySelector('[data-k=ciudad]').focus(); marcar(); return; }
    const ce = e.target.closest('.ce button'); if (ce) { const c = ce.closest('.ce'), box = c.parentElement, i = [...box.querySelectorAll('.ce')].indexOf(c); s[box.dataset.l].splice(i, 1); c.remove(); marcar(); return; }
    if (e.target.closest('.mas-f')) { s.fechas = s.fechas || []; s.fechas.push({ fd: '', cupos: null, vend: null, precio: s.precio || null, c: 'Disponible' }); $('.fechas', r).innerHTML = s.fechas.map((x, i) => filaFecha(x, i, '')).join(''); ctx.iconos(form); $$('.fechas input[type=date]', r).at(-1)?.focus(); marcar(); }
    if (e.target.closest('.mas-d')) { s.it = s.it || []; s.it.push({ d: `Día ${s.it.length + 1}`, t: '', x: '' }); pintarIt(); $$('.its [data-k=t]', r).at(-1).focus(); marcar(); }
  });
  $$('.chips-ed input', r).forEach(inp => inp.addEventListener('keydown', e => { if (e.key !== 'Enter' || !inp.value.trim()) return; e.preventDefault(); const box = inp.parentElement; s[box.dataset.l] = s[box.dataset.l] || []; s[box.dataset.l].push(inp.value.trim()); inp.insertAdjacentHTML('beforebegin', chipEd(inp.value.trim(), '')); ctx.iconos(box); inp.value = ''; marcar(); }));
  $('.subir input', r)?.addEventListener('change', async e => {
    for (const f of e.target.files) { try { const url = await S.achicar(f); s.fotos = s.fotos || []; s.fotos.push(url); s.img = url; } catch { ctx.aviso('No se pudo leer esa imagen', ico('x')); } }
    ctx.aviso('Fotos sumadas: la última quedó de portada', ico('camara')); marcar();
    const box = $('.ed-fotos', r); box.querySelectorAll('.ef.on').forEach(x => x.classList.remove('on'));
    s.fotos.slice(-e.target.files.length).forEach(u => box.insertAdjacentHTML('afterbegin', `<button type="button" class="ef${u === s.img ? ' on' : ''}" data-f="${u}"><img src="${u}" alt=""></button>`));
  });
  $('.subir-v input', r)?.addEventListener('change', e => { const f = e.target.files[0]; if (!f) return; videoLocal = URL.createObjectURL(f); ctx.aviso('Video cargado en la vista previa', ico('video')); pintar(); });
  ctx.pestanas(r, (v, t) => { if (t.classList.contains('disp')) marco.className = 'marco ' + v; else { modo = v; pintar(); } });
  const guardar = pub => {
    if (pub !== undefined) s.publicada = pub;
    const ok = D.guardarSalidas(l); cambios = false;
    if (!ok) return ctx.aviso('No entra en el navegador: probá con menos fotos o más livianas', ico('x'));
    $('.estado-ed', r).textContent = s.publicada ? 'Publicada ✓' : 'Borrador guardado';
    $('.tg[data-t=publicada]', r).classList.toggle('on', !!s.publicada);
    ctx.aviso(s.publicada ? `«${s.nombre}» publicada: ya se ve en el sitio` : 'Borrador guardado', ico('web'));
  };
  $('.gb', r)?.addEventListener('click', () => guardar(false));
  $('.pub', r)?.addEventListener('click', e => { guardar(true); const b = e.currentTarget.getBoundingClientRect(); ctx.confeti(b.left + b.width / 2, b.top, 60); });
  $('.borrar', r)?.addEventListener('click', () => { if (!confirm(`¿Borrar «${s.nombre}» de la vidriera? Deja de verse en el sitio.`)) return; l.splice(l.indexOf(s), 1); D.guardarSalidas(l); ctx.aviso('Salida borrada'); location.hash = '#/vidriera'; });
  addEventListener('hashchange', function aviso() { removeEventListener('hashchange', aviso); if (cambios) ctx.aviso('Quedaron cambios sin guardar en ' + s.nombre, ico('x')); });
}

export default { vidriera };
