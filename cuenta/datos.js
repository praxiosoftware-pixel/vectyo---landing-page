// Capa de datos del panel. Habla con Supabase o, solo en la compu local
// y sin configurar, con datos de prueba en memoria (modo demo).

const cfg = window.VECTYO_CONFIG || {};
const configurado = cfg.supabaseUrl && !cfg.supabaseUrl.startsWith('PEGAR');
const esLocal = ['localhost', '127.0.0.1'].includes(location.hostname);
export const MODO_DEMO = esLocal && (!configurado || new URLSearchParams(location.search).has('demo'));

// Las tareas tildadas del Plan de contenido viven en la agenda con nota "plan:<plan>:<tarea>".
const esDelPlan = (x) => String(x?.nota || '').startsWith('plan:');

function falla(error) {
  if (!error) return;
  const e = new Error(traducirError(error.message || String(error)));
  e.original = error;
  throw e;
}

export function traducirError(m) {
  const t = (m || '').toLowerCase();
  if (t.includes('invalid login')) return 'Mail o contraseña incorrectos.';
  if (t.includes('email not confirmed')) return 'Todavía no confirmaste tu mail. Buscá el mail de confirmación (mirá también en spam) y tocá el link.';
  if (t.includes('signup') && t.includes('disabled')) return 'Por ahora no se pueden crear cuentas nuevas.';
  if (t.includes('already registered')) return 'Ya hay una cuenta con ese mail. Entrá con tu contraseña.';
  if (t.includes('password should') || t.includes('weak password') || t.includes('weak_password')) return 'La contraseña es muy débil o muy común. Usá al menos 8 caracteres (una frase corta sirve).';
  if (t.includes('perfiles_usuario_unico') || (t.includes('duplicate key') && t.includes('usuario'))) return 'Ese @usuario ya lo usa otra persona. Probá con otro.';
  if (t.includes('perfiles_usuario_formato')) return 'El @usuario va de 3 a 30 caracteres: letras minúsculas, números, punto o guion bajo.';
  if (t.includes('menu_pos')) return 'No se pudo guardar la posición del menú en tu cuenta (falta correr 11-menu.sql). En este dispositivo igual queda aplicada.';
  if (t.includes('perfiles_tema_check') || (t.includes('tema') && t.includes('column'))) return 'No se pudo guardar el estilo en tu cuenta (falta correr 09-estilos.sql). En este dispositivo igual queda aplicado.';
  if (/foto_path|idea_de|a_tener_en_cuenta|gifs_vectyo|ranking_vectyo/.test(t) && (t.includes('does not exist') || t.includes('schema cache') || t.includes('could not find'))) return 'Falta correr 27-hagamos-grande-y-chat.sql en Supabase.';
  if (/mapa_imagen/.test(t) && (t.includes('does not exist') || t.includes('schema cache') || t.includes('could not find'))) return 'Falta correr 30-mapa-imagen.sql en Supabase.';
  if (/mapa_web|mapa_responsable/.test(t) && (t.includes('does not exist') || t.includes('schema cache') || t.includes('could not find'))) return 'Falta correr 29-mapa-vista-previa.sql en Supabase.';
  if (/pipeline_pedido/.test(t) && (t.includes('does not exist') || t.includes('schema cache') || t.includes('could not find'))) return 'Falta correr 32-pipeline-guiado.sql en Supabase.';
  if (/pipeline_listar|pipeline_guardar/.test(t) && (t.includes('does not exist') || t.includes('schema cache') || t.includes('could not find'))) return 'Falta correr 31-pipeline.sql en Supabase.';
  if (t.includes('clientes_mapa_web_check')) return 'El link de la web no es válido (tiene que empezar con https://).';
  if (t.includes('agenda') && (t.includes('does not exist') || t.includes('schema cache') || t.includes('could not find'))) return 'Falta activar Work Now: hay que correr 18-work-now.sql en Supabase.';
  if (t.includes('perfiles_descripcion_largo')) return 'La descripción puede tener hasta 160 caracteres.';
  if (t.includes('fecha de nacimiento')) return 'La fecha de nacimiento no es válida (hay que tener al menos 13 años).';
  if (t.includes('invalid totp') || t.includes('invalid code') || t.includes('expired')) return 'El código no es válido o venció. Probá con el que aparece ahora en la app.';
  if (t.includes('provider is not enabled') || t.includes('unsupported provider')) return 'Ese acceso todavía no está activado. Probá con otro o con tu mail.';
  if (t.includes('sms') && (t.includes('provider') || t.includes('unable'))) return 'Todavía no podemos mandar SMS. Probá con Google o con tu mail.';
  if (t.includes('invalid phone') || t.includes('phone number')) return 'Revisá el número: va con el código de país, por ejemplo +54 9 261 1234567.';
  if (t.includes('token has expired') || t.includes('otp')) return 'El código no es válido o venció. Pedí uno nuevo.';
  if (t.includes('access_denied') || t.includes('user denied')) return 'Cancelaste el ingreso. Probá de nuevo cuando quieras.';
  if (t.includes('rate limit') || t.includes('too many')) return 'Demasiados intentos. Esperá unos minutos y volvé a probar.';
  if (t.includes('row-level security') || t.includes('permission') || t.includes('sin permiso')) return 'No tenés permiso para hacer esto.';
  if (t.includes('mime') || t.includes('invalid_mime')) return 'Ese tipo de archivo no está permitido.';
  if (t.includes('payload too large') || t.includes('exceeded the maximum')) return 'El archivo es demasiado grande.';
  if (t.includes('failed to fetch') || t.includes('network')) return 'No hay conexión. Revisá internet y volvé a probar.';
  return m;
}

// ===================================================================
// Supabase
// ===================================================================
// Deja en cada cliente la lista de ids de sus integrantes (miembros_ids).
// Achica una imagen a 1200 px de ancho como máximo y la pasa a WebP (para la ficha del mapa).
async function achicarImagen(archivo) {
  if (!/^image\/(jpeg|png|webp)$/.test(archivo?.type || '')) throw new Error('Subí una imagen JPG, PNG o WebP.');
  if (archivo.size > 15 * 1024 * 1024) throw new Error('La imagen pesa demasiado (máximo 15 MB).');
  const bmp = await createImageBitmap(archivo);
  const escala = Math.min(1, 1200 / bmp.width);
  const lienzo = document.createElement('canvas');
  lienzo.width = Math.round(bmp.width * escala); lienzo.height = Math.round(bmp.height * escala);
  lienzo.getContext('2d').drawImage(bmp, 0, 0, lienzo.width, lienzo.height);
  bmp.close?.();
  const blob = await new Promise((ok) => lienzo.toBlob(ok, 'image/webp', 0.85));
  if (!blob) throw new Error('No se pudo preparar la imagen.');
  return blob;
}

