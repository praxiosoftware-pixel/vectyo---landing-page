// Las secciones de cada panel. rol: a = administrativo (Renzo), e = empleado (las asesoras). movil = va en la barra de abajo del celular.
export const MODULOS = [
  { id: 'inicio', ico: 'pulso', nombre: 'Inicio', desc: 'Lo que hay que hacer hoy, de un vistazo.', grupo: '', rol: 'ae', movil: 1 },
  { id: 'bandeja', ico: 'chat', nombre: 'Bandeja', desc: 'WhatsApp, Instagram y Facebook en un lugar.', grupo: 'Comercial', rol: 'ae', movil: 1 },
  { id: 'asistente', ico: 'chispa', nombre: 'Asistente virtual', desc: 'Responde a toda hora y junta los datos del viaje.', grupo: 'Comercial', rol: 'a' },
  { id: 'ventas', ico: 'embudo', nombre: 'Ventas en curso', desc: 'Los que están por pagar: cotización, decisión y seña.', grupo: 'Comercial', rol: 'ae', movil: 1 },
  { id: 'clientes', ico: 'gente', nombre: 'Clientes', desc: 'Los que ya compraron: lo que pagaron y lo que deben.', grupo: 'Comercial', rol: 'ae', movil: 1 },
  { id: 'cotizador', ico: 'calc', nombre: 'Cotizador', desc: 'Una propuesta en minutos, lista para mandar.', grupo: 'Viajes', rol: 'ae' },
  { id: 'viajes', ico: 'maleta', nombre: 'Viajes', desc: 'Pasajeros, documentos y vouchers.', grupo: 'Viajes', rol: 'ae' },
  { id: 'cobros', ico: 'tarjeta', nombre: 'Cobros y cuotas', desc: 'Links de pago y recordatorios solos.', grupo: 'Viajes', rol: 'a' },
  { id: 'vidriera', ico: 'vidriera', nombre: 'Vidriera de salidas', desc: 'Las salidas que se ven en la web.', grupo: 'Viajes', rol: 'ae' },
  { id: 'redes', ico: 'mega', nombre: 'Redes', desc: 'Qué publicación trae consultas y ventas.', grupo: 'Marketing', rol: 'a' },
  { id: 'comentarios', ico: 'coment', nombre: 'Comentarios', desc: 'Cada «Info», una consulta.', grupo: 'Marketing', rol: 'a' },
  { id: 'finanzas', ico: 'caja', nombre: 'Finanzas', desc: 'Todos los movimientos, con filtros.', grupo: 'Empresa', rol: 'a' },
  { id: 'ajustes', ico: 'ajustes', nombre: 'Ajustes', desc: 'Equipo, accesos, mensajes y tu cuenta.', grupo: 'Empresa', rol: 'a' },
  { id: 'perfil', ico: 'persona', nombre: 'Mi perfil', desc: 'Tu foto, tu descripción y tus colores.', grupo: '', rol: 'e' },
];
export const modulosDe = rol => MODULOS.filter(m => m.rol.includes(rol === 'empleado' ? 'e' : 'a'));
