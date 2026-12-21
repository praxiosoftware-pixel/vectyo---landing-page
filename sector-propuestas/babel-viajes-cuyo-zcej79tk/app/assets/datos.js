// Datos del prototipo. Los únicos datos reales son los precios y salidas publicados por Babel San Luis
// (reel del 3/11/2026 y Turquía 2027) y el 4,8 con 55 reseñas en Google (12/12/2026). Todo lo demás es de ejemplo.
import * as S from './store.js';

const h = (a, b) => [a, b];
export const SUCS = ['San Luis', 'Mendoza'];

// ---------------------------------------------------------------- equipo
// Renzo es el dueño y usa el panel administrativo. Las asesoras usan el panel empleado (nombres de ejemplo).
const EQUIPO0 = [
  { id: 'renzo', nombre: 'Renzo', ini: 'R', color: 'n', rol: 'admin', suc: 'ambas', puesto: 'Dueño de Babel Viajes', desc: '', tema: 'azul', acceso: true },
  { id: 'camila', nombre: 'Camila S.', ini: 'CS', color: 'mg', rol: 'asesora', suc: 'San Luis', puesto: 'Asesora de viajes', desc: 'Brasil y Caribe. Te armo el viaje a tu medida.', tema: 'rosa', acceso: true, estado: 'ok',
    permisos: { margenes: false, ambas: false, vidriera: true, cobrar: true } },
  { id: 'florencia', nombre: 'Florencia M.', ini: 'FM', color: 'v', rol: 'asesora', suc: 'San Luis', puesto: 'Asesora de viajes', desc: 'Grupales y Europa.', tema: 'verde', acceso: true, estado: 'al',
    permisos: { margenes: false, ambas: false, vidriera: true, cobrar: true } },
  { id: 'julieta', nombre: 'Julieta P.', ini: 'JP', color: '', rol: 'asesora', suc: 'Mendoza', puesto: 'Asesora de viajes', desc: 'Lunas de miel y cruceros.', tema: 'celeste', acceso: true, estado: 'ok',
    permisos: { margenes: false, ambas: false, vidriera: false, cobrar: true } },
  { id: 'agustina', nombre: 'Agustina R.', ini: 'AR', color: 'o', rol: 'asesora', suc: 'Mendoza', puesto: 'Asesora de viajes', desc: 'Familias y escapadas.', tema: 'lila', acceso: true, estado: 'gr',
    permisos: { margenes: false, ambas: false, vidriera: false, cobrar: false } },
];
export function equipo() {
  const cambios = S.get('equipo', {}), extra = S.get('equipoNuevos', []);
  return [...EQUIPO0, ...extra].map(e => ({ ...e, ...(cambios[e.id] || {}), permisos: { ...(e.permisos || {}), ...((cambios[e.id] || {}).permisos || {}) } }));
}
export const persona = id => equipo().find(e => e.id === id);
export const asesoras = () => equipo().filter(e => e.rol === 'asesora');
export function guardarPerfil(id, cambios) {
  const todo = S.get('equipo', {}); todo[id] = { ...(todo[id] || {}), ...cambios };
  return S.set('equipo', todo);
}
export function sumarAsesora(e) { S.set('equipoNuevos', [...S.get('equipoNuevos', []), e]); }

// ---------------------------------------------------------------- temas
export const TEMAS = {
  azul: { n: 'Azul Babel', a: '#2340C8', b: '#4A66E8', fondo: ['#EEF1FA', '#C9D4FF', '#FFD9E7', '#DCE3FA', '#FFFFFF', '#B8C6FF'] },
  rosa: { n: 'Rosa', a: '#C2185B', b: '#E2457F', fondo: ['#FBEFF4', '#FFD0E2', '#F9E2EC', '#FFE6EF', '#FFFFFF', '#F7BFD6'] },
  celeste: { n: 'Celeste', a: '#0A7FBF', b: '#33A6DE', fondo: ['#EEF7FC', '#C8E8F8', '#DDF1FB', '#E4F4FB', '#FFFFFF', '#B5DFF5'] },
  verde: { n: 'Verde', a: '#1F8A5B', b: '#34B27B', fondo: ['#EFF8F3', '#CDEEDC', '#E2F4EA', '#E6F6ED', '#FFFFFF', '#BDE8D1'] },
  lila: { n: 'Lila', a: '#6A3FC8', b: '#8B66E8', fondo: ['#F3F0FC', '#DCD0FA', '#F6E3F2', '#EEE8FC', '#FFFFFF', '#CFC0F7'] },
};

