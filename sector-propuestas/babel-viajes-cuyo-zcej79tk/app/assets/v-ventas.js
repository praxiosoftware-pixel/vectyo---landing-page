// Ventas en curso: solo los que ya tienen cotización y están por pagar (no las consultas nuevas).
// Clientes: solo los que ya compraron (pagaron la seña) y los que ya viajaron.
import * as D from './datos.js';
import { ico } from './iconos.js';
import { $, $$, kpi, usd, cab, av, vacio, plural } from './util.js';

const COLS = [['cotizada', 'Cotización enviada', 'az', 'Esperando que la lea'], ['decide', 'Decidiendo', 'al', 'La vio y lo está pensando'], ['sena', 'Seña pendiente', 'mg', 'Aceptó: falta que pague']];
// qué tan cerca está de pagar (para ordenar)
const cerca = p => ({ sena: 300, decide: 200, cotizada: 100 }[p.etapa] + (p.vio || 0) * 12 - (p.dias || 0) * 4);
const senal = p => p.etapa === 'sena' ? [`Vence ${p.senaVence}`, 'mg'] : !p.vio ? [`Sin abrir · ${p.dias} ${p.dias === 1 ? 'día' : 'días'}`, (p.dias || 0) >= 3 ? 'ro' : 'gr'] : [`La abrió ${p.vio} ${p.vio === 1 ? 'vez' : 'veces'}`, 'ok'];

