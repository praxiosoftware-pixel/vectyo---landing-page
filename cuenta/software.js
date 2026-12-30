// Software (solo admin, en la barra del panel): las cuentas del software y lo que carga cada negocio, en planillas.
// Los datos están en este mismo proyecto de Supabase, en el apartado "software": solo responde al admin con sus dos pasos.
let rpc = null;
const ERRORES = { precio_invalido: 'Revisá el precio: tiene que ser un número, y la oferta más barata que el precio.', codigo_invalido: 'El código va con 6 a 24 letras, números o guiones.', codigo_repetido: 'Ese código ya existe.', ficha_cambio: 'La ficha cambió mientras la mirabas. Tocá Actualizar y revisala de nuevo.', sin_permiso: 'Solo el administrador, con sus dos pasos, puede ver el software.', tabla_invalida: 'Esa tabla no se puede abrir.' };
async function pedir(fn, args) {
  const { data, error } = await rpc(fn, args);
  if (error) throw new Error(ERRORES[error.message] || error.message);
  return data;
}

const fecha = (v) => (v ? new Date(v).toLocaleDateString('es-AR') : '');
const pesos = (n) => '$' + Number(n || 0).toLocaleString('es-AR');
const ver = (v) => (v == null ? '' : typeof v === 'object' ? JSON.stringify(v) : typeof v === 'string' && /^\d{4}-\d\d-\d\dT/.test(v) ? new Date(v).toLocaleString('es-AR') : String(v));

// Para Excel en español: separado por ";", con BOM. Lo que empieza como fórmula va como texto (lo escribe un tercero).
export function csv(columnas, filas) {
  const celda = (v) => { let t = ver(v); if (typeof v !== 'number' && /^[=+\-@\t\r]/.test(t)) t = "'" + t; return '"' + t.replaceAll('"', '""') + '"'; };
  return '﻿' + [columnas.map((c) => celda(c[1])), ...filas.map((f) => columnas.map((c) => celda(f[c[0]])))].map((l) => l.join(';')).join('\r\n') + '\r\n';
}
function bajar(nombre, texto) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([texto], { type: 'text/csv;charset=utf-8' }));
  a.download = nombre; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

// Una planilla: buscar, ordenar tocando el título y bajar para Excel.
// columnas: [clave, título, formato?]. acciones(fila) agrega botones; abrir(fila) la hace clicable.
function planilla(h, { nombre, columnas, filas, acciones, abrir, vacio = 'Todavía no hay nada.' }) {
  let orden = null, al = 1, q = '';
  const cuerpo = h('tbody'), cuenta = h('span', { class: 'suave chico' });
  const visibles = () => {
    let l = q ? filas.filter((f) => columnas.some((c) => ver(f[c[0]]).toLowerCase().includes(q))) : filas.slice();
    if (orden) l.sort((a, b) => al * (typeof a[orden] === 'number' ? a[orden] - b[orden] : ver(a[orden]).localeCompare(ver(b[orden]), 'es', { numeric: true })));
    return l;
  };
  const pintar = () => {
    const l = visibles();
    cuenta.textContent = `${l.length} ${l.length === 1 ? 'fila' : 'filas'}`;
    cuerpo.replaceChildren(...(l.length ? l.map((f, i) => h('tr', {},
      h('th', { scope: 'row', text: String(i + 1) }),
      ...columnas.map((c, k) => {
        const texto = c[2] ? c[2](f[c[0]], f) : ver(f[c[0]]);
        return h('td', { class: typeof f[c[0]] === 'number' ? 'num' : '', title: texto },
          abrir && k === 0 ? h('button', { type: 'button', class: 'sw-abrir', text: texto || '(sin nombre)', onclick: () => abrir(f) }) : texto);
      }),
      acciones ? h('td', { class: 'sw-acciones' }, acciones(f)) : null))
      : [h('tr', {}, h('td', { colspan: String(columnas.length + 2), class: 'suave', text: vacio }))]));
  };
  const cabeza = h('tr', {}, h('th', { text: '' }), ...columnas.map((c) => h('th', { scope: 'col' },
    h('button', { type: 'button', text: c[1], onclick: () => { al = orden === c[0] ? -al : 1; orden = c[0]; pintar(); } }))),
    acciones ? h('th', { text: 'Acciones' }) : null);
  pintar();
  return h('section', { class: 'sw-hoja' },
    h('div', { class: 'sw-barra' },
      h('input', { type: 'search', placeholder: 'Buscar…', 'aria-label': 'Buscar en ' + nombre, oninput: (e) => { q = e.target.value.trim().toLowerCase(); pintar(); } }),
      cuenta,
      h('button', { type: 'button', class: 'btn sec mini', text: 'Bajar para Excel', onclick: () => bajar(`${nombre}.csv`, csv(columnas, visibles())) })),
    h('div', { class: 'sw-tabla', tabindex: '0' }, h('table', {}, h('thead', {}, cabeza), cuerpo)));
}

