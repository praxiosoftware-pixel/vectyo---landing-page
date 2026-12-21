// Asistente virtual: se prende y se apaga, y se entrena con las respuestas que carga Renzo.
// La conversación de ejemplo usa el mensaje de bienvenida y las respuestas guardadas.
import * as D from './datos.js';
import { ico } from './iconos.js';
import { $, $$, kpi, can, av, esc } from './util.js';
import { esperar } from './fx.js';

const CAMPOS = ['Destino', 'Cuándo', 'Viajan', 'Sale desde', 'Presupuesto', 'Le interesa'];
function guion() {
  const c = D.cfg(), faq = re => (c.asistente.faqs.find(f => re.test(f.p)) || {}).r;
  const hola = D.rellenar(c.bienvenida.texto, { nombre: 'Micaela', sucursal: 'San Luis' });
  return [
    ['el', 'Hola! Vi lo de Porto de Galinhas, ¿cuánto sale?', '22:41', [['Destino', 'Porto de Galinhas']], 20],
    ['bo', `${hola} Porto de Galinhas sale desde USD 1.220 por persona, 7 noches con aéreo y hotel. ¿Para cuándo lo pensás y cuántos viajarían?`, '22:41', [], 30],
    ['el', 'En marzo, somos mi marido, yo y mi hijo de 8. ¿Se puede en cuotas?', '22:43', [['Cuándo', 'Marzo · 7 noches'], ['Viajan', '2 adultos + 1 menor (8)'], ['Le interesa', 'Cuotas']], 60],
    ['bo', `${faq(/cuota/i) || 'Sí, hay cuotas.'} ¿Desde qué ciudad salen y cuánto pensaban invertir por persona?`, '22:43', [], 62],
    ['el', 'Desde San Luis, hasta 1.300 por persona más o menos', '22:44', [['Sale desde', 'San Luis'], ['Presupuesto', 'Hasta USD 1.300 c/u']], 85],
    ['bo', '¡Perfecto, ya tengo todo! El lunes a las 9:30 te escribe una asesora con la cotización armada.', '22:44', [], 88],
  ];
}
const RECIENTES = [['micaela', 'Porto de Galinhas · 3 personas', 'ok', 'Lista para asesora', 1], ['gustavo', 'Juntando datos: fechas', 'az', 'Atendiendo'], ['silvina', 'Preguntó por cuotas', 'az', 'Atendiendo'], ['martin', 'Comentó «Info» en el reel', 'ok', 'Lista para asesora'], ['carlos', 'Pidió hablar con una persona', 'al', 'Pasada al equipo'], ['joaquin', 'Solo consultaba precios', 'gr', 'Curioso']];

