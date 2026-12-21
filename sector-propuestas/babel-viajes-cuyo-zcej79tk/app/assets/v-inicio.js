// Inicio: lo que hay que hacer hoy. Renzo ve todo (según la sucursal elegida); cada asesora, lo suyo.
import * as D from './datos.js';
import { ico } from './iconos.js';
import { $, $$, kpi, usd, cab, grafLinea, av, vacio, espera, plural } from './util.js';

const saludo = () => { const h = new Date().getHours(); return h < 13 ? 'Buen día' : h < 20 ? 'Buenas tardes' : 'Buenas noches'; };
const fecha = () => new Date().toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' }).replace(/^./, c => c.toUpperCase());

// la lista de cosas para hacer, ordenada por urgencia, cada una con su botón
function pendientes(ctx) {
  const vs = ctx.visibles(D.PERSONAS), l = [];
  vs.filter(p => p.conv && p.conv.esp > 0).forEach(p => l.push({ u: p.conv.esp + (p.conv.nl ? 20 : 0), p, t: `${p.conv.nl ? plural(p.conv.nl, 'mensaje sin leer', 'mensajes sin leer') : 'Espera respuesta'}`, s: `${espera(p.conv.esp)} esperando · ${p.viaje}`, ch: p.conv.esp >= 60 ? 'mg' : 'al', b: 'Responder', go: `#/bandeja/${p.id}` }));
  vs.filter(p => p.prox && p.prox.est === 'ro').forEach(p => l.push({ u: 200, p, t: `${p.prox.n} vencida`, s: `${usd(p.prox.monto)} · ${p.viaje}`, ch: 'ro', b: 'Ver pagos', ficha: 1 }));
  vs.filter(p => p.prox && p.prox.vence === 'Hoy').forEach(p => l.push({ u: 150, p, t: `${p.prox.n} vence hoy`, s: `${usd(p.prox.monto)} · ${p.viaje}`, ch: 'al', b: 'Ver pagos', ficha: 1 }));
  vs.filter(p => p.etapa === 'sena').forEach(p => l.push({ u: 120, p, t: `La seña vence ${p.senaVence}`, s: `${usd(p.valor)} · ${p.viaje}`, ch: 'al', b: 'Ver venta', ficha: 1 }));
  vs.filter(p => p.conv && p.conv.lista && p.etapa === 'consulta').forEach(p => l.push({ u: 90, p, t: 'Lista para cotizar', s: `El asistente juntó todos los datos · ${p.viaje}`, ch: 'ok', b: 'Cotizar', cot: 1 }));
  return l.sort((a, b) => b.u - a.u);
}