const ventas = {
  html: (_, ctx) => { const l = ctx.visibles(D.PERSONAS).filter(D.enVentas), sena = l.filter(p => p.etapa === 'sena'), sin = l.filter(p => !p.vio);
    return `${cab('Ventas en curso', 'Solo quienes ya recibieron una cotización y están por pagar. Cuando pagan la seña pasan solos a Clientes.', `<label class="buscador">${ico('lupa')}<input placeholder="Buscar persona o destino"></label>`)}
    <div class="k3">${kpi('En juego', usd(l.reduce((s, p) => s + p.valor, 0)), plural(l.length, 'venta', 'ventas'), 'az')}${kpi('Seña pendiente', usd(sena.reduce((s, p) => s + p.valor, 0)), plural(sena.length, 'persona por pagar', 'personas por pagar'), 'mg')}${kpi('Sin abrir la propuesta', String(sin.length), sin.length ? 'Conviene escribirles' : 'Todos la vieron', sin.length ? 'al' : 'ok')}</div>
    <div class="barra-f">${ctx.rol === 'admin' ? `<label class="sel">${ico('persona')}<select class="f-as"><option value="">Todas las asesoras</option>${D.deSuc(D.asesoras(), ctx.suc()).map(a => `<option value="${a.id}">${a.nombre}</option>`).join('')}</select></label>` : ''}
      <label class="sel">${ico('filtro')}<select class="f-ord"><option value="cerca">Más cerca de pagar</option><option value="valor">Mayor valor</option><option value="dias">Más días sin novedad</option></select></label>
      <span class="sub ayuda">${ico('arrastrar')} Arrastrá una tarjeta para cambiarla de etapa, o soltala en «Pagó la seña».</span></div>
    <div class="kanban k-ventas">${COLS.map(([e, n, cl, d]) => `<section class="kcol glass" data-e="${e}"><h4><span class="chip ${cl}"><span class="pt"></span>${n}</span><span class="n"></span></h4><small class="kd">${d}</small><div class="tot"></div><div class="cards"></div></section>`).join('')}
      <section class="kcol gana" data-e="cliente"><div class="gana-in">${ico('check')}<b>Pagó la seña</b><small>Soltá acá la tarjeta y pasa a Clientes</small></div></section></div>`; },
  montar(r, ctx) {
    let q = '', as = '', ord = 'cerca';
    const pintar = () => {
      const l = ctx.visibles(D.PERSONAS).filter(D.enVentas).filter(p => (!as || p.as === as) && (!q || (p.nombre + ' ' + p.viaje).toLowerCase().includes(q)))
        .sort(ord === 'valor' ? (a, b) => b.valor - a.valor : ord === 'dias' ? (a, b) => (b.dias || 0) - (a.dias || 0) : (a, b) => cerca(b) - cerca(a));
      COLS.forEach(([e]) => { const col = $(`.kcol[data-e="${e}"]`, r), cs = l.filter(p => p.etapa === e);
        $('.n', col).textContent = cs.length; $('.tot', col).textContent = usd(cs.reduce((s, p) => s + p.valor, 0));
        $('.cards', col).innerHTML = cs.map(p => { const [t, c] = senal(p), a = D.persona(p.as); return `<div class="kc" data-id="${p.id}" data-cli="${p.id}"><div class="l1">${av(p)}<div class="q"><b>${p.nombre}</b><small>${p.viaje} · ${p.pax}</small></div></div><div class="l2"><span class="mono">${usd(p.valor)}</span><span class="chip ${c}">${t}</span></div>${ctx.rol === 'admin' ? `<div class="l3"><span class="sub">${p.suc}</span><span class="sub">${a ? a.nombre : 'Sin asignar'}</span></div>` : ''}</div>`; }).join('') || `<p class="sub kv">Nadie en esta etapa</p>`; });
    };
    pintar();
    $('.buscador input', r).addEventListener('input', e => { q = e.target.value.toLowerCase(); pintar(); });
    $('.f-as', r)?.addEventListener('change', e => { as = e.target.value; pintar(); });
    $('.f-ord', r).addEventListener('change', e => { ord = e.target.value; pintar(); });
    // arrastrar y soltar (con mouse; en el celular se toca la tarjeta y se cambia desde la ficha)
    const k = $('.kanban', r);
    k.addEventListener('pointerdown', e => {
      const card = e.target.closest('.kc'); if (!card || e.button !== 0 || e.pointerType !== 'mouse') return;
      const x0 = e.clientX, y0 = e.clientY; let vuela = null, sobre = null, ox, oy;
      const mover = ev => {
        if (!vuela) { if (Math.hypot(ev.clientX - x0, ev.clientY - y0) < 6) return;
          const rc = card.getBoundingClientRect(); ox = x0 - rc.left; oy = y0 - rc.top;
          vuela = card.cloneNode(true); vuela.classList.add('vuela'); vuela.style.width = rc.width + 'px'; document.body.appendChild(vuela); card.classList.add('hueco'); }
        vuela.style.left = ev.clientX - ox + 'px'; vuela.style.top = ev.clientY - oy + 'px';
        const col = document.elementsFromPoint(ev.clientX, ev.clientY).find(el => el.classList?.contains('kcol'));
        if (col !== sobre) { sobre?.classList.remove('sobre'); sobre = col; sobre?.classList.add('sobre'); }
      };
      const soltar = ev => {
        removeEventListener('pointermove', mover); removeEventListener('pointerup', soltar);
        if (!vuela) return; // fue un toque: abre la ficha
        ev.stopPropagation(); card.dataset.arrastrada = 1; setTimeout(() => delete card.dataset.arrastrada, 50);
        vuela.remove(); card.classList.remove('hueco'); sobre?.classList.remove('sobre');
        const p = D.cli(card.dataset.id), e2 = sobre?.dataset.e;
        if (!e2 || e2 === p.etapa) return;
        if (e2 === 'cliente') { ctx.confeti(ev.clientX, ev.clientY, 90); p.etapa = 'cliente'; D.senaPagada(p); D.guardarPersona(p, ['etapa', 'pagado']); ctx.aviso(`¡Vendido! ${p.nombre} pasó a Clientes · ${usd(p.valor)}`); ctx.refrescar(); return; }
        p.etapa = e2; D.guardarPersona(p, ['etapa']); ctx.aviso(`${p.nombre} · ${D.ETAPAS[e2]}`); pintar(); ctx.badges();
      };
      addEventListener('pointermove', mover); addEventListener('pointerup', soltar);
    });
    k.addEventListener('click', e => { if (e.target.closest('[data-arrastrada]')) e.stopImmediatePropagation(); }, true);
  },
};