// ---------------------------------------------------------------- personas (consultas, ventas y clientes)
// etapa: consulta → cotizada → decide → sena (ventas en curso) → cliente (ya compró) → viajo (ya viajó)
// conv.nl = mensajes sin leer · conv.esp = minutos que lleva esperando respuesta (0 = ya le contestamos)
const P0 = [
  // ---- San Luis
  { id: 'sofia', nombre: 'Sofía R.', ini: 'SR', color: 'v', canal: 'wa', origen: 'WhatsApp', suc: 'San Luis', as: 'florencia', viaje: 'Europa paso a paso', sal: 6, pax: '2 adultos', cuando: 'Abril', valor: 5400, etapa: 'consulta',
    conv: { nl: 2, esp: 48, msjs: [['el', 'Hola, ¿cómo están? Queremos hacer Europa en abril, dos personas', '9:12'], ['yo', '¡Hola Sofía! Te armo el circuito con dos opciones de fechas. Hoy te las paso 😊', '9:40'], ['el', 'Gracias! Espero las fechas de abril', '10:31'], ['el', '¿Incluye el tren entre ciudades?', '10:33']] },
    hist: [h('Le prometimos fechas hoy', 'Hoy 9:40'), h('Primera consulta', 'Lunes 18:12')] },
  { id: 'martin', nombre: 'Martín G.', ini: 'MG', color: '', canal: 'ig', origen: 'Instagram', suc: 'San Luis', as: 'camila', viaje: 'Punta Cana · luna de miel', sal: 8, pax: '2 adultos', cuando: 'Mayo', valor: 3180, etapa: 'consulta',
    conv: { nl: 1, esp: 31, msjs: [['el', 'Info 🙏', '10:47'], ['bo', '¡Hola Martín! Te mandamos la ficha por acá. ¿Para cuántas personas sería?', '10:47'], ['el', 'Somos 2, es para la luna de miel 💍', '10:49']] },
    hist: [h('Pidió opciones todo incluido', 'Hoy 10:49')] },
  { id: 'micaela', nombre: 'Micaela R.', ini: 'MR', color: 'mg', canal: 'ig', origen: 'Historia de Brasil', suc: 'San Luis', as: 'camila', viaje: 'Porto de Galinhas', sal: 1, pax: '2 adultos y 1 menor', cuando: 'Marzo · 7 noches', valor: 3950, etapa: 'consulta',
    conv: { nl: 0, esp: 0, lista: true, msjs: [['el', 'Hola! Vi lo de Porto de Galinhas, ¿cuánto sale?', 'Sáb 22:41'], ['bo', '¡Hola Micaela! Porto de Galinhas sale desde USD 1.220 por persona, 7 noches con aéreo y hotel. ¿Para cuándo lo pensás y cuántos viajarían?', 'Sáb 22:41'], ['el', 'En marzo, somos mi marido, yo y mi hijo de 8. ¿Se puede en cuotas?', 'Sáb 22:43'], ['bo', '¡Perfecto, ya tengo todo! El lunes a las 9:30 te escribe una asesora con la cotización armada.', 'Sáb 22:44']] },
    hist: [h('El asistente juntó todos los datos', 'Sábado 22:44')] },
  { id: 'joaquin', nombre: 'Joaquín M.', ini: 'JM', color: 'n', canal: 'fb', origen: 'Facebook', suc: 'San Luis', as: '', viaje: 'Bariloche en invierno', sal: null, pax: '2 adultos y 2 menores', cuando: 'Julio', valor: 2700, etapa: 'consulta',
    conv: { nl: 3, esp: 72, msjs: [['el', 'Buenas! Bariloche en vacaciones de invierno', '9:02'], ['el', 'Somos 4, dos chicos de 6 y 9', '9:03'], ['el', '¿Tienen con ski incluido?', '9:05']] },
    hist: [h('Primera consulta', 'Hoy 9:02')] },
  { id: 'pablo', nombre: 'Pablo E.', ini: 'PE', color: 'o', canal: 'web', origen: 'Sitio web', suc: 'San Luis', as: 'florencia', viaje: 'Turquía 2027 · grupal', sal: 5, pax: '2 adultos', cuando: '12 de abril de 2027', valor: 5940, etapa: 'consulta',
    conv: { nl: 0, esp: 0, msjs: [['el', 'Quiero info de Turquía 2027, somos 2', 'Ayer 19:20'], ['yo', '¡Hola Pablo! Te paso el itinerario y la base doble. ¿Te sirve que te llame mañana?', 'Ayer 19:41'], ['el', 'Dale, después de las 17', 'Ayer 19:50']] },
    hist: [h('Pidió itinerario', 'Ayer 19:20')] },
  { id: 'tomas', nombre: 'Tomás A.', ini: 'TA', color: '', canal: 'wa', origen: 'Reel de Búzios', suc: 'San Luis', as: 'camila', viaje: 'Búzios · Brasil', sal: 0, pax: '2 adultos', cuando: 'Febrero', valor: 1998, etapa: 'cotizada', dias: 1, vio: 2,
    conv: { nl: 1, esp: 12, msjs: [['yo', 'Te dejo la propuesta de Búzios para febrero 🌴', 'Ayer 16:10'], ['el', 'Buenísimo, ¿la seña se puede transferir?', '11:58']] },
    hist: [h('Abrió la propuesta 2 veces', 'Hoy 11:40'), h('Propuesta enviada', 'Ayer 16:10')] },
  { id: 'brenda', nombre: 'Brenda C.', ini: 'BC', color: 'mg', canal: 'ig', origen: 'Instagram', suc: 'San Luis', as: 'camila', viaje: 'Natal', sal: 3, pax: '2 adultos', cuando: 'Marzo', valor: 3080, etapa: 'decide', dias: 4, vio: 3,
    conv: { nl: 0, esp: 0, msjs: [['el', 'Lo charlo con mi novio y te confirmo', 'Lun 20:15'], ['yo', '¡Dale! Cualquier duda acá estoy', 'Lun 20:20']] },
    hist: [h('Dijo que lo charla en pareja', 'Lunes')] },
  { id: 'lucas', nombre: 'Lucas B.', ini: 'LB', color: '', canal: 'wa', origen: 'Instagram', suc: 'San Luis', as: 'florencia', viaje: 'Roma y Florencia', sal: 7, pax: '2 adultos', cuando: 'Septiembre', valor: 4100, etapa: 'sena', dias: 1, vio: 4, senaVence: 'mañana',
    conv: { nl: 0, esp: 0, msjs: [['el', '¡Aceptamos! ¿Cómo hacemos la seña?', 'Ayer 19:30'], ['yo', 'Te paso el link de pago 👇', 'Ayer 19:36']] },
    hist: [h('Aceptó la propuesta', 'Ayer 19:30')] },
  { id: 'ana', nombre: 'Ana L.', ini: 'AL', color: 'o', canal: 'wa', origen: 'Cliente que vuelve', suc: 'San Luis', as: 'florencia', viaje: 'Turquía 2027 · grupal', sal: 5, pax: '4 pasajeros', cuando: '12 de abril de 2027', valor: 11880, etapa: 'cliente', pagado: 7640, cuotas: [3400, 2120, 2120, 2120, 2120], pagas: 3, prox: { n: 'Cuota 3 de 4', monto: 2120, vence: 'Hoy', est: 'al' },
    conv: { nl: 1, esp: 20, msjs: [['el', '¡Hola! Mañana paso a dejar la cuota de Turquía', '10:20']] },
    hist: [h('Cuota 3 · link enviado', 'Hoy 9:00'), h('Pagó la cuota 2', '15/12'), h('Seña acreditada', '8/11')] },
  { id: 'gabriela', nombre: 'Gabriela N.', ini: 'GN', color: 'v', canal: 'wa', origen: 'WhatsApp', suc: 'San Luis', as: 'camila', viaje: 'Búzios · Brasil', sal: 0, pax: '2 adultos', cuando: 'Enero', valor: 2480, etapa: 'cliente', pagado: 2480, cuotas: [740, 500, 1240], pagas: 3,
    hist: [h('Saldo cancelado', '10/12'), h('Seña', '2/10')] },
  { id: 'natalia', nombre: 'Natalia F.', ini: 'NF', color: 'n', canal: 'ig', origen: 'Instagram', suc: 'San Luis', as: 'camila', viaje: 'Praia do Forte', sal: 4, pax: '2 adultos', cuando: 'Marzo', valor: 3860, etapa: 'cliente', pagado: 1160, cuotas: [1160, 900, 900, 900], pagas: 1, prox: { n: 'Cuota 1 de 3', monto: 900, vence: 'En 6 días', est: 'az' },
    hist: [h('Seña acreditada', '1/12')] },
  { id: 'lorena', nombre: 'Lorena D.', ini: 'LD', color: 'v', canal: 'wa', origen: 'Recomendación', suc: 'San Luis', as: 'florencia', viaje: 'Maceió', sal: 2, pax: '3 adultos', cuando: 'Viajó en octubre', valor: 4380, etapa: 'viajo', pagado: 4380, cuotas: [4380], pagas: 1, vuelve: 2,
    hist: [h('Volvió del viaje · 5 estrellas', 'Octubre')] },
  // ---- Mendoza
  { id: 'carlos', nombre: 'Carlos P.', ini: 'CP', color: 'mg', canal: 'wa', origen: 'Reel de Instagram', suc: 'Mendoza', as: '', viaje: 'Búzios · Brasil', sal: 0, pax: '4 adultos', cuando: 'Febrero', valor: 4750, etapa: 'consulta',
    conv: { nl: 2, esp: 130, msjs: [['el', 'Hola! Vi la publicación de Búzios. ¿Tienen algo para febrero? Seríamos 4 adultos 🙌', '10:02'], ['bo', '¡Hola Carlos! Gracias por escribir a Babel Viajes. Ya te paso con una asesora para armar la cotización.', '10:02'], ['el', 'Dale, ideal si sale desde Mendoza', '10:04'], ['el', '¿Siguen ahí?', '11:40']] },
    hist: [h('Escribió por el reel de Búzios', 'Hoy 10:02')] },
  { id: 'paula', nombre: 'Paula V.', ini: 'PV', color: 'mg', canal: 'ig', origen: 'Instagram', suc: 'Mendoza', as: 'julieta', viaje: 'Crucero por el Caribe', sal: 8, pax: '2 adultos', cuando: 'Marzo', valor: 4200, etapa: 'consulta',
    conv: { nl: 1, esp: 25, msjs: [['el', '¿El crucero incluye bebidas?', '11:10']] },
    hist: [h('Preguntó si incluye bebidas', 'Hoy')] },
  { id: 'gustavo', nombre: 'Gustavo T.', ini: 'GT', color: '', canal: 'wa', origen: 'WhatsApp', suc: 'Mendoza', as: 'agustina', viaje: 'Maceió', sal: 2, pax: '2 adultos', cuando: 'A definir', valor: 2920, etapa: 'consulta',
    conv: { nl: 0, esp: 0, msjs: [['el', 'Hola, ¿Maceió para 2?', '11:00'], ['bo', '¡Hola Gustavo! Maceió sale desde USD 1.460 por persona. ¿Para qué fechas lo pensás?', '11:00']] },
    hist: [h('El asistente le pidió las fechas', 'Hoy 11:02')] },
  { id: 'silvina', nombre: 'Silvina O.', ini: 'SO', color: 'v', canal: 'ig', origen: 'Comentario «Info»', suc: 'Mendoza', as: 'julieta', viaje: 'Natal', sal: 3, pax: '3 adultos', cuando: 'Abril', valor: 4620, etapa: 'consulta',
    conv: { nl: 4, esp: 18, msjs: [['el', 'Info', '11:30'], ['el', 'Somos 3 amigas', '11:31'], ['el', 'Abril o mayo', '11:31'], ['el', '¿Hay cuotas?', '11:32']] },
    hist: [h('Comentó «Info» en el reel de Brasil', 'Hoy 11:30')] },
  { id: 'diego', nombre: 'Diego F.', ini: 'DF', color: 'n', canal: 'fb', origen: 'Recomendación', suc: 'Mendoza', as: 'agustina', viaje: 'Bariloche · familia', sal: null, pax: '2 adultos y 2 menores', cuando: 'Julio', valor: 2900, etapa: 'decide', dias: 3, vio: 1,
    conv: { nl: 0, esp: 0, msjs: [['yo', 'Te dejo las dos opciones de Bariloche para la familia', '8:30'], ['el', 'Perfecto, lo hablo con mi señora', '8:44']] },
    hist: [h('«Lo hablo con mi señora»', 'Hace 3 h')] },
  { id: 'veronica', nombre: 'Verónica S.', ini: 'VS', color: 'v', canal: 'ig', origen: 'Instagram', suc: 'Mendoza', as: 'julieta', viaje: 'México · Cancún', sal: 9, pax: '3 adultos', cuando: 'Junio', valor: 4900, etapa: 'cotizada', dias: 0, vio: 1,
    conv: { nl: 0, esp: 0, msjs: [['el', '¿Se puede en cuotas sin interés?', '8:55'], ['yo', '¡Sí! Te paso la propuesta con las cuotas', '9:10']] },
    hist: [h('Pidió cuotas sin interés', 'Hoy 8:55')] },
  { id: 'ramiro', nombre: 'Ramiro K.', ini: 'RK', color: 'o', canal: 'wa', origen: 'Google', suc: 'Mendoza', as: 'agustina', viaje: 'Caribe todo incluido', sal: 8, pax: '2 adultos', cuando: 'Mayo', valor: 3600, etapa: 'cotizada', dias: 6, vio: 0,
    hist: [h('Propuesta enviada, todavía no la abrió', 'Hace 6 días')] },
  { id: 'federico', nombre: 'Federico R.', ini: 'FR', color: '', canal: 'wa', origen: 'Cliente que vuelve', suc: 'Mendoza', as: 'julieta', viaje: 'Europa paso a paso', sal: 6, pax: '2 adultos', cuando: 'Septiembre', valor: 6200, etapa: 'sena', dias: 2, vio: 5, senaVence: 'en 3 días',
    hist: [h('Pidió el link de la seña', 'Hoy 9:20')] },
  { id: 'hernan', nombre: 'Hernán T.', ini: 'HT', color: 'o', canal: 'wa', origen: 'Google', suc: 'Mendoza', as: 'julieta', viaje: 'Perú', sal: 10, pax: '3 adultos', cuando: 'Mayo', valor: 3750, etapa: 'cliente', pagado: 1870, cuotas: [930, 940, 940, 940], pagas: 2, prox: { n: 'Cuota 2 de 3', monto: 940, vence: 'Vencida hace 6 días', est: 'ro' },
    hist: [h('2 recordatorios sin respuesta', 'Hoy')] },
  { id: 'mariana', nombre: 'Mariana L.', ini: 'ML', color: 'mg', canal: 'ig', origen: 'Instagram', suc: 'Mendoza', as: 'agustina', viaje: 'Porto de Galinhas', sal: 1, pax: '2 adultos', cuando: 'Enero', valor: 2440, etapa: 'cliente', pagado: 2440, cuotas: [740, 1700], pagas: 2,
    hist: [h('Pagó el total', '5/12')] },
  { id: 'esteban', nombre: 'Esteban G.', ini: 'EG', color: 'n', canal: 'wa', origen: 'Sitio web', suc: 'Mendoza', as: 'julieta', viaje: 'Turquía 2027 · grupal', sal: 5, pax: '2 pasajeros', cuando: '10 de mayo de 2027', valor: 5940, etapa: 'cliente', pagado: 1700, cuotas: [1700, 1060, 1060, 1060, 1060], pagas: 1, prox: { n: 'Cuota 1 de 4', monto: 1060, vence: 'En 4 días', est: 'az' },
    hist: [h('Seña acreditada', '20/11')] },
  { id: 'andrea', nombre: 'Andrea V.', ini: 'AV', color: 'v', canal: 'ig', origen: 'Instagram', suc: 'Mendoza', as: 'agustina', viaje: 'Búzios · Brasil', sal: 0, pax: '2 adultos', cuando: 'Viajó en septiembre', valor: 2100, etapa: 'viajo', pagado: 2100, cuotas: [2100], pagas: 1, vuelve: 3,
    hist: [h('Tercer viaje con Babel', 'Septiembre')] },
];
// cambios guardados (etapas, leídos, asignaciones, mensajes nuevos)
const armarPersonas = () => [...S.get('personasNuevas', []), ...P0].map(p => {
  const c = S.get('personas', {})[p.id] || {}, q = structuredClone(p);
  if (c.etapa) q.etapa = c.etapa; if ('as' in c) q.as = c.as; if (c.pagado != null) q.pagado = c.pagado;
  if (q.conv && c.nl != null) q.conv.nl = c.nl; if (q.conv && c.esp != null) q.conv.esp = c.esp;
  if (c.msjs) { q.conv = q.conv || { nl: 0, esp: 0, msjs: [] }; q.conv.msjs.push(...c.msjs); }
  if (c.pagas != null) q.pagas = c.pagas; if ('prox' in c) q.prox = c.prox; if (c.docs) q.docs = c.docs;
  if (c.cotiz) q.cotiz = c.cotiz; if (c.nota != null) q.nota = c.nota; if (c.valor) q.valor = c.valor;
  if (q.etapa === 'cliente' && q.pagado == null) senaPagada(q);
  return q;
});
export const PERSONAS = armarPersonas();
// otra pestaña cambió algo (el cliente pagó, alguien se registró en el sitio): se vuelven a leer
export function recargarPersonas() { PERSONAS.splice(0, PERSONAS.length, ...armarPersonas()); }
export function senaPagada(q) { q.pagado = Math.round(q.valor * .3); q.cuotas = [q.pagado, q.valor - q.pagado]; q.pagas = 1; q.prox = { n: 'Saldo', monto: q.valor - q.pagado, vence: 'En 30 días', est: 'az' }; }
export const cli = id => PERSONAS.find(p => p.id === id);
// alguien que entra desde el sitio con su cuenta: queda como consulta nueva en la bandeja
export function sumarPersona(p) { S.set('personasNuevas', [p, ...S.get('personasNuevas', [])]); PERSONAS.unshift(structuredClone(p)); return PERSONAS[0]; }
export function guardarPersona(p, campos) {
  const todo = S.get('personas', {}), c = todo[p.id] || {};
  for (const k of campos) {
    if (k === 'nl') c.nl = p.conv.nl; else if (k === 'esp') c.esp = p.conv.esp;
    else if (k === 'msj') { c.msjs = c.msjs || []; c.msjs.push(p.conv.msjs.at(-1)); }
    else c[k] = p[k];
  }
  todo[p.id] = c; S.set('personas', todo);
}