const asistente = {
  html: (_, ctx) => { const a = D.cfg().asistente, rec = RECIENTES.filter(([id]) => ctx.visibles([D.cli(id)]).length);
    return `<div class="cab"><div><h1 class="tit-v">Asistente virtual</h1><p>Responde al instante en todos los canales, junta los datos del viaje y pasa a una asesora cuando el cliente está listo.</p></div>
    <div class="der"><button class="btn sec entrenar">${ico('chispa')}Entrenar</button><label class="interruptor"><span><b class="est-t">${a.activo ? 'Activo' : 'En pausa'}</b><small>${a.modo === 'siempre' ? 'Las 24 h' : 'Solo fuera de horario'}</small></span><button class="tg grande${a.activo ? ' on' : ''} act"><i></i></button></label></div></div>
    <div class="pausa${a.activo ? '' : ' on'}">${ico('reloj')}<span><b>El asistente está en pausa.</b> Las consultas nuevas van directo a la bandeja de las asesoras, sin respuesta automática.</span></div>
    <div class="k3">${kpi('Conversaciones hoy', '52', 'en 4 canales')}${kpi('Listas para asesora', String(rec.filter(x => x[2] === 'ok').length), 'con todos los datos', 'ok')}${kpi('Fuera de horario', '14', 'atendidas igual', 'az')}</div>
    <div class="g g-asis${a.activo ? '' : ' apagado'}">
      <section class="card glass"><h3>Últimas conversaciones <span class="der"><a href="#/bandeja">Ver todas</a></span></h3>
        ${rec.map(([id, s, cl, t, on]) => { const c = D.cli(id); return `<div class="conv${on ? ' on' : ''}"><span class="av-can">${av(c)}${can(c.canal)}</span><div class="q"><div class="l1"><b>${c.nombre}</b></div><small>${s}</small><span class="chip ${cl}${on ? ' est-mica' : ''}"><span class="pt"></span>${t}</span></div></div>`; }).join('')}</section>
      <section class="chat glass">
        <div class="chh"><span class="orbe-fijo">${ico('chispa')}</span><div class="q"><b>Micaela R. · con el asistente</b><small>Instagram · escribió desde la historia de Brasil · sábado 22:41</small></div><button class="btn sec chico otra">${ico('play')}Ver de nuevo</button></div>
        <div class="msjs"></div>
      </section>
      <div class="g">
        <section class="card glass"><h3>${ico('doc')}Lo que ya juntó</h3>${CAMPOS.map(c => `<div class="dato vacio" data-c="${c}"><span>${c}</span><b>—</b></div>`).join('')}
          <div class="eti" style="margin-top:14px">Intención de compra · <span class="int-n">0</span> %</div><div class="barra ok" style="margin-top:8px"><i class="int" style="transition:width .6s ease"></i></div></section>
        <section class="card glass"><h3>${ico('reloj')}Si no responde</h3><div class="fila"><div class="q"><b>Mañana 10:00</b><small>Le manda la ficha y las cuotas</small></div></div><div class="fila"><div class="q"><b>En 3 días</b><small>Le avisa de los lugares que quedan</small></div></div>
          <button class="btn pri pasar" style="width:100%;margin-top:10px">Pasar ahora a una asesora</button></section>
      </div>
    </div>`; },
  montar(r, ctx) {
    const caja = $('.msjs', r), int = $('.int', r), intN = $('.int-n', r);
    let corrida = 0;
    async function correr() {
      const yo = ++corrida; caja.innerHTML = ''; int.style.width = '0%'; intN.textContent = '0';
      $$('.dato', r).forEach(d => { d.classList.add('vacio'); $('b', d).textContent = '—'; });
      for (const [quien, txt, h, datos, intencion] of guion()) {
        await esperar(quien === 'el' ? 900 : 1300); if (yo !== corrida || !r.isConnected) return;
        const m = document.createElement('div'); m.className = 'm ' + quien;
        m.innerHTML = (quien === 'bo' ? `<span class="et">${ico('chispa')}Asistente Babel</span>` : '') + esc(txt) + `<small>${h}</small>`;
        caja.appendChild(m); caja.scrollTo({ top: caja.scrollHeight, behavior: 'smooth' });
        for (const [c, v] of datos) { const d = $(`.dato[data-c="${c}"]`, r); d.classList.remove('vacio'); $('b', d).textContent = v; }
        int.style.width = intencion + '%'; intN.textContent = intencion;
      }
    }
    if (D.cfg().asistente.activo) correr(); else caja.innerHTML = `<div class="sin-chat">${ico('reloj')}<b>En pausa</b><span>Prendé el asistente para ver cómo responde.</span></div>`;
    ctx.iconos(caja);
    $('.otra', r).addEventListener('click', correr);
    $('.pasar', r).addEventListener('click', async e => { const p = D.cli('micaela'); p.as = p.as || 'camila'; D.guardarPersona(p, ['as']);
      await ctx.fx.botonListo(e.currentTarget, `Pasada a ${D.persona(p.as).nombre}`); ctx.aviso(`Micaela R. pasó a ${D.persona(p.as).nombre} con los datos del viaje`); });
    // prender y apagar
    $('.act', r).addEventListener('cambio', e => { const a = D.cfg().asistente; a.activo = e.detail; D.guardarCfg('asistente', a);
      ctx.aviso(a.activo ? 'Asistente activo: responde al instante' : 'Asistente en pausa: las consultas van directo a las asesoras', ico('chispa')); ctx.refrescar(); });
    $('.entrenar', r).addEventListener('click', () => entrenar(ctx));
  },
};

