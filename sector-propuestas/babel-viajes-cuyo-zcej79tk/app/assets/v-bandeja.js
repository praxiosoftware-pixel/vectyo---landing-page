// Bandeja: todas las consultas de WhatsApp, Instagram y Facebook. Funciona como WhatsApp:
// los chats sin abrir van en negrita con su globito, al abrirlos se marcan como leídos.
// "Urgentes primero" reemplaza a la vieja sección Prioridades: ordena y dice por qué.
import * as D from './datos.js';
import { ico } from './iconos.js';
import { $, $$, can, usd, av, esc, vacio, espera } from './util.js';
import { mov } from './fx.js';

const puntaje = p => !p.conv ? 0 : Math.min(100, Math.round(p.conv.esp / 1.4 + (p.conv.nl ? 12 : 0) + p.valor / 250 + (p.prox?.est === 'ro' ? 30 : 0)));
const motivo = p => p.conv.esp >= 60 ? [`${espera(p.conv.esp)} sin respuesta`, 'mg'] : p.conv.esp >= 25 ? [`${espera(p.conv.esp)} esperando`, 'al'] : p.conv.lista ? ['Lista para cotizar', 'ok'] : null;
const hora = p => p.conv.msjs.at(-1)?.[2] || '';

export function burbuja([q, t, h], p) {
  if (q === 'prop') return `<div class="tarj-s"><img src="${(D.salidas()[p?.sal] || {}).img || 'img/palmeras.jpg'}"><div><b>${esc(t)}</b><small>Propuesta enviada · se abre como página</small><span>Ver propuesta →</span></div></div>`;
  if (q === 'ficha') { const s = D.salidas()[p?.sal] || D.salidas()[0]; return `<div class="tarj-s"><img src="${s.img}"><div><b>${s.nombre} · ${s.dias}</b><small>${D.precioTxt(s)}</small><span>Ver ficha de la salida →</span></div></div>`; }
  if (q === 'nota') return `<div class="nota-int">${ico('candado')}<span><b>Nota interna</b>${esc(t)}</span></div>`;
  return `<div class="m ${q}">${q === 'bo' ? `<span class="et">${ico('chispa')}Respuesta automática</span>` : ''}${esc(t)}<small>${h || ''}</small></div>`;
}

// ---------- abrir una conversación: los globos se despliegan de a uno, de arriba hacia abajo
const SUAVE = 'cubic-bezier(.22,1,.36,1)';
let ultimoAbierto = null; // para no repetir la animación si el mismo chat se vuelve a dibujar
const separador = n => `<div class="bj-nuevos"><span>${n === 1 ? '1 mensaje nuevo' : `${n} mensajes nuevos`}</span></div>`;
// posición del primer mensaje sin leer (se cuentan solo los del cliente)
function primerNuevo(msjs, nl) { let i = msjs.length; while (nl > 0 && i > 0) if (msjs[--i][0] === 'el') nl--; return i; }

