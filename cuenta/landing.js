// Landing page (solo admin): qué prototipos se ven en la notebook de la portada de vectyo.com,
// en qué orden y con qué textos. La lista de prototipos sale de la web (assets/propuestas/lista.json);
// acá se guarda solo lo que se cambió (tabla "landing", SQL 34).
export async function vistaLanding({ h, poner, aviso, main, api }) {
  const cabecera = h('div', { class: 'encabezado' }, h('h1', { text: 'Landing page' }),
    h('a', { class: 'btn sec mini', href: '/', target: '_blank', rel: 'noopener', text: 'Ver la web' }));
  const BASE = new URL('../assets/propuestas/', location.href);
  let lista, datos;
  try {
    const r = await fetch(new URL('lista.json', BASE), { cache: 'no-cache' });
    if (!r.ok) throw new Error('No se pudo leer la lista de prototipos de la web.');
    lista = await r.json();
    datos = await api.landing();
  } catch (e) {
    const falta = /landing|schema cache|does not exist/i.test(e.message);
    return poner(main, cabecera, h('div', { class: 'tarjeta' },
      h('p', { class: 'error', text: falta ? 'Falta ejecutar una sola vez en Supabase el archivo 34-landing.sql.' : e.message })));
  }
  const orden = datos.orden || [];
  const puesto = (s) => { const i = orden.indexOf(s.slug); return i < 0 ? orden.length : i; };
  lista.sort((a, b) => puesto(a) - puesto(b));
  const ocultos = new Set(datos.ocultos || []), textos = datos.textos || {};
  let modo = datos.modo === 'orden' ? 'orden' : 'azar';

  const filas = h('ol', { class: 'lp-lista' });
  const estado = h('span', { class: 'suave chico', role: 'status' });
  const cambio = () => { estado.textContent = 'Hay cambios sin guardar.'; };
  const nombrar = (s) => s.nombre || s.slug.replaceAll('-', ' ').replace(/^./, (c) => c.toUpperCase());
  const mover = (i, paso) => {
    [lista[i], lista[i + paso]] = [lista[i + paso], lista[i]];
    // Si ordenás, es porque querés ese orden
    modo = 'orden'; elegir.value = modo; cambio(); pintar();
    filas.children[i + paso].querySelector(paso < 0 ? '.lp-subir' : '.lp-bajar').focus();
  };
  const texto = (s, clave, rotulo, extra = {}) => {
    const campo = h(clave === 'titulo' ? 'textarea' : 'input', { ...extra, maxlength: clave === 'titulo' ? '120' : '60', placeholder: s[clave] || '' });
    campo.value = textos[s.slug]?.[clave] || '';
    campo.addEventListener('input', () => { (textos[s.slug] ||= {})[clave] = campo.value; cambio(); });
    return h('label', {}, rotulo, campo);
  };
  function pintar() {
    filas.replaceChildren(...lista.map((s, i) => {
      const ver = h('input', { type: 'checkbox', onchange: (e) => { e.target.checked ? ocultos.delete(s.slug) : ocultos.add(s.slug); cambio(); pintar(); } });
      ver.checked = !ocultos.has(s.slug);
      return h('li', { class: 'tarjeta lp-fila' + (ocultos.has(s.slug) ? ' lp-oculta' : '') },
        h('img', { src: new URL(s.img, BASE).href, alt: '', loading: 'lazy' }),
        h('div', { class: 'lp-datos' }, h('strong', { text: `${i + 1}. ${nombrar(s)}` }),
          h('label', { class: 'lp-ver' }, ver, 'Se ve en la web'),
          s.tipo === 'propuesta' ? h('details', {}, h('summary', { text: 'Editar textos' }),
            texto(s, 'nombre', 'Nombre'), texto(s, 'titulo', 'Título (una línea por renglón; *palabra* va en color)', { rows: '3' })) : h('span', { class: 'suave chico', text: 'Muestra la captura de su web.' })),
        h('div', { class: 'lp-mover' },
          h('button', { type: 'button', class: 'btn sec mini lp-subir', text: 'Subir', 'aria-label': 'Subir ' + nombrar(s), disabled: i === 0, onclick: () => mover(i, -1) }),
          h('button', { type: 'button', class: 'btn sec mini lp-bajar', text: 'Bajar', 'aria-label': 'Bajar ' + nombrar(s), disabled: i === lista.length - 1, onclick: () => mover(i, 1) })));
    }));
  }
  const elegir = h('select', { onchange: (e) => { modo = e.target.value; cambio(); } },
    h('option', { value: 'orden', text: 'En el orden de esta lista' }), h('option', { value: 'azar', text: 'Mezclados al azar' }));
  elegir.value = modo;
  const guardar = h('button', { type: 'button', class: 'btn', text: 'Guardar cambios', onclick: async () => {
    guardar.disabled = true;
    const limpios = Object.fromEntries(Object.entries(textos).map(([k, t]) => [k, Object.fromEntries(Object.entries(t).filter(([, v]) => v.trim()))]).filter(([, t]) => Object.keys(t).length));
    try {
      await api.guardarLanding({ ...datos, modo, orden: lista.map((s) => s.slug), ocultos: [...ocultos], textos: limpios });
      estado.textContent = 'Guardado. Ya se ve así en la web.';
      aviso('Portada actualizada.');
    } catch (e) { aviso(e.message, true); }
    guardar.disabled = false;
  } });
  pintar();
  poner(main, cabecera,
    h('h2', { text: 'Prototipos de la notebook' }),
    h('p', { class: 'suave', text: 'Los que pasan en la pantalla de la computadora de la portada. Un prototipo nuevo aparece solo al subir la propuesta.' }),
    h('label', { class: 'lp-modo' }, 'Cómo salen', elegir),
    filas,
    h('div', { class: 'lp-guardar' }, guardar, estado));
}
