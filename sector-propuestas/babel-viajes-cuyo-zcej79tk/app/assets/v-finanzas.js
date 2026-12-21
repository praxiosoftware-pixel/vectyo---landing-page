// Finanzas: un registro de movimientos, sin cierre de caja. Se filtra por período, paquete, cliente,
// método de pago y tipo; la sucursal sale del selector de arriba. Los totales respetan el filtro.
import * as D from './datos.js';
import * as S from './store.js';
import { ico } from './iconos.js';
import { $, $$, kpi, usd, cab, esc, vacio, plural } from './util.js';

const PER = [['hoy', 'Hoy'], ['sem', 'Semana'], ['mes', 'Mes'], ['anio', 'Año'], ['todo', 'Todo']];
const desde = p => { const d = new Date(); if (p === 'hoy') return d.toISOString().slice(0, 10); if (p === 'sem') d.setDate(d.getDate() - 6); else if (p === 'mes') d.setDate(1); else if (p === 'anio') { d.setMonth(0); d.setDate(1); } else return '0000'; return d.toISOString().slice(0, 10); };
const fFecha = f => new Date(f + 'T12:00').toLocaleDateString('es-AR', { day: 'numeric', month: 'short', year: '2-digit' });

const finanzas = {
  html: (_, ctx) => `${cab('Finanzas', `Todos los movimientos de ${D.sucTxt(ctx.suc())}. Filtrá por fecha, paquete, cliente o método de pago.`, `<button class="btn sec exportar">${ico('descarga')}Exportar</button><button class="btn pri nuevo">${ico('mas')}Nuevo movimiento</button>`)}
    <section class="card glass filtros">
      <div class="tabs per">${PER.map(([v, n]) => `<button data-v="${v}" class="${v === 'mes' ? 'on' : ''}">${n}</button>`).join('')}</div>
      <label class="sel">${ico('filtro')}<select class="f-tipo"><option value="">Ingresos y egresos</option><option value="ing">Solo ingresos</option><option value="egr">Solo egresos</option></select></label>
      <label class="sel">${ico('maleta')}<select class="f-paq"><option value="">Todos los paquetes</option>${[...new Set(D.salidas().map(s => s.nombre))].map(n => `<option>${esc(n)}</option>`).join('')}</select></label>
      <label class="sel">${ico('tarjeta')}<select class="f-met"><option value="">Todos los métodos</option>${D.METODOS.map(m => `<option>${m}</option>`).join('')}</select></label>
      <label class="buscador chico">${ico('lupa')}<input class="f-cli" placeholder="Cliente"></label>
    </section>
    <div class="k4 k-fin"></div>
    <div class="barra-f"><div class="tabs vista-f"><button data-v="mov" class="on">Movimientos</button><button data-v="cli">Por cliente</button><button data-v="paq">Por paquete</button><button data-v="met">Por método</button></div><span class="sub cuenta"></span></div>
    <section class="card glass tabla-f"></section>`,
  montar(r, ctx) {
    const f = { per: 'mes', tipo: '', paq: '', met: '', cli: '' }; let modo = 'mov', limite = 40;
    const filtrar = () => D.deSuc(D.movimientos(), ctx.suc()).filter(m => m.f >= desde(f.per) && (!f.tipo || m.tipo === f.tipo) && (!f.paq || m.paquete === f.paq) && (!f.met || m.metodo === f.met) && (!f.cli || m.cli.toLowerCase().includes(f.cli)));
    const pintar = () => {
      const l = filtrar(), ing = l.filter(m => m.tipo === 'ing'), egr = l.filter(m => m.tipo === 'egr'), ti = ing.reduce((s, m) => s + m.monto, 0), te = egr.reduce((s, m) => s + m.monto, 0);
      $('.k-fin', r).innerHTML = kpi('Ingresos', usd(ti), plural(ing.length, 'cobro', 'cobros'), 'ok') + kpi('Egresos', usd(te), plural(egr.length, 'pago', 'pagos'), 'ro') + kpi('Resultado', usd(ti - te), ti ? `${Math.round((ti - te) / ti * 100)} % de lo cobrado` : '—', ti - te >= 0 ? 'ok' : 'ro') + kpi('Ticket promedio', usd(ing.length ? ti / ing.length : 0), 'por cobro', 'az');
      $$('.k-fin .kpi', r).forEach(k => k.classList.add('visto'));
      const t = $('.tabla-f', r);
      if (!l.length) { t.innerHTML = vacio('No hay movimientos con estos filtros.', 'caja'); $('.cuenta', r).textContent = ''; return; }
      if (modo === 'mov') {
        $('.cuenta', r).textContent = `${plural(l.length, 'movimiento', 'movimientos')}`;
        t.innerHTML = `<div class="tabla-x"><div class="mvf cab2"><span>Fecha</span><span>Concepto</span><span>Cliente</span><span>Método</span><span>Sucursal</span><span>Monto</span></div>
          ${l.slice(0, limite).map(m => `<div class="mvf"><span class="sub">${fFecha(m.f)}</span><b>${esc(m.concepto)}</b><span>${esc(m.cli) || '—'}</span><span class="sub">${m.metodo}</span><span class="sub">${m.suc}</span><span class="mono ${m.tipo === 'ing' ? 'mas' : 'menos'}">${m.tipo === 'ing' ? '+' : '−'} ${usd(m.monto)}</span></div>`).join('')}</div>
          ${l.length > limite ? `<button class="btn sec chico mas-mov">Ver ${Math.min(40, l.length - limite)} más</button>` : ''}`;
        $('.mas-mov', t)?.addEventListener('click', () => { limite += 40; pintar(); });
        return;
      }
      // agrupado
      const k = { cli: 'cli', paq: 'paquete', met: 'metodo' }[modo], g = {};
      ing.filter(m => m[k]).forEach(m => { const x = g[m[k]] ||= { n: m[k], tot: 0, c: 0, ult: m.f, met: new Set() }; x.tot += m.monto; x.c++; x.met.add(m.metodo); if (m.f > x.ult) x.ult = m.f; });
      const filas = Object.values(g).sort((a, b) => b.tot - a.tot);
      $('.cuenta', r).textContent = `${filas.length} ${{ cli: 'clientes', paq: 'paquetes', met: 'métodos' }[modo]} · solo ingresos`;
      const max = filas[0]?.tot || 1;
      t.innerHTML = `<div class="tabla-x"><div class="grf cab2"><span>${{ cli: 'Cliente', paq: 'Paquete', met: 'Método' }[modo]}</span><span>Pagos</span><span>${modo === 'met' ? 'Participación' : 'Cómo pagó'}</span><span>Último</span><span>Total</span></div>
        ${filas.map(x => `<div class="grf"><b>${esc(x.n)}</b><span class="sub">${x.c}</span><span class="sub">${modo === 'met' ? `<span class="barra" style="display:block"><i style="width:${x.tot / max * 100}%"></i></span>` : [...x.met].join(', ')}</span><span class="sub">${fFecha(x.ult)}</span><span class="mono mas">${usd(x.tot)}</span></div>`).join('')}</div>`;
    };
    pintar();
    ctx.pestanas(r, (v, t) => { if (t.classList.contains('per')) f.per = v; else modo = v; limite = 40; pintar(); });
    $('.f-tipo', r).addEventListener('change', e => { f.tipo = e.target.value; pintar(); });
    $('.f-paq', r).addEventListener('change', e => { f.paq = e.target.value; pintar(); });
    $('.f-met', r).addEventListener('change', e => { f.met = e.target.value; pintar(); });
    $('.f-cli', r).addEventListener('input', e => { f.cli = e.target.value.toLowerCase(); pintar(); });
    $('.exportar', r).addEventListener('click', () => {
      const l = filtrar(), csv = ['Fecha;Tipo;Concepto;Cliente;Paquete;Método;Sucursal;Monto USD', ...l.map(m => [m.f, m.tipo === 'ing' ? 'Ingreso' : 'Egreso', m.concepto, m.cli, m.paquete, m.metodo, m.suc, m.tipo === 'ing' ? m.monto : -m.monto].map(x => `"${String(x).replace(/"/g, '""')}"`).join(';'))].join('\n');
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv' })); a.download = `movimientos-babel-${new Date().toISOString().slice(0, 10)}.csv`; a.click();
      ctx.aviso(`Exportados ${plural(l.length, 'movimiento', 'movimientos')} (se abre en Excel)`, ico('descarga'));
    });
    $('.nuevo', r).addEventListener('click', () => nuevo(ctx));
  },
};