const inicio = {
  html: (_, ctx) => {
    const vs = ctx.visibles(D.PERSONAS), adm = ctx.rol === 'admin';
    const sinLeer = vs.filter(p => p.conv && p.conv.nl > 0), viejos = sinLeer.filter(p => p.conv.esp >= 60);
    const ventas = vs.filter(D.enVentas), clientes = vs.filter(p => p.etapa === 'cliente');
    const porCobrar = clientes.reduce((s, p) => s + (p.prox ? p.prox.monto : 0), 0);
    const mes = new Date().toISOString().slice(0, 7);
    const cobrado = D.deSuc(D.movimientos(), ctx.suc()).filter(m => m.tipo === 'ing' && m.f.startsWith(mes));
    const pend = pendientes(ctx), top = D.salidas().filter(s => s.publicada).sort((a, b) => b.consultas - a.consultas)[0];
    const eq = D.deSuc(D.asesoras(), ctx.suc());
    return `${cab(`${saludo()}, ${ctx.yo().nombre.split(' ')[0]}`, `${fecha()} · ${adm ? D.sucTxt(ctx.suc()) : 'esto es lo tuyo para hoy'}`)}
    <div class="k4">${kpi('Chats sin leer', String(sinLeer.length), viejos.length ? `${viejos.length} esperan más de 1 h` : 'Todo al día', viejos.length ? 'mg' : 'ok')}
      ${kpi('Ventas en curso', usd(ventas.reduce((s, p) => s + p.valor, 0)), plural(ventas.length, 'persona por pagar', 'personas por pagar'), 'az')}
      ${kpi(adm ? 'Por cobrar' : 'Cuotas a recordar', adm ? usd(porCobrar) : String(clientes.filter(p => p.prox).length), plural(clientes.filter(p => p.prox).length, 'cuota pendiente', 'cuotas pendientes'), 'al')}
      ${adm ? kpi('Cobrado este mes', usd(cobrado.reduce((s, m) => s + m.monto, 0)), plural(cobrado.length, 'pago', 'pagos'), 'ok') : kpi('Mis clientes', String(vs.filter(D.esCliente).length), 'con viaje comprado', 'ok')}</div>
    <div class="g g-ini">
      <section class="card glass" data-reveal><h3>${ico('rayo')}Para hacer ahora <span class="der">${pend.length}</span></h3>
        ${pend.slice(0, 7).map((x, i) => `<div class="fila pend" data-i="${i}">${av(x.p)}<div class="q"><b>${x.p.nombre} · ${x.t}</b><small>${x.s}</small></div>${adm && x.p.as ? `<span class="sub as-mini">${D.persona(x.p.as).nombre}</span>` : ''}<span class="chip ${x.ch}"><span class="pt"></span>${x.ch === 'mg' || x.ch === 'ro' ? 'Urgente' : x.ch === 'ok' ? 'Listo' : 'Hoy'}</span><button class="btn ${i < 2 ? 'pri' : 'sec'} chico hacer">${x.b}</button></div>`).join('') || vacio('No hay nada pendiente. ¡Bien ahí!')}</section>
      ${top ? `<a class="salida" href="#/vidriera/${top.id}" data-reveal><img src="${top.fotos?.[0] || top.img}" alt="" class="${top.espejo ? 'espejo' : ''}"><div class="sv"></div><div class="st"><span class="chip vg">La más consultada del mes</span><b style="margin-top:10px">${top.nombre}</b><small>${top.dias} · ${D.precioTxt(top)}</small>
        <div class="mini"><div><b>${top.consultas}</b><br><small>consultas</small></div><div><b>${vs.filter(p => D.salidas()[p.sal]?.id === top.id && D.enVentas(p)).length}</b><br><small>cotizando</small></div><div><b>${vs.filter(p => D.salidas()[p.sal]?.id === top.id && D.esCliente(p)).length}</b><br><small>vendidas</small></div></div></div></a>` : ''}
    </div>
    <div class="g g-ini" style="margin-top:16px">
      <section class="card glass" data-reveal><h3>${ico('pulso')}Consultas de la semana <span class="der">${adm ? D.sucTxt(ctx.suc()) : ctx.yo().suc}</span></h3><div class="g-cons"></div></section>
      ${adm ? `<section class="card glass" data-reveal><h3>${ico('gente')}Equipo hoy</h3>
        ${eq.map(e => { const mis = vs.filter(p => p.as === e.id && p.conv && p.conv.nl > 0).length; return `<div class="fila">${av(e)}<div class="q"><b>${e.nombre}</b><small>${e.suc} · ${mis ? plural(mis, 'chat sin leer', 'chats sin leer') : 'sin pendientes'}</small></div><span class="estado ${e.acceso ? e.estado || 'ok' : 'gr'}"></span><span class="sub" style="width:76px">${!e.acceso ? 'Sin acceso' : { ok: 'Disponible', al: 'Ocupada', gr: 'Almuerzo' }[e.estado || 'ok']}</span></div>`; }).join('')}
        <a class="btn sec chico" href="#/ajustes/equipo" style="margin-top:10px">${ico('ajustes')}Equipo y accesos</a></section>`
      : `<section class="card glass" data-reveal><h3>${ico('maleta')}Mis próximos viajes</h3>${vs.filter(p => p.etapa === 'cliente').map(p => `<div class="fila click" data-cli="${p.id}">${av(p)}<div class="q"><b>${p.nombre}</b><small>${p.viaje} · ${p.cuando}</small></div><span class="mono">${Math.round(p.pagado / p.valor * 100)} %</span></div>`).join('') || vacio('Todavía no tenés clientes con viaje comprado.', 'maleta')}</section>`}
    </div>`;
  },
  montar(r, ctx) {
    const pend = pendientes(ctx);
    $$('.pend', r).forEach(f => $('.hacer', f).addEventListener('click', () => { const x = pend[+f.dataset.i]; x.go ? location.hash = x.go : x.cot ? ctx.cotizar(x.p) : ctx.abrirFicha(x.p); }));
    // historial de la semana (ejemplo), según la sucursal elegida
    const k = ctx.rol === 'admin' ? { ambas: 1, 'San Luis': .56, Mendoza: .44 }[ctx.suc()] : .22;
    const base = [24, 31, 28, 35, 30, 42, 38].map(v => Math.round(v * k));
    const dias = [...Array(7)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return d.toLocaleDateString('es-AR', { weekday: 'short', day: 'numeric' }); });
    requestAnimationFrame(() => grafLinea($('.g-cons', r), { labels: dias, alto: 230, series: [{ nombre: 'Consultas', v: base, color: getComputedStyle(document.documentElement).getPropertyValue('--azul').trim() || '#2340C8' }, { nombre: 'Respondidas en menos de 15 min', v: base.map((v, i) => Math.round(v * (.82 + i * .02))), color: '#C2185B', area: false }] }));
  },
};

export default { inicio };
