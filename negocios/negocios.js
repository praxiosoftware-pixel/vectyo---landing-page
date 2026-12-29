// Todo lo que escribe un negocio entra como texto, nunca como HTML.
(async () => {
  // Solo lo que Vectyo aprobó. La clave es la pública (anon) de la web.
  let negocios = [], fallo = false;
  try {
    const r = await fetch('https://rauekiejjkxgfoyicyhy.supabase.co/rest/v1/rpc/vitrina', { method: 'POST', body: '{}', headers: { apikey: 'sb_publishable_8NV1VqnKM6fKALVgSIyCUw_2zN5BGgx', Authorization: 'Bearer sb_publishable_8NV1VqnKM6fKALVgSIyCUw_2zN5BGgx', 'Content-Type': 'application/json', 'Content-Profile': 'software' } });
    if (!r.ok) throw r.status;
    negocios = await r.json();
  } catch { fallo = true; }
  const $ = s => document.querySelector(s), grilla = $('.grilla'), dialogo = $('dialog');
  const el = (t, props, ...hijos) => { const e = Object.assign(document.createElement(t), props); e.append(...hijos.filter(Boolean)); return e; };
  const desde = n => 'En Vectyo desde ' + new Date(n.desde + '-15T12:00:00').toLocaleDateString('es-AR', { month: 'long', year: 'numeric' });
  const logo = n => /^data:image\/(webp|png|jpeg);base64,/.test(n.logo || '') ? el('img', { src: n.logo, alt: '' }) : el('span', { className: 'inicial', textContent: n.nombre.charAt(0) });
  const enlace = (href, texto) => el('a', { href, textContent: texto, target: '_blank', rel: 'noopener nofollow' });
  function ficha(n) {
    const bloque = (titulo, texto) => texto ? [el('h3', { textContent: titulo }), el('p', { textContent: texto })] : [];
    const wa = /^\+?\d{8,15}$/.test(n.whatsapp || ''), ig = /^[\w.]{1,30}$/.test(n.instagram || ''), punto = n.lat && n.lng && isFinite(n.lat) && isFinite(n.lng);
    dialogo.querySelector('div').replaceChildren(logo(n), el('h2', { id: 'f-nombre', textContent: n.nombre }),
      el('p', { className: 'rubro', textContent: [n.rubro, n.ciudad].filter(Boolean).join(' · ') }), el('p', { className: 'desde', textContent: desde(n) }),
      el('p', { className: 'acciones' }, wa && enlace('https://wa.me/' + n.whatsapp.replace('+', ''), 'WhatsApp'), ig && enlace('https://www.instagram.com/' + n.instagram + '/', 'Instagram'),
        punto && enlace(`https://www.google.com/maps/search/?api=1&query=${+n.lat},${+n.lng}`, 'Cómo llegar')),
      ...bloque('Dirección', n.direccion), ...bloque('Horarios', n.horarios), ...bloque('Su historia', n.historia), ...bloque('Información', n.info));
    dialogo.showModal();
  }
  function pintar(rubro) {
    grilla.replaceChildren(...negocios.filter(n => !rubro || n.rubro === rubro).map(n => el('li', {}, el('button', { type: 'button', onclick: () => ficha(n) },
      logo(n), el('b', { textContent: n.nombre }), el('span', { textContent: [n.rubro, n.ciudad].filter(Boolean).join(' · ') }), el('small', { textContent: desde(n) })))));
    if (!negocios.length) grilla.replaceChildren(el('li', { className: 'nada', textContent: fallo ? 'No pudimos cargar los negocios. Probá de nuevo en un rato.' : 'Todavía no hay negocios publicados.' }));
  }
  const rubros = [...new Set(negocios.map(n => n.rubro))].sort((a, b) => a.localeCompare(b, 'es'));
  if (rubros.length > 1) $('.filtros').append(...['', ...rubros].map(r => el('button', { type: 'button', textContent: r || 'Todos', ariaPressed: String(!r), onclick: e => {
    $('.filtros').querySelectorAll('button').forEach(b => b.ariaPressed = String(b === e.currentTarget)); pintar(r); } })));
  $('.cerrar').onclick = () => dialogo.close();
  dialogo.onclick = e => { if (e.target === dialogo) dialogo.close(); };
  pintar('');
})();
