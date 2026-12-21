import { estadoFecha, libresDe, fechaTxt, hotelesDe } from './datos.js';
// Cómo se ve una salida en el sitio de Babel. Lo usan el sitio y la vista previa de la vidriera,
// así lo que Renzo ve en el panel es exactamente lo que ve el cliente.
import { ico } from './iconos.js';
import { esc } from './util.js';

const precio = s => s.precio ? `USD ${Number(s.precio).toLocaleString('es-AR')}` : 'Consultar';
export const fotosDe = s => [s.img, ...(s.fotos || [])].filter(Boolean);
const portada = s => (s.fotos && s.fotos[0] && s.portadaPropia) ? s.fotos[0] : s.img;

export function tarjeta(s) {
  return `<article class="w-card" data-id="${s.id}"><div class="w-ft"><img src="${portada(s)}" alt="${esc(s.nombre)}" class="${s.espejo ? 'espejo' : ''}" loading="lazy"><span class="w-reg">${esc(s.region)}</span>${s.destacada ? `<span class="w-dest">${ico('estrella')}Destacada</span>` : ''}${s.video ? `<span class="w-vid">${ico('play')}</span>` : ''}</div>
  <div class="w-tx"><b>${esc(s.nombre)}</b><small>${esc(s.dias)}</small><div class="w-pr">${s.precio ? `<span>desde</span><b>${precio(s)}</b><small>${esc(s.base || 'por persona')}</small>` : '<b>Consultar</b>'}</div></div></article>`;
}

function videoHtml(v) {
  if (!v) return '';
  const yt = v.match(/(?:youtu\.be\/|v=|shorts\/)([\w-]{11})/);
  if (yt) return `<div class="w-video"><iframe src="https://www.youtube-nocookie.com/embed/${yt[1]}" title="Video de la salida" allow="encrypted-media; picture-in-picture" allowfullscreen loading="lazy"></iframe></div>`;
  return `<div class="w-video"><video src="${esc(v)}" controls playsinline preload="metadata"></video></div>`;
}

export function pagina(s, { wa = 'https://wa.me/?text=' } = {}) {
  const fs = fotosDe(s), msj = (s.waMsj || '¡Hola! Quiero info de {salida} 🙌').replace('{salida}', s.nombre);
  return `<div class="w-pag">
    <div class="w-gal"><img class="w-gal-p ${s.espejo ? 'espejo' : ''}" src="${portada(s)}" alt="${esc(s.nombre)}">${fs.length > 1 ? `<div class="w-gal-m">${fs.slice(0, 5).map(f => `<img src="${f}" alt="">`).join('')}</div>` : ''}
      <div class="w-gal-t"><span class="w-reg">${esc(s.region)}</span><h2>${esc(s.nombre)}</h2><p>${esc(s.dias)}</p></div></div>
    <div class="w-cuerpo">
      <div class="w-info">
        ${s.desc ? `<p class="w-desc">${esc(s.desc)}</p>` : ''}
        ${videoHtml(s.video)}
        ${s.vuelo?.aeropuerto || hotelesDe(s).length ? `<div class="w-datos">${s.vuelo?.aeropuerto ? `<p>${ico('avion')}<span><small>Vuelo</small>Desde ${esc(s.vuelo.aeropuerto)}${s.vuelo.destino ? ` a ${esc(s.vuelo.destino)}` : ''}${s.vuelo.escalas ? ` · ${esc(s.vuelo.escalas)}` : ''}</span></p>` : ''}${hotelesDe(s).map(h => `<p>${ico('casa')}<span><small>Hotel${h.ciudad ? ' · ' + esc(h.ciudad) : ''}</small>${esc(h.nombre)}${h.estrellas ? ' ' + '★'.repeat(h.estrellas) : ''}${h.regimen ? ` · ${esc(h.regimen)}` : ''}</span></p>`).join('')}</div>` : ''}
        ${s.fechas?.length ? `<h3>Fechas de salida</h3><div class="w-fechas">${s.fechas.map(f => { const e = estadoFecha(f), l = libresDe(f); return `<div><b>${esc(fechaTxt(f))}</b><span class="w-cupo ${/agotad/i.test(e) ? 'no' : /pocos/i.test(e) ? 'poco' : ''}">${esc(e)}${l !== null && l > 0 ? ` · ${l} lugares` : ''}</span></div>`; }).join('')}</div>` : ''}
        ${s.it?.length ? `<h3>Itinerario</h3><ol class="w-it">${s.it.map(d => `<li><span>${esc(d.d)}</span><b>${esc(d.t)}</b><p>${esc(d.x)}</p></li>`).join('')}</ol>` : ''}
        ${(s.inc?.length || s.noInc?.length) ? `<div class="w-inc"><div><h3>Incluye</h3>${(s.inc || []).map(x => `<p>${ico('check')}${esc(x)}</p>`).join('')}</div>${s.noInc?.length ? `<div><h3>No incluye</h3>${s.noInc.map(x => `<p class="no">${ico('x')}${esc(x)}</p>`).join('')}</div>` : ''}</div>` : ''}
      </div>
      <aside class="w-caja"><small>${s.precio ? 'Precio desde' : 'Precio'}</small><b>${precio(s)}</b><span>${esc(s.precio ? s.base || 'por persona' : 'Te armamos la cotización')}</span>
        ${s.cuotas ? `<p>${ico('tarjeta')}${esc(s.cuotas)}</p>` : ''}${s.sena ? `<p>${ico('check')}Reservás con USD ${Number(s.sena).toLocaleString('es-AR')}</p>` : ''}
        <a class="w-btn" href="${wa}${encodeURIComponent(msj)}" target="_blank" rel="noopener">${ico('wa')}Consultar por WhatsApp</a>
        <small class="w-nota">Te responde una asesora de Babel Viajes.</small></aside>
    </div></div>`;
}
