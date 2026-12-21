// Viajes (expedientes), cobros, redes y comentarios.
import * as D from './datos.js';
import { ico } from './iconos.js';
import { $, $$, kpi, usd, cab, grafLinea, anillo, animarAnillos, av, vacio, plural } from './util.js';
import { resorte } from './fx.js';

// ============================================================ VIAJES (expediente de cada cliente)
const EXP = {
  ana: { pax: [['Ana L.', 'AL', 'o', 'Pasaporte vence 2031', 'ok'], ['Pablo A.', 'PA', '', 'Pasaporte vence 2029', 'ok'], ['Lucía F.', 'LF', 'mg', 'Falta foto del pasaporte', 'al'], ['Rodrigo B.', 'RB', 'n', 'Pasaporte vence 2030', 'ok']],
    tareas: [['Seña de los 4 pasajeros', 1], ['Pasaportes cargados (3 de 4)', 1], ['Pedir el pasaporte de Lucía F.', 0], ['Elegir asientos del vuelo', 0], ['Mandar el voucher del hotel', 0], ['Charla previa al viaje', 0]] },
};
const expDe = p => EXP[p.id] || { pax: [[p.nombre, p.ini, p.color, 'Documentación cargada', 'ok']], tareas: [['Seña acreditada', 1], ['Documentos de los pasajeros', p.pagado >= p.valor ? 1 : 0], ['Pago total', p.pagado >= p.valor ? 1 : 0], ['Mandar los vouchers', 0], ['Charla previa al viaje', 0]] };
const viajes = {
  html: (id, ctx) => {
    const l = ctx.visibles(D.PERSONAS).filter(p => p.etapa === 'cliente');
    if (!l.length) return `${cab('Viajes', 'El expediente de cada viaje vendido: pasajeros, documentos, pagos y lo que falta.')}${vacio('No hay viajes vendidos en esta sucursal.', 'maleta')}`;
    const p = l.find(x => x.id === id) || l.find(x => x.id === 'ana') || l[0], s = D.salidas()[p.sal] || {}, e = expDe(p), pct = p.pagado / p.valor;
    const etp = [['Reserva', 1], ['Seña', 1], ['Documentos', e.tareas.filter(t => /pasaporte|document/i.test(t[0])).every(t => t[1]) ? 1 : .75], ['Pagos', pct, 1], ['Vouchers', 0], ['Viaje', 0]];
    return `${cab('Viajes', 'El expediente de cada viaje vendido: pasajeros, documentos, pagos y lo que falta.')}
    <div class="chips-exp">${l.map(x => `<a href="#/viajes/${x.id}" class="${x === p ? 'on' : ''}">${av(x)}<span><b>${x.nombre}</b><small>${x.viaje}</small></span></a>`).join('')}</div>
    <div class="hero-v"><img src="${s.img || 'img/palmeras.jpg'}" alt="" class="${s.espejo ? 'espejo' : ''}"><div class="v"></div>
      <div class="t"><span class="chip vg">${p.suc} · ${p.cuando}</span><b>${p.viaje} · ${p.nombre}</b><small style="opacity:.85">${p.pax} · ${usd(p.valor)}</small></div>
      <div class="etp">${etp.map(([n, v, a]) => `<div style="--p:${v}" class="${a ? 'ac' : ''}"><b>${n}</b><small>${v >= 1 ? 'Listo' : v ? Math.round(v * 100) + ' %' : 'Pendiente'}</small></div>`).join('')}</div></div>
    <div class="g g3" style="margin-top:16px">
      <section class="card glass"><h3>${ico('gente')}Pasajeros <span class="der">${e.pax.length}</span></h3>${e.pax.map(([n, i, c, s2, est]) => `<div class="fila"><span class="av ${c}">${i}</span><div class="q"><b>${n}</b><small>${s2}</small></div><span class="estado ${est}"></span></div>`).join('')}</section>
      <section class="card glass"><h3>${ico('check')}Lo que falta <span class="der pend"></span></h3>${e.tareas.map(([t, ok]) => `<button class="ck${ok ? ' ok' : ''}"><span class="bx"><svg viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg></span><span>${t}</span></button>`).join('')}</section>
      <section class="card glass"><h3>${ico('tarjeta')}Pagos</h3><div class="pago-b"><b>${usd(p.pagado)}</b><span class="sub">de ${usd(p.valor)}</span></div><div class="barra ok"><i style="width:${Math.round(pct * 100)}%"></i></div>
        ${p.prox ? `<p class="sub" style="margin-top:10px">${p.prox.n}: ${usd(p.prox.monto)} · ${p.prox.vence}</p>` : '<p class="sub" style="margin-top:10px">Pagado completo ✓</p>'}
        <button class="btn pri voucher" style="width:100%;margin-top:14px">${ico('doc')}Mandar documentos a los pasajeros</button><button class="btn sec" style="width:100%;margin-top:8px" data-cli="${p.id}">${ico('persona')}Ficha del cliente</button></section>
    </div>`;
  },
  montar(r, ctx) {
    const pend = () => { const n = $$('.ck:not(.ok)', r).length, e = $('.pend', r); if (e) e.textContent = n ? `${n} pendientes` : '¡Todo listo!'; };
    pend();
    r.addEventListener('click', e => { const c = e.target.closest('.ck'); if (!c) return; c.classList.toggle('ok'); pend(); if (!$$('.ck:not(.ok)', r).length) { const b = c.getBoundingClientRect(); ctx.confeti(b.left + 20, b.top, 80); ctx.aviso('Expediente completo: el viaje está listo'); } });
    $('.voucher', r)?.addEventListener('click', async e => { await ctx.fx.botonListo(e.currentTarget, 'Enviado'); ctx.aviso('Documentos enviados por WhatsApp a los pasajeros'); });
  },
};

