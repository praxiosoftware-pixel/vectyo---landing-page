// Software → Globo (solo admin): los puntos del globo de la web. SQL 35.
// Tres clases de punto: hechos por Vectyo, comercios que aparecen gratis y negocios que usan el software.
// Los del software con ficha aprobada y ubicación entran solos; acá se los puede completar.
const COLORES = { hecho: '#22cfc8', negocio: '#ff3b30', software: '#2f86f6', oculto: '#8b929c' };
const NOMBRES = { hecho: 'Hecho en Vectyo', negocio: 'Comercio', software: 'Usa el software', oculto: 'Oculto' };
const SERVICIOS = [['webs', 'Webs'], ['ia', 'Automatización'], ['redes', 'Redes'], ['marca', 'Marca']];
const VIGENTE = ['paga', 'en prueba'];
const TOPE = 60; // filas a la vista: con miles de puntos se busca
const plano = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

let mapa = null;
const soltar = () => { if (mapa) { try { mapa.remove(); } catch { /* ya no existe */ } mapa = null; } };
addEventListener('hashchange', soltar);

let carga = null;
function cargarMapLibre(h) {
  if (window.maplibregl) return Promise.resolve(window.maplibregl);
  return carga ||= new Promise((ok, no) => {
    const css = h('link', { rel: 'stylesheet', integrity: 'sha384-uTttxo/aOKbdE5RlD/SPzSDoDmNvGlUYPjONi2MN/b7c9HPSvW07OIuyP7uL6jxK' });
    css.href = 'vendor/maplibre-gl-5.24.0.css'; // archivo propio (el filtro de enlaces es para links de usuarios)
    const js = h('script', { src: 'vendor/maplibre-gl-5.24.0.js', integrity: 'sha384-5+cfbwT0iiub6VsQAdn6yz16nr6sDiQoHx6tm4O8OVYXHYOxcffFmCJBL0dgdvGp' });
    js.addEventListener('load', () => ok(window.maplibregl));
    js.addEventListener('error', () => { carga = null; no(new Error('No se pudo cargar el mapa. Revisá internet y recargá.')); });
    document.head.append(css, js);
  });
}
// Buscador de lugares y dirección de un punto (OpenStreetMap)
async function buscarLugar(q) {
  const r = await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&accept-language=es&q=${encodeURIComponent(q)}`, { referrerPolicy: 'no-referrer' });
  if (!r.ok) throw new Error('El buscador de lugares no respondió. Probá de nuevo.');
  return (await r.json()).map((x) => ({ nombre: x.display_name, lat: Number(x.lat), lng: Number(x.lon) }));
}
async function lugarDePunto(lat, lng) {
  try {
    const a = (await (await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=10&accept-language=es&lat=${lat}&lon=${lng}`, { referrerPolicy: 'no-referrer' })).json()).address || {};
    return { ciudad: a.city || a.town || a.village || a.municipality || a.county || a.state || '', pais: a.country || '' };
  } catch { return { ciudad: '', pais: '' }; }
}
export function limpiar(v) {
  const t = (k) => String(v[k] ?? '').trim() || null, d = {};
  for (const k of ['nombre', 'rubro', 'ciudad', 'pais', 'direccion', 'horarios', 'historia']) d[k] = t(k);
  if (!d.nombre) throw new Error('Escribí el nombre del negocio.');
  if (!d.ciudad) throw new Error('Escribí la ciudad.');
  d.web = t('web');
  if (d.web) {
    if (!/^https?:\/\//i.test(d.web)) d.web = 'https://' + d.web;
    try { const u = new URL(d.web); if (!u.hostname.includes('.')) throw 0; d.web = u.href; } catch { throw new Error('El link de la web no es válido.'); }
  }
  d.whatsapp = t('whatsapp')?.replace(/[^\d+]/g, '') ?? null;
  if (d.whatsapp != null && !/^\+?\d{8,15}$/.test(d.whatsapp)) throw new Error('Revisá el WhatsApp: va con código de país, por ejemplo +54 9 261 777 6907.');
  d.instagram = t('instagram')?.replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/^@/, '').replace(/[/?].*$/, '') ?? null;
  if (d.instagram != null && !/^[\w.]{1,30}$/.test(d.instagram)) throw new Error('Revisá el Instagram: va solo el usuario.');
  return d;
}