function conMiembros(c) {
  const { cliente_miembros, ...resto } = c;
  return { ...resto, miembros_ids: (cliente_miembros || []).map((m) => m.usuario_id) };
}
function crearSupabase() {
  const sb = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseKey, {
    auth: {
      storage: window.localStorage, // la sesión sigue al cerrar la pestaña; el corte por inactividad lo maneja app.js
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false,
      flowType: 'pkce', // al volver de Google o Facebook llega un ?code= que se canjea en completarRetorno()
    },
  });
  const urlCache = new Map();

  async function urlFirmada(bucket, path, segundos = 600) {
    if (!path) return null;
    const k = bucket + '/' + path;
    const c = urlCache.get(k);
    if (c && c.vence > Date.now()) return c.url;
    const { data, error } = await sb.storage.from(bucket).createSignedUrl(path, segundos);
    falla(error);
    urlCache.set(k, { url: data.signedUrl, vence: Date.now() + (segundos - 60) * 1000 });
    return data.signedUrl;
  }

  async function sel(q) { const { data, error } = await q; falla(error); return data; }
  async function miId() { const { data } = await sb.auth.getSession(); return data.session?.user?.id; }

  async function guardarEn(tabla, fila) {
    const { id, ...resto } = fila;
    const q = id
      ? sb.from(tabla).update(resto).eq('id', id).select().single()
      : sb.from(tabla).insert(resto).select().single();
    return sel(q);
  }

  return {
    // El software (CRM) vive en el mismo proyecto, en el apartado "software": se pide con la sesión del panel.
    software: (fn, args) => sb.schema('software').rpc(fn, args),
    // El globo de negocios de la web (SQL 35)
    async globoPanel() { const { data, error } = await sb.rpc('globo_panel'); falla(error); return data; },
    guardarPunto: (p) => guardarEn('puntos', { ...p, actualizado: new Date().toISOString() }),
    borrarPunto: (id) => sel(sb.from('puntos').delete().eq('id', id)),
    // Lo que se decide de la portada de la web (SQL 34)
    async landing() { return (await sel(sb.from('landing').select('datos').eq('id', 'portada').maybeSingle()))?.datos || {}; },
    async guardarLanding(datos) { await sel(sb.from('landing').upsert({ id: 'portada', datos, actualizado: new Date().toISOString() }).select().single()); },
    async sesion() {
      const { data } = await sb.auth.getSession();
      return data.session;
    },
    async iniciarSesion(email, password) {
      const { error } = await sb.auth.signInWithPassword({ email, password });
      falla(error);
    },
    // Cuenta nueva. El perfil (rol "usuario") lo crea la base sola.
    async registrarse(nombre, email, password) {
      const { data, error } = await sb.auth.signUp({
        email, password,
        options: { data: { nombre }, emailRedirectTo: location.origin + location.pathname },
      });
      falla(error);
      return { necesitaConfirmar: !data.session };
    },
    // Entrar o crear cuenta con Google, Facebook, Microsoft (azure), GitHub o Apple.
    // Sale de la página hacia el servicio y vuelve acá con ?code=.
    async entrarCon(proveedor) {
      const { error } = await sb.auth.signInWithOAuth({
        provider: proveedor,
        options: { redirectTo: location.origin + location.pathname, scopes: proveedor === 'azure' ? 'email' : undefined },
      });
      falla(error);
    },
    // Botón oficial de Google en la propia web (sin pasar por la página de Supabase):
    // Google entrega un comprobante (credential) y acá se canjea por la sesión.
    // nonce: el valor sin cifrar; a Google se le pasó su SHA-256.
    async entrarConGoogle(credential, nonce) {
      const { error } = await sb.auth.signInWithIdToken({ provider: 'google', token: credential, nonce });
      falla(error);
    },
    // Al volver del servicio: canjea el ?code= por la sesión y limpia la dirección.
    async completarRetorno() {
      const q = new URLSearchParams(location.search);
      const code = q.get('code'), err = q.get('error_description');
      if (!code && !err) return;
      history.replaceState(null, '', location.pathname + location.hash);
      if (err) throw new Error(traducirError(err));
      const { error } = await sb.auth.exchangeCodeForSession(code);
      falla(error);
    },
    // Entrar o crear cuenta con el celular: manda un SMS con un código de 6 números.
    async enviarSms(telefono, nombre) {
      const { error } = await sb.auth.signInWithOtp({ phone: telefono, options: { data: nombre ? { nombre } : undefined } });
      falla(error);
    },
    async verificarSms(telefono, codigo) {
      const { error } = await sb.auth.verifyOtp({ phone: telefono, token: codigo, type: 'sms' });
      falla(error);
    },
    // ¿Esta sesión entró con contraseña? Los 2 pasos se piden solo en ese caso (ver 17-acceso-social.sql).
    async entroConClave() {
      const { data } = await sb.auth.getSession();
      const t = data.session?.access_token;
      if (!t) return true;
      try {
        const b = t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
        const amr = JSON.parse(decodeURIComponent(escape(atob(b + '='.repeat((4 - b.length % 4) % 4))))).amr || [];
        return !amr.length || amr.some((x) => x.method === 'password');
      } catch { return true; }
    },
    async estadoMfa() {
      const { data, error } = await sb.auth.mfa.getAuthenticatorAssuranceLevel();
      falla(error);
      const f = await sb.auth.mfa.listFactors();
      falla(f.error);
      const verificados = (f.data.totp || []).filter((x) => x.status === 'verified');
      return { nivel: data.currentLevel, factor: verificados[0] || null, todos: f.data.all || [] };
    },
    async inscribirMfa() {
      const f = await sb.auth.mfa.listFactors();
      for (const x of (f.data?.all || [])) {
        if (x.status !== 'verified') await sb.auth.mfa.unenroll({ factorId: x.id });
      }
      const { data, error } = await sb.auth.mfa.enroll({ factorType: 'totp', friendlyName: 'Panel Vectyo ' + Date.now() });
      falla(error);
      return { factorId: data.id, qr: data.totp.qr_code, secreto: data.totp.secret };
    },
    async verificarMfa(factorId, code) {
      const { error } = await sb.auth.mfa.challengeAndVerify({ factorId, code });
      falla(error);
    },
    async cerrarSesion() { await sb.removeAllChannels(); await sb.auth.signOut(); urlCache.clear(); },
    alCambiarSesion(fn) { sb.auth.onAuthStateChange((ev) => fn(ev)); },
    async perfil() {
      const { data: u } = await sb.auth.getUser();
      if (!u?.user) return null;
      const { data } = await sb.from('perfiles').select('*').eq('id', u.user.id).maybeSingle();
      return data;
    },
    async registrarIngreso() { await sb.rpc('registrar_ingreso'); },
    async guardarPerfil(campos) {
      const { data: u } = await sb.auth.getUser();
      return sel(sb.from('perfiles').update(campos).eq('id', u.user.id).select().single());
    },
    // tipo: 'foto' o 'banner'. Va a la carpeta propia del depósito privado "perfiles".
    async subirImagenPerfil(perfil, tipo, archivo) {
      const ext = { 'image/png': 'png', 'image/webp': 'webp' }[archivo.type] || 'jpg';
      const path = `${perfil.id}/${tipo}-${crypto.randomUUID()}.${ext}`;
      const { error } = await sb.storage.from('perfiles').upload(path, archivo, { contentType: archivo.type, upsert: false });
      falla(error);
      const col = { banner: 'banner_path', fondo: 'fondo_path' }[tipo] || 'foto_path';
      const anterior = perfil[col];
      const nuevo = await this.guardarPerfil({ [col]: path });
      if (anterior) await sb.storage.from('perfiles').remove([anterior]);
      return nuevo;
    },
    urlImagenPerfil: (path) => urlFirmada('perfiles', path, 3600),

    async listarClientes() {
      const l = await sel(sb.from('clientes').select('*, cliente_miembros(usuario_id)').order('nombre'));
      return l.map(conMiembros);
    },
    async obtenerCliente(id) {
      const c = await sel(sb.from('clientes').select('*, cliente_miembros(usuario_id)').eq('id', id).maybeSingle());
      return c ? conMiembros(c) : null;
    },
    async guardarCliente(c) {
      const { miembros_ids, ...fila } = c;
      return conMiembros({ cliente_miembros: [], ...await guardarEn('clientes', fila) });
    },
    // Integrantes de un cliente compartido, con su perfil.
    async listarIntegrantes(cid) {
      const ms = await sel(sb.from('cliente_miembros').select('usuario_id, rol, creado_en').eq('cliente_id', cid).order('creado_en'));
      if (!ms.length) return [];
      const ps = await sel(sb.from('perfiles').select('id, nombre, usuario, foto_path').in('id', ms.map((m) => m.usuario_id)));
      return ms.map((m) => ({ ...(ps.find((x) => x.id === m.usuario_id) || { id: m.usuario_id, nombre: 'Cuenta' }), ...m }));
    },
    async agregarIntegrante(cid, buscado) {
      const { data, error } = await sb.rpc('agregar_integrante', { cid, buscado });
      falla(error);
      return data;
    },
    quitarIntegrante: (cid, usuarioId) => sel(sb.from('cliente_miembros').delete().eq('cliente_id', cid).eq('usuario_id', usuarioId)),

    // Tareas y feed de los clientes compartidos. Quién completa y cuándo lo pone la base.
    listarTareas: (cid) => sel(sb.from('tareas').select('*').eq('cliente_id', cid).order('estado').order('creado_en', { ascending: false })),
    async listarMisTareas() {
      const { data: u } = await sb.auth.getUser();
      return sel(sb.from('tareas').select('*, clientes(nombre)').eq('asignada_a', u.user.id).eq('estado', 'pendiente').order('vence', { ascending: true, nullsFirst: false }));
    },
    guardarTarea: (t) => guardarEn('tareas', t),
    completarTarea: (id) => guardarEn('tareas', { id, estado: 'hecha' }),
    reabrirTarea: (id) => guardarEn('tareas', { id, estado: 'pendiente' }),
    borrarTarea: (id) => sel(sb.from('tareas').delete().eq('id', id)),
    listarFeed: (cid) => sel(sb.from('feed').select('*').eq('cliente_id', cid).order('creado_en', { ascending: false }).limit(60)),

    // Work Now: agenda y checklist personales (solo los ve su dueño; lo hace cumplir la base).
    listarAgenda({ desde, hasta }) {
      return sel(sb.from('agenda').select('*').eq('tipo', 'evento').gte('fecha', desde).lte('fecha', hasta).order('fecha').order('hora', { nullsFirst: true }));
    },
    // El checklist chico deja afuera lo tildado del Plan de contenido (nota "plan:…"): eso se ve en su pestaña.
    listarChecklist: async () => (await sel(sb.from('agenda').select('*').eq('tipo', 'pendiente').order('hecho').order('creado_en', { ascending: false })) || [])
      .filter((x) => !esDelPlan(x)),
    guardarAgenda: (x) => guardarEn('agenda', x),
    borrarAgenda: (id) => sel(sb.from('agenda').delete().eq('id', id)),
    async borrarChecklistHechos() {
      const hechos = (await sel(sb.from('agenda').select('id, nota').eq('tipo', 'pendiente').eq('hecho', true)) || []).filter((x) => !esDelPlan(x));
      if (hechos.length) await sel(sb.from('agenda').delete().in('id', hechos.map((x) => x.id)));
    },
    // Plan de contenido (Work Now → Plan): cada tarea tildada es una fila de la agenda privada con nota "plan:<plan>:<tarea>".
    async listarPlanHechas(plan) {
      const filas = await sel(sb.from('agenda').select('id, nota').eq('tipo', 'pendiente').like('nota', `plan:${plan}:%`)) || [];
      return filas.map((x) => x.nota.slice(`plan:${plan}:`.length));
    },
    async marcarPlan(plan, tarea, titulo, hecho) {
      const nota = `plan:${plan}:${tarea}`;
      await sel(sb.from('agenda').delete().eq('tipo', 'pendiente').eq('nota', nota));
      if (hecho) await guardarEn('agenda', { tipo: 'pendiente', titulo: String(titulo).slice(0, 200), nota, hecho: true });
    },

    // Pipeline del equipo (SQL 31): solo los campos que ve el equipo, sin montos ni ficha.
    async pipelineListar() { const { data, error } = await sb.rpc('pipeline_listar'); falla(error); return data || []; },
    async pipelineGuardar(p) {
      const { pedido, ...resto } = p;
      const { data, error } = await sb.rpc('pipeline_guardar', { p: resto }); falla(error);
      if (pedido !== undefined) { const r = await sb.rpc('pipeline_pedido', { cid: data, texto: pedido }); falla(r.error); }
      return data;
    },

    // Misiones (SQL 28): pasos hechos de cada cuenta, contactos del equipo y el cierre de cada misión.
    misionPasos: (mid) => sel(sb.from('mision_pasos').select('*').eq('mision_id', mid)),
    async marcarPasoMision(mid, pid, si) {
      if (si) { const { error } = await sb.from('mision_pasos').upsert({ mision_id: mid, paso_id: pid }, { onConflict: 'mision_id,usuario_id,paso_id', ignoreDuplicates: true }); falla(error); }
      else await sel(sb.from('mision_pasos').delete().eq('mision_id', mid).eq('paso_id', pid).eq('usuario_id', await miId()));
    },
    listarContactosMision: (mid) => sel(sb.from('mision_contactos').select('*').eq('mision_id', mid).order('creado_en')),
    guardarContactoMision: (c) => guardarEn('mision_contactos', c),
    borrarContactoMision: (id) => sel(sb.from('mision_contactos').delete().eq('id', id)),
    leerCierreMision: (mid) => sel(sb.from('mision_cierres').select('*').eq('mision_id', mid).maybeSingle()),
    guardarCierreMision: (c) => sel(sb.from('mision_cierres').upsert(c, { onConflict: 'mision_id' }).select().single()),
    async exportarMisiones() {
      const [pasos, contactos, cierres, resumen, equipo] = await Promise.all([
        sel(sb.from('mision_pasos').select('*')), sel(sb.from('mision_contactos').select('*').order('creado_en')),
        sel(sb.from('mision_cierres').select('*')), sel(sb.from('misiones_resumen').select('*')),
        sel(sb.from('perfiles').select('id, nombre, rol').in('rol', ['admin', 'equipo']))]);
      return { pasos, contactos, cierres, resumen, equipo };
    },

    // Todo lo de las tareas para la skill /worknow-equipo-check (solo el admin: las reglas le dejan ver todo).
    async exportarTareas() {
      const [tareas, mensajes] = await Promise.all([
        sel(sb.from('tareas_designadas').select('*, tarea_destinatarios(*)').order('creado_en')),
        sel(sb.from('tarea_mensajes').select('id, tarea_id, autor_id, autor_nombre, texto, adjunto_nombre, adjunto_tipo, creado_en').order('creado_en'))]);
      return { tareas, mensajes };
    },

    // Tareas designadas al equipo (SQL 19). Solo el admin crea; cada destinatario cambia su estado.
    async equipoParaTareas() { const { data, error } = await sb.rpc('equipo_para_tareas'); falla(error); return data || []; },
    listarTareasDesignadas: () => sel(sb.from('tareas_designadas').select('*, tarea_destinatarios(*)').order('cerrada').order('creado_en', { ascending: false })),
    async crearTareaDesignada(t, ids) {
      if (!ids.length) throw new Error('Elegí al menos una persona.');
      const nueva = await sel(sb.from('tareas_designadas').insert(t).select().single());
      const { error } = await sb.from('tarea_destinatarios').insert(ids.map((usuario_id) => ({ tarea_id: nueva.id, usuario_id })));
      if (error) { await sb.from('tareas_designadas').delete().eq('id', nueva.id); falla(error); }
      return nueva;
    },
    guardarTareaDesignada: ({ id, ...resto }) => sel(sb.from('tareas_designadas').update(resto).eq('id', id).select().single()),
    // Bolsa de tareas (SQL 26): el admin carga, el equipo toma, entrega y el admin aprueba o pide cambios.
    async listarBolsa() {
      const { data, error } = await sb.from('tareas_designadas').select('*, tarea_destinatarios(*)').eq('modo', 'bolsa').order('creado_en', { ascending: false });
      if (error && /modo/.test(error.message || '')) throw new Error('Falta correr 26-bolsa-y-en-vivo.sql en Supabase.');
      falla(error);
      return data || [];
    },
    crearTareaBolsa: (t) => sel(sb.from('tareas_designadas').insert({ ...t, modo: 'bolsa', para_todos: true }).select().single()),
    async tomarTarea(id) { const { error } = await sb.rpc('tomar_tarea', { t: id }); falla(error); },
    async soltarTarea(id) { const { error } = await sb.rpc('soltar_tarea', { t: id }); falla(error); },
    async liberarTarea(id) { await sel(sb.from('tarea_destinatarios').delete().eq('tarea_id', id)); },
    // En vivo: tareas nuevas, cambios de estado y mensajes (Realtime respeta las reglas: llega solo lo que cada uno puede ver).
    escucharTareas(alCambiar) {
      const canal = sb.channel('tareas-' + Math.random().toString(36).slice(2))
        .on('postgres_changes', { event: '*', schema: 'public', table: 'tareas_designadas' }, (x) => alCambiar({ tipo: 'tarea', evento: x.eventType, fila: x.new, antes: x.old }))
        .on('postgres_changes', { event: '*', schema: 'public', table: 'tarea_destinatarios' }, (x) => alCambiar({ tipo: 'destinatario', evento: x.eventType, fila: x.new, antes: x.old }))
        .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'tarea_mensajes' }, (x) => alCambiar({ tipo: 'mensaje', evento: 'INSERT', fila: x.new }))
        .subscribe();
      return () => sb.removeChannel(canal);
    },
    // Secciones exclusivas de esta cuenta (SQL 23 y 24). Hoy: 'organigrama', solo Juan Manuel.
    async misAccesosExclusivos() {
      const { data, error } = await sb.from('accesos_exclusivos').select('seccion');
      if (error) return []; // sin el SQL 23 corrido, nadie tiene secciones exclusivas
      return (data || []).map((x) => x.seccion);
    },
    // Organigrama compartido (SQL 25): una sola fila "principal" que editan Juan Manuel y Luciano.
    async leerOrganigrama() {
      const { data, error } = await sb.from('organigrama_compartido')
        .select('datos, version, actualizado_en, actualizado_nombre').eq('id', 'principal').maybeSingle();
      if (error?.code === '42P01' || error?.code === 'PGRST205') throw new Error('Falta correr 25-organigrama-compartido.sql en Supabase.');
      falla(error);
      return data || { datos: null, version: 0 };
    },
    // Guarda solo si nadie guardó en el medio (misma versión). Si no, avisa el conflicto y la página junta los cambios.
    async guardarOrganigrama(dibujo, version) {
      const { data, error } = await sb.from('organigrama_compartido').update({ datos: dibujo })
        .eq('id', 'principal').eq('version', version).select('version, actualizado_en, actualizado_nombre');
      falla(error);
      return data?.length ? data[0] : { conflicto: true };
    },
    async registrarCambioOrganigrama(resumen) { await sel(sb.from('organigrama_cambios').insert({ resumen })); },
    cambiosOrganigrama: () => sel(sb.from('organigrama_cambios').select('autor_id, autor_nombre, resumen, creado_en').order('creado_en', { ascending: false }).limit(30)),
    // Avisos en vivo: el otro guardó o hay un cambio nuevo en el registro.
    escucharOrganigrama(alCambiar) {
      const canal = sb.channel('organigrama-' + Math.random().toString(36).slice(2))
        .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'organigrama_compartido' }, (x) => alCambiar({ tipo: 'dibujo', version: x.new?.version }))
        .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'organigrama_cambios' }, () => alCambiar({ tipo: 'registro' }))
        .subscribe();
      return () => sb.removeChannel(canal);
    },
    // Vista previa de un link (función "enlace" de Supabase; solo admin).
    async vistaPreviaEnlace(url) {
      const { data, error } = await sb.functions.invoke('enlace', { body: { url } });
      if (error) {
        let msg = 'No se pudo leer ese link.';
        try { const j = await error.context?.json?.(); if (j?.error) msg = j.error; } catch { /* sin cuerpo */ }
        throw new Error(msg);
      }
      return data;
    },
    // Tareas que una persona completó (cada uno ve las suyas; el admin, las de todos).
    async tareasCompletadas(usuarioId) {
      const quien = usuarioId || await miId();
      const filas = await sel(sb.from('tarea_destinatarios')
        .select('terminado_en, tareas_designadas(*)')
        .eq('usuario_id', quien).eq('estado', 'terminada').order('terminado_en', { ascending: false }));
      return filas.filter((f) => f.tareas_designadas).map((f) => ({ ...f.tareas_designadas, terminado_en: f.terminado_en }));
    },
    async borrarTareaDesignada(id) {
      const adj = await sel(sb.from('tarea_mensajes').select('adjunto_path').eq('tarea_id', id).not('adjunto_path', 'is', null));
      if (adj.length) await sb.storage.from('tareas').remove(adj.map((x) => x.adjunto_path));
      await sel(sb.from('tareas_designadas').delete().eq('id', id));
    },
    async cambiarEstadoTarea(tareaId, estado, usuarioId) {
      const quien = usuarioId || await miId();
      await sel(sb.from('tarea_destinatarios').update({ estado }).eq('tarea_id', tareaId).eq('usuario_id', quien));
    },
    async marcarTareaVista(tareaId) {
      const quien = await miId();
      await sb.from('tarea_destinatarios').update({ visto_en: new Date().toISOString() }).eq('tarea_id', tareaId).eq('usuario_id', quien);
    },
    mensajesDeTarea: (tareaId) => sel(sb.from('tarea_mensajes').select('*').eq('tarea_id', tareaId).order('creado_en')),
    async enviarMensajeTarea(tareaId, texto, archivo) {
      const fila = { tarea_id: tareaId, texto: texto || null };
      if (archivo) {
        if (archivo.size > 10 * 1024 * 1024) throw new Error('El archivo pesa más de 10 MB.');
        const limpio = archivo.name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w.-]+/g, '-').slice(-80) || 'archivo';
        const path = `${tareaId}/${crypto.randomUUID()}-${limpio}`;
        const { error } = await sb.storage.from('tareas').upload(path, archivo, { contentType: archivo.type || 'application/octet-stream', upsert: false });
        falla(error);
        Object.assign(fila, { adjunto_path: path, adjunto_nombre: archivo.name.slice(0, 200), adjunto_tipo: archivo.type || null, adjunto_tamano: archivo.size });
      }
      return sel(sb.from('tarea_mensajes').insert(fila).select().single());
    },
    urlAdjuntoTarea: (path) => urlFirmada('tareas', path, 300),
    // "Hagamos grande Vectyo" (SQL 27): foto de portada en la carpeta de la tarea, dentro del depósito "tareas".
    async subirFotoTarea(tareaId, archivo, anterior = null) {
      const ext = { 'image/png': 'png', 'image/webp': 'webp' }[archivo.type] || 'jpg';
      const path = `${tareaId}/portada-${crypto.randomUUID().slice(0, 8)}.${ext}`;
      const { error } = await sb.storage.from('tareas').upload(path, archivo, { contentType: archivo.type || 'image/jpeg', upsert: false });
      falla(error);
      if (anterior) await sb.storage.from('tareas').remove([anterior]).catch(() => {});
      return path;
    },
    async borrarFotoTarea(path) { if (path) await sb.storage.from('tareas').remove([path]).catch(() => {}); },
    urlFotoTarea: (path) => urlFirmada('tareas', path, 3600),
    // Ranking de la Red: puntos de las tareas de "Hagamos grande Vectyo" aprobadas, de siempre.
    async rankingVectyo() {
      const { data, error } = await sb.rpc('ranking_vectyo');
      if (error && /ranking_vectyo/.test(error.message || '')) throw new Error('Falta correr 27-hagamos-grande-y-chat.sql en Supabase.');
      falla(error);
      return data || [];
    },
    // GIFs de Vectyo: los "vy:" vienen con el panel (carpeta gifs/); los "up:" los sube el admin al depósito público "gifs".
    async listarGifs() { const { data, error } = await sb.from('gifs_vectyo').select('*').order('creado_en', { ascending: false }); return error ? [] : data; },
    async subirGif(archivo, nombre = '') {
      if (!['image/gif', 'image/webp'].includes(archivo.type)) throw new Error('Subí un GIF (o un WebP animado).');
      if (archivo.size > 5 * 1024 * 1024) throw new Error('El GIF pesa más de 5 MB.');
      const ruta = `${crypto.randomUUID()}.${archivo.type === 'image/webp' ? 'webp' : 'gif'}`;
      const { error } = await sb.storage.from('gifs').upload(ruta, archivo, { contentType: archivo.type, upsert: false });
      falla(error);
      return sel(sb.from('gifs_vectyo').insert({ ruta, nombre: String(nombre).slice(0, 60) }).select().single());
    },
    async borrarGif(g) { await sel(sb.from('gifs_vectyo').delete().eq('id', g.id)); await sb.storage.from('gifs').remove([g.ruta]).catch(() => {}); },
    urlGif: (ruta) => sb.storage.from('gifs').getPublicUrl(ruta).data.publicUrl,
    // Imagen propia de la ficha del mapa (SQL 30): se achica a 1200 px y se sube como WebP al depósito público "mapa".
    async subirImagenMapa(archivo) {
      const blob = await achicarImagen(archivo);
      const ruta = `${crypto.randomUUID()}.webp`;
      const { error } = await sb.storage.from('mapa').upload(ruta, blob, { contentType: 'image/webp', upsert: false });
      if (error && /bucket|not found/i.test(error.message || '')) throw new Error('Falta correr 30-mapa-imagen.sql en Supabase.');
      falla(error);
      return ruta;
    },
    urlImagenMapa: (ruta) => (ruta ? sb.storage.from('mapa').getPublicUrl(ruta).data.publicUrl : ''),

    // Portal de clientes (SQL 20): "Mi empresa", estado del proyecto y chat con Vectyo.
    portalDeCliente: (cid) => sel(sb.from('cliente_portal').select('*').eq('cliente_id', cid).maybeSingle()),
    guardarPortal: (cid, campos) => sel(sb.from('cliente_portal').upsert({ ...campos, cliente_id: cid }).select().single()),
    chatDeCliente: (cid) => sel(sb.from('cliente_chat').select('*').eq('cliente_id', cid).order('creado_en')),
    async enviarChatCliente(cid, texto, archivo) {
      const fila = { cliente_id: cid, texto: texto || null };
      if (archivo) {
        if (archivo.size > 10 * 1024 * 1024) throw new Error('El archivo pesa más de 10 MB.');
        const limpio = archivo.name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w.-]+/g, '-').slice(-80) || 'archivo';
        const path = `${cid}/${crypto.randomUUID()}-${limpio}`;
        const { error } = await sb.storage.from('portal').upload(path, archivo, { contentType: archivo.type || 'application/octet-stream', upsert: false });
        falla(error);
        Object.assign(fila, { adjunto_path: path, adjunto_nombre: archivo.name.slice(0, 200), adjunto_tipo: archivo.type || null, adjunto_tamano: archivo.size });
      }
      return sel(sb.from('cliente_chat').insert(fila).select().single());
    },
    urlAdjuntoPortal: (path) => urlFirmada('portal', path, 300),
    async crearInvitacionCliente(cid) { const { data, error } = await sb.rpc('crear_invitacion_cliente', { cid }); falla(error); return data; },
    async canjearInvitacion(cod) { const { data, error } = await sb.rpc('canjear_invitacion_cliente', { cod }); falla(error); return data; },
    async accesosDeCliente(cid) { const { data, error } = await sb.rpc('accesos_de_cliente', { cid }); falla(error); return data || []; },
    async quitarAccesoCliente(cid, uid) { const { error } = await sb.rpc('quitar_acceso_cliente', { cid, uid }); falla(error); },
    async misEmpresas() { const { data, error } = await sb.rpc('mis_empresas'); falla(error); return data || []; },

    // Red: directorio, amigos por código y mensajes (solo entre amigos; lo hace cumplir la base).
    // IA (Claude): siempre a través de la función "ia" de Supabase. La página nunca ve la clave.
    async ia(accion, datosPedido) {
      const { data, error } = await sb.functions.invoke('ia', { body: { accion, ...datosPedido } });
      if (error) {
        let msg = 'La IA no está disponible ahora. Probá en un rato.';
        try { const j = await error.context?.json?.(); if (j?.error) msg = j.error; } catch { /* sin cuerpo */ }
        throw new Error(msg);
      }
      return data;
    },
    async iaMiUso() { const { data, error } = await sb.rpc('ia_mi_uso'); falla(error); return data; },
    listarRed: () => sel(sb.from('red_perfiles').select('*').order('nombre')),
    async miCodigoAmigo() { const { data, error } = await sb.rpc('mi_codigo_amigo'); falla(error); return data; },
    async renovarCodigoAmigo() { const { data, error } = await sb.rpc('renovar_codigo_amigo'); falla(error); return data; },
    async perfilPorCodigo(cod) { const { data, error } = await sb.rpc('perfil_por_codigo', { cod }); falla(error); return data; },
    async enviarSolicitud(cod) { const { data, error } = await sb.rpc('enviar_solicitud', { cod }); falla(error); return data; },
    async responderSolicitud(sid, aceptar) { const { error } = await sb.rpc('responder_solicitud', { sid, aceptar }); falla(error); },
    listarAmistades: () => sel(sb.from('amistades').select('*')),
    eliminarAmistad: (id) => sel(sb.from('amistades').delete().eq('id', id)),
    async listarMensajes(otro) {
      const me = await miId();
      const l = await sel(sb.from('mensajes').select('*')
        .or(`and(de.eq.${me},para.eq.${otro}),and(de.eq.${otro},para.eq.${me})`)
        .order('creado_en', { ascending: false }).limit(300));
      return l.reverse();
    },
    async resumenMensajes() {
      const { data, error } = await sb.from('mensajes').select('id, de, para, texto, gif, creado_en, leido_en').order('creado_en', { ascending: false }).limit(500);
      if (error && /gif/.test(error.message || '')) return sel(sb.from('mensajes').select('id, de, para, texto, creado_en, leido_en').order('creado_en', { ascending: false }).limit(500));
      falla(error); return data;
    },
    async enviarMensaje(para, texto, gif = null) {
      const { data, error } = await sb.from('mensajes').insert(gif ? { para, texto: texto || null, gif } : { para, texto }).select().single();
      if (error && gif && /gif|texto/.test(error.message || '')) throw new Error('Para mandar GIFs falta correr 27-hagamos-grande-y-chat.sql en Supabase.');
      falla(error); return data;
    },
    async marcarLeidos(otro) { await sb.rpc('marcar_leidos', { otro }); },
    async contarAvisosRed() {
      const me = await miId();
      const [m, a] = await Promise.all([
        sb.from('mensajes').select('id', { count: 'exact', head: true }).eq('para', me).is('leido_en', null),
        sb.from('amistades').select('id', { count: 'exact', head: true }).eq('para', me).eq('estado', 'pendiente'),
      ]);
      return { mensajes: m.count || 0, solicitudes: a.count || 0 };
    },
    // Avisos al instante: mensajes que me llegan y cambios en mis amistades.
    async escucharRed(alCambiar) {
      const me = await miId();
      const canal = sb.channel('red-' + me)
        .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'mensajes', filter: `para=eq.${me}` }, (x) => alCambiar({ tipo: 'mensaje', fila: x.new }))
        .on('postgres_changes', { event: '*', schema: 'public', table: 'amistades', filter: `para=eq.${me}` }, () => alCambiar({ tipo: 'amistad' }))
        .on('postgres_changes', { event: '*', schema: 'public', table: 'amistades', filter: `de=eq.${me}` }, () => alCambiar({ tipo: 'amistad' }))
        .subscribe();
      return () => sb.removeChannel(canal);
    },
    async borrarCliente(c) {
      const arch = await sel(sb.from('archivos').select('path').eq('cliente_id', c.id));
      if (arch.length) await sb.storage.from('archivos').remove(arch.map((a) => a.path));
      if (c.foto_path) await sb.storage.from('fotos').remove([c.foto_path]);
      await sel(sb.from('clientes').delete().eq('id', c.id));
    },
    async subirFoto(cliente, archivo) {
      const ext = { 'image/png': 'png', 'image/webp': 'webp' }[archivo.type] || 'jpg';
      const path = `${cliente.id}/${crypto.randomUUID()}.${ext}`;
      const { error } = await sb.storage.from('fotos').upload(path, archivo, { contentType: archivo.type, upsert: false });
      falla(error);
      const anterior = cliente.foto_path;
      await guardarEn('clientes', { id: cliente.id, foto_path: path });
      if (anterior) await sb.storage.from('fotos').remove([anterior]);
      return path;
    },
    urlFoto: (path) => urlFirmada('fotos', path, 3600),

    listarHistorial: (cid) => sel(sb.from('historial').select('*').eq('cliente_id', cid).order('fecha', { ascending: false }).order('creado_en', { ascending: false })),
    guardarHistorial: (h) => guardarEn('historial', h),
    borrarHistorial: (id) => sel(sb.from('historial').delete().eq('id', id)),

    listarAcuerdos: (cid) => sel(sb.from('acuerdos').select('*').eq('cliente_id', cid).order('fecha', { ascending: false })),
    listarTodosAcuerdos: () => sel(sb.from('acuerdos').select('*')),
    guardarAcuerdo: (a) => guardarEn('acuerdos', a),
    borrarAcuerdo: (id) => sel(sb.from('acuerdos').delete().eq('id', id)),

    listarMovimientos({ desde, hasta, clienteId } = {}) {
      let q = sb.from('movimientos').select('*').order('fecha', { ascending: false }).order('creado_en', { ascending: false });
      if (desde) q = q.gte('fecha', desde);
      if (hasta) q = q.lte('fecha', hasta);
      if (clienteId) q = q.eq('cliente_id', clienteId);
      return sel(q);
    },
    guardarMovimiento: (m) => guardarEn('movimientos', m),
    async guardarMovimientos(lista) { return sel(sb.from('movimientos').insert(lista).select()); },
    borrarMovimiento: (id) => sel(sb.from('movimientos').delete().eq('id', id)),

    listarArchivos: (cid) => sel(sb.from('archivos').select('*').eq('cliente_id', cid).order('creado_en', { ascending: false })),
    async subirArchivo(cid, archivo) {
      if (archivo.type !== 'application/pdf') throw new Error('Solo se pueden subir archivos PDF.');
      const path = `${cid}/${crypto.randomUUID()}.pdf`;
      const { error } = await sb.storage.from('archivos').upload(path, archivo, { contentType: 'application/pdf', upsert: false });
      falla(error);
      return guardarEn('archivos', { cliente_id: cid, nombre: archivo.name, path, tamano: archivo.size });
    },
    urlArchivo: (path) => urlFirmada('archivos', path, 300),
    async borrarArchivo(a) {
      await sel(sb.from('archivos').delete().eq('id', a.id));
      await sb.storage.from('archivos').remove([a.path]);
    },

    listarAuditoria: () => sel(sb.from('auditoria').select('*').order('cuando', { ascending: false }).limit(300)),
    listarPerfiles: () => sel(sb.from('perfiles').select('id,nombre,rol,usuario,foto_path')),
    // Cuentas nuevas esperando aprobación (solo admin; SQL 15).
    async cuentasPendientes() { const { data, error } = await sb.rpc('cuentas_pendientes'); falla(error); return data || []; },
    async aprobarCuenta(uid, si) { const { error } = await sb.rpc('aprobar_cuenta', { uid, si }); falla(error); },
    // Roles de todas las cuentas (solo admin; SQL 21).
    async cuentasConRol() { const { data, error } = await sb.rpc('cuentas_con_rol'); falla(error); return data || []; },
    async asignarRol(uid, nuevo, cid = null) { const { error } = await sb.rpc('asignar_rol', { uid, nuevo, cid }); falla(error); },

    async copia() {
      const tablas = ['clientes', 'historial', 'acuerdos', 'movimientos', 'archivos', 'perfiles'];
      const out = { generado: new Date().toISOString() };
      for (const t of tablas) out[t] = await sel(sb.from(t).select('*'));
      return out;
    },
  };
}