// ============================================================ COBROS
const cobros = {
  html: (_, ctx) => {
    const vs = ctx.visibles(D.PERSONAS);
    const filas = [...vs.filter(p => p.etapa === 'cliente' && p.prox).map(p => ({ p, d: `${p.prox.n} · ${p.viaje}`, m: p.prox.monto, v: p.prox.vence, cl: p.prox.est, g: p.prox.est === 'ro' ? 'vencidas' : 'cuotas' })),
      ...vs.filter(p => p.etapa === 'sena').map(p => ({ p, d: `Seña · ${p.viaje}`, m: Math.round(p.valor * .3), v: `Vence ${p.senaVence}`, cl: 'al', g: 'senas' }))];
    const tot = filas.reduce((s, f) => s + f.m, 0), venc = filas.filter(f => f.g === 'vencidas');
    const mes = new Date().toISOString().slice(0, 7), cobr = D.deSuc(D.movimientos(), ctx.suc()).filter(m => m.tipo === 'ing' && m.f.startsWith(mes));
    return `${cab('Cobros y cuotas', 'Cada cuota con su link de pago y sus recordatorios automáticos. Nadie tiene que acordarse.', `<div class="tabs"><button class="on" data-v="todas">Todas</button><button data-v="vencidas">Vencidas</button><button data-v="cuotas">Cuotas</button><button data-v="senas">Señas</button></div>`)}
    <div class="k4">${kpi('Por cobrar', usd(tot), plural(filas.length, 'pago pendiente', 'pagos pendientes'), 'az')}${kpi('Vencido', usd(venc.reduce((s, f) => s + f.m, 0)), plural(venc.length, 'cliente', 'clientes'), venc.length ? 'ro' : 'ok')}${kpi('Señas por cobrar', String(filas.filter(f => f.g === 'senas').length), 'ventas por cerrar', 'mg')}${kpi('Cobrado este mes', usd(cobr.reduce((s, m) => s + m.monto, 0)), plural(cobr.length, 'pago', 'pagos'), 'ok')}</div>
    <section class="card glass" style="margin-top:16px"><h3>${ico('tarjeta')}Pagos pendientes</h3><div class="lista-cb">${filas.map(f => `<div class="cf" data-g="${f.g}">${av(f.p)}<div class="q" data-cli="${f.p.id}"><b>${f.p.nombre}</b><small>${f.d} · ${f.p.suc}</small></div><span class="mono">${usd(f.m)}</span><span class="chip ${f.cl}"><span class="pt"></span>${f.v}</span><span class="sub">${f.g === 'vencidas' ? '2 recordatorios enviados' : 'Recordatorio automático 24 h antes'}</span><button class="btn pri chico mandar">${ico('link')}Mandar link</button></div>`).join('') || vacio('No hay pagos pendientes.')}</div></section>`;
  },
  montar(r, ctx) {
    ctx.pestanas(r, v => $$('.cf', r).forEach(f => f.style.display = v === 'todas' || f.dataset.g === v ? '' : 'none'));
    r.addEventListener('click', async e => { const b = e.target.closest('.mandar'); if (!b) return; const n = b.closest('.cf').querySelector('b').textContent; await ctx.fx.botonListo(b, 'Enviado'); ctx.aviso(`Link de pago enviado a ${n} por WhatsApp`); });
  },
};