export async function vistaGlobo({ h, poner, aviso, mostrar, api, campo, inp, area, sel, segmento, icono, confirmar }) {
  soltar();
  const pedido = new URLSearchParams(location.hash.split('?')[1] || '').get('cliente');
  let puntos, software, equipo;
  try {
    [{ puntos, software }, equipo] = await Promise.all([api.globoPanel(), api.listarPerfiles().then((l) => l.filter((p) => ['admin', 'equipo'].includes(p.rol))).catch(() => [])]);
  } catch (e) {
    const falta = /globo_panel|schema cache|does not exist/i.test(e.message);
    return mostrar(h('div', { class: 'tarjeta' }, h('p', { class: 'error', text: falta ? 'Falta ejecutar una sola vez en Supabase el archivo 35-globo.sql.' : e.message })));
  }
  const empresa = (id) => software.find((e) => e.empresa_id === id);
  const usa = (p) => VIGENTE.includes(empresa(p.empresa_id)?.plan);
  const clase = (p) => (!p.visible ? 'oculto' : p.tipo === 'hecho' ? 'hecho' : usa(p) ? 'software' : 'negocio');
  // Los del software que entran solos por su ficha: están en el globo sin tener punto propio.
  const solos = () => software.filter((e) => e.en_globo && !puntos.some((p) => p.empresa_id === e.empresa_id))
    .map((e) => ({ deFicha: true, empresa_id: e.empresa_id, tipo: 'negocio', visible: true, nombre: e.nombre, rubro: e.rubro, ciudad: e.datos.ciudad, lat: Number(e.datos.lat), lng: Number(e.datos.lng) }));
  const sinPunto = () => software.filter((e) => !e.en_globo && VIGENTE.includes(e.plan) && !puntos.some((p) => p.empresa_id === e.empresa_id));
  const todos = () => [...puntos, ...solos()];

  const lienzo = h('div', { class: 'mapa-lienzo', role: 'application', 'aria-label': 'Globo de negocios: tocá para crear o elegir un punto' });
  const ayuda = h('div', { class: 'mapa-ayuda' }, icono('pin'), h('span', {}));
  const lado = h('div', { class: 'mapa-lado' });
  const guia = (t) => { ayuda.lastChild.textContent = t; };
  mostrar(h('div', { class: 'gb-cab' }, h('p', { class: 'suave', text: 'Lo que guardás visible aparece al instante en el globo de la web.' }),
    h('a', { class: 'btn sec mini', href: 'https://www.vectyo.com/trabajos.html', target: '_blank', rel: 'noopener noreferrer' }, icono('web'), 'Ver en la web')),
  h('div', { class: 'mapa-layout' }, h('section', { class: 'mapa-caja vidrio' }, lienzo, ayuda), lado));

  let ml = null, listo = false, marca = null, editando = null, filtro = 'todos', buscado = '', turno = 0;
  const volar = (lng, lat, zoom = 13) => mapa?.flyTo({ center: [lng, lat], zoom, essential: true });
  const geo = () => ({ type: 'FeatureCollection', features: todos().map((p, i) => ({ p, i })).filter(({ p }) => p !== editando && (!editando?.id || p.id !== editando.id))
    .map(({ p, i }) => ({ type: 'Feature', properties: { i, clase: clase(p), nombre: p.nombre }, geometry: { type: 'Point', coordinates: [Number(p.lng), Number(p.lat)] } })) });
  const redibujar = () => { if (listo) mapa.getSource('puntos').setData(geo()); };

  function marcar(lng, lat) {
    if (!ml || !mapa) return;
    if (!marca) {
      marca = new ml.Marker({ element: h('span', { class: 'pin-mapa nuevo' }, h('img', { src: 'isotipo.svg', alt: '' })), draggable: true, anchor: 'bottom' }).setLngLat([lng, lat]).addTo(mapa);
      marca.on('dragend', completar);
    } else marca.setLngLat([lng, lat]);
  }
  async function completar() {
    const f = lado.querySelector('form'), t = turno;
    if (!f || !marca) return;
    const { lat, lng } = marca.getLngLat(), l = await lugarDePunto(lat.toFixed(5), lng.toFixed(5));
    if (t !== turno) return;
    if (!f.ciudad.value) f.ciudad.value = l.ciudad;
    if (!f.pais.value) f.pais.value = l.pais;
  }
  function cerrar() { turno++; editando = null; marca?.remove(); marca = null; pintar(); redibujar(); }

  function buscador() {
    const q = inp('q', '', { type: 'search', placeholder: 'Ir a una ciudad o dirección', 'aria-label': 'Buscar un lugar en el mapa' }), res = h('ul', { class: 'mapa-resultados' });
    const ir = async () => {
      if (!q.value.trim()) return;
      poner(res, h('li', { class: 'suave chico', text: 'Buscando…' }));
      try {
        const l = await buscarLugar(q.value.trim());
        poner(res, l.length ? l.map((x) => h('li', {}, h('button', { type: 'button', onclick: () => { poner(res); volar(x.lng, x.lat, 15); if (editando) { marcar(x.lng, x.lat); completar(); } } }, x.nombre)))
          : h('li', { class: 'suave chico', text: 'No encontré ese lugar.' }));
      } catch (e) { poner(res, h('li', { class: 'chico', text: e.message })); }
    };
    q.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); ir(); } });
    return h('div', { class: 'mapa-buscar' }, h('div', { class: 'fila-buscar' }, q, h('button', { class: 'btn sec mini', type: 'button', onclick: ir }, 'Buscar')), res);
  }

  // Una imagen (logo o foto): se achica y se sube al depósito público del mapa.
  function subir(nombre, rotulo, valor) {
    const oculto = h('input', { type: 'hidden', name: nombre, value: valor || '' }), archivo = h('input', { type: 'file', accept: 'image/jpeg,image/png,image/webp', hidden: true });
    const img = h('img', { alt: '' }), quitar = h('button', { type: 'button', class: 'btn sec mini', text: 'Quitar', onclick: () => { oculto.value = ''; ver(); } });
    const boton = h('button', { type: 'button', class: 'btn sec mini', text: 'Subir', 'aria-label': 'Subir ' + rotulo.toLowerCase(), onclick: () => archivo.click() });
    const ver = () => { const v = oculto.value; img.hidden = quitar.hidden = !v; if (v) img.src = api.urlImagenMapa(v); };
    archivo.addEventListener('change', async () => {
      const f = archivo.files[0]; archivo.value = ''; if (!f) return;
      boton.disabled = true; boton.textContent = 'Subiendo…';
      try { oculto.value = await api.subirImagenMapa(f); ver(); } catch (e) { aviso(e.message, true); }
      finally { boton.disabled = false; boton.textContent = 'Subir'; }
    });
    ver();
    return h('div', { class: 'campo gb-img' }, h('span', { text: rotulo }), img, oculto, archivo, h('div', { class: 'vista-web-botones' }, boton, quitar));
  }

  function editar(p) {
    turno++; marca?.remove(); marca = null; editando = p;
    const nuevo = !p.id, libres = software.filter((e) => e.empresa_id === p.empresa_id || !puntos.some((x) => x.empresa_id === e.empresa_id));
    guia(p.lat == null ? 'Tocá el lugar exacto en el globo' : 'Arrastrá el punto verde para moverlo');
    const visible = h('input', { type: 'checkbox', name: 'visible' }); visible.checked = !!p.visible;
    const color = h('input', { type: 'color', name: 'color', value: p.color || COLORES[p.tipo] }), propio = h('input', { type: 'checkbox', name: 'con_color' }); propio.checked = !!p.color;
    color.addEventListener('input', () => { propio.checked = true; });
    const vinculo = sel('empresa_id', [['', 'No usa el software'], ...libres.map((e) => [e.empresa_id, `${e.nombre} · ${e.plan}`])], p.empresa_id || '');
    const hecho = [h('div', { class: 'campo entera' }, h('span', { text: 'Qué le hicimos' }), h('div', { class: 'chips' }, SERVICIOS.map(([v, t]) => {
      const i = h('input', { type: 'checkbox', name: 'servicios', value: v }); i.checked = (p.servicios || []).includes(v); return h('label', {}, i, h('span', { text: t })); }))),
    campo('Creado por', sel('responsable', [['', 'Nadie (no se muestra)'], ...equipo.map((x) => [x.id, x.nombre || x.usuario || 'Cuenta'])], p.responsable || ''), 'entera')];
    const form = h('form', { class: 'grilla-form gb-form', novalidate: true },
      h('h2', { class: 'entera', text: nuevo ? 'Punto nuevo' : p.nombre }),
      h('div', { class: 'campo entera' }, h('span', { text: 'Qué es' }), segmento('tipo', [['negocio', 'Comercio'], ['hecho', 'Hecho en Vectyo']], p.tipo)),
      campo('Nombre *', inp('nombre', p.nombre, { maxlength: 120 }), 'entera'),
      campo('Rubro', inp('rubro', p.rubro, { maxlength: 80, placeholder: 'Panadería' })), campo('Ciudad *', inp('ciudad', p.ciudad, { maxlength: 80 })),
      campo('País', inp('pais', p.pais, { maxlength: 60 })), campo('Dirección', inp('direccion', p.direccion, { maxlength: 160 })),
      campo('Cuenta del software', vinculo, 'entera'),
      hecho,
      h('details', { class: 'entera', open: !!(p.logo || p.imagen || p.color || p.historia) }, h('summary', { text: 'Contacto e identidad' }), h('div', { class: 'grilla-form' },
        campo('WhatsApp', inp('whatsapp', p.whatsapp, { inputmode: 'tel', placeholder: '+54 9 261…' })), campo('Instagram', inp('instagram', p.instagram, { placeholder: 'usuario', autocapitalize: 'none' })),
        campo('Web', inp('web', p.web, { inputmode: 'url', placeholder: 'https://', maxlength: 500 }), 'entera'), campo('Horarios', inp('horarios', p.horarios, { maxlength: 200 }), 'entera'),
        campo('Su historia', area('historia', p.historia, { maxlength: 1500, rows: 3 }), 'entera'),
        subir('logo', 'Logo', p.logo), subir('imagen', 'Foto', p.imagen),
        h('div', { class: 'campo entera' }, h('span', { text: 'Color del negocio' }), h('label', { class: 'gb-color' }, propio, 'Usarlo en su ficha', color)))),
      h('label', { class: 'entera gb-ok' }, visible, h('span', {}, h('strong', { text: 'Mostrar en la web' }), h('small', { text: 'Marcalo cuando el negocio te haya dado el OK. Sin marcar queda guardado, pero oculto.' }))),
      h('div', { class: 'acciones entera' }, p.id ? h('button', { type: 'button', class: 'btn peligro mini', text: 'Eliminar', onclick: borrar }) : null,
        h('button', { type: 'button', class: 'btn sec', text: 'Cancelar', onclick: cerrar }), h('button', { type: 'submit', class: 'btn', text: 'Guardar' })));
    const segun = () => { const si = form.querySelector('[name=tipo]:checked')?.value === 'hecho'; hecho.forEach((x) => { x.hidden = !si; }); };
    form.addEventListener('change', segun);
    async function borrar() {
      if (!await confirmar('¿Eliminar a ' + p.nombre + ' del globo?', 'Se borran el punto y su ficha. No se puede deshacer. Si solo querés que no se vea, desmarcá "Mostrar en la web".', 'Eliminar')) return;
      try { await api.borrarPunto(p.id); puntos = puntos.filter((x) => x.id !== p.id); aviso('Punto eliminado.'); cerrar(); } catch (e) { aviso(e.message, true); }
    }
    form.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const fd = new FormData(form), boton = form.querySelector('[type=submit]');
      try {
        if (!marca) throw new Error('Primero tocá en el globo dónde va.');
        const { lat, lng } = marca.getLngLat().wrap(), tipo = fd.get('tipo'), antes = p.lat != null && Math.abs(lat - p.lat) < 1e-9 && Math.abs(lng - p.lng) < 1e-9;
        const fila = { ...limpiar(Object.fromEntries(fd)), tipo, visible: visible.checked, lat: antes ? Number(p.lat) : Number(lat.toFixed(5)), lng: antes ? Number(p.lng) : Number(lng.toFixed(5)),
          servicios: tipo === 'hecho' ? fd.getAll('servicios') : [], responsable: (tipo === 'hecho' && fd.get('responsable')) || null, empresa_id: fd.get('empresa_id') || null,
          logo: fd.get('logo') || null, imagen: fd.get('imagen') || null, color: propio.checked ? color.value : null };
        if (p.id) fila.id = p.id; else if (p.cliente_id) fila.cliente_id = p.cliente_id;
        boton.disabled = true;
        const g = await api.guardarPunto(fila), i = puntos.findIndex((x) => x.id === g.id);
        if (i < 0) puntos.unshift(g); else puntos[i] = { ...puntos[i], ...g };
        aviso(fila.visible ? 'Guardado: ya se ve en el globo.' : 'Guardado, sin mostrar en la web.'); cerrar();
      } catch (e) { aviso(e.message, true); boton.disabled = false; }
    });
    poner(lado, h('section', { class: 'panel' }, buscador()), h('section', { class: 'panel' }, form));
    segun(); redibujar();
    if (p.lat != null) { marcar(Number(p.lng), Number(p.lat)); volar(Number(p.lng), Number(p.lat)); if (!p.ciudad) completar(); }
    else if (p.ciudad) { const t = turno; buscarLugar([p.ciudad, p.pais || 'Argentina'].join(', ')).then(([l]) => { if (l && t === turno && !marca) { marcar(l.lng, l.lat); volar(l.lng, l.lat); guia('Lo dejé en ' + p.ciudad + ': arrastralo al lugar exacto'); } }).catch(() => {}); }
    if (matchMedia('(max-width: 980px)').matches) lado.scrollIntoView({ block: 'start' });
  }
  const crear = (extra = {}) => editar({ tipo: 'negocio', visible: false, ...extra });
  const desdeSoftware = (e) => crear({ nombre: e.nombre, rubro: e.rubro, empresa_id: e.empresa_id, ciudad: e.datos?.ciudad, direccion: e.datos?.direccion, lat: e.datos?.lat && e.datos?.lng ? Number(e.datos.lat) : null, lng: e.datos?.lng ? Number(e.datos.lng) : null });

  function pintar() {
    guia('Tocá un punto para editarlo, o un lugar vacío para crear uno');
    const lista = h('ul', { class: 'lista' }), cuenta = h('p', { class: 'chico suave', role: 'status' });
    const filas = () => {
      const q = plano(buscado), l = todos().filter((p) => (filtro === 'todos' || clase(p) === filtro) && (!q || plano([p.nombre, p.rubro, p.ciudad].join(' ')).includes(q)));
      cuenta.textContent = l.length > TOPE ? `${l.length} puntos. Se ven los primeros ${TOPE}: buscá por nombre para llegar al resto.` : `${l.length} ${l.length === 1 ? 'punto' : 'puntos'}`;
      poner(lista, l.slice(0, TOPE).map((p) => h('li', {}, h('button', { type: 'button', class: 'gb-fila', onclick: () => editar(p) }, h('i', { class: 'gb-punto gb-' + clase(p) }),
        h('span', {}, h('strong', { text: p.nombre }), h('small', { text: [NOMBRES[clase(p)], p.ciudad, p.deFicha ? 'entró por su ficha' : p.empresa_id ? 'software: ' + (empresa(p.empresa_id)?.plan || 'dado de baja') : ''].filter(Boolean).join(' · ') }))))));
    };
    const elegir = sel('filtro', [['todos', 'Todos'], ...Object.entries(NOMBRES)], filtro, { 'aria-label': 'Filtrar puntos' });
    elegir.addEventListener('change', () => { filtro = elegir.value; filas(); });
    const q = inp('busca', buscado, { type: 'search', placeholder: 'Buscar negocio, rubro o ciudad', 'aria-label': 'Buscar entre los puntos' });
    q.addEventListener('input', () => { buscado = q.value; filas(); });
    const faltan = sinPunto();
    poner(lado, h('section', { class: 'panel' }, h('button', { type: 'button', class: 'btn gb-nuevo', onclick: () => crear() }, icono('mas'), 'Nuevo punto'), buscador()),
      faltan.length ? h('section', { class: 'panel' }, h('h2', { text: `Del software, sin punto (${faltan.length})` }), h('ul', { class: 'lista' }, faltan.slice(0, TOPE).map((e) => h('li', {},
        h('div', { class: 'cuerpo' }, h('p', {}, h('strong', { text: e.nombre })), h('p', { class: 'chico suave', text: `${e.rubro} · ${e.plan}${e.ficha === 'pendiente' ? ' · ficha para revisar' : ''}` })),
        h('button', { type: 'button', class: 'btn mini', 'aria-label': 'Ubicar a ' + e.nombre, text: 'Ubicar', onclick: () => desdeSoftware(e) }))))) : null,
      h('section', { class: 'panel' }, h('h2', { text: 'En el globo' }), h('div', { class: 'gb-filtros' }, q, elegir), cuenta, lista));
    filas();
  }
  pintar();

  try { ml = await cargarMapLibre(h); } catch (e) { poner(lienzo, h('p', { class: 'vacio', text: e.message })); return; }
  if (!lienzo.isConnected) return; // cambió de sección mientras cargaba
  mapa = new ml.Map({ container: lienzo, style: 'https://tiles.openfreemap.org/styles/dark', center: [-64, -34], zoom: 3, maxZoom: 19, attributionControl: false });
  mapa.addControl(new ml.NavigationControl({ showCompass: false }), 'top-right');
  mapa.addControl(new ml.AttributionControl({ compact: true }), 'bottom-left');
  mapa.once('style.load', () => {
    mapa.setProjection({ type: ['interpolate', ['linear'], ['zoom'], 5, 'vertical-perspective', 7, 'mercator'] });
    // Los mismos colores del globo de la web, y los nombres en español
    for (const l of mapa.getStyle().layers) {
      if (l.id === 'background') mapa.setPaintProperty(l.id, 'background-color', '#1b2026');
      else if (l.id === 'water') mapa.setPaintProperty(l.id, 'fill-color', '#0a3f45');
      else if (/^land/.test(l.id) && l.type === 'fill') mapa.setPaintProperty(l.id, 'fill-color', '#1f252c');
      else if (/^(highway|road)/.test(l.id) && l.type === 'line') mapa.setPaintProperty(l.id, 'line-color', '#46505d');
      else if (l.type === 'symbol' && l.layout?.['text-field']) { mapa.setPaintProperty(l.id, 'text-color', '#c3cad4'); mapa.setLayoutProperty(l.id, 'text-field', ['coalesce', ['get', 'name:es'], ['get', 'name:latin'], ['get', 'name']]); }
    }
    mapa.addSource('puntos', { type: 'geojson', data: geo() });
    mapa.addLayer({ id: 'puntos', type: 'circle', source: 'puntos', paint: { 'circle-radius': ['interpolate', ['linear'], ['zoom'], 2, 5, 12, 9], 'circle-stroke-width': 1.5, 'circle-stroke-color': '#fff',
      'circle-color': ['match', ['get', 'clase'], ...Object.entries(COLORES).flat(), '#fff'] } });
    mapa.addLayer({ id: 'nombres', type: 'symbol', source: 'puntos', minzoom: 9, layout: { 'text-field': ['get', 'nombre'], 'text-font': ['Noto Sans Regular'], 'text-size': 13, 'text-offset': [0, 1], 'text-anchor': 'top', 'text-optional': true }, paint: { 'text-color': '#fff', 'text-halo-color': '#000', 'text-halo-width': 1.4 } });
    listo = true; redibujar();
  });
  mapa.on('mousemove', (e) => { if (listo) mapa.getCanvas().style.cursor = mapa.queryRenderedFeatures(e.point, { layers: ['puntos'] }).length ? 'pointer' : 'crosshair'; });
  mapa.on('click', (e) => {
    const { lat, lng } = e.lngLat.wrap();
    if (editando) { marcar(lng, lat); completar(); return; }
    const [f] = listo ? mapa.queryRenderedFeatures([[e.point.x - 6, e.point.y - 6], [e.point.x + 6, e.point.y + 6]], { layers: ['puntos'] }) : [];
    if (f) editar(todos()[f.properties.i]); else crear({ lat, lng });
  });
  // El formulario pudo abrirse antes de que cargara el mapa
  if (editando?.lat != null) { marcar(Number(editando.lng), Number(editando.lat)); volar(Number(editando.lng), Number(editando.lat)); }
  // Desde la ficha de un cliente: su punto, o uno nuevo con sus datos
  if (pedido) {
    const p = puntos.find((x) => x.cliente_id === pedido);
    if (p) editar(p); else { const c = await api.obtenerCliente(pedido).catch(() => null); if (c && lienzo.isConnected) crear({ tipo: 'hecho', nombre: c.nombre, ciudad: (c.ciudad || '').replace(/\s*\(.*\)\s*/g, ' ').trim(), cliente_id: c.id }); }
  }
}