const HOJAS = [['cuentas', 'Cuentas'], ['negocios', 'Negocios'], ['rubros', 'Por rubro'], ['vitrina', 'Vitrina'], ['globo', 'Globo'], ['precios', 'Precio y códigos']];

export async function vistaSoftware({ h, poner, aviso, main, software, hoja: pedida, globo }) {
  const inicial = HOJAS.some(([id]) => id === pedida) ? pedida : 'cuentas';
  let actual = inicial, paraRevisar = 0;
  // El menú propio de la sección
  const menu = () => h('nav', { class: 'work-pestanas sw-menu', 'aria-label': 'Software' },
    HOJAS.map(([id, txt]) => h('a', { class: 'work-pestana' + (actual === id ? ' activa' : ''), href: '#/software/' + id, 'aria-current': actual === id ? 'page' : null, text: id === 'vitrina' && paraRevisar ? `${txt} (${paraRevisar})` : txt })),
    h('button', { type: 'button', class: 'work-pestana', text: 'Actualizar', onclick: () => tablero(actual) }));
  const cabecera = () => [h('div', { class: 'encabezado' }, h('h1', { text: 'Software' })), menu()];
  const mostrar = (...algo) => poner(main, ...cabecera(), ...algo);
  const falta = () => mostrar(h('div', { class: 'tarjeta' }, h('h2', { text: 'Falta instalar el software' }),
    h('p', { text: 'Hay que ejecutar una sola vez, en el SQL Editor de Supabase, el archivo instalar-en-el-panel.sql del software.' })));
  rpc = software;
  if (inicial === 'globo') return tablero('globo');
  if (!software) return falta(); // modo demo del panel
  return tablero(inicial);

  // Las fichas que los negocios mandaron para salir en vectyo.com.
  function vitrina(fichas) {
    if (!fichas) return h('div', { class: 'tarjeta' }, h('p', { text: 'Falta ejecutar en Supabase el archivo actualizar-en-el-panel-0019.sql.' }));
    if (!fichas.length) return h('p', { class: 'suave', text: 'Todavía nadie mandó su ficha.' });
    const NOMBRES = { pendiente: 'Para revisar', aprobada: 'Publicada', rechazada: 'No publicada' };
    const revisar = async (f, ok) => {
      const motivo = ok ? null : prompt(`¿Por qué no se publica ${f.nombre}? Lo lee el negocio.`);
      if (!ok && motivo === null) return;
      try { await pedir('vectyo_revisar', { p_empresa: f.empresa_id, p_ok: ok, p_enviada: f.enviada, p_motivo: motivo }); aviso(ok ? 'Publicada en la vitrina.' : 'Quedó fuera de la vitrina.'); await tablero('vitrina'); }
      catch (e) { aviso(e.message, true); }
    };
    const rotulos = { ciudad: 'Ciudad', direccion: 'Dirección', lat: 'Latitud', lng: 'Longitud', whatsapp: 'WhatsApp', instagram: 'Instagram', horarios: 'Horarios', historia: 'Historia', info: 'Información' };
    return h('div', { class: 'sw-fichas' }, fichas.map((f) => h('article', { class: 'tarjeta sw-ficha' },
      h('div', { class: 'sw-ficha-cabeza' },
        /^data:image\/(webp|png|jpeg);base64,/.test(f.datos.logo || '') ? h('img', { src: f.datos.logo, alt: 'Logo de ' + f.nombre }) : null,
        h('div', {}, h('h2', { text: f.nombre }), h('p', { class: 'suave chico', text: `${f.rubro} · ${f.cuenta || ''}` }), h('p', { class: 'chico', text: `${NOMBRES[f.estado]} · mandada el ${fecha(f.enviada)}` }))),
      h('dl', {}, Object.entries(rotulos).filter(([k]) => f.datos[k]).map(([k, t]) => [h('dt', { text: t }), h('dd', { text: f.datos[k] })])),
      h('div', { class: 'sw-hojas' },
        f.estado !== 'aprobada' ? h('button', { type: 'button', class: 'btn mini', text: 'Aprobar y publicar', onclick: () => revisar(f, true) }) : null,
        f.estado !== 'rechazada' ? h('button', { type: 'button', class: 'btn sec mini', text: f.publicada ? 'Bajar de la web' : 'No publicar', onclick: () => revisar(f, false) }) : null))));
  }

  // Precio del software, ofertas y códigos para regalar tiempo o descuento.
  function precios(d) {
    if (!d) return h('div', { class: 'tarjeta' }, h('p', { text: 'Falta ejecutar en Supabase el archivo actualizar-en-el-panel-0020.sql.' }));
    const hacer = async (fn, args, ok) => {
      try { const r = await pedir(fn, args); aviso(typeof ok === 'function' ? ok(r) : ok); await tablero('precios'); }
      catch (e) { aviso(e.message, true); }
    };
    const campo = (rotulo, extra) => { const i = h('input', extra); return [h('label', {}, rotulo, i), i]; };
    const forma = (titulo, campos, boton, enviar) => h('form', { class: 'tarjeta sw-forma', onsubmit: (e) => { e.preventDefault(); enviar(); } },
      h('h2', { text: titulo }), h('div', { class: 'sw-campos' }, campos), h('button', { type: 'submit', class: 'btn', text: boton }));
    const vence = (v) => !v ? 'sin fecha de fin' : new Date(v) < new Date() ? 'vencido' : 'hasta el ' + fecha(v);
    const numero = (i) => (i.value.trim() ? Number(i.value) : null);
    const [lp, precio] = campo('Precio por mes ($)', { type: 'number', min: 1, step: 1, required: true, value: d.precio });
    const [ln, nombre] = campo('Nombre de la oferta', { required: true, maxlength: 40, placeholder: 'Oferta de verano' });
    const [lop, oprecio] = campo('Precio con oferta ($)', { type: 'number', min: 0, step: 1, required: true });
    const [lod, odias] = campo('Dura (días, vacío = sin fin)', { type: 'number', min: 1, max: 730 });
    const tipo = h('select', {}, h('option', { value: 'tiempo', text: 'Regalar tiempo (días)' }), h('option', { value: 'descuento', text: 'Descuento (%) en un pago' }));
    const [lc, codigo] = campo('Código (vacío = se inventa uno)', { maxlength: 24, placeholder: 'BIENVENIDA30', autocapitalize: 'characters' });
    const [lv, valor] = campo('Cuántos días o qué %', { type: 'number', min: 1, max: 730, required: true });
    const [lu, usos] = campo('Cuántas cuentas lo pueden usar', { type: 'number', min: 1, max: 10000, required: true, value: 1 });
    const [ld, cdias] = campo('Vale por (días, vacío = sin fin)', { type: 'number', min: 1, max: 730 });
    const fila = (texto, detalle, botones) => h('li', {}, h('div', {}, h('strong', { text: texto }), h('span', { class: 'suave chico', text: detalle })), h('div', { class: 'sw-hojas' }, botones));
    const boton = (texto, alTocar) => h('button', { type: 'button', class: 'btn sec mini', text: texto, onclick: alTocar });
    return [
      forma('Precio', [lp], 'Guardar el precio', () => confirm(`¿El software pasa a valer ${pesos(precio.value)} por mes?`) && hacer('vectyo_poner_precio', { p_precio: numero(precio) }, 'Precio guardado.')),
      forma('Nueva oferta', [ln, lop, lod], 'Crear oferta', () => hacer('vectyo_crear_oferta', { p_nombre: nombre.value, p_precio: numero(oprecio), p_dias: numero(odias) }, 'Oferta creada: ya se ve en la portada.')),
      h('ul', { class: 'sw-lista' }, d.ofertas.map((o) => fila(`${o.nombre} · ${pesos(o.precio)}`, vence(o.hasta), boton('Eliminar', () => confirm(`¿Eliminar la oferta ${o.nombre}?`) && hacer('vectyo_borrar_oferta', { p_id: o.id }, 'Oferta eliminada.'))))),
      forma('Nuevo código promocional', [h('label', {}, 'Qué regala', tipo), lv, lc, lu, ld], 'Generar código', () => hacer('vectyo_crear_codigo', { p_codigo: codigo.value, p_tipo: tipo.value, p_valor: numero(valor), p_usos: numero(usos), p_dias: numero(cdias) }, (c) => `Código ${c} creado.`)),
      h('ul', { class: 'sw-lista' }, d.codigos.map((c) => fila(c.codigo, `${c.tipo === 'tiempo' ? `${c.valor} días gratis` : `${c.valor}% de descuento`} · usado ${c.usos} de ${c.usos_max} · ${vence(c.hasta)}`, [
        boton('Copiar', () => navigator.clipboard.writeText(c.codigo).then(() => aviso('Código copiado.'), () => aviso('No se pudo copiar.', true))),
        boton('Eliminar', () => confirm(`¿Eliminar el código ${c.codigo}? Nadie más lo podrá usar.`) && hacer('vectyo_borrar_codigo', { p_codigo: c.codigo }, 'Código eliminado.'))]))),
    ];
  }

  async function tablero(hoja = 'cuentas') {
    actual = hoja;
    if (hoja === 'globo') { const { vistaGlobo } = await import('./globo.js'); return vistaGlobo({ h, poner, aviso, mostrar, ...globo }); }
    let cuentas, negocios;
    try { [cuentas, negocios] = await Promise.all([pedir('vectyo_cuentas'), pedir('vectyo_negocios')]); }
    catch (e) {
      // Sin instalar, Supabase contesta que no conoce el apartado o la función.
      if (/schema|could not find the function|does not exist/i.test(e.message)) return falta();
      return mostrar(h('div', { class: 'tarjeta' }, h('p', { class: 'error', text: e.message })));
    }
    const fichas = await pedir('vectyo_fichas').catch(() => null);
    const enPrecios = hoja === 'precios' ? await pedir('vectyo_precios').catch(() => null) : null;
    paraRevisar = (fichas || []).filter((x) => x.estado === 'pendiente').length;
    const dato = (n, t) => h('div', { class: 'sw-dato' }, h('strong', { text: String(n) }), h('span', { text: t }));
    const rubros = Object.values(negocios.reduce((m, n) => {
      const r = (m[n.rubro] ||= { rubro: n.rubro, negocios: 0, contactos: 0, productos_y_servicios: 0, turnos: 0, ventas: 0, vendido: 0 });
      r.negocios++; for (const k of ['contactos', 'productos_y_servicios', 'turnos', 'ventas', 'vendido']) r[k] += Number(n[k]);
      return m;
    }, {}));
    const numeros = [['contactos', 'Contactos'], ['productos_y_servicios', 'Productos y servicios'], ['turnos', 'Turnos'], ['ventas', 'Ventas'], ['vendido', 'Vendido', pesos]];
    const habilitar = async (c, meses) => {
      if (!confirm(meses ? `¿Sumarle ${meses === 1 ? '1 mes' : '1 año'} a ${c.email}? Usalo cuando te paga: la cuenta queda como paga.` : `¿Cortar ya el acceso de ${c.email}? Pierde el tiempo que le quedaba. Lo que cargó no se borra.`)) return;
      try { await pedir('vectyo_habilitar', { p_usuario: c.id, p_meses: meses }); aviso(meses ? 'Cuenta habilitada.' : 'Acceso cortado.'); await tablero('cuentas'); }
      catch (e) { aviso(e.message, true); }
    };
    const hojas = {
      vitrina: () => vitrina(fichas),
      precios: () => precios(enPrecios),
      cuentas: () => [h('p', { class: 'suave chico', text: 'Sumar 1 mes o 1 año: cuando te paga; se agrega a lo que le queda. Cortar acceso: lo vence en el momento. Vencida, la cuenta no puede operar hasta pagar, y no se le borra nada.' }), planilla(h, {
        nombre: 'cuentas', filas: cuentas, vacio: 'Todavía no entró nadie.',
        columnas: [['email', 'Correo'], ['nombre', 'Nombre'], ['edad', 'Edad'], ['whatsapp', 'WhatsApp'], ['ciudad', 'Ciudad'], ['equipo', 'Equipo'], ['antes', 'Antes usaba'], ['regalo', 'Carga gratis'], ['codigo', 'Código'], ['descuento', 'Desc. %'], ['estado', 'Estado'], ['vence', 'Vence', fecha], ['negocios', 'Negocios'], ['alta', 'Se registró', fecha], ['ultimo_ingreso', 'Último ingreso', fecha]],
        acciones: (c) => [[1, 'Sumar 1 mes'], [12, 'Sumar 1 año'], [0, 'Cortar acceso']].map(([m, t]) => h('button', { type: 'button', class: 'btn sec mini', text: t, onclick: () => habilitar(c, m) })),
      })],
      negocios: () => planilla(h, {
        nombre: 'negocios', filas: negocios, abrir: negocio, vacio: 'Todavía no hay negocios.',
        columnas: [['nombre', 'Negocio'], ['rubro', 'Rubro'], ['cuenta', 'Cuenta'], ['estado', 'Estado'], ...numeros, ['ultima_venta', 'Última venta', fecha], ['creada', 'Creado', fecha]],
      }),
      rubros: () => planilla(h, { nombre: 'rubros', filas: rubros, vacio: 'Todavía no hay negocios.', columnas: [['rubro', 'Rubro'], ['negocios', 'Negocios'], ...numeros] }),
    };
    mostrar(
      h('div', { class: 'sw-datos' }, dato(cuentas.length, 'cuentas'), dato(cuentas.filter((c) => c.estado === 'en prueba').length, 'en prueba'),
        dato(cuentas.filter((c) => c.estado === 'paga').length, 'pagan'), dato(cuentas.filter((c) => c.estado === 'vencida').length, 'vencidas'), dato(negocios.length, 'negocios'),
        dato(pesos(negocios.reduce((s, n) => s + Number(n.vendido), 0)), 'vendido por los negocios')),
      hojas[hoja]());
  }

  // Lo que cargó un negocio: una hoja por cada tipo de dato.
  async function negocio(n, tabla, desde = 0) {
    try {
      const tablas = await pedir('vectyo_tablas', { p_empresa: n.id });
      const actual = tabla || tablas[0]?.tabla;
      const filas = actual ? await pedir('vectyo_filas', { p_empresa: n.id, p_tabla: actual, p_desde: desde }) : [];
      const columnas = Object.keys(filas[0] || {}).filter((k) => k !== 'empresa_id').map((k) => [k, k.replaceAll('_', ' ')]);
      const total = tablas.find((t) => t.tabla === actual)?.filas || 0;
      mostrar(
        h('button', { type: 'button', class: 'btn sec mini', text: '← Volver a los negocios', onclick: () => tablero('negocios') }),
        h('h2', { text: `${n.nombre} · ${n.rubro}` }), h('p', { class: 'suave chico', text: n.cuenta || '' }),
        h('div', { class: 'sw-hojas' }, tablas.map((t) => h('button', { type: 'button', class: 'btn mini' + (t.tabla === actual ? '' : ' sec'), text: `${t.tabla.replaceAll('_', ' ')} (${t.filas})`, onclick: () => negocio(n, t.tabla) }))),
        total > 500 ? h('div', { class: 'sw-hojas' }, h('span', { class: 'suave chico', text: `Filas ${desde + 1} a ${desde + filas.length} de ${total}` }),
          desde > 0 ? h('button', { type: 'button', class: 'btn sec mini', text: 'Anteriores', onclick: () => negocio(n, actual, desde - 500) }) : null,
          desde + 500 < total ? h('button', { type: 'button', class: 'btn sec mini', text: 'Siguientes', onclick: () => negocio(n, actual, desde + 500) }) : null) : null,
        planilla(h, { nombre: `${n.slug}-${actual || 'vacio'}`, columnas, filas }));
    } catch (e) { aviso(e.message, true); }
  }
}