function desplegar(chat, ficha) {
  if (!mov) return;
  const cont = $('.msjs', chat), alto = cont.getBoundingClientRect();
  $('.chh', chat).animate([{ opacity: 0, transform: 'translateY(-10px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: SUAVE });
  $('.chh .av-can', chat).animate([{ transform: 'scale(.6)' }, { transform: 'scale(1.1)', offset: .6 }, { transform: 'none' }], { duration: 460, easing: 'ease-out' });
  [...ficha.children].forEach((e, i) => e.animate([{ opacity: 0, transform: 'translateX(16px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 120 + i * 45, easing: SUAVE, fill: 'backwards' }));
  // solo los que se ven: en un chat largo, los de más arriba ya están abiertos
  const vis = [...cont.children].filter(e => { const b = e.getBoundingClientRect(); return b.bottom > alto.top && b.top < alto.bottom; });
  const paso = Math.min(130, 1000 / Math.max(1, vis.length));
  vis.forEach((e, i) => {
    const delay = 90 + i * paso, op = { duration: 520, delay, easing: SUAVE, fill: 'backwards' };
    if (!e.matches('.m, .tarj-s')) { e.animate([{ opacity: 0, transform: 'scale(.9)' }, { opacity: 1, transform: 'none' }], op); return; }
    // arranca como una pastilla en su esquina y se abre hasta el tamaño del mensaje
    const der = getComputedStyle(e).alignSelf === 'flex-end', b = e.getBoundingClientRect();
    const x = Math.max(0, b.width - 54), y = Math.max(0, b.height - 34);
    const cerrado = `inset(${y}px ${der ? 0 : x}px 0px ${der ? x : 0}px round 17px)`, abierto = 'inset(-24px -24px -24px -24px round 17px)';
    e.animate([{ opacity: 0, clipPath: cerrado, transform: 'translateY(16px)' }, { opacity: 1, clipPath: cerrado, transform: 'none', offset: .25 }, { opacity: 1, clipPath: 'inset(0px 0px 0px 0px round 17px)', transform: 'none', offset: .9 }, { opacity: 1, clipPath: abierto, transform: 'none' }], op);
    if (e.matches('.m')) e.animate([{ color: 'transparent' }, { color: 'transparent', offset: .35 }, { color: getComputedStyle(e).color }], { ...op, easing: 'ease-out' });
    [...e.children].forEach(h => h.animate([{ opacity: 0 }, { opacity: 0, offset: .35 }, { opacity: getComputedStyle(h).opacity }], { ...op, easing: 'ease-out' }));
    if (e.classList.contains('bj-nuevo')) e.animate([{ boxShadow: '0 0 0 0 rgba(37,211,102,.55)' }, { boxShadow: '0 0 0 12px rgba(37,211,102,0)' }], { duration: 900, delay: delay + 420, easing: 'ease-out' });
  });
}

const bandeja = {
  html: (id, ctx) => `<div class="bdj${id ? ' en-chat' : ''}">
    <section class="card glass lista-c">
      <div class="lc-cab"><h2>Bandeja</h2><button class="ib orden" title="Ordenar">${ico('rayo')}</button></div>
      <label class="buscador chico">${ico('lupa')}<input placeholder="Buscar por nombre o destino"></label>
      <div class="tabs filtro"><button data-v="todas" class="on">Todas</button><button data-v="nl">Sin leer</button><button data-v="sin">Sin asignar</button>${ctx.rol === 'empleado' ? '<button data-v="mias">Mías</button>' : ''}</div>
      <div class="orden-t sub"></div>
      <div class="convs"></div>
    </section>
    <section class="chat glass"></section>
    <section class="card glass ficha-b"></section>
  </div>`,
  montar(r, ctx, id) {
    let filtro = 'todas', q = '', urg = false, act = id && D.cli(id) ? id : null;
    const lista = $('.convs', r), chat = $('.chat', r), fb = $('.ficha-b', r), bdj = $('.bdj', r);
    const todas = () => ctx.visibles(D.PERSONAS).filter(p => p.conv);
    const ver = () => todas().filter(p => (filtro === 'todas' || (filtro === 'nl' && p.conv.nl > 0) || (filtro === 'sin' && !p.as) || (filtro === 'mias' && p.as === ctx.yoId()))
      && (!q || (p.nombre + ' ' + p.viaje).toLowerCase().includes(q)))
      .sort(urg ? (a, b) => puntaje(b) - puntaje(a) : (a, b) => (b.conv.nl > 0) - (a.conv.nl > 0) || b.conv.esp - a.conv.esp);
    function pintarLista() {
      const l = ver();
      $('.orden-t', r).innerHTML = urg ? `${ico('rayo')} Urgentes primero · se ordena por espera, mensajes y valor` : '';
      lista.innerHTML = l.map(p => { const m = motivo(p), ult = p.conv.msjs.at(-1) || ['', '']; return `<button class="conv${p.id === act ? ' on' : ''}${p.conv.nl ? ' nl' : ''}" data-id="${p.id}">
        <span class="av-can">${av(p)}${can(p.canal)}</span><span class="q"><span class="l1"><b>${p.nombre}</b><span class="t">${hora(p)}</span></span>
        <small>${ult[0] === 'yo' ? '<em>Vos: </em>' : ult[0] === 'bo' ? '<em>Automática: </em>' : ''}${esc(ult[1])}</small>
        <span class="l2">${m ? `<span class="chip ${m[1]}">${m[0]}</span>` : `<span class="sub">${p.viaje}</span>`}${!p.as ? '<span class="chip gr">Sin asignar</span>' : ctx.rol === 'admin' ? `<span class="as-ini" title="${D.persona(p.as).nombre}">${D.persona(p.as).ini}</span>` : ''}${p.conv.nl ? `<em class="nlb">${p.conv.nl}</em>` : ''}</span></span></button>`; }).join('')
        || vacio(filtro === 'nl' ? 'No hay chats sin leer.' : 'No hay conversaciones con ese filtro.', 'chat');
    }
    function pintarChat() {
      const p = D.cli(act);
      if (!p) { chat.innerHTML = `<div class="sin-chat">${ico('chat')}<b>Elegí una conversación</b><span>Los chats sin leer están en negrita y con su número, como en WhatsApp.</span></div>`; fb.innerHTML = ''; ctx.iconos(chat); return; }
      // al abrirlo se marca como leído
      const sinLeer = p.conv.nl, desde = sinLeer ? primerNuevo(p.conv.msjs, sinLeer) : -1;
      if (p.conv.nl) { p.conv.nl = 0; D.guardarPersona(p, ['nl']); ctx.badges(); }
      const ases = D.asesoras().filter(a => a.suc === p.suc);
      chat.innerHTML = `<div class="chh"><button class="ib volver" title="Volver">${ico('volver')}</button><span class="av-can">${av(p)}${can(p.canal)}</span><div class="q"><b>${p.nombre}</b><small>${{ wa: 'WhatsApp', ig: 'Instagram', fb: 'Facebook', web: 'Sitio web' }[p.canal]} · ${p.suc} · ${D.ETAPAS[p.etapa]}</small></div>
        ${ctx.rol === 'admin' ? `<select class="sel-as" title="Asesora"><option value="">Sin asignar</option>${ases.map(a => `<option value="${a.id}" ${a.id === p.as ? 'selected' : ''}>${a.nombre}</option>`).join('')}</select>` : !p.as ? '<button class="btn sec chico tomar">Tomar</button>' : ''}
        <button class="btn pri chico cot">${ico('calc')}<span>${p.etapa === 'consulta' ? 'Cotizar' : 'Cotización'}</span></button><button class="ib ver-ficha" title="Ficha">${ico('persona')}</button></div>
        <div class="msjs">${p.conv.msjs.map((m, i) => (i === desde ? separador(sinLeer) : '') + burbuja(m, p)).join('')}</div>
        <div class="entrada"><button class="ib rap" title="Respuestas rápidas">${ico('rayo')}</button><button class="ib nota-b" title="Nota interna (no la ve el cliente)">${ico('candado')}</button>
          <input placeholder="Escribí un mensaje"><button class="env" title="Enviar">${ico('enviar')}</button>
          <div class="rapidas glass"><button data-r="ficha"><b>Ficha de la salida</b>${p.sal != null ? D.salidas()[p.sal].nombre : 'Elegí la salida en la vidriera'}</button>${D.cfg().asistente.faqs.map((f, i) => `<button data-r="${i}"><b>${esc(f.p)}</b>${esc(f.r)}</button>`).join('')}</div></div>`;
      ctx.iconos(chat);
      const msjs = $('.msjs', chat); msjs.scrollTop = msjs.scrollHeight;
      if (desde >= 0) { let e = $('.bj-nuevos', msjs); while ((e = e.nextElementSibling)) if (e.matches('.m.el')) e.classList.add('bj-nuevo'); }
      pintarFicha(p);
      if (ultimoAbierto !== p.id) { ultimoAbierto = p.id; desplegar(chat, fb); }
      const inp = $('.entrada input', chat), rap = $('.rapidas', chat);
      let modoNota = false;
      const enviar = (t, tipo = 'yo') => {
        if (!t) return;
        const msg = [modoNota ? 'nota' : tipo, t, 'ahora']; p.conv.msjs.push(msg);
        if (!modoNota) { p.conv.esp = 0; p.conv.lista = false; }
        D.guardarPersona(p, ['msj', 'esp']);
        msjs.insertAdjacentHTML('beforeend', burbuja(msg, p)); ctx.iconos(msjs);
        msjs.lastElementChild.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.22,1,.36,1)' });
        msjs.scrollTo({ top: msjs.scrollHeight, behavior: 'smooth' }); inp.value = '';
        if (modoNota) { modoNota = false; $('.entrada', chat).classList.remove('nota'); inp.placeholder = 'Escribí un mensaje'; return; }
        pintarLista(); ctx.badges();
      };
      $('.env', chat).addEventListener('click', () => enviar(inp.value.trim()));
      inp.addEventListener('keydown', e => { if (e.key === 'Enter') enviar(inp.value.trim()); });
      $('.rap', chat).addEventListener('click', e => { e.stopPropagation(); rap.classList.toggle('on'); });
      rap.addEventListener('click', e => { const b = e.target.closest('[data-r]'); if (!b) return; rap.classList.remove('on');
        if (b.dataset.r === 'ficha') return p.sal != null ? enviar(D.salidas()[p.sal].nombre, 'ficha') : ctx.aviso('Esta consulta no tiene una salida de la vidriera');
        inp.value = D.cfg().asistente.faqs[+b.dataset.r].r; inp.focus(); });
      chat.addEventListener('click', e => { if (!e.target.closest('.rapidas, .rap')) rap.classList.remove('on'); });
      $('.nota-b', chat).addEventListener('click', () => { modoNota = !modoNota; $('.entrada', chat).classList.toggle('nota', modoNota); inp.placeholder = modoNota ? 'Nota interna: solo la ve el equipo' : 'Escribí un mensaje'; inp.focus(); });
      $('.volver', chat).addEventListener('click', () => { bdj.classList.remove('en-chat'); ultimoAbierto = act = null; pintarLista(); history.replaceState(null, '', '#/bandeja'); });
      $('.cot', chat).addEventListener('click', () => ctx.cotizar(p));
      $('.ver-ficha', chat).addEventListener('click', () => ctx.abrirFicha(p));
      $('.sel-as', chat)?.addEventListener('change', e => { p.as = e.target.value; D.guardarPersona(p, ['as']); ctx.aviso(p.as ? `Conversación asignada a ${D.persona(p.as).nombre}` : 'Quedó sin asignar'); pintarLista(); });
      $('.tomar', chat)?.addEventListener('click', () => { p.as = ctx.yoId(); D.guardarPersona(p, ['as']); ctx.aviso('La conversación ahora es tuya'); pintarChat(); pintarLista(); });
    }
    function pintarFicha(p) {
      const s = D.salidas()[p.sal];
      fb.innerHTML = `${s ? `<div class="fb-foto"><img src="${s.fotos?.[0] || s.img}" alt="" class="${s.espejo ? 'espejo' : ''}"><span>${s.nombre}</span></div>` : ''}
        <h3>${ico('maleta')}El viaje</h3>
        <div class="dato"><span>Destino</span><b>${p.viaje}</b></div><div class="dato"><span>Viajan</span><b>${p.pax}</b></div><div class="dato"><span>Cuándo</span><b>${p.cuando}</b></div><div class="dato"><span>Llegó por</span><b>${p.origen}</b></div>
        <div class="dato"><span>Etapa</span><b>${D.ETAPAS[p.etapa]}</b></div>
        ${p.nota ? `<div class="nota-int" style="margin-top:12px">${ico('candado')}<span><b>Nota interna</b>${esc(p.nota)}</span></div>` : ''}
        <button class="btn sec chico" style="width:100%;margin-top:12px" data-cli="${p.id}">${ico('persona')}Ver ficha completa</button>`;
      ctx.iconos(fb);
    }
    pintarLista(); pintarChat();
    lista.addEventListener('click', e => { const c = e.target.closest('.conv'); if (!c) return; act = c.dataset.id; history.replaceState(null, '', '#/bandeja/' + act); bdj.classList.add('en-chat'); pintarChat(); pintarLista(); });
    ctx.pestanas(r, v => { filtro = v; pintarLista(); });
    $('.lista-c .buscador input', r).addEventListener('input', e => { q = e.target.value.toLowerCase(); pintarLista(); });
    $('.orden', r).addEventListener('click', e => { urg = !urg; e.currentTarget.classList.toggle('on', urg); ctx.aviso(urg ? 'Urgentes primero' : 'Sin leer primero', ico('rayo')); pintarLista(); });
  },
};

export default { bandeja };