// ============================================================ REDES (se completa cuando tengamos acceso a las cuentas)
const POSTS = [
  { img: 'img/ig-DfXqlNeIxB2-brasil.png', t: 'Brasil 2027 · reel', red: 'ig', alc: 9800, lk: 153, cm: 38, cq: 64, ct: 13, vt: 3 },
  { img: 'img/ig-DfXT6CeImEy-turquia.png', t: 'Turquía 2027 · salida grupal', red: 'ig', alc: 6400, lk: 121, cm: 29, cq: 41, ct: 9, vt: 2 },
  { img: 'img/ig-DfSPkg3I9ex-asesora-brasil.png', t: 'La asesora responde: Brasil', red: 'fb', alc: 3100, lk: 64, cm: 12, cq: 18, ct: 5, vt: 1 },
  { img: 'img/ig-DfXqsuLoYUl-rep-dominicana.png', t: 'Caribe todo incluido', red: 'ig', alc: 4700, lk: 98, cm: 21, cq: 22, ct: 4, vt: 1 },
  { img: 'img/ig-DfXt04pIMnG-mexico.png', t: 'México · Cancún', red: 'tt', alc: 12100, lk: 402, cm: 17, cq: 15, ct: 2, vt: 0 },
  { img: 'img/ig-DfXTvRlorZK-peru.png', t: 'Perú · Machu Picchu', red: 'fb', alc: 2300, lk: 47, cm: 9, cq: 8, ct: 2, vt: 1 },
];
const COLS_P = [['alc', 'Alcance'], ['lk', 'Me gusta'], ['cm', 'Coment.'], ['cq', 'Consultas'], ['ct', 'Cotiz.'], ['vt', 'Ventas']];
const redes = {
  html: () => `${cab('Redes', 'Qué publicación trae consultas, cotizaciones y ventas, no solo me gusta. Se completa cuando conectemos las cuentas.', `<div class="tabs"><button class="on" data-v="todas">Todas</button><button data-v="ig">Instagram</button><button data-v="fb">Facebook</button><button data-v="tt">TikTok</button></div>`)}
  <div class="aviso-borde">${ico('link')}<span>Vista de ejemplo. Con el acceso a Instagram y Facebook de Babel, estos números salen de las cuentas reales.</span></div>
  <div class="k4">${kpi('Seguidores en Instagram', '11 mil', 'dato público, dic. 2026', 'az')}${kpi('Consultas desde redes', '168', 'este mes · ejemplo', 'ok')}${kpi('Ventas desde redes', '8', 'ejemplo', 'ok')}${kpi('Mejor horario', '21 h', 'martes y jueves · ejemplo', 'mg')}</div>
  <section class="card glass" style="margin-top:16px"><h3>${ico('grafico')}Consultas que llegan desde publicaciones <span class="der">Últimos 30 días</span></h3><div class="g-redes"></div></section>
  <section class="card glass" style="margin-top:16px"><h3>${ico('mega')}Publicaciones <span class="der">Tocá una columna para ordenar</span></h3>
    <div class="tabla-x"><div class="pf cab2"><span></span><span>Publicación</span>${COLS_P.map(([k, n]) => `<button data-k="${k}" class="${k === 'cq' ? 'on' : ''}">${n}</button>`).join('')}</div><div class="lista-p"></div></div></section>`,
  montar(r, ctx) {
    const dias = Array.from({ length: 30 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 29 + i); return `${d.getDate()}/${d.getMonth() + 1}`; });
    const base = [3, 4, 2, 5, 6, 4, 3, 7, 9, 6, 5, 4, 8, 12, 9, 7, 6, 5, 4, 6, 8, 7, 5, 9, 11, 8, 6, 7, 10, 12];
    const pintar = red => grafLinea($('.g-redes', r), { labels: dias, alto: 220, series: [{ nombre: 'Consultas', v: base.map(v => Math.round(v * (red === 'todas' ? 1 : red === 'ig' ? .62 : red === 'fb' ? .26 : .12))), color: '#C2185B' }] });
    requestAnimationFrame(() => pintar('todas'));
    let orden = 'cq', red = 'todas';
    const lp = $('.lista-p', r), redIco = { ig: 'ig', fb: 'fb', tt: 'tiktok' };
    const fmt = v => v >= 1000 ? (v / 1000).toFixed(1).replace('.', ',') + ' mil' : v;
    const pintarT = () => { lp.innerHTML = POSTS.filter(p => red === 'todas' || p.red === red).sort((a, b) => b[orden] - a[orden]).map(p => `<div class="pf"><img src="${p.img}" alt=""><div class="q"><b>${p.t}</b><small>${ico(redIco[p.red])}${{ ig: 'Instagram', fb: 'Facebook', tt: 'TikTok' }[p.red]}</small></div>${COLS_P.map(([k]) => `<span class="${k === 'cq' ? 'cq' : k === 'vt' ? 'vt' : ''}">${fmt(p[k])}</span>`).join('')}</div>`).join(''); };
    pintarT();
    $('.pf.cab2', r).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; orden = b.dataset.k; $$('.pf.cab2 button', r).forEach(x => x.classList.toggle('on', x === b)); pintarT(); });
    ctx.pestanas(r, v => { red = v; pintar(v); pintarT(); });
  },
};

