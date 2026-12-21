// Cotizador: los valores se escriben (costo, margen o precio: cambiás uno y se recalculan los otros).
// Se usa como sección y como panel al costado de la bandeja, para cotizar sin salir de la conversación.
import * as D from './datos.js';
import { ico } from './iconos.js';
import { $, $$, usd, av, esc, cab } from './util.js';

const n = v => Math.round(+v || 0);
function serviciosDe(s, pax) {
  if (!s || !s.precio) return [{ ico: 'avion', n: 'Aéreo ida y vuelta', d: `${pax} pasajeros`, costo: 0, mg: 12 }, { ico: 'maleta', n: 'Hotel', d: '', costo: 0, mg: 15 }];
  const base = s.precio * pax / 1.16;
  return [{ ico: 'avion', n: `Aéreo · ${s.nombre}`, d: `Ida y vuelta · ${pax} pasajeros`, costo: n(base * .44), mg: 12 }, { ico: 'maleta', n: `Hotel en ${s.nombre}`, d: '7 noches', costo: n(base * .46), mg: 15 },
    { ico: 'mapa', n: 'Traslados', d: 'Aeropuerto ↔ hotel', costo: n(base * .04), mg: 25 }, { ico: 'escudo', n: 'Asistencia al viajero', d: `${pax} pasajeros`, costo: n(base * .06), mg: 20 }];
}
const paxDe = p => { const m = (p?.pax || '2').match(/\d+/g) || [2]; return m.reduce((s, x) => s + +x, 0); };

function html(ctx, p, enPanel) {
  const verMg = ctx.rol === 'admin' || ctx.yo().permisos?.margenes;
  const ps = ctx.visibles(D.PERSONAS).filter(x => x.etapa === 'consulta' || D.enVentas(x));
  return `${enPanel ? `<h2 class="pn-t">Cotización para ${p.nombre}</h2><p class="sub">${p.viaje} · ${p.pax} · ${p.cuando}</p>` : ''}
  <div class="cot${verMg ? '' : ' sin-mg'}">
    <div class="cot-datos">${enPanel ? '' : `<label class="campo"><span>Para</span><select class="c-per">${ps.map(x => `<option value="${x.id}" ${x.id === p.id ? 'selected' : ''}>${x.nombre} · ${x.viaje}</option>`).join('')}</select></label>`}
      <label class="campo"><span>Salida</span><select class="c-sal"><option value="">Armada a medida</option>${D.salidas().map((s, i) => `<option value="${i}" ${i === p.sal ? 'selected' : ''}>${s.nombre}</option>`).join('')}</select></label>
      <label class="campo chico"><span>Pasajeros</span><input type="number" min="1" class="c-pax" value="${paxDe(p)}"></label>
      <label class="campo chico"><span>Seña %</span><input type="number" min="0" max="100" class="c-sena" value="30"></label></div>
    <div class="sv cab2"><span></span><span>Servicio</span><span class="mgc">Costo</span><span class="mgc">Margen</span><span>Precio</span><span></span></div>
    <div class="servs"></div>
    <button class="btn sec chico sumar">${ico('mas')}Sumar servicio</button>
    <div class="totales2"><div><div class="eti">Precio final</div><b class="big t-pre">USD 0</b><small class="t-pp"></small></div><div><div class="eti">Seña para reservar</div><b class="t-sena">USD 0</b><small class="t-sp"></small></div>
      <div class="mgc"><div class="eti">Ganancia</div><b class="t-gan" style="color:var(--ok)">USD 0</b><small class="t-mg"></small></div></div>
    <div class="cot-pie"><span class="sub">${verMg ? '' : 'Los costos y márgenes los ve solo Renzo. '}El cliente recibe una página con el viaje, el precio y el botón para pagar la seña.</span>
      <button class="btn sec guardar">${ico('guardar')}Guardar borrador</button><button class="btn pri enviar">${ico('enviar')}${enPanel ? 'Enviar al chat' : 'Enviar por WhatsApp'}</button></div>
  </div>`;
}