// ============================================================ CLIENTES
const clientes = {
  html: (_, ctx) => { const l = ctx.visibles(D.PERSONAS).filter(D.esCliente), deben = l.filter(p => p.valor > (p.pagado || 0)), venc = l.filter(p => p.prox?.est === 'ro');
    return `${cab('Clientes', 'Los que ya compraron un paquete: lo que pagaron, lo que deben y cuándo viajan.', `<label class="buscador">${ico('lupa')}<input placeholder="Buscar cliente o destino"></label>`)}
    <div class="k4">${kpi('Clientes', String(l.length), plural(l.filter(p => p.etapa === 'viajo').length, 'ya viajó', 'ya viajaron'), 'az')}${kpi('Cobrado', usd(l.reduce((s, p) => s + (p.pagado || 0), 0)), 'de estos viajes', 'ok')}${kpi('Por cobrar', usd(deben.reduce((s, p) => s + p.valor - (p.pagado || 0), 0)), plural(deben.length, 'cliente con saldo', 'clientes con saldo'), 'al')}${kpi('Cuotas vencidas', String(venc.length), venc.length ? usd(venc.reduce((s, p) => s + p.prox.monto, 0)) : 'Ninguna', venc.length ? 'ro' : 'ok')}</div>
    <div class="barra-f"><div class="tabs seg"><button class="on" data-v="todos">Todos</button><button data-v="saldo">Con saldo</button><button data-v="pagado">Pagado</button><button data-v="viajo">Ya viajaron</button></div></div>
    <section class="card glass tabla-c"><div class="tc fila-c cab2"><span></span><span>Cliente</span><span>Viaje</span><span>Pagado</span><span>Próximo pago</span>${ctx.rol === 'admin' ? '<span>Asesora</span>' : ''}</div><div class="filas"></div></section>`; },
  montar(r, ctx) {
    let seg = 'todos', q = '';
    const pintar = () => {
      const l = ctx.visibles(D.PERSONAS).filter(D.esCliente).filter(p => (seg === 'todos' || (seg === 'saldo' && p.valor > p.pagado) || (seg === 'pagado' && p.etapa === 'cliente' && p.valor <= p.pagado) || (seg === 'viajo' && p.etapa === 'viajo')) && (!q || (p.nombre + ' ' + p.viaje).toLowerCase().includes(q)));
      $('.filas', r).innerHTML = l.map(p => { const pct = Math.round(p.pagado / p.valor * 100), a = D.persona(p.as); return `<div class="tc fila-c click" data-cli="${p.id}">${av(p)}<div class="q"><b>${p.nombre}</b><small>${p.suc} · ${p.pax}</small></div>
        <div class="q"><b>${p.viaje}</b><small>${p.cuando}</small></div>
        <div class="pg"><div class="barra ok"><i style="width:${pct}%"></i></div><small><b class="mono">${usd(p.pagado)}</b> de ${usd(p.valor)}</small></div>
        <div>${p.etapa === 'viajo' ? `<span class="chip ok">${p.vuelve ? p.vuelve + '.º viaje' : 'Viajó'}</span>` : p.prox ? `<span class="chip ${p.prox.est}">${p.prox.vence}</span><small class="sub" style="display:block;margin-top:3px">${p.prox.n} · ${usd(p.prox.monto)}</small>` : '<span class="chip ok">Pagado</span>'}</div>
        ${ctx.rol === 'admin' ? `<span class="sub">${a ? a.nombre : '—'}</span>` : ''}</div>`; }).join('') || vacio('No hay clientes con ese filtro.', 'gente');
    };
    pintar();
    ctx.pestanas(r, v => { seg = v; pintar(); });
    $('.buscador input', r).addEventListener('input', e => { q = e.target.value.toLowerCase(); pintar(); });
  },
};

export default { ventas, clientes };