// ============================================================ COMENTARIOS
const COMS = [['Romina T.', 'RT', 'mg', 'Info 🙏', 'hace 4 min', 1], ['Matías V.', 'MV', '', 'Info! somos 4', 'hace 9 min', 1], ['Belén A.', 'BA', 'v', '¿Sale desde Mendoza?', 'hace 15 min', 0], ['Ignacio L.', 'IL', 'n', 'Info', 'hace 22 min', 1], ['Carla D.', 'CD', 'o', '¡Qué lindo! ¿En cuotas?', 'hace 31 min', 0], ['Franco S.', 'FS', 'g', 'Info por privado porfa', 'hace 40 min', 1]];
const comentarios = {
  html: () => `${cab('Comentarios', 'Cada «Info» en una publicación se responde solo y entra como consulta, con la publicación de origen.', `<button class="btn pri todos">${ico('chispa')}Responder todos los «Info»</button>`)}
  <div class="g g-com">
    <section class="card glass"><h3>Publicaciones <span class="der">23 sin responder</span></h3>${POSTS.slice(0, 5).map((p, i) => `<button class="pb${i === 0 ? ' on' : ''}"><img src="${p.img}" alt=""><div><b>${p.t}</b><small>${[12, 6, 3, 1, 1][i]} sin responder</small></div></button>`).join('')}</section>
    <section class="card glass"><h3>${ico('coment')}Brasil 2027 · reel <span class="der">${ico('ig')} Instagram</span></h3><div class="coms">${COMS.map(([n, i, c, t, h, info]) => `<div class="cm" data-info="${info}"><span class="av ${c}">${i}</span><div class="q"><div class="l1"><b>${n}</b><small>${h}</small></div><p>${t}</p><div class="rp" style="display:none">${ico('chispa')}<span></span></div><span class="chip ${info ? 'az' : 'al'} est"><span class="pt"></span>${info ? 'Pide info' : 'Pregunta · para asesora'}</span></div></div>`).join('')}</div></section>
    <div class="g"><section class="card glass"><h3>${ico('estrella')}Reseñas en Google</h3><div class="gr5"><b>4,8</b><div><div class="st">★★★★★</div><small class="sub">55 reseñas · dato público</small></div></div></section>
      <section class="card glass"><h3>${ico('ajustes')}Reglas</h3>${[['Responder «Info» con un mensaje privado y la ficha', 1], ['Ocultar spam y sorteos', 1], ['Pasar preguntas a una asesora', 1], ['Avisar si alguien se queja', 1], ['Responder también en TikTok', 0]].map(([t, on]) => `<div class="regla"><span>${t}</span><button class="tg${on ? ' on' : ''}"><i></i></button></div>`).join('')}</section></div>
  </div>`,
  montar(r, ctx) {
    r.addEventListener('click', e => { const p = e.target.closest('.pb'); if (!p) return; $$('.pb', r).forEach(x => x.classList.toggle('on', x === p)); });
    $('.todos', r).addEventListener('click', async e => {
      const vuelve = await ctx.fx.botonListo(e.currentTarget, '4 respondidos', 600);
      $$('.cm[data-info="1"]', r).forEach(c => { const rp = $('.rp', c); rp.style.display = ''; $('span', rp).textContent = `¡Hola ${$('b', c).textContent.split(' ')[0]}! Te mandamos la ficha por privado ✈️`;
        const ch = $('.est', c); ch.className = 'chip ok est'; ch.innerHTML = '<span class="pt"></span>Respondido · entró como consulta'; });
      ctx.aviso('4 consultas nuevas en la bandeja, con el reel de origen'); setTimeout(() => vuelve && vuelve(), 3000);
    });
  },
};

export default { viajes, cobros, redes, comentarios };