// ===================================================================
// Demo (solo localhost, sin Supabase configurado). Datos inventados.
// ===================================================================
function crearDemo() {
  const uid = () => crypto.randomUUID();
  const rolDemo = new URLSearchParams(location.search).get('rol');
  const yo = { id: 'demo-luciano', nombre: 'Luciano (demo)', rol: ['equipo', 'usuario', 'cliente'].includes(rolDemo) ? rolDemo : 'admin',
    usuario: null, descripcion: null, fecha_nacimiento: null, mostrar_edad: true, foto_path: null, banner_path: null,
    instagram: null, tiktok: null, linkedin: null, x: null, web: null, whatsapp: null,
    tema: localStorage.getItem('vy-tema') || 'vectyo', fondo_path: null, menu_pos: localStorage.getItem('vy-menu') || 'izquierda',
    perfil_completo: new URLSearchParams(location.search).has('completo') };
  let logueado = false, nivel = 'aal1';
  const fotos = new Map();
  const db = { clientes: [], historial: [], acuerdos: [], movimientos: [], archivos: [], auditoria: [], mision_pasos: [], mision_cierres: [] };
  {
    const hace = (h) => new Date(Date.now() - h * 3600e3).toISOString();
    const c = (negocio, pais, ciudad, estado, horas, extra = {}) => ({ id: uid(), mision_id: 'latam-1', negocio, pais, ciudad, rubro: 'Barbería', canal: 'whatsapp', contacto: '', estado,
      variante: horas == null ? '' : (negocio.length % 2 ? 'a' : 'b'), notas: '', hablado_en: horas == null ? null : hace(horas), respondio_en: ['lista', 'hablado'].includes(estado) ? null : hace(Math.max(1, (horas || 2) - 2)),
      seguimiento_en: null, creado_por: 'demo-luciano', creado_en: hace(80), actualizado_en: hace(1), ...extra });
    db.mision_contactos = [
      c('Barbería El Bigote (demo)', 'México', 'Guadalajara', 'hablado', 60),
      c('Navaja Fina (demo)', 'México', 'CDMX', 'respondio', 26),
      c('Studio Corte (demo)', 'Colombia', 'Medellín', 'interesado', 30, { notas: 'Toma turnos por WhatsApp, pierde clientes los sábados.' }),
      c('Barber House (demo)', 'Colombia', 'Bogotá', 'no_interesa', 50, { notas: 'Ya usa una app de turnos.' }),
      c('La Barbe (demo)', 'México', 'Monterrey', 'lista', null, { canal: 'instagram', contacto: '@labarbe.demo' }),
      c('Corte Real (demo)', 'Colombia', 'Cali', 'lista', null),
    ];
  }
  const hoy = new Date();
  const anio = hoy.getFullYear();
  const f = (m, d) => `${anio}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

  const c1 = { id: uid(), nombre: 'Panadería La Espiga (demo)', contacto: 'Marta Gómez', rubro: 'Panadería', ciudad: 'San Luis', whatsapp: '2660000000', instagram: '@laespiga.demo', web: '', origen: 'Instagram', servicios: ['Web', 'Redes'], etapa: 'en-produccion', responsable: 'Luciano', proxima_accion: 'Mandar primera versión de la web', fecha_proxima_accion: f(hoy.getMonth() + 1, Math.min(28, hoy.getDate() + 2)), personalidad: 'Muy detallista y cálida. Le gusta sentirse escuchada.', forma_trabajo: 'Prefiere audios de WhatsApp y reuniones cortas los lunes.', canal_preferido: 'WhatsApp (audios)', horarios: 'Después de las 15 h', evitar: 'Mandarle mails largos.', notas: 'Dato de prueba.', foto_path: null };
  const c2 = { id: uid(), nombre: 'Estudio Contable Ríos (demo)', contacto: 'Pablo Ríos', rubro: 'Contador', ciudad: 'Villa Mercedes', whatsapp: '2660000001', instagram: '', web: 'https://ejemplo.com', origen: 'Referido', servicios: ['Automatización e IA'], etapa: 'propuesta', responsable: 'Juan', proxima_accion: 'Seguimiento de la propuesta', fecha_proxima_accion: f(hoy.getMonth() + 1, 1), personalidad: 'Directo, va al grano, mira números.', forma_trabajo: 'Todo por mail con resumen en viñetas.', canal_preferido: 'Mail', horarios: 'Mañanas', evitar: 'Llamadas sin agendar.', notas: '', foto_path: null };
  const c3 = { id: uid(), nombre: 'Gimnasio Pulso (demo)', contacto: 'Caro', rubro: 'Gimnasio', ciudad: 'San Luis', whatsapp: '', instagram: '@pulso.demo', web: '', origen: 'Instagram', servicios: ['Marketing y redes'], etapa: 'entregado', responsable: 'Luciano', personalidad: '', forma_trabajo: '', foto_path: null };
  c2.responsable = 'Juan (demo)';
  const c4 = { id: uid(), nombre: 'Kiosco de Juan (demo)', contacto: 'Ana', rubro: 'Kiosco', ciudad: 'Juana Koslay', servicios: ['Páginas web'], etapa: 'consulta', responsable: 'Juan (demo)', notas: 'Personal de Juan: solo lo ve él y el admin.', foto_path: null };
  const LU = 'demo-luciano';
  for (const c of [c1, c3]) Object.assign(c, { tipo: 'personal', dueno_id: LU });
  Object.assign(c2, { tipo: 'compartido', dueno_id: LU });
  Object.assign(c4, { tipo: 'personal', dueno_id: 'demo-juan' });
  db.clientes.push(c1, c2, c3, c4);
  // Pipeline del equipo (SQL 31): los clientes de Luciano están en el pipeline; el kiosco personal de Juan no.
  for (const c of [c1, c2, c3]) c.en_pipeline = true;
  db.clientes.push({ id: uid(), nombre: 'Barbería Filo (demo)', rubro: 'Barbería', ciudad: 'San Luis', instagram: '@filo.demo', origen: 'DM de Instagram',
    servicios: ['Páginas web'], pedido: 'Quiere que los clientes saquen turno solos, sin escribirle a cada rato.', etapa: 'consulta', responsable: 'Juan (demo)', proxima_accion: 'Mandarle la auditoría gratis', fecha_proxima_accion: f(hoy.getMonth() + 1, Math.max(1, hoy.getDate() - 1)),
    notas: 'Nota interna: no la ve el equipo.', tipo: 'personal', dueno_id: LU, en_pipeline: true, pipeline_por: 'demo-juan', pipeline_en: new Date(Date.now() - 3 * 3600e3).toISOString(), foto_path: null });
  const perfilesDemo = [
    { id: LU, nombre: 'Luciano (demo)', usuario: 'luciano', email: 'luciano@vectyo.com', rol: 'admin', foto_path: null, codigo: 'K7QH-3MXP', descripcion: 'Fundador de Vectyo. Webs, IA y marca para negocios de San Luis.', edad: 27, instagram: '@vectyo', web: 'vectyo.com', whatsapp: '2664639451' },
    { id: 'demo-juan', nombre: 'Juan (demo)', usuario: 'juanchi', email: 'juanchi@vectyo.com', rol: 'equipo', foto_path: null, codigo: 'JUAN-7RTE', descripcion: 'Ventas y redes en Vectyo. Si tenés un negocio, hablemos.', edad: 26, instagram: '@juanchi.demo', whatsapp: '2660000002' },
    { id: 'demo-marta', nombre: 'Marta Prueba (demo)', usuario: 'marta', email: 'marta@ejemplo.com', rol: 'usuario', foto_path: null, codigo: 'MRTA-8KQW', descripcion: 'Fotografía de producto para tiendas online.', edad: null, instagram: '@marta.foto', tiktok: '@marta.foto' },
    { id: 'demo-sofi', nombre: 'Sofía Prueba (demo)', usuario: 'sofi.ux', email: 'sofi@ejemplo.com', rol: 'usuario', foto_path: null, codigo: 'SOFI-5HNB', descripcion: 'Diseño UX/UI. Prototipos en Figma en 48 h.', edad: 31, linkedin: 'sofia-prueba', web: 'sofi.design' },
    { id: 'demo-tomas', nombre: 'Tomás Prueba (demo)', usuario: 'tomas.dev', email: 'tomas@ejemplo.com', rol: 'equipo', foto_path: null, codigo: 'TMAS-9WXE', descripcion: 'Automatizaciones con IA y bots de WhatsApp.', edad: 24, x: '@tomasdev', instagram: '@tomas.dev' },
  ];
  db.miembros = [
    { cliente_id: c2.id, usuario_id: LU, rol: 'dueno', creado_en: new Date().toISOString() },
    { cliente_id: c2.id, usuario_id: 'demo-juan', rol: 'integrante', creado_en: new Date().toISOString() },
  ];
  // ?como=juan: el demo se ve como Juan (usuario e integrante del compartido).
  if (new URLSearchParams(location.search).get('como') === 'juan') Object.assign(yo, { id: 'demo-juan', nombre: 'Juan (demo)', rol: 'equipo', usuario: 'juanchi' });
  // ?rol=cliente: el demo se ve como la cuenta de un cliente (portal).
  if (yo.rol === 'cliente') Object.assign(yo, { id: 'demo-cliente', nombre: 'Marcela (cliente demo)', usuario: null });
  const otrosPerfiles = () => perfilesDemo.filter((x) => x.id !== yo.id);
  // Tareas y feed de prueba en el compartido (esta semana: Juan 3 tareas, Luciano 2).
  // Work Now de prueba: agenda y checklist de Luciano.
  const enDias = (d) => { const x = new Date(); x.setDate(x.getDate() + d); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
  const ag = (tipo, titulo, extra = {}) => db.agenda.push({ id: uid(), dueno_id: LU, tipo, titulo, fecha: null, hora: null, nota: null, hecho: false, hecho_en: null, creado_en: new Date(Date.now() - db.agenda.length * 60000).toISOString(), ...extra });
  db.agenda = [];
  ag('evento', 'Reunión de equipo con Juan', { fecha: enDias(0), hora: '10:00' });
  ag('evento', 'Llamada con Gimnasio Pulso', { fecha: enDias(1), hora: '17:30', nota: 'Revisar métricas del mes antes de llamar.' });
  ag('evento', 'Grabar reel de la web de La Espiga', { fecha: enDias(3) });
  ag('evento', 'Pagar hosting', { fecha: enDias(-2), hecho: true });
  ag('evento', 'Publicar post de Instagram', { fecha: enDias(5), hora: '19:00' });
  ag('pendiente', 'Responder DM de la peluquería');
  ag('pendiente', 'Renovar dominio de prueba');
  ag('pendiente', 'Ordenar carpeta de fotos de Artlist', { hecho: true, hecho_en: new Date().toISOString() });
  ag('pendiente', 'Comprar adaptador HDMI');
  db.tareas = []; db.feed = [];
  const haceDias = (d, hora = 11) => { const x = new Date(); x.setDate(x.getDate() - d); x.setHours(hora, 0, 0, 0); return x.toISOString(); };
  const diaSemana = (new Date().getDay() + 6) % 7; // 0 = lunes
  const enSemana = (d) => (Math.min(d, diaSemana) === 0 ? new Date(Date.now() - 30 * 60000).toISOString() : haceDias(Math.min(d, diaSemana)));
  const tarea = (titulo, importancia, asignada_a, extra = {}) => {
    const t = { id: uid(), cliente_id: c2.id, titulo, detalle: null, importancia, asignada_a, vence: null, estado: 'pendiente', completada_por: null, completada_en: null, creado_por: LU, creado_en: haceDias(9), ...extra };
    db.tareas.push(t);
    db.feed.push({ id: uid(), cliente_id: c2.id, tipo: 'tarea_creada', autor: LU, otro: asignada_a, tarea_id: t.id, texto: titulo, puntos: importancia, creado_en: t.creado_en });
    if (t.estado === 'hecha') db.feed.push({ id: uid(), cliente_id: c2.id, tipo: 'tarea_hecha', autor: t.completada_por, tarea_id: t.id, texto: titulo, puntos: importancia, creado_en: t.completada_en });
    return t;
  };
  const hecha = (quien, cuando) => ({ estado: 'hecha', completada_por: quien, completada_en: cuando });
  tarea('Relevar los procesos del estudio', 3, 'demo-juan', hecha('demo-juan', enSemana(3)));
  tarea('Armar el formulario de alta de clientes', 2, 'demo-juan', hecha('demo-juan', enSemana(2)));
  tarea('Probar el bot de turnos con 5 casos', 1, 'demo-juan', hecha('demo-juan', enSemana(1)));
  tarea('Mandar la propuesta final', 5, LU, hecha(LU, enSemana(2)));
  tarea('Llamada de seguimiento con Pablo', 2, LU, hecha(LU, enSemana(0)));
  tarea('Conectar el bot con WhatsApp Business', 3, 'demo-juan', hecha('demo-juan', haceDias(diaSemana + 3)));
  tarea('Cargar las preguntas frecuentes al bot', 2, 'demo-juan', { vence: new Date(Date.now() + 2 * 864e5).toISOString().slice(0, 10) });
  tarea('Preparar la factura de la seña', 1, LU, { vence: new Date(Date.now() - 864e5).toISOString().slice(0, 10) });
  tarea('Definir colores del panel del estudio', 3, null);
  db.feed.push({ id: uid(), cliente_id: c2.id, tipo: 'integrante_entro', autor: LU, otro: 'demo-juan', creado_en: haceDias(10) });
  // Red de prueba: Juan es amigo, Marta te mandó solicitud, a Sofía le mandaste vos, Tomás es un extraño.
  db.amistades = [
    { id: uid(), de: LU, para: 'demo-juan', estado: 'aceptada', creado_en: haceDias(20) },
    { id: uid(), de: 'demo-marta', para: LU, estado: 'pendiente', creado_en: haceDias(1) },
    { id: uid(), de: LU, para: 'demo-sofi', estado: 'pendiente', creado_en: haceDias(2) },
  ];
  db.mensajes = [
    { id: uid(), de: LU, para: 'demo-juan', texto: '¿Pudiste llamar a Pablo del estudio?', creado_en: haceDias(1, 10), leido_en: haceDias(1, 10) },
    { id: uid(), de: 'demo-juan', para: LU, texto: 'Sí, le encantó la propuesta. Mañana manda la seña.', creado_en: haceDias(1, 12), leido_en: haceDias(1, 13) },
    { id: uid(), de: 'demo-juan', para: LU, texto: 'Te dejé una tarea nueva en el compartido 👀', creado_en: new Date(Date.now() - 20 * 60000).toISOString(), leido_en: null },
  ];
  let oyenteRed = null;
  let oyenteTareas = null;
  let iaUsados = 0;
  const amigosDemo = (a, b) => db.amistades.some((x) => x.estado === 'aceptada' && ((x.de === a && x.para === b) || (x.de === b && x.para === a)));
  const alFeed = (cid, fila) => { if (db.clientes.find((c) => c.id === cid)?.tipo === 'compartido') db.feed.push({ id: uid(), cliente_id: cid, creado_en: new Date().toISOString(), ...fila }); };
  const integrantes = (cid) => db.miembros.filter((m) => m.cliente_id === cid);
  const puedeVer = (c) => !!c && (yo.rol === 'admin' || c.dueno_id === yo.id || (c.tipo === 'compartido' && integrantes(c.id).some((m) => m.usuario_id === yo.id)));
  const puedeVerId = (cid) => puedeVer(db.clientes.find((c) => c.id === cid));
  const conIds = (c) => ({ ...c, miembros_ids: integrantes(c.id).map((m) => m.usuario_id) });
  const sinPermiso = () => Promise.reject(new Error('No tenés permiso para hacer esto.'));
  const a1 = { id: uid(), cliente_id: c1.id, concepto: 'Web institucional', tipo: 'proyecto', monto: 900000, moneda: 'ARS', fecha: f(Math.max(1, hoy.getMonth()), 5), estado: 'vigente', condiciones: '50% de seña, 50% contra entrega' };
  const a2 = { id: uid(), cliente_id: c3.id, concepto: 'Manejo de redes', tipo: 'mensual', monto: 250, moneda: 'USD', fecha: f(1, 10), estado: 'vigente', condiciones: 'Se cobra del 1 al 10 de cada mes' };
  db.acuerdos.push(a1, a2);
  db.historial.push({ id: uid(), cliente_id: c1.id, fecha: f(hoy.getMonth() + 1, 1), texto: 'Cobramos la seña y arrancamos el diseño.', creado_en: new Date().toISOString() });
  const mov = (fecha, tipo, categoria, monto, moneda, extra = {}) => db.movimientos.push({ id: uid(), fecha, tipo, categoria, monto, moneda, descripcion: categoria, frecuencia: 'unico', fecha_fin: null, creado_por: 'demo-otro', dueno_id: 'demo-luciano', creado_en: new Date().toISOString(), ...extra });
  mov(f(Math.max(1, hoy.getMonth()), 6), 'ingreso', 'Seña', 450000, 'ARS', { descripcion: 'Seña web La Espiga', cliente_id: c1.id, acuerdo_id: a1.id });
  mov(f(1, 3), 'gasto', 'Otro', 25000, 'ARS', { descripcion: 'Artlist Pro', frecuencia: 'mensual' });
  mov(f(1, 5), 'gasto', 'Hosting', 8000, 'ARS', { descripcion: 'Hosting web clientes', frecuencia: 'mensual' });
  mov(f(3, 1), 'gasto', 'Herramienta IA', 20, 'USD', { descripcion: 'Claude Pro', frecuencia: 'mensual' });
  mov(f(2, 15), 'gasto', 'Dominios', 18000, 'ARS', { descripcion: 'Dominio vectyo.com', frecuencia: 'anual' });
  mov(f(1, 10), 'gasto', 'Base de datos', 9000, 'ARS', { descripcion: 'Base de datos vieja', frecuencia: 'mensual', fecha_fin: f(6, 30) });
  mov(f(1, 9), 'ingreso', 'Abono mensual', 250, 'USD', { descripcion: 'Redes Gimnasio Pulso', frecuencia: 'mensual', cliente_id: c3.id, acuerdo_id: a2.id });
  for (let m = 1; m <= hoy.getMonth() + 1; m++) {
    if (m % 2) mov(f(m, 14), 'gasto', 'Publicidad', 30000 + m * 2000, 'ARS', { descripcion: 'Anuncios Instagram' });
    if (m % 3 === 0) mov(f(m, 20), 'gasto', 'Otro', 12000, 'ARS', { descripcion: 'Café con cliente' });
    mov(f(m, 8), 'ingreso', 'Pago de proyecto', 200000 + m * 35000, 'ARS', { descripcion: 'Proyecto web' });
  }

  const espera = (x) => new Promise((r) => setTimeout(() => r(structuredClone(x)), 120));
  const log = (tabla, accion, fila) => db.auditoria.unshift({ id: db.auditoria.length + 1, cuando: new Date().toISOString(), quien: yo.id, quien_nombre: yo.nombre, tabla, accion, registro_id: fila?.id, detalle: fila || null });
  function guardar(tabla, fila) {
    if (fila.id) {
      const i = db[tabla].findIndex((x) => x.id === fila.id);
      db[tabla][i] = { ...db[tabla][i], ...fila };
      log(tabla, 'update', db[tabla][i]);
      return espera(db[tabla][i]);
    }
    const nueva = { ...fila, id: uid(), creado_por: yo.id, dueno_id: yo.id, creado_en: new Date().toISOString() };
    db[tabla].push(nueva);
    log(tabla, 'insert', nueva);
    return espera(nueva);
  }
  function borrar(tabla, id) {
    const fila = db[tabla].find((x) => x.id === id);
    const cli = tabla === 'clientes' ? fila : db.clientes.find((c) => c.id === fila?.cliente_id);
    const dueno = tabla === 'movimientos' ? fila?.dueno_id === yo.id : cli?.dueno_id === yo.id;
    if (yo.rol !== 'admin' && !dueno) return sinPermiso();
    db[tabla] = db[tabla].filter((x) => x.id !== id);
    log(tabla, 'delete', fila);
    return espera(null);
  }
  const movVisibles = () => db.movimientos.filter((m) => yo.rol === 'admin' || m.dueno_id === yo.id || (m.cliente_id && puedeVerId(m.cliente_id)));

  return {
    async sesion() { return logueado ? { user: { id: yo.id } } : null; },
    async iniciarSesion(email, pass) { if (!email || !pass) throw new Error('Mail o contraseña incorrectos.'); logueado = true; },
    async registrarse(nombre, email, pass) { if (!nombre || !email || !pass) throw new Error('Completá los campos obligatorios.'); yo.nombre = nombre; return { necesitaConfirmar: true }; },
    async entrarCon() { logueado = true; nivel = 'aal1'; sessionStorage.setItem('demo-social', '1'); },
    async completarRetorno() {},
    async entrarConGoogle() { logueado = true; nivel = 'aal1'; sessionStorage.setItem('demo-social', '1'); },
    async enviarSms(tel) { if (!/^\+\d{8,15}$/.test(tel)) throw new Error('Revisá el número.'); },
    async verificarSms(_t, code) { if (!/^\d{6}$/.test(code)) throw new Error('El código no es válido o venció.'); logueado = true; sessionStorage.setItem('demo-social', '1'); },
    async entroConClave() { return !sessionStorage.getItem('demo-social'); },
    async estadoMfa() { return { nivel, factor: sessionStorage.getItem('demo-mfa') ? { id: 'f1' } : null }; },
    async inscribirMfa() { return { factorId: 'f1', qr: 'favicon.svg', secreto: 'DEMO-SECRETO-2FA' }; },
    async verificarMfa(_f, code) { if (!/^\d{6}$/.test(code)) throw new Error('El código no es válido o venció. Probá con el que aparece ahora en la app.'); sessionStorage.setItem('demo-mfa', '1'); nivel = 'aal2'; },
    async cerrarSesion() { logueado = false; nivel = 'aal1'; sessionStorage.removeItem('demo-social'); },
    alCambiarSesion() {},
    async perfil() { return nivel === 'aal2' || sessionStorage.getItem('demo-social') ? yo : null; },
    async registrarIngreso() { log('sesion', 'ingreso', null); },
    async guardarPerfil(campos) {
      if (campos.usuario != null) {
        campos.usuario = String(campos.usuario).trim().replace(/^@/, '').toLowerCase() || null;
        if (campos.usuario && !/^[a-z0-9._]{3,30}$/.test(campos.usuario)) throw new Error('El @usuario va de 3 a 30 caracteres: letras minúsculas, números, punto o guion bajo.');
        if (campos.usuario === 'tomado') throw new Error('Ese @usuario ya lo usa otra persona. Probá con otro.');
      }
      Object.assign(yo, campos);
      log('perfiles', 'update', yo);
      return espera(yo);
    },
    async subirImagenPerfil(_p, tipo, archivo) { const p = uid(); fotos.set(p, URL.createObjectURL(archivo)); return this.guardarPerfil({ [{ banner: 'banner_path', fondo: 'fondo_path' }[tipo] || 'foto_path']: p }); },
    urlImagenPerfil: async (p) => fotos.get(p) || null,

    listarClientes: () => espera(db.clientes.filter(puedeVer).map(conIds).sort((a, b) => a.nombre.localeCompare(b.nombre))),
    obtenerCliente: (id) => { const c = db.clientes.find((x) => x.id === id); return espera(puedeVer(c) ? conIds(c) : null); },
    async guardarCliente(c) {
      const { miembros_ids, ...fila } = c;
      const antes = fila.id && db.clientes.find((x) => x.id === fila.id);
      if (antes && !puedeVer(antes)) return sinPermiso();
      if (antes && fila.tipo && fila.tipo !== antes.tipo && antes.dueno_id !== yo.id && yo.rol !== 'admin') return sinPermiso();
      if (antes) delete fila.dueno_id; else fila.tipo ||= 'personal';
      const r = await guardar('clientes', fila);
      if (r.tipo === 'compartido' && !integrantes(r.id).some((m) => m.usuario_id === r.dueno_id)) db.miembros.push({ cliente_id: r.id, usuario_id: r.dueno_id, rol: 'dueno', creado_en: new Date().toISOString() });
      if (r.tipo === 'personal') db.miembros = db.miembros.filter((m) => m.cliente_id !== r.id || m.usuario_id === r.dueno_id);
      return conIds(r);
    },
    borrarCliente: (c) => borrar('clientes', c.id),
    async listarIntegrantes(cid) {
      const todos = [yo, ...otrosPerfiles()];
      return espera(integrantes(cid).map((m) => ({ ...(todos.find((p) => p.id === m.usuario_id) || { nombre: 'Cuenta' }), ...m })));
    },
    async agregarIntegrante(cid, buscado) {
      const c = db.clientes.find((x) => x.id === cid);
      if (c?.dueno_id !== yo.id && yo.rol !== 'admin') throw new Error('No tenés permiso para hacer esto.');
      if (c.tipo !== 'compartido') throw new Error('Primero convertí el cliente en compartido.');
      const b = String(buscado || '').trim().toLowerCase();
      if (!b) throw new Error('Escribí el @usuario o el mail.');
      const p = otrosPerfiles().find((x) => (b.indexOf('@') > 0 ? x.email === b : x.usuario === b.replace(/^@/, '')));
      if (!p) throw new Error('No encontramos ninguna cuenta con ese @usuario o mail.');
      if (yo.rol !== 'admin' && !amigosDemo(yo.id, p.id)) throw new Error('Solo podés sumar a tus amigos de la Red. Pedile su código de amigo primero.');
      if (integrantes(cid).some((m) => m.usuario_id === p.id)) throw new Error('Esa persona ya es integrante.');
      db.miembros.push({ cliente_id: cid, usuario_id: p.id, rol: 'integrante', creado_en: new Date().toISOString() });
      alFeed(cid, { tipo: 'integrante_entro', autor: yo.id, otro: p.id });
      return espera({ id: p.id, nombre: p.nombre, usuario: p.usuario });
    },
    async quitarIntegrante(cid, usuarioId) {
      const c = db.clientes.find((x) => x.id === cid);
      const m = integrantes(cid).find((x) => x.usuario_id === usuarioId);
      if (!m || m.rol === 'dueno' || !(usuarioId === yo.id || c.dueno_id === yo.id || yo.rol === 'admin')) return sinPermiso();
      db.miembros = db.miembros.filter((x) => x !== m);
      for (const t of db.tareas) if (t.cliente_id === cid && t.asignada_a === usuarioId && t.estado === 'pendiente') t.asignada_a = null;
      alFeed(cid, { tipo: 'integrante_salio', autor: yo.id, otro: usuarioId });
      return espera(null);
    },
    listarTareas: (cid) => espera(puedeVerId(cid) ? db.tareas.filter((t) => t.cliente_id === cid) : []),
    listarMisTareas: () => espera(db.tareas.filter((t) => t.asignada_a === yo.id && t.estado === 'pendiente' && puedeVerId(t.cliente_id))
      .map((t) => ({ ...t, clientes: { nombre: db.clientes.find((c) => c.id === t.cliente_id)?.nombre } }))),
    async guardarTarea(t) {
      const c = db.clientes.find((x) => x.id === (t.cliente_id || db.tareas.find((y) => y.id === t.id)?.cliente_id));
      if (!puedeVer(c)) return sinPermiso();
      if (c.tipo !== 'compartido') throw new Error('Las tareas son para clientes compartidos.');
      if (t.asignada_a && !integrantes(c.id).some((m) => m.usuario_id === t.asignada_a)) throw new Error('Solo se puede asignar a integrantes del cliente.');
      if (t.id) {
        const v = db.tareas.find((x) => x.id === t.id);
        const fila = v.estado === 'hecha' ? { ...t, importancia: v.importancia, asignada_a: v.asignada_a } : t;
        if (v.estado === 'pendiente' && fila.asignada_a && fila.asignada_a !== v.asignada_a) alFeed(c.id, { tipo: 'tarea_asignada', autor: yo.id, otro: fila.asignada_a, tarea_id: v.id, texto: fila.titulo || v.titulo, puntos: v.importancia });
        Object.assign(v, fila);
        return espera(v);
      }
      const nueva = { detalle: null, vence: null, asignada_a: null, ...t, id: uid(), estado: 'pendiente', completada_por: null, completada_en: null, creado_por: yo.id, creado_en: new Date().toISOString() };
      db.tareas.push(nueva);
      alFeed(c.id, { tipo: 'tarea_creada', autor: yo.id, otro: nueva.asignada_a, tarea_id: nueva.id, texto: nueva.titulo, puntos: nueva.importancia });
      return espera(nueva);
    },
    async completarTarea(id) {
      const t = db.tareas.find((x) => x.id === id);
      if (t.asignada_a && t.asignada_a !== yo.id) throw new Error('Esta tarea está asignada a otra persona: la tiene que completar ella.');
      Object.assign(t, { estado: 'hecha', completada_por: yo.id, completada_en: new Date().toISOString() });
      alFeed(t.cliente_id, { tipo: 'tarea_hecha', autor: yo.id, tarea_id: id, texto: t.titulo, puntos: t.importancia });
      return espera(t);
    },
    async reabrirTarea(id) {
      const t = db.tareas.find((x) => x.id === id);
      const c = db.clientes.find((x) => x.id === t.cliente_id);
      if (t.completada_por !== yo.id && c.dueno_id !== yo.id && yo.rol !== 'admin') throw new Error('Solo quien la completó o el dueño del cliente pueden reabrirla.');
      alFeed(t.cliente_id, { tipo: 'tarea_reabierta', autor: yo.id, otro: t.completada_por, tarea_id: id, texto: t.titulo, puntos: t.importancia });
      Object.assign(t, { estado: 'pendiente', completada_por: null, completada_en: null });
      return espera(t);
    },
    async borrarTarea(id) {
      const t = db.tareas.find((x) => x.id === id);
      const c = db.clientes.find((x) => x.id === t.cliente_id);
      if (!((t.creado_por === yo.id && t.estado === 'pendiente') || c.dueno_id === yo.id || yo.rol === 'admin')) return sinPermiso();
      db.tareas = db.tareas.filter((x) => x !== t);
      return espera(null);
    },
    listarRed: () => espera([yo, ...otrosPerfiles()].map((p) => ({ ...p, edad: p.id === yo.id ? null : p.edad, email: undefined, codigo: undefined })).sort((a, b) => a.nombre.localeCompare(b.nombre))),
    async miCodigoAmigo() { const p = perfilesDemo.find((x) => x.id === yo.id); return p ? p.codigo : (yo.codigo ||= 'VYTO-4DMZ'); },
    async renovarCodigoAmigo() { const c = 'NEW' + Math.floor(Math.random() * 9) + '-QZ7P'; const p = perfilesDemo.find((x) => x.id === yo.id); if (p) p.codigo = c; else yo.codigo = c; return c; },
    async perfilPorCodigo(cod) {
      const p = perfilesDemo.find((x) => x.codigo === String(cod || '').trim().toUpperCase());
      if (!p) throw new Error('Ese código de amigo no existe. Revisalo o pedile uno nuevo.');
      return { id: p.id, nombre: p.nombre, usuario: p.usuario, foto_path: p.foto_path, descripcion: p.descripcion };
    },
    async enviarSolicitud(cod) {
      const p = await this.perfilPorCodigo(cod);
      if (p.id === yo.id) throw new Error('Ese es tu propio código.');
      const ya = db.amistades.find((x) => (x.de === yo.id && x.para === p.id) || (x.de === p.id && x.para === yo.id));
      if (ya?.estado === 'aceptada') throw new Error('Ya son amigos.');
      if (ya && ya.de === yo.id) throw new Error('Ya le mandaste una solicitud. Falta que la acepte.');
      if (ya) { ya.estado = 'aceptada'; return 'aceptada'; }
      db.amistades.push({ id: uid(), de: yo.id, para: p.id, estado: 'pendiente', creado_en: new Date().toISOString() });
      return 'enviada';
    },
    async responderSolicitud(sid, aceptar) {
      const a = db.amistades.find((x) => x.id === sid && x.para === yo.id && x.estado === 'pendiente');
      if (!a) throw new Error('Esa solicitud ya no está.');
      if (aceptar) a.estado = 'aceptada'; else db.amistades = db.amistades.filter((x) => x !== a);
    },
    listarAmistades: () => espera(db.amistades.filter((x) => x.de === yo.id || x.para === yo.id)),
    async eliminarAmistad(id) { db.amistades = db.amistades.filter((x) => !(x.id === id && (x.de === yo.id || x.para === yo.id))); },
    listarMensajes: (otro) => espera(db.mensajes.filter((m) => (m.de === yo.id && m.para === otro) || (m.de === otro && m.para === yo.id)).sort((a, b) => a.creado_en.localeCompare(b.creado_en))),
    resumenMensajes: () => espera(db.mensajes.filter((m) => m.de === yo.id || m.para === yo.id).sort((a, b) => b.creado_en.localeCompare(a.creado_en))),
    async enviarMensaje(para, texto, gif = null) {
      if (!amigosDemo(yo.id, para)) throw new Error('No tenés permiso para hacer esto.');
      const m = { id: uid(), de: yo.id, para, texto: (texto || '').trim() || null, gif, creado_en: new Date().toISOString(), leido_en: null };
      db.mensajes.push(m);
      // En el demo, el amigo contesta solo a los 2 segundos (para probar el tiempo real).
      setTimeout(() => {
        const r = gif ? { id: uid(), de: para, para: yo.id, texto: null, gif: 'vy:jaja', creado_en: new Date().toISOString(), leido_en: null }
          : { id: uid(), de: para, para: yo.id, texto: '¡Dale! Lo veo y te aviso 👍', gif: null, creado_en: new Date().toISOString(), leido_en: null };
        db.mensajes.push(r);
        oyenteRed?.({ tipo: 'mensaje', fila: structuredClone(r) });
      }, 2000);
      return espera(m);
    },
    async marcarLeidos(otro) { for (const m of db.mensajes) if (m.para === yo.id && m.de === otro && !m.leido_en) m.leido_en = new Date().toISOString(); },
    async contarAvisosRed() {
      return { mensajes: db.mensajes.filter((m) => m.para === yo.id && !m.leido_en).length, solicitudes: db.amistades.filter((x) => x.para === yo.id && x.estado === 'pendiente').length };
    },
    async escucharRed(fn) { oyenteRed = fn; return () => { oyenteRed = null; }; },
    // IA de prueba: respuestas armadas, sin llamar a nadie.
    async ia(accion, d) {
      await new Promise((r) => setTimeout(r, 1200));
      iaUsados++;
      if (accion === 'redactar') {
        const c = db.clientes.find((x) => x.id === d.cliente_id);
        const n = (c?.contacto || 'che').split(' ')[0];
        return { restantes: 20 - iaUsados, resultado: {
          versiones: [
            { titulo: 'Corto y directo', texto: `Hola ${n}! ${d.pedido.replace(/\.$/, '')}. Cualquier cosa avisame 👍` },
            { titulo: 'Más cálido', texto: `Hola ${n}, ¿cómo va? Te escribo porque ${d.pedido.charAt(0).toLowerCase() + d.pedido.slice(1).replace(/\.$/, '')}. Si te queda más cómodo lo charlamos por audio. ¡Abrazo!` },
          ],
          consejo: c?.horarios ? `Según la ficha, conviene escribirle: ${c.horarios}.` : '',
        } };
      }
      const t = String(d.texto || '').toLowerCase();
      const num = Number((t.match(/[\d.,]+/) || ['0'])[0].replace(/\./g, '').replace(',', '.')) * (/lucas|\bk\b/.test(t) ? 1000 : 1);
      return { restantes: 20 - iaUsados, resultado: {
        tipo: /cobr|seña|pag[oó] el cliente/.test(t) ? 'ingreso' : 'gasto',
        descripcion: d.imagen ? 'Ticket (demo)' : (t.includes('artlist') ? 'Artlist Pro' : 'Gasto (demo)'),
        monto: d.imagen ? 18500 : (num || null), moneda: /usd|d[oó]lar|u\$s/.test(t) ? 'USD' : 'ARS',
        categoria: t.includes('artlist') ? 'Otro' : /claude|ia\b|chatgpt/.test(t) ? 'Herramienta IA' : 'Otro',
        frecuencia: /mensual|por mes|todos los meses/.test(t) ? 'mensual' : /anual|por año/.test(t) ? 'anual' : 'unico',
        fecha: null, medio_pago: null, dudas: d.imagen ? 'Es el modo demo: no se leyó la foto de verdad.' : '',
      } };
    },
    async iaMiUso() { return { usados: iaUsados, limite: 20, restantes: 20 - iaUsados }; },
    listarAgenda: ({ desde, hasta }) => espera(db.agenda.filter((x) => x.dueno_id === yo.id && x.tipo === 'evento' && x.fecha >= desde && x.fecha <= hasta)
      .sort((p, q) => (p.fecha + (p.hora || '')).localeCompare(q.fecha + (q.hora || '')))),
    listarChecklist: () => espera(db.agenda.filter((x) => x.dueno_id === yo.id && x.tipo === 'pendiente' && !esDelPlan(x))
      .sort((p, q) => (p.hecho - q.hecho) || q.creado_en.localeCompare(p.creado_en))),
    listarPlanHechas: (plan) => espera(db.agenda.filter((x) => x.dueno_id === yo.id && String(x.nota || '').startsWith(`plan:${plan}:`))
      .map((x) => x.nota.slice(`plan:${plan}:`.length))),
    marcarPlan(plan, tarea, titulo, hecho) {
      const nota = `plan:${plan}:${tarea}`;
      db.agenda = db.agenda.filter((x) => !(x.dueno_id === yo.id && x.nota === nota));
      if (hecho) db.agenda.push({ id: uid(), dueno_id: yo.id, tipo: 'pendiente', titulo, nota, hecho: true, hora: null, fecha: null, creado_en: new Date().toISOString() });
      return espera(null);
    },
    guardarAgenda(x) {
      if (x.id) { const i = db.agenda.findIndex((y) => y.id === x.id && y.dueno_id === yo.id); if (i < 0) return sinPermiso(); db.agenda[i] = { ...db.agenda[i], ...x, hecho_en: x.hecho ? new Date().toISOString() : null }; return espera(db.agenda[i]); }
      const n = { tipo: 'evento', hora: null, nota: null, hecho: false, ...x, id: uid(), dueno_id: yo.id, creado_en: new Date().toISOString() };
      db.agenda.push(n); return espera(n);
    },
    borrarAgenda(id) { db.agenda = db.agenda.filter((x) => !(x.id === id && x.dueno_id === yo.id)); return espera(null); },
    borrarChecklistHechos() { db.agenda = db.agenda.filter((x) => !(x.dueno_id === yo.id && x.tipo === 'pendiente' && x.hecho && !esDelPlan(x))); return espera(null); },

    // Pipeline (demo): mismas reglas que el SQL 31.
    pipelineListar() {
      if (!['admin', 'equipo'].includes(yo.rol)) return espera([]);
      const nom = (id) => perfilesDemo.find((x) => x.id === id)?.nombre || null;
      return espera(db.clientes.filter((c) => c.en_pipeline).map((c) => ({
        id: c.id, nombre: c.nombre, contacto: c.contacto || null, rubro: c.rubro || null, ciudad: c.ciudad || null, whatsapp: c.whatsapp || null,
        instagram: c.instagram || null, web: c.web || null, origen: c.origen || null, servicios: c.servicios || [], etapa: c.etapa || 'consulta',
        responsable: c.responsable || null, proxima_accion: c.proxima_accion || null, fecha_proxima_accion: c.fecha_proxima_accion || null,
        creado_en: c.creado_en || null, pipeline_en: c.pipeline_en || null, pipeline_nombre: nom(c.pipeline_por), pedido: c.pedido || null }))
        .sort((a, b) => String(a.fecha_proxima_accion || '9').localeCompare(String(b.fecha_proxima_accion || '9')) || a.nombre.localeCompare(b.nombre)));
    },
    pipelineGuardar(p) {
      if (!['admin', 'equipo'].includes(yo.rol)) return sinPermiso();
      const CAMPOS = ['pedido', 'nombre', 'contacto', 'rubro', 'ciudad', 'whatsapp', 'instagram', 'web', 'origen', 'servicios', 'etapa', 'responsable', 'proxima_accion', 'fecha_proxima_accion'];
      const cambios = Object.fromEntries(Object.entries(p).filter(([k]) => CAMPOS.includes(k)));
      const ahora = new Date().toISOString();
      if (!p.id) {
        const nom = String(p.nombre || '').trim();
        if (!nom) return Promise.reject(new Error('Falta el nombre del negocio.'));
        if (db.clientes.some((c) => c.en_pipeline && c.nombre.toLowerCase() === nom.toLowerCase())) return Promise.reject(new Error(nom + ' ya está en el pipeline.'));
        const n = { servicios: [], etapa: 'consulta', ...cambios, nombre: nom, responsable: cambios.responsable || yo.nombre, id: uid(), tipo: 'personal', dueno_id: LU,
          en_pipeline: true, pipeline_por: yo.id, pipeline_en: ahora, creado_en: ahora };
        db.clientes.push(n);
        db.historial.push({ id: uid(), cliente_id: n.id, fecha: ahora.slice(0, 10), texto: yo.nombre + ' lo cargó en el pipeline.', creado_por: yo.id, creado_en: ahora });
        return espera(n.id);
      }
      const c = db.clientes.find((x) => x.id === p.id && x.en_pipeline);
      if (!c) return Promise.reject(new Error('Ese contacto no está en el pipeline.'));
      const vieja = c.etapa;
      Object.assign(c, cambios, { pipeline_por: yo.id, pipeline_en: ahora });
      if (c.etapa !== vieja) db.historial.push({ id: uid(), cliente_id: c.id, fecha: ahora.slice(0, 10), texto: `${yo.nombre} lo pasó de ${vieja} a ${c.etapa} en el pipeline.`, creado_por: yo.id, creado_en: ahora });
      return espera(c.id);
    },

    // Misiones (demo)
    misionPasos: (mid) => espera(db.mision_pasos.filter((x) => x.mision_id === mid)),
    marcarPasoMision(mid, pid, si) {
      db.mision_pasos = db.mision_pasos.filter((x) => !(x.mision_id === mid && x.paso_id === pid && x.usuario_id === yo.id));
      if (si) db.mision_pasos.push({ mision_id: mid, paso_id: pid, usuario_id: yo.id, hecho_en: new Date().toISOString() });
      return espera(null);
    },
    listarContactosMision: (mid) => espera(db.mision_contactos.filter((x) => x.mision_id === mid)),
    guardarContactoMision(c) {
      const ahora = new Date().toISOString();
      const fechas = (x) => {
        if (x.estado !== 'lista' && !x.hablado_en) x.hablado_en = ahora;
        if (!['lista', 'hablado'].includes(x.estado) && !x.respondio_en) x.respondio_en = ahora;
        if (x.estado === 'lista') { x.hablado_en = null; x.respondio_en = null; }
        x.actualizado_en = ahora; return x;
      };
      if (c.id) { const i = db.mision_contactos.findIndex((x) => x.id === c.id); db.mision_contactos[i] = fechas({ ...db.mision_contactos[i], ...c }); return espera(db.mision_contactos[i]); }
      const n = fechas({ pais: '', ciudad: '', rubro: '', canal: 'whatsapp', contacto: '', estado: 'lista', variante: '', notas: '', hablado_en: null, respondio_en: null, seguimiento_en: null, ...c, id: uid(), creado_por: yo.id, creado_en: ahora });
      db.mision_contactos.push(n); return espera(n);
    },
    borrarContactoMision(id) { db.mision_contactos = db.mision_contactos.filter((x) => x.id !== id); return espera(null); },
    leerCierreMision: (mid) => espera(db.mision_cierres.find((x) => x.mision_id === mid) || null),
    guardarCierreMision(c) {
      const n = { ...c, cerrado_por: yo.id, cerrado_nombre: yo.nombre, cerrado_en: new Date().toISOString() };
      db.mision_cierres = db.mision_cierres.filter((x) => x.mision_id !== c.mision_id).concat(n); return espera(n);
    },
    exportarMisiones: () => espera({ pasos: db.mision_pasos, contactos: db.mision_contactos, cierres: db.mision_cierres, resumen: [], equipo: [{ id: yo.id, nombre: yo.nombre, rol: 'admin' }] }),

    exportarTareas() {
      if (!db.tdes) this.listarTareasDesignadas();
      return espera({ tareas: db.tdes.map((t) => ({ ...t, tarea_destinatarios: db.tdest.filter((d) => d.tarea_id === t.id) })), mensajes: db.tmsj || [] });
    },

    // Tareas designadas (demo): Juan y Tomás hacen de equipo.
    globoPanel: () => espera(structuredClone(db.globo ||= {
      puntos: [['hecho', true, 'Instituto San Vicente (demo)', 'Juana Koslay', -33.283, -66.233], ['hecho', true, 'Reisim (demo)', 'Potrero de los Funes', -33.232, -66.226], ['negocio', true, 'Panadería La Espiga (demo)', 'San Luis', -33.302, -66.337], ['negocio', false, 'Mecánica Ruiz (demo)', 'Mendoza', -32.89, -68.845]]
        .map(([tipo, visible, nombre, ciudad, lat, lng], i) => ({ id: uid(), tipo, visible, nombre, ciudad, pais: 'Argentina', lat, lng, servicios: i ? [] : ['webs'], empresa_id: null, cliente_id: null })),
      software: [{ empresa_id: 'demo-e1', nombre: 'Barbería Sur (demo)', rubro: 'Barbería', plan: 'paga', ficha: 'aprobada', datos: { ciudad: 'Mendoza', lat: '-32.9', lng: '-68.85' }, en_globo: true },
        { empresa_id: 'demo-e2', nombre: 'Kiosco Sol (demo)', rubro: 'Kiosco', plan: 'en prueba', ficha: null, datos: null, en_globo: false }] })),
    guardarPunto(p) { const l = db.globo.puntos, v = l.find((x) => x.id === p.id); if (v) Object.assign(v, p); else l.unshift({ ...p, id: uid() }); return espera(v || l[0]); },
    borrarPunto(id) { db.globo.puntos = db.globo.puntos.filter((x) => x.id !== id); return espera(null); },
    landing: () => espera(JSON.parse(localStorage.getItem('vy-demo-landing') || '{}')),
    guardarLanding: (d) => { localStorage.setItem('vy-demo-landing', JSON.stringify(d)); return espera(null); },
    equipoParaTareas: () => espera(perfilesDemo.filter((x) => x.id !== yo.id && ['demo-juan', 'demo-tomas'].includes(x.id)).map(({ id, nombre, usuario, foto_path }) => ({ id, nombre, usuario, foto_path }))),
    listarTareasDesignadas() {
      if (!db.tdes) { // una tarea de ejemplo, designada por Luciano a Juan
        const ahora = Date.now(), t1 = uid();
        db.tdes = [{ id: t1, autor_id: LU, autor_nombre: 'Luciano Duca', titulo: 'Responder las consultas de Instagram de esta semana', descripcion: 'Son 6 DMs sin contestar. Usá la plantilla de primera respuesta.', vence: new Date(ahora + 2 * 864e5).toISOString().slice(0, 10), prioridad: 'alta', para_todos: false, cerrada: false, creado_en: new Date(ahora - 3 * 3600e3).toISOString(),
          enlaces: [{ url: 'https://www.instagram.com/vectyo/', titulo: 'Vectyo (@vectyo) · Instagram', descripcion: 'Webs, marketing, automatización e IA para negocios.', imagen: null, sitio: 'Instagram' }] }];
        db.tdest = [{ tarea_id: t1, usuario_id: 'demo-juan', nombre: 'Juan (demo)', estado: 'pendiente', terminado_en: null, visto_en: null }];
        db.tmsj = [{ id: uid(), tarea_id: t1, autor_id: LU, autor_nombre: 'Luciano Duca', texto: 'Juan, arrancá por las de la pizzería, que preguntaron precio.', creado_en: new Date(ahora - 2 * 3600e3).toISOString(), adjunto_path: null, adjunto_nombre: null, adjunto_tipo: null, adjunto_tamano: null }];
      }
      const vis = db.tdes.filter((t) => yo.rol === 'admin' || db.tdest.some((d) => d.tarea_id === t.id && d.usuario_id === yo.id));
      return espera(vis.map((t) => ({ ...t, tarea_destinatarios: db.tdest.filter((d) => d.tarea_id === t.id) }))
        .sort((x, y) => (x.cerrada - y.cerrada) || y.creado_en.localeCompare(x.creado_en)));
    },
    crearTareaDesignada(t, ids) {
      if (yo.rol !== 'admin') return sinPermiso();
      if (!ids.length) return Promise.reject(new Error('Elegí al menos una persona.'));
      if (!db.tdes) this.listarTareasDesignadas(); // arma los datos de ejemplo completos (si no, la bolsa del demo falla)
      const n = { prioridad: 'normal', para_todos: false, cerrada: false, descripcion: null, vence: null, enlaces: [], ...t, id: uid(), autor_id: yo.id, autor_nombre: yo.nombre, creado_en: new Date().toISOString() };
      db.tdes.push(n);
      ids.forEach((u) => db.tdest.push({ tarea_id: n.id, usuario_id: u, nombre: perfilesDemo.find((x) => x.id === u)?.nombre || '', estado: 'pendiente', terminado_en: null, visto_en: null }));
      return espera(n);
    },
    guardarTareaDesignada({ id, ...resto }) { const t = db.tdes.find((x) => x.id === id); Object.assign(t, resto); return espera(t); },
    // Bolsa de tareas (demo): una en cada columna, para ver el tablero armado.
    listarBolsa() {
      if (!['admin', 'equipo'].includes(yo.rol)) return espera([]);
      if (!db.tdes) this.listarTareasDesignadas();
      if (!db.bolsaLista) {
        db.bolsaLista = true;
        const hace = (h) => new Date(Date.now() - h * 3600e3).toISOString();
        const nueva = (titulo, puntos, extra = {}) => { const t = { id: uid(), autor_id: LU, autor_nombre: 'Luciano Duca', titulo, descripcion: null, vence: null, prioridad: 'normal', para_todos: true, cerrada: false, enlaces: [], modo: 'bolsa', puntos, creado_en: hace(30), ...extra }; db.tdes.push(t); return t; };
        const toma = (t, u, estado, extra = {}) => db.tdest.push({ tarea_id: t.id, usuario_id: u, nombre: perfilesDemo.find((x) => x.id === u)?.nombre || '', estado, terminado_en: estado === 'terminada' ? hace(2) : null, entregado_en: estado === 'en_revision' ? hace(1) : null, visto_en: hace(5), ...extra });
        fotos.set('demo/portada-estudio.jpg', 'fondos/ice-estudio.jpg');
        nueva('Diseñar 3 historias para Gimnasio Pulso', 2, { descripcion: 'Formato 1080x1920, paleta del cliente. Usá fotos de Artlist.', vence: enDias(3),
          foto_path: 'demo/portada-estudio.jpg', idea_de: 'demo-tomas', idea_de_nombre: 'Tomás Prueba (demo)',
          a_tener_en_cuenta: 'Nada de texto ciruela sobre azul.\nLogo oficial, siempre de un solo color.\nMandá las 3 juntas en un solo mensaje.' });
        nueva('Buscar 10 negocios de San Luis sin web', 1, { descripcion: 'Anotalos en el Sheet "Prospectos" con su Instagram.', idea_de: LU, idea_de_nombre: 'Luciano Duca' });
        nueva('Landing de prueba para el Estudio Ríos', 5, { prioridad: 'alta', vence: enDias(5), descripcion: 'Una página de una sola sección con el botón de WhatsApp.', a_tener_en_cuenta: 'Primero el celular.' });
        toma(nueva('Editar el reel de La Espiga', 3), 'demo-juan', 'en_curso');
        toma(nueva('Responder los comentarios del último post', 1), 'demo-tomas', 'cambios');
        db.tmsj.push({ id: uid(), tarea_id: db.tdes.at(-1).id, autor_id: LU, autor_nombre: 'Luciano Duca', texto: 'Faltan los de ayer a la noche. Sumalos y volvé a entregar.', creado_en: hace(3), adjunto_path: null, adjunto_nombre: null, adjunto_tipo: null, adjunto_tamano: null });
        toma(nueva('Armar el brief de la panadería', 2), 'demo-tomas', 'en_revision');
        toma(nueva('Subir las fotos del cliente al Drive', 1), 'demo-juan', 'terminada');
      }
      return espera(db.tdes.filter((t) => t.modo === 'bolsa').map((t) => ({ ...t, tarea_destinatarios: db.tdest.filter((d) => d.tarea_id === t.id) }))
        .sort((x, y) => y.creado_en.localeCompare(x.creado_en)));
    },
    crearTareaBolsa(t) {
      if (yo.rol !== 'admin') return sinPermiso();
      if (!db.tdes) this.listarTareasDesignadas();
      const n = { prioridad: 'normal', cerrada: false, descripcion: null, vence: null, enlaces: [], puntos: 1, ...t, modo: 'bolsa', para_todos: true, id: uid(), autor_id: yo.id, autor_nombre: yo.nombre, creado_en: new Date().toISOString() };
      db.tdes.push(n); oyenteTareas?.({ tipo: 'tarea', evento: 'INSERT', fila: structuredClone(n) }); return espera(n);
    },
    tomarTarea(id) {
      if (yo.rol !== 'equipo') return Promise.reject(new Error('Solo el equipo puede tomar tareas de Hagamos grande Vectyo.'));
      if (db.tdest.some((d) => d.tarea_id === id)) return Promise.reject(new Error('Alguien ya tomó esta tarea.'));
      db.tdest.push({ tarea_id: id, usuario_id: yo.id, nombre: yo.nombre, estado: 'en_curso', terminado_en: null, entregado_en: null, visto_en: new Date().toISOString() });
      return espera(null);
    },
    soltarTarea(id) {
      const i = db.tdest.findIndex((d) => d.tarea_id === id && d.usuario_id === yo.id && d.estado !== 'terminada');
      if (i < 0) return Promise.reject(new Error('No podés soltar esta tarea.'));
      db.tdest.splice(i, 1); return espera(null);
    },
    liberarTarea(id) { if (yo.rol !== 'admin') return sinPermiso(); db.tdest = db.tdest.filter((d) => d.tarea_id !== id); return espera(null); },
    // En el demo, a los 6 segundos Luciano "carga" una tarea nueva en la bolsa (para probar el aviso en vivo).
    escucharTareas(fn) {
      oyenteTareas = fn;
      const api = this;
      const reloj = yo.rol === 'equipo' ? setTimeout(() => {
        api.listarBolsa(); // arma los datos de ejemplo si todavía no están
        const n = { id: uid(), autor_id: LU, autor_nombre: 'Luciano Duca', titulo: 'Probar el formulario de contacto de la web', descripcion: 'Mandá 2 consultas de prueba y fijate que lleguen al mail.', vence: null, prioridad: 'normal', para_todos: true, cerrada: false, enlaces: [], modo: 'bolsa', puntos: 1, creado_en: new Date().toISOString() };
        db.tdes.push(n); oyenteTareas?.({ tipo: 'tarea', evento: 'INSERT', fila: structuredClone(n) });
      }, 6000) : null;
      return () => { clearTimeout(reloj); oyenteTareas = null; };
    },
    // Organigrama (demo): en el demo lo prueba la cuenta de Juan (?como=juan). Se guarda en memoria.
    // En el demo entran Juan (?como=juan, hace de Juan Manuel) y el admin.
    misAccesosExclusivos: () => espera(['demo-juan', LU].includes(yo.id) ? ['organigrama'] : []),
    leerOrganigrama: () => (['demo-juan', LU].includes(yo.id) ? espera(structuredClone(db.organigrama || { datos: null, version: 0 })) : sinPermiso()),
    guardarOrganigrama(dibujo, version) {
      if (!['demo-juan', LU].includes(yo.id)) return sinPermiso();
      if ((db.organigrama?.version || 0) !== version) return espera({ conflicto: true });
      db.organigrama = { datos: structuredClone(dibujo), version: version + 1, actualizado_en: new Date().toISOString(), actualizado_nombre: yo.nombre };
      return espera({ version: version + 1, actualizado_en: db.organigrama.actualizado_en, actualizado_nombre: yo.nombre });
    },
    registrarCambioOrganigrama(resumen) { (db.orgCambios ||= []).unshift({ autor_id: yo.id, autor_nombre: yo.nombre, resumen, creado_en: new Date().toISOString() }); return espera(null); },
    cambiosOrganigrama: () => espera((db.orgCambios || []).slice(0, 30)),
    escucharOrganigrama: () => () => {},
    vistaPreviaEnlace(url) {
      if (yo.rol !== 'admin') return sinPermiso();
      let u; try { u = new URL(url); } catch { return Promise.reject(new Error('Ese link no es válido.')); }
      const sitio = u.hostname.replace(/^www\./, '');
      return new Promise((ok) => setTimeout(() => ok({ url: u.href, titulo: `Página de ${sitio} (vista previa demo)`,
        descripcion: 'En el panel real acá aparece la descripción que trae la página, con su imagen.', imagen: null, sitio }), 500));
    },
    tareasCompletadas(usuarioId) {
      const quien = usuarioId || yo.id;
      if (quien !== yo.id && yo.rol !== 'admin') return sinPermiso();
      return espera((db.tdest || []).filter((d) => d.usuario_id === quien && d.estado === 'terminada')
        .map((d) => ({ ...db.tdes.find((t) => t.id === d.tarea_id), terminado_en: d.terminado_en }))
        .filter((t) => t.id).sort((a, b) => String(b.terminado_en).localeCompare(String(a.terminado_en))));
    },
    borrarTareaDesignada(id) { db.tdes = db.tdes.filter((x) => x.id !== id); db.tdest = db.tdest.filter((x) => x.tarea_id !== id); db.tmsj = (db.tmsj || []).filter((x) => x.tarea_id !== id); return espera(null); },
    cambiarEstadoTarea(tareaId, estado, usuarioId) {
      const d = (db.tdest || []).find((x) => x.tarea_id === tareaId && x.usuario_id === (usuarioId || yo.id));
      if (!d) return sinPermiso();
      d.estado = estado; d.terminado_en = estado === 'terminada' ? new Date().toISOString() : null; return espera(null);
    },
    marcarTareaVista(tareaId) { const d = (db.tdest || []).find((x) => x.tarea_id === tareaId && x.usuario_id === yo.id); if (d) d.visto_en = new Date().toISOString(); return espera(null); },
    mensajesDeTarea: (tareaId) => espera((db.tmsj || []).filter((m) => m.tarea_id === tareaId).sort((x, y) => x.creado_en.localeCompare(y.creado_en))),
    enviarMensajeTarea(tareaId, texto, archivo) {
      db.tmsj ||= [];
      const m = { id: uid(), tarea_id: tareaId, autor_id: yo.id, autor_nombre: yo.nombre, texto: texto || null, creado_en: new Date().toISOString(),
        adjunto_path: null, adjunto_nombre: null, adjunto_tipo: null, adjunto_tamano: null };
      if (archivo) { const p = uid(); fotos.set(p, URL.createObjectURL(archivo)); Object.assign(m, { adjunto_path: p, adjunto_nombre: archivo.name, adjunto_tipo: archivo.type, adjunto_tamano: archivo.size }); }
      db.tmsj.push(m); return espera(m);
    },
    urlAdjuntoTarea: async (p) => fotos.get(p) || null,
    subirFotoTarea(tareaId, archivo) { const p = `${tareaId}/portada-${uid().slice(0, 8)}.jpg`; fotos.set(p, URL.createObjectURL(archivo)); return espera(p); },
    borrarFotoTarea: () => espera(null),
    urlFotoTarea: async (p) => fotos.get(p) || null,
    rankingVectyo() {
      if (!db.tdes) this.listarBolsa();
      const suma = new Map();
      for (const d of db.tdest || []) {
        const t = db.tdes.find((x) => x.id === d.tarea_id);
        if (!t || t.modo !== 'bolsa' || d.estado !== 'terminada') continue;
        const p = [yo, ...perfilesDemo].find((x) => x.id === d.usuario_id) || {};
        const r = suma.get(d.usuario_id) || { usuario_id: d.usuario_id, nombre: p.nombre || d.nombre, usuario: p.usuario || null, foto_path: p.foto_path || null, puntos: 0, tareas: 0, ultima: d.terminado_en };
        r.puntos += t.puntos || 1; r.tareas += 1; suma.set(d.usuario_id, r);
      }
      return espera([...suma.values()].sort((a, b) => b.puntos - a.puntos));
    },
    listarGifs: () => espera(db.gifs || []),
    subirGif(archivo, nombre = '') {
      if (yo.rol !== 'admin') return sinPermiso();
      const ruta = uid() + '.gif'; fotos.set(ruta, URL.createObjectURL(archivo));
      const g = { id: uid(), ruta, nombre, creado_por: yo.id, creado_en: new Date().toISOString() };
      (db.gifs ||= []).unshift(g); return espera(g);
    },
    borrarGif(g) { db.gifs = (db.gifs || []).filter((x) => x.id !== g.id); return espera(null); },
    urlGif: (ruta) => fotos.get(ruta) || '',
    async subirImagenMapa(archivo) { const blob = await achicarImagen(archivo); const p = uid() + '.webp'; fotos.set(p, URL.createObjectURL(blob)); return espera(p); },
    urlImagenMapa: (ruta) => fotos.get(ruta) || '',

    // Portal de clientes (demo): ?rol=cliente se ve como el cliente del primer cliente cargado.
    portalDeCliente(cid) { db.portal ||= {}; return espera(db.portal[cid] || null); },
    guardarPortal(cid, campos) {
      db.portal ||= {};
      const previo = db.portal[cid] || { cliente_id: cid, estado_proyecto: 'sin-empezar', estado_nota: null };
      const c = { ...campos };
      if (yo.rol === 'cliente') { delete c.estado_proyecto; delete c.estado_nota; }
      db.portal[cid] = { ...previo, ...c, actualizado_en: new Date().toISOString() };
      return espera(db.portal[cid]);
    },
    chatDeCliente(cid) {
      if (!db.cchat) {
        const c0 = db.clientes[0];
        db.cchat = c0 ? [{ id: uid(), cliente_id: c0.id, autor_id: LU, autor_nombre: 'Luciano Duca', de_cliente: false, texto: '¡Bienvenido a tu panel de Vectyo! Completá "Mi empresa" y escribinos acá lo que necesites.', creado_en: new Date(Date.now() - 864e5).toISOString(), adjunto_path: null, adjunto_nombre: null, adjunto_tipo: null, adjunto_tamano: null }] : [];
      }
      return espera(db.cchat.filter((m) => m.cliente_id === cid).sort((x, y) => x.creado_en.localeCompare(y.creado_en)));
    },
    enviarChatCliente(cid, texto, archivo) {
      db.cchat ||= [];
      const m = { id: uid(), cliente_id: cid, autor_id: yo.id, autor_nombre: yo.nombre, de_cliente: yo.rol === 'cliente', texto: texto || null, creado_en: new Date().toISOString(),
        adjunto_path: null, adjunto_nombre: null, adjunto_tipo: null, adjunto_tamano: null };
      if (archivo) { const p = uid(); fotos.set(p, URL.createObjectURL(archivo)); Object.assign(m, { adjunto_path: p, adjunto_nombre: archivo.name, adjunto_tipo: archivo.type, adjunto_tamano: archivo.size }); }
      db.cchat.push(m); return espera(m);
    },
    urlAdjuntoPortal: async (p) => fotos.get(p) || null,
    crearInvitacionCliente: () => (yo.rol === 'admin' ? espera('demo' + Math.random().toString(16).slice(2, 14)) : sinPermiso()),
    canjearInvitacion: () => espera(db.clientes[0]?.id || null),
    accesosDeCliente(cid) { db.caccesos ||= []; return espera(db.caccesos.filter((x) => x.cliente_id === cid)); },
    quitarAccesoCliente(cid, u) { db.caccesos = (db.caccesos || []).filter((x) => !(x.cliente_id === cid && x.usuario_id === u)); return espera(null); },
    misEmpresas: () => espera(yo.rol === 'cliente' && db.clientes[0] ? [{ cliente_id: db.clientes[0].id, nombre: db.clientes[0].nombre }] : []),
    listarFeed: (cid) => espera(puedeVerId(cid) ? db.feed.filter((f) => f.cliente_id === cid).sort((a, b) => b.creado_en.localeCompare(a.creado_en)) : []),
    async subirFoto(c, archivo) { const p = uid(); fotos.set(p, URL.createObjectURL(archivo)); await guardar('clientes', { id: c.id, foto_path: p }); return p; },
    urlFoto: async (p) => fotos.get(p) || null,

    listarHistorial: (cid) => espera(db.historial.filter((h) => h.cliente_id === cid).sort((a, b) => b.fecha.localeCompare(a.fecha))),
    async guardarHistorial(h) { const r = await guardar('historial', h); if (!h.id) alFeed(h.cliente_id, { tipo: 'novedad', autor: yo.id, texto: h.texto.slice(0, 280) }); return r; },
    borrarHistorial: (id) => borrar('historial', id),
    listarAcuerdos: (cid) => espera(db.acuerdos.filter((a) => a.cliente_id === cid)),
    listarTodosAcuerdos: () => espera(db.acuerdos.filter((a) => puedeVerId(a.cliente_id))),
    guardarAcuerdo: (a) => guardar('acuerdos', a),
    borrarAcuerdo: (id) => borrar('acuerdos', id),
    listarMovimientos({ desde, hasta, clienteId } = {}) {
      return espera(movVisibles().filter((m) => (!desde || m.fecha >= desde) && (!hasta || m.fecha <= hasta) && (!clienteId || m.cliente_id === clienteId)).sort((a, b) => b.fecha.localeCompare(a.fecha)));
    },
    guardarMovimiento: (m) => guardar('movimientos', m),
    async guardarMovimientos(lista) { const r = []; for (const m of lista) r.push(await guardar('movimientos', m)); return r; },
    borrarMovimiento: (id) => borrar('movimientos', id),
    listarArchivos: (cid) => espera(db.archivos.filter((a) => a.cliente_id === cid)),
    async subirArchivo(cid, archivo) {
      if (archivo.type !== 'application/pdf') throw new Error('Solo se pueden subir archivos PDF.');
      const p = uid(); fotos.set(p, URL.createObjectURL(archivo));
      return guardar('archivos', { cliente_id: cid, nombre: archivo.name, path: p, tamano: archivo.size });
    },
    urlArchivo: async (p) => fotos.get(p),
    borrarArchivo: (a) => borrar('archivos', a.id),
    listarAuditoria: () => espera(db.auditoria),
    listarPerfiles: () => espera([yo, ...otrosPerfiles()]),
    cuentasConRol() {
      if (yo.rol !== 'admin') return sinPermiso();
      db.caccesos ||= [];
      const orden = { admin: 0, equipo: 1, cliente: 2, usuario: 3 };
      return espera(perfilesDemo.map((p) => ({ id: p.id, nombre: p.nombre, usuario: p.usuario, contacto: p.email || '—', rol: p.rol, aprobado: true,
        creada: new Date().toISOString(),
        empresas: db.caccesos.filter((a) => a.usuario_id === p.id).map((a) => ({ id: a.cliente_id, nombre: db.clientes.find((c) => c.id === a.cliente_id)?.nombre || '' })) }))
        .sort((a, b) => orden[a.rol] - orden[b.rol] || a.nombre.localeCompare(b.nombre)));
    },
    asignarRol(uidCuenta, nuevo, cid = null) {
      if (yo.rol !== 'admin') return sinPermiso();
      const p = perfilesDemo.find((x) => x.id === uidCuenta);
      if (!p) throw new Error('Esa cuenta no existe.');
      if (p.rol === 'admin') throw new Error('Al administrador no se le cambia el rol.');
      if (!['equipo', 'usuario', 'cliente'].includes(nuevo)) throw new Error('Ese rol no se puede asignar desde acá.');
      db.caccesos ||= [];
      if (nuevo === 'cliente') {
        if (!cid) throw new Error('Elegí la empresa del cliente.');
        if (!db.caccesos.some((a) => a.cliente_id === cid && a.usuario_id === p.id))
          db.caccesos.push({ cliente_id: cid, usuario_id: p.id, nombre: p.nombre, contacto: p.email, desde: new Date().toISOString() });
      } else db.caccesos = db.caccesos.filter((a) => a.usuario_id !== p.id);
      p.rol = nuevo;
      return espera(null);
    },
    async copia() { return { generado: new Date().toISOString(), ...structuredClone(db) }; },
  };
}

export const datos = MODO_DEMO ? crearDemo() : (configurado ? crearSupabase() : null); // demo solo en localhost