// ---------- panel para entrenarlo ----------
const TONOS = { cercano: '¡Hola Micaela! 😊 Porto de Galinhas sale desde USD 1.220 por persona. ¿Para cuándo lo pensás?', formal: 'Buenas noches, Micaela. Porto de Galinhas tiene salidas desde USD 1.220 por persona. ¿En qué fechas le interesaría viajar?', breve: 'Hola Micaela. Desde USD 1.220 por persona, 7 noches. ¿Fechas?' };
function entrenar(ctx) {
  const a = structuredClone(D.cfg().asistente);
  const faqs = () => a.faqs.map((f, i) => `<div class="faq" data-i="${i}"><input class="in" value="${esc(f.p)}" data-k="p" placeholder="Lo que pregunta el cliente"><textarea class="in" rows="2" data-k="r" placeholder="Lo que responde el asistente">${esc(f.r)}</textarea><button class="ib quitar" title="Borrar">${ico('basura')}</button></div>`).join('');
  const nunca = () => a.nunca.map((n, i) => `<div class="faq una" data-i="${i}"><input class="in" value="${esc(n)}" data-k="n"><button class="ib quitar" title="Borrar">${ico('basura')}</button></div>`).join('');
  ctx.abrirPanel(`<h2 class="pn-t">Entrenar al asistente</h2><p class="sub">Lo que cargues acá es lo que va a contestar. Siempre pasa a una asesora para cerrar la venta.</p>
    <div class="pn-sec"><div class="eti">Cuándo responde</div><div class="tabs modo-t"><button data-v="siempre" class="${a.modo === 'siempre' ? 'on' : ''}">Siempre</button><button data-v="fuera" class="${a.modo === 'fuera' ? 'on' : ''}">Solo fuera de horario</button></div></div>
    <div class="pn-sec"><div class="eti">Preguntas frecuentes y sus respuestas</div><div class="faqs">${faqs()}</div><button class="btn sec chico mas-faq">${ico('mas')}Agregar pregunta</button></div>
    <div class="pn-sec"><div class="eti">Cómo habla</div><div class="tabs tono-t">${Object.keys(TONOS).map(t => `<button data-v="${t}" class="${a.tono === t ? 'on' : ''}">${t[0].toUpperCase() + t.slice(1)}</button>`).join('')}</div>
      <div class="m bo tono-m"><span class="et">${ico('chispa')}Así respondería</span><span class="tx">${TONOS[a.tono]}</span></div></div>
    <div class="pn-sec"><div class="eti">Lo que nunca hace</div><div class="nuncas">${nunca()}</div><button class="btn sec chico mas-nunca">${ico('mas')}Agregar</button></div>
    <div class="pn-pie"><button class="btn sec cancelar">Cancelar</button><button class="btn pri guardar">${ico('check')}Guardar y probar</button></div>`, { ancho: true, alMontar: f => {
    const leer = () => { $$('.faqs .faq', f).forEach((x, i) => { a.faqs[i] = { p: $('[data-k=p]', x).value, r: $('[data-k=r]', x).value }; }); $$('.nuncas .faq', f).forEach((x, i) => { a.nunca[i] = $('input', x).value; }); };
    const rehacer = () => { leer(); $('.faqs', f).innerHTML = faqs(); $('.nuncas', f).innerHTML = nunca(); ctx.iconos(f); };
    $('.mas-faq', f).addEventListener('click', () => { leer(); a.faqs.push({ p: '', r: '' }); rehacer(); $$('.faqs .faq', f).at(-1).querySelector('input').focus(); });
    $('.mas-nunca', f).addEventListener('click', () => { leer(); a.nunca.push(''); rehacer(); });
    f.addEventListener('click', e => { const q = e.target.closest('.quitar'); if (!q) return; leer(); const x = q.closest('.faq'); (x.closest('.faqs') ? a.faqs : a.nunca).splice(+x.dataset.i, 1); rehacer(); });
    $('.modo-t', f)._cb = v => a.modo = v;
    $('.tono-t', f)._cb = v => { a.tono = v; $('.tono-m .tx', f).textContent = TONOS[v]; };
    $('.cancelar', f).addEventListener('click', ctx.cerrarPanel);
    $('.guardar', f).addEventListener('click', () => { leer(); a.faqs = a.faqs.filter(x => x.p.trim() && x.r.trim()); a.nunca = a.nunca.filter(x => x.trim());
      D.guardarCfg('asistente', a); ctx.cerrarPanel(); ctx.aviso('Asistente entrenado: ya responde con lo nuevo', ico('chispa')); ctx.refrescar(); });
  } });
}

export default { asistente };