function montar(raiz, ctx, p, enPanel) {
  let lista = p.cotiz?.items ? structuredClone(p.cotiz.items) : serviciosDe(D.salidas()[p.sal], paxDe(p));
  const caja = $('.servs', raiz);
  const fila = (s, i) => `<div class="sv" data-i="${i}"><span class="si">${ico(s.ico || 'estrella')}</span><div class="q"><input class="nom" value="${esc(s.n)}" placeholder="Servicio"><input class="det" value="${esc(s.d)}" placeholder="Detalle"></div>
    <label class="num mgc"><span>USD</span><input type="number" min="0" data-k="costo" value="${n(s.costo)}"></label><label class="num mgc"><input type="number" step="0.5" data-k="mg" value="${s.mg}"><span>%</span></label>
    <label class="num pr"><span>USD</span><input type="number" min="0" data-k="precio" value="${n(s.costo * (1 + s.mg / 100))}"></label><button class="ib x" title="Quitar">${ico('x')}</button></div>`;
  const pintar = () => { caja.innerHTML = lista.map(fila).join(''); total(); };
  const total = () => {
    const pre = lista.reduce((s, x) => s + x.costo * (1 + x.mg / 100), 0), cos = lista.reduce((s, x) => s + x.costo, 0), pax = +$('.c-pax', raiz).value || 1, sp = +$('.c-sena', raiz).value || 0;
    $('.t-pre', raiz).textContent = usd(pre); $('.t-pp', raiz).textContent = `${usd(pre / pax)} por persona`;
    $('.t-sena', raiz).textContent = usd(pre * sp / 100); $('.t-sp', raiz).textContent = `${sp} % del total`;
    $('.t-gan', raiz).textContent = usd(pre - cos); $('.t-mg', raiz).textContent = pre ? `${((pre - cos) / pre * 100).toFixed(1).replace('.', ',')} % de margen` : '';
    return pre;
  };
  pintar();
  // cambiás costo o margen → cambia el precio; cambiás el precio → cambia el margen
  caja.addEventListener('input', e => {
    const f = e.target.closest('.sv'), s = lista[+f.dataset.i], k = e.target.dataset.k, v = +e.target.value;
    if (e.target.classList.contains('nom')) s.n = e.target.value; else if (e.target.classList.contains('det')) s.d = e.target.value;
    else if (k === 'precio') { if (s.costo) { s.mg = +((v / s.costo - 1) * 100).toFixed(1); $('[data-k=mg]', f).value = s.mg; } else { s.costo = v; s.mg = 0; $('[data-k=costo]', f).value = v; } }
    else { s[k] = v; $('[data-k=precio]', f).value = n(s.costo * (1 + s.mg / 100)); }
    total();
  });
  caja.addEventListener('click', e => { const x = e.target.closest('.x'); if (!x) return; lista.splice(+x.closest('.sv').dataset.i, 1); pintar(); });
  $('.sumar', raiz).addEventListener('click', () => { lista.push({ ico: 'estrella', n: '', d: '', costo: 0, mg: 15 }); pintar(); $$('.sv .nom', caja).at(-1).focus(); });
  $('.c-sal', raiz).addEventListener('change', e => { lista = serviciosDe(D.salidas()[e.target.value], +$('.c-pax', raiz).value); pintar(); });
  $('.c-pax', raiz).addEventListener('input', total); $('.c-sena', raiz).addEventListener('input', total);
  $('.c-per', raiz)?.addEventListener('change', e => { location.hash = '#/cotizador/' + e.target.value; });
  const guardar = () => { p.cotiz = { items: lista, total: total() }; D.guardarPersona(p, ['cotiz']); };
  $('.guardar', raiz).addEventListener('click', () => { guardar(); ctx.aviso('Borrador guardado en la ficha de ' + p.nombre, ico('guardar')); });
  $('.enviar', raiz).addEventListener('click', e => {
    const tot = total(); if (!tot) return ctx.aviso('Cargá al menos un servicio con precio', ico('x'));
    guardar(); p.valor = Math.round(tot);
    const nueva = p.etapa === 'consulta'; if (nueva) { p.etapa = 'cotizada'; p.dias = 0; p.vio = 0; }
    p.conv = p.conv || { nl: 0, esp: 0, msjs: [] }; p.conv.msjs.push(['prop', `${(D.salidas()[p.sal] || {}).nombre || p.viaje} · ${usd(tot)}`, 'ahora']); p.conv.esp = 0;
    D.guardarPersona(p, ['etapa', 'valor', 'msj', 'esp']);
    const b = e.currentTarget.getBoundingClientRect(); ctx.confeti(b.left + b.width / 2, b.top, 60);
    ctx.aviso(nueva ? `Propuesta enviada · ${p.nombre} pasó a Ventas en curso` : `Propuesta actualizada y enviada a ${p.nombre}`, ico('enviar'));
    if (enPanel) ctx.cerrarPanel(); ctx.refrescar();
  });
}

export function abrirCotizador(ctx, p) {
  ctx.abrirPanel(html(ctx, p, true), { ancho: true, alMontar: f => montar(f, ctx, p, true) });
}

const cotizador = {
  html: (id, ctx) => { const p = D.cli(id) || ctx.visibles(D.PERSONAS).find(x => x.etapa === 'consulta') || D.cli('micaela');
    return `${cab('Cotizador', 'Elegí la salida, escribí los valores y mandala. También podés cotizar desde la bandeja sin salir del chat.')}<section class="card glass">${html(ctx, p, false)}</section>`; },
  montar(r, ctx, id) { const p = D.cli(id) || ctx.visibles(D.PERSONAS).find(x => x.etapa === 'consulta') || D.cli('micaela'); montar(r, ctx, p, false); },
};
export default { cotizador };