export const ETAPAS = { consulta: 'Consulta', cotizada: 'Cotización enviada', decide: 'Decidiendo', sena: 'Seña pendiente', cliente: 'Cliente', viajo: 'Ya viajó' };
export const enVentas = p => ['cotizada', 'decide', 'sena'].includes(p.etapa);
export const esCliente = p => ['cliente', 'viajo'].includes(p.etapa);

// ---------------------------------------------------------------- sucursal elegida
export const suc = () => S.get('suc', 'ambas');
export const deSuc = (lista, s = suc()) => s === 'ambas' ? lista : lista.filter(x => (x.suc || x.s) === s);
export const sucTxt = (s = suc()) => s === 'ambas' ? 'San Luis y Mendoza' : s;

// ---------------------------------------------------------------- salidas (la vidriera alimenta el sitio)
const itBrasil = n => [{ d: 'Día 1', t: 'Vuelo y llegada', x: 'Traslado del aeropuerto al hotel.' }, { d: `Días 2 a ${n}`, t: 'Playa y paseos', x: 'Días libres con excursiones opcionales.' }, { d: `Día ${n + 1}`, t: 'Regreso', x: 'Traslado al aeropuerto y vuelo de vuelta.' }];
const incBrasil = ['Aéreo ida y vuelta', 'Hotel 7 noches', 'Traslados', 'Asistencia al viajero'];
const SAL0 = [
  { id: 'buzios', nombre: 'Búzios', region: 'Brasil', img: 'img/fotos/buzios.webp', flyer: 'img/buzios.jpg', desc: 'Playas de agua tranquila, calles empedradas y atardeceres en la bahía.', fotos: ['img/fotos/buzios/1.webp', 'img/fotos/buzios/2.webp'], video: '', dias: '7 noches · aéreo + hotel', precio: 999, base: 'por persona', real: true, consultas: 41, destacada: true, publicada: true, it: itBrasil(7), inc: incBrasil, noInc: ['Excursiones', 'Comidas no indicadas'], fechas: [{ f: 'Salidas semanales', c: 'Consultar cupos' }], cuotas: 'Cuotas sin interés con tarjetas bancarias' },
  { id: 'porto', nombre: 'Porto de Galinhas', region: 'Brasil', img: 'img/fotos/porto.webp', flyer: 'img/palmeras.jpg', desc: 'Piletas naturales entre los arrecifes y paseos en jangada. El mar más cálido del nordeste.', fotos: ['img/fotos/porto/1.webp', 'img/fotos/porto/2.webp', 'img/fotos/porto/3.webp', 'img/fotos/porto/4.webp', 'img/fotos/porto/5.webp', 'img/fotos/porto/6.webp', 'img/fotos/porto/7.webp'], video: '', dias: '7 noches · aéreo + hotel', precio: 1220, base: 'por persona', real: true, consultas: 33, destacada: true, publicada: true, it: itBrasil(7), inc: incBrasil, noInc: ['Excursiones'], fechas: [{ f: 'Salidas semanales', c: 'Consultar cupos' }], cuotas: 'Cuotas sin interés con tarjetas bancarias' },
  { id: 'maceio', nombre: 'Maceió', region: 'Brasil', img: 'img/fotos/maceio.webp', flyer: 'img/ig-DekFtWmIkag-buzios.png', desc: 'Agua turquesa y piletas naturales a pocos metros de la orilla.', fotos: ['img/fotos/maceio/1.webp', 'img/fotos/maceio/2.webp', 'img/fotos/maceio/3.webp', 'img/fotos/maceio/4.webp', 'img/fotos/maceio/5.webp', 'img/fotos/maceio/6.webp', 'img/fotos/maceio/7.webp'], video: '', dias: '7 noches · aéreo + hotel', precio: 1460, base: 'por persona', real: true, consultas: 18, publicada: true, it: itBrasil(7), inc: incBrasil, noInc: ['Excursiones'], fechas: [{ f: 'Salidas semanales', c: 'Consultar cupos' }], cuotas: 'Cuotas sin interés con tarjetas bancarias' },
  { id: 'natal', nombre: 'Natal', region: 'Brasil', img: 'img/fotos/natal.webp', flyer: 'img/ig-DfXqlNeIxB2-brasil.png', desc: 'Dunas, lagunas y paseos en buggy por la costa de Rio Grande do Norte.', fotos: ['img/fotos/natal/1.webp', 'img/fotos/natal/2.webp', 'img/fotos/natal/3.webp', 'img/fotos/natal/4.webp', 'img/fotos/natal/5.webp', 'img/fotos/natal/6.webp', 'img/fotos/natal/7.webp'], video: '', dias: '7 noches · aéreo + hotel', precio: 1540, base: 'por persona', real: true, consultas: 12, publicada: true, it: itBrasil(7), inc: incBrasil, noInc: ['Excursiones'], fechas: [{ f: 'Salidas semanales', c: 'Consultar cupos' }], cuotas: 'Cuotas sin interés con tarjetas bancarias' },
  { id: 'praia', nombre: 'Praia do Forte', region: 'Brasil', img: 'img/fotos/praia.webp', flyer: 'img/palmeras.jpg', desc: 'Playas con palmeras y aldea peatonal en la costa de Bahía.', fotos: ['img/fotos/praia/1.webp', 'img/fotos/praia/2.webp', 'img/fotos/praia/3.webp', 'img/fotos/praia/4.webp', 'img/fotos/praia/5.webp', 'img/fotos/praia/6.webp'], video: '', dias: '7 noches · aéreo + hotel', precio: 1930, base: 'por persona', real: true, consultas: 9, publicada: true, it: itBrasil(7), inc: incBrasil, noInc: ['Excursiones'], fechas: [{ f: 'Salidas semanales', c: 'Consultar cupos' }], cuotas: 'Cuotas sin interés con tarjetas bancarias' },
  { id: 'turquia', nombre: 'Turquía 2027', region: 'Grupales', img: 'img/fotos/turquia.webp', flyer: 'img/ig-DfXT6CeImEy-turquia.png', desc: 'Estambul, Capadocia y mucho más, en una salida grupal acompañada.', fotos: ['img/fotos/turquia/1.webp', 'img/fotos/turquia/2.webp', 'img/fotos/turquia/3.webp', 'img/fotos/turquia/4.webp', 'img/fotos/turquia/5.webp', 'img/fotos/turquia/6.webp', 'img/fotos/turquia/7.webp'], video: '', dias: 'Salida grupal acompañada', precio: 2970, base: 'por persona en base doble', real: true, consultas: 22, destacada: true, publicada: true, sena: 850,
    it: [{ d: 'Día 1', t: 'Salida grupal', x: 'Vuelo con coordinación de Babel.' }, { d: 'Días 2 a 4', t: 'Estambul', x: 'Recorridos por la ciudad.' }, { d: 'Días 5 y 6', t: 'Capadocia', x: 'Paisajes únicos.' }, { d: 'Último día', t: 'Regreso', x: 'Vuelo de vuelta.' }],
    inc: ['Aéreos', 'Hoteles', 'Traslados', 'Coordinación del grupo'], noInc: ['Excursiones opcionales'], fechas: [{ f: '12 de abril de 2027', c: 'Pocos lugares' }, { f: '10 de mayo de 2027', c: 'Disponible' }], cuotas: 'Seña de USD 850 y el resto en cuotas' },
  { id: 'europa', nombre: 'Europa paso a paso', region: 'Europa', img: 'img/fotos/europa.webp', flyer: 'img/paris.jpg', desc: 'Un circuito con guía por las ciudades más lindas de Europa.', fotos: ['img/fotos/europa/1.webp', 'img/fotos/europa/2.webp', 'img/fotos/europa/3.webp', 'img/fotos/europa/4.webp', 'img/fotos/europa/5.webp', 'img/fotos/europa/6.webp', 'img/fotos/europa/7.webp'], video: '', dias: 'Circuito con guía', precio: null, consultas: 17, publicada: true, it: [], inc: ['Aéreos', 'Hoteles', 'Guía'], noInc: [], fechas: [], cuotas: '' },
  { id: 'roma', nombre: 'Roma y Florencia', region: 'Europa', img: 'img/fotos/roma.webp', flyer: 'img/roma.jpg', desc: 'Italia en 10 días: arte e historia entre Roma y Florencia.', fotos: ['img/fotos/roma/1.webp', 'img/fotos/roma/2.webp', 'img/fotos/roma/3.webp', 'img/fotos/roma/4.webp', 'img/fotos/roma/5.webp'], video: '', dias: 'Italia en 10 días', precio: null, consultas: 11, publicada: true, it: [], inc: ['Aéreos', 'Hoteles'], noInc: [], fechas: [], cuotas: '' },
  { id: 'caribe', nombre: 'Caribe', region: 'Caribe', img: 'img/fotos/caribe.webp', flyer: 'img/ig-DfXqsuLoYUl-rep-dominicana.png', desc: 'Hotel todo incluido frente al mar Caribe.', fotos: ['img/fotos/caribe/1.webp', 'img/fotos/caribe/2.webp', 'img/fotos/caribe/3.webp', 'img/fotos/caribe/4.webp', 'img/fotos/caribe/5.webp', 'img/fotos/caribe/6.webp', 'img/fotos/caribe/7.webp'], video: '', dias: 'Todo incluido', precio: null, consultas: 15, publicada: true, it: [], inc: ['Aéreos', 'Hotel todo incluido'], noInc: [], fechas: [], cuotas: '' },
  { id: 'mexico', nombre: 'México', region: 'Caribe', img: 'img/fotos/mexico.webp', flyer: 'img/ig-DfXt04pIMnG-mexico.png', desc: 'Cancún y la Riviera Maya, frente al Caribe mexicano.', fotos: ['img/fotos/mexico/1.webp', 'img/fotos/mexico/2.webp', 'img/fotos/mexico/3.webp', 'img/fotos/mexico/4.webp', 'img/fotos/mexico/5.webp', 'img/fotos/mexico/6.webp', 'img/fotos/mexico/7.webp'], video: '', dias: 'Cancún y Riviera Maya', precio: null, consultas: 10, publicada: true, it: [], inc: ['Aéreos', 'Hotel'], noInc: [], fechas: [], cuotas: '' },
  { id: 'peru', nombre: 'Perú', region: 'Grupales', img: 'img/fotos/peru.webp', flyer: 'img/ig-DfXTvRlorZK-peru.png', desc: 'Cusco y Machu Picchu, con excursiones incluidas.', fotos: ['img/fotos/peru/1.webp', 'img/fotos/peru/2.webp', 'img/fotos/peru/3.webp', 'img/fotos/peru/4.webp', 'img/fotos/peru/5.webp', 'img/fotos/peru/6.webp', 'img/fotos/peru/7.webp'], video: '', dias: 'Cusco y Machu Picchu', precio: null, consultas: 8, publicada: true, it: [], inc: ['Aéreos', 'Hoteles', 'Excursiones'], noInc: [], fechas: [], cuotas: '' },
  { id: 'asia', nombre: 'China y Japón', region: 'Grupales', img: 'img/fotos/asia.webp', flyer: 'img/ig-DfXTjWWo71C-china-japon.png', desc: 'Un circuito grupal por China y Japón.', fotos: ['img/fotos/asia/1.webp', 'img/fotos/asia/2.webp', 'img/fotos/asia/3.webp', 'img/fotos/asia/4.webp', 'img/fotos/asia/5.webp', 'img/fotos/asia/6.webp', 'img/fotos/asia/7.webp'], video: '', dias: 'Circuito grupal', precio: null, consultas: 6, publicada: true, it: [], inc: ['Aéreos', 'Hoteles'], noInc: [], fechas: [], cuotas: '' },
];
// ---------------------------------------------------------------- ficha completa: vuelo, hotel, calendario con cupos
export const AEROPUERTOS = ['Mendoza (MDZ)', 'San Luis (LUQ)', 'Córdoba (COR)', 'Buenos Aires · Ezeiza (EZE)', 'Buenos Aires · Aeroparque (AEP)'];
export const REGIMENES = ['Solo alojamiento', 'Desayuno', 'Media pensión', 'Pensión completa', 'Todo incluido'];
// estado de una fecha: sale de los cupos si están cargados; si no, del estado que eligió la asesora
export function estadoFecha(f) {
  if (f.cupos > 0) { const libres = f.cupos - (f.vend || 0); return libres <= 0 ? 'Agotado' : libres / f.cupos <= .2 ? 'Pocos lugares' : 'Disponible'; }
  return f.c || 'Consultar cupos';
}
// los hoteles son una lista (una salida puede dormir en varias ciudades); las salidas viejas traen uno solo en "hotel"
export const hotelesDe = s => (s.hoteles?.length ? s.hoteles : s.hotel?.nombre ? [s.hotel] : []).filter(h => h.nombre);
export const libresDe = f => f.cupos > 0 ? Math.max(0, f.cupos - (f.vend || 0)) : null;
export const fechaTxt = f => f.fd ? new Date(f.fd + 'T12:00').toLocaleDateString('es-AR', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' }) : (f.f || '');
// datos de ejemplo para mostrar la ficha completa en el prototipo (Babel los reemplaza por los reales desde el panel)
const sabados = (desde, n, precio, cupos, vend) => Array.from({ length: n }, (_, i) => { const d = new Date(desde + 'T12:00'); d.setDate(d.getDate() + i * 7); const p = precio + (i % 3) * 60; return { fd: d.toISOString().slice(0, 10), cupos, vend: vend[i % vend.length], precio: p, pm: Math.round(p * .75 / 10) * 10, c: 'Disponible' }; });
const vueloBr = (dest, dur) => ({ aeropuerto: 'Mendoza (MDZ)', aerolinea: 'A confirmar', escalas: '1 escala en Buenos Aires', duracion: dur, equipaje: 'Equipaje de mano + valija de 23 kg', destino: dest });
const docsBr = 'DNI vigente (también los chicos) o pasaporte. Menores que viajan sin uno de sus padres: autorización de viaje.';
const cancelEj = 'Depende de cada aéreo y hotel. La asesora te pasa las condiciones antes de reservar.';
const EJ = {
  buzios: { vuelo: vueloBr('Río de Janeiro (GIG) + traslado a Búzios', '≈ 7 h con la escala'), hotel: { nombre: 'Pousada de ejemplo', estrellas: 3, regimen: 'Desayuno', habitacion: 'Doble estándar', ubicacion: 'A 300 m de la playa' }, fechas: sabados('2027-01-09', 10, 999, 30, [12, 26, 8, 30, 18]) },
  porto: { vuelo: vueloBr('Recife (REC) + traslado a Porto', '≈ 8 h con la escala'), hotel: { nombre: 'Resort de ejemplo', estrellas: 4, regimen: 'Media pensión', habitacion: 'Doble superior', ubicacion: 'Frente al mar' }, fechas: sabados('2027-01-16', 9, 1220, 24, [10, 21, 5]) },
  maceio: { vuelo: vueloBr('Maceió (MCZ)', '≈ 8 h con la escala'), hotel: { nombre: 'Hotel de ejemplo', estrellas: 4, regimen: 'Desayuno', habitacion: 'Doble vista al mar', ubicacion: 'Pajuçara, frente a la playa' }, fechas: sabados('2027-01-09', 8, 1460, 20, [6, 17, 20, 9]) },
  natal: { vuelo: vueloBr('Natal (NAT)', '≈ 9 h con la escala'), hotel: { nombre: 'Hotel de ejemplo', estrellas: 3, regimen: 'Desayuno', habitacion: 'Doble estándar', ubicacion: 'Ponta Negra' }, fechas: sabados('2027-01-23', 8, 1540, 20, [4, 15, 12]) },
  praia: { vuelo: vueloBr('Salvador (SSA) + traslado a Praia do Forte', '≈ 8 h con la escala'), hotel: { nombre: 'Resort de ejemplo', estrellas: 5, regimen: 'Todo incluido', habitacion: 'Doble deluxe', ubicacion: 'Frente al mar' }, fechas: sabados('2027-02-06', 6, 1930, 16, [9, 14, 3]) },
  turquia: { vuelo: { aeropuerto: 'Buenos Aires · Ezeiza (EZE)', aerolinea: 'A confirmar', escalas: '1 escala', duracion: '≈ 18 h con la escala', equipaje: 'Equipaje de mano + valija de 23 kg', destino: 'Estambul (IST)' }, hotel: { nombre: 'Hoteles de ejemplo en cada ciudad', estrellas: 4, regimen: 'Desayuno', habitacion: 'Doble', ubicacion: 'Estambul y Capadocia' },
    fechas: [{ fd: '2027-04-12', cupos: 40, vend: 34, precio: 2970, c: 'Pocos lugares' }, { fd: '2027-05-10', cupos: 40, vend: 12, precio: 2970, c: 'Disponible' }], docs: 'Pasaporte vigente con al menos 6 meses de validez. La asesora confirma si hace falta visa o trámite al momento de reservar.' },
};
const excursion = { d: 'Opcional', t: 'Excursión de día completo', x: 'Se contrata allá o con la asesora antes de viajar.', op: true };
for (const [id, x] of Object.entries(EJ)) {
  const s = SAL0.find(o => o.id === id); Object.assign(s, { docs: docsBr, cancel: cancelEj, ejemplo: true, ej: 3 }, x);
  s.hoteles = x.hoteles || [{ ...s.hotel, ciudad: '', noches: null, foto: '' }]; delete s.hotel;
  s.it = s.it.map((d, i) => ({ ...d, foto: s.fotos?.[i + 1] || '' }));
  if (s.region === 'Brasil') s.it.splice(s.it.length - 1, 0, { ...excursion, foto: s.fotos?.[4] || '' });
}
// Turquía: fotos del itinerario elegidas a mano (la galería es toda de Estambul; Capadocia usa la portada de los globos)
{ const t = SAL0.find(o => o.id === 'turquia'), f = { 'Estambul': 'img/fotos/turquia/1.webp', 'Capadocia': 'img/fotos/turquia.webp' }; t.it = t.it.map(d => ({ ...d, foto: f[d.t] || '' })); }
// Turquía duerme en dos ciudades
SAL0.find(o => o.id === 'turquia').hoteles = [
  { ciudad: 'Estambul', noches: 4, nombre: 'Hotel de ejemplo en Estambul', estrellas: 4, regimen: 'Desayuno', habitacion: 'Doble', ubicacion: 'Centro histórico', link: '', foto: 'img/fotos/turquia/2.webp' },
  { ciudad: 'Capadocia', noches: 3, nombre: 'Hotel cueva de ejemplo', estrellas: 4, regimen: 'Media pensión', habitacion: 'Doble en cueva', ubicacion: 'Göreme', link: '', foto: 'img/fotos/turquia.webp' }];

// las salidas guardadas antes de las fotos nuevas: se les pasa la foto y la descripción, y la pieza de Instagram queda como flyer
export const salidas = () => { const g = S.get('salidas'); if (!g) return structuredClone(SAL0);
  g.forEach(s => { const o = SAL0.find(x => x.id === s.id); if (!o) return; if (!s.flyer && s.img === o.flyer) { s.img = o.img; s.flyer = o.flyer; s.espejo = false; s.desc = s.desc || o.desc; } if (!s.fotos?.length && o.fotos.length) s.fotos = [...o.fotos]; if (!s.vuelo && o.vuelo) { for (const k of ['vuelo', 'docs', 'cancel', 'ejemplo']) s[k] = structuredClone(o[k]); if (!s.fechas?.some(f => f.fd)) s.fechas = structuredClone(o.fechas); }
    // datos de ejemplo de la segunda tanda (varios hoteles, precio de menores, itinerario con foto): solo en las salidas que siguen de ejemplo
    if (s.ejemplo && o.ej === 3 && s.ej !== 3) { for (const k of ['hoteles', 'it', 'fechas']) s[k] = structuredClone(o[k]); delete s.hotel; s.ej = 3; }
    const aWebp = f => typeof f === 'string' && /^img\/fotos\/[\w-]+\.jpg$/.test(f) ? f.replace(/\.jpg$/, '.webp') : f;
    s.img = aWebp(s.img); if (s.fotos) s.fotos = s.fotos.map(aWebp);
    if (!s.hoteles && s.hotel) { s.hoteles = s.hotel.nombre ? [s.hotel] : []; delete s.hotel; } }); return g; };
export const guardarSalidas = l => S.set('salidas', l);
export const precioTxt = s => s.precio ? `desde USD ${Number(s.precio).toLocaleString('es-AR')}` : 'Consultar';
export const SALIDAS = SAL0; // para el buscador
export const FOTOS = ['img/fotos/buzios.webp', 'img/fotos/porto.webp', 'img/fotos/maceio.webp', 'img/fotos/natal.webp', 'img/fotos/praia.webp', 'img/fotos/turquia.webp', 'img/fotos/europa.webp', 'img/fotos/roma.webp', 'img/fotos/caribe.webp', 'img/fotos/mexico.webp', 'img/fotos/peru.webp', 'img/fotos/asia.webp', 'img/fotos/fam-hombros.webp', 'img/fotos/fam-mar.webp', 'img/fotos/hero-playa.webp', 'img/buzios.jpg', 'img/palmeras.jpg', 'img/paris.jpg', 'img/roma.jpg', 'img/ig-DekFtWmIkag-buzios.png', 'img/ig-DfXqlNeIxB2-brasil.png', 'img/ig-DfXT6CeImEy-turquia.png', 'img/ig-DfXTSzRI2hJ-europa.png', 'img/ig-DfXqsuLoYUl-rep-dominicana.png', 'img/ig-DfXt04pIMnG-mexico.png', 'img/ig-DfXTvRlorZK-peru.png', 'img/ig-DfXTjWWo71C-china-japon.png', 'img/ig-DYXsl97o7sm-crucero.png'];

// ---------------------------------------------------------------- configuración (mensajes automáticos y asistente)
const CFG0 = {
  bienvenida: { on: true, texto: '¡Hola {nombre}! 👋 Gracias por escribir a Babel Viajes {sucursal}. Contame a dónde te gustaría viajar y en un ratito te respondemos.' },
  fuera: { on: true, texto: '¡Hola {nombre}! Ahora estamos fuera de horario ({horario}). Dejanos tu consulta y mañana a primera hora te escribe {asesora}.' },
  sena: { on: true, texto: '{nombre}, te recordamos que la seña de {salida} vence {vence}. Te dejamos el link de pago por acá 👇' },
  horario: { 'San Luis': 'lun a vie de 9:30 a 19', 'Mendoza': 'lun a vie de 9:30 a 19' },
  asistente: { activo: true, modo: 'siempre', tono: 'cercano',
    faqs: [
      { p: '¿Cuánto sale?', r: 'Te paso el precio desde de la salida y te pregunto fechas y cuántos viajan para cotizar exacto.' },
      { p: '¿Hay cuotas?', r: 'Sí, hay cuotas sin interés con tarjetas bancarias. Una asesora te pasa las opciones.' },
      { p: '¿Qué documentación necesito?', r: 'Para Brasil alcanza con el DNI vigente. Para otros destinos te confirmamos si hace falta pasaporte.' },
      { p: '¿Cómo reservo?', r: 'Con una seña reservamos tu lugar. Te mandamos el link de pago por acá.' },
    ],
    nunca: ['Confirmar un precio final sin una asesora', 'Prometer lugares sin revisar cupos', 'Hablar de otros clientes'] },
};
export function cfg() { const c = S.get('cfg', {}); return { ...CFG0, ...c, asistente: { ...CFG0.asistente, ...(c.asistente || {}) } }; }
export const guardarCfg = (k, v) => S.set('cfg', { ...S.get('cfg', {}), [k]: v });
export function rellenar(t, v = {}) {
  return t.replace(/\{(\w+)\}/g, (m, k) => v[k] ?? { nombre: 'Micaela', sucursal: 'San Luis', asesora: 'Camila', salida: 'Porto de Galinhas', vence: 'mañana', horario: 'lun a vie de 9:30 a 19' }[k] ?? m);
}

// ---------------------------------------------------------------- movimientos de dinero (finanzas)
export const METODOS = ['Transferencia', 'Link de pago', 'Tarjeta', 'Efectivo'];
const NOMBRES = ['Luisa B.', 'Marcos D.', 'Celeste R.', 'Iván P.', 'Sabrina G.', 'Oscar M.', 'Julia T.', 'Hugo F.', 'Romina A.', 'Kevin S.', 'Daniela C.', 'Ezequiel N.', 'Mónica V.', 'Leandro H.', 'Pilar O.', 'Bruno E.'];
function semilla(n) { let x = n; return () => (x = (x * 16807) % 2147483647) / 2147483647; }
let MOV = null;
export function movimientos() {
  if (MOV) return MOV.concat(S.get('movNuevos', [])).sort((a, b) => b.f.localeCompare(a.f));
  const r = semilla(7), hoy = new Date(), mov = [], sal = salidas().filter(s => s.precio);
  for (let d = 0; d < 365; d++) {
    const f = new Date(hoy); f.setDate(hoy.getDate() - d); if (f.getDay() === 0) continue;
    const n = r() < .55 ? 1 : r() < .5 ? 2 : 0;
    for (let k = 0; k < n; k++) {
      const s = sal[Math.floor(r() * sal.length)], su = SUCS[r() < .56 ? 0 : 1], cl = NOMBRES[Math.floor(r() * NOMBRES.length)];
      const tipo = r() < .3 ? 'Seña' : r() < .6 ? 'Cuota' : 'Saldo';
      mov.push({ f: f.toISOString().slice(0, 10), tipo: 'ing', concepto: `${tipo} · ${s.nombre}`, cli: cl, paquete: s.nombre, metodo: METODOS[Math.floor(r() * 4)], suc: su, monto: Math.round((s.precio * (tipo === 'Seña' ? .3 : tipo === 'Cuota' ? .25 : .45) * (1.6 + r())) / 10) * 10 });
    }
    if (r() < .22) { const su = SUCS[r() < .5 ? 0 : 1], s = sal[Math.floor(r() * sal.length)];
      mov.push({ f: f.toISOString().slice(0, 10), tipo: 'egr', concepto: r() < .7 ? `Pago a proveedor · ${s.nombre}` : 'Publicidad en redes', cli: '', paquete: s.nombre, metodo: 'Transferencia', suc: su, monto: Math.round((800 + r() * 2400) / 10) * 10 }); }
  }
  // los pagos de los clientes del prototipo, para que coincidan con su ficha
  PERSONAS.filter(esCliente).forEach(p => (p.cuotas || []).slice(0, p.pagas || 0).forEach((m, i) => { const f = new Date(hoy); f.setDate(hoy.getDate() - (p.pagas - i) * 21 - 2);
    mov.push({ f: f.toISOString().slice(0, 10), tipo: 'ing', concepto: `${i ? 'Cuota ' + i : 'Seña'} · ${p.viaje}`, cli: p.nombre, paquete: (SAL0[p.sal] || {}).nombre || p.viaje, metodo: METODOS[i % 3], suc: p.suc, monto: m }); }));
  MOV = mov;
  return movimientos();
}