function nuevo(ctx) {
  const hoy = new Date().toISOString().slice(0, 10), s0 = ctx.suc() === 'ambas' ? 'San Luis' : ctx.suc();
  ctx.abrirPanel(`<h2 class="pn-t">Nuevo movimiento</h2><p class="sub">Para cargar un pago en efectivo, una transferencia o un gasto. Los pagos con link se cargan solos.</p>
    <div class="tabs n-tipo" style="margin-top:14px"><button data-v="ing" class="on">Ingreso</button><button data-v="egr">Egreso</button></div>
    <div class="dos"><label class="campo"><span>Fecha</span><input type="date" class="n-f" value="${hoy}"></label><label class="campo"><span>Monto (USD)</span><input type="number" min="0" class="n-m" placeholder="0"></label></div>
    <label class="campo"><span>Concepto</span><input class="n-c" placeholder="Ej.: Cuota 2 · Búzios"></label>
    <div class="dos"><label class="campo"><span>Cliente</span><input class="n-cl" list="n-cls" placeholder="Opcional"><datalist id="n-cls">${D.PERSONAS.map(p => `<option>${p.nombre}</option>`).join('')}</datalist></label>
      <label class="campo"><span>Paquete</span><select class="n-p"><option value="">—</option>${D.salidas().map(s => `<option>${esc(s.nombre)}</option>`).join('')}</select></label></div>
    <div class="dos"><label class="campo"><span>Método</span><select class="n-me">${D.METODOS.map(m => `<option>${m}</option>`).join('')}</select></label><label class="campo"><span>Sucursal</span><select class="n-s">${D.SUCS.map(s => `<option ${s === s0 ? 'selected' : ''}>${s}</option>`).join('')}</select></label></div>
    <div class="pn-pie"><button class="btn sec cancelar">Cancelar</button><button class="btn pri guardar">${ico('check')}Guardar</button></div>`, { alMontar: f => {
    let tipo = 'ing'; $('.n-tipo', f)._cb = v => tipo = v;
    $('.cancelar', f).addEventListener('click', ctx.cerrarPanel);
    $('.guardar', f).addEventListener('click', () => {
      const m = +$('.n-m', f).value, c = $('.n-c', f).value.trim();
      if (!m || !c) return ctx.aviso('Falta el monto o el concepto', ico('x'));
      S.set('movNuevos', [...S.get('movNuevos', []), { f: $('.n-f', f).value, tipo, concepto: c, cli: $('.n-cl', f).value, paquete: $('.n-p', f).value, metodo: $('.n-me', f).value, suc: $('.n-s', f).value, monto: m }]);
      ctx.cerrarPanel(); ctx.aviso('Movimiento guardado'); ctx.refrescar();
    });
  } });
}

export default { finanzas };
