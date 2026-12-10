// Misiones de Work Now (#/work/misiones). Una misión es un objetivo con sus pasos ya cargados:
// el panel muestra un paso por vez, con "Objetivo cumplido" y "Siguiente paso", y una barra de progreso.
// Al completar todos los pasos se abre el cierre: números, qué funcionó, qué no y la conclusión.
//
// Dónde se guarda (SQL 28):
//  * prospección: pasos en mision_pasos (cada cuenta el suyo), contactos en mision_contactos (todo el equipo).
//  * plan: los pasos son las tareas de plan-contenido.js y se guardan donde ya estaban (agenda, nota "plan:…").
//  * el cierre de cualquier misión: mision_cierres.
// Los id de misión y de paso no se cambian nunca (son la llave de lo guardado). El texto sí se puede cambiar.
//
// REGLAS DE TEXTO (de Luciano): los mensajes que van a los negocios nunca mencionan IA, ni precios,
// ni resultados que no se midieron, ni nombres del equipo. Firma: Vectyo.
// Todo se tiene que poder hacer sin IA (WhatsApp, Instagram, Google Maps, el celular).

import { PLAN } from './plan-contenido.js';

// Estados de un contacto, en orden. "no_interesa" va aparte: respondió que no.
export const ESTADOS = [
  ['lista', 'En la lista'],
  ['hablado', 'Le escribimos'],
  ['respondio', 'Respondió'],
  ['interesado', 'Interesado'],
  ['auditoria', 'Auditoría enviada'],
  ['llamada', 'Llamada hecha'],
  ['cliente', 'Cliente'],
  ['no_interesa', 'No le interesa'],
];
export const CANALES = [['whatsapp', 'WhatsApp'], ['instagram', 'Instagram'], ['mail', 'Mail'], ['llamada', 'Llamada'], ['otro', 'Otro']];
export const PAISES = ['México', 'Colombia', 'Chile', 'Perú', 'Uruguay', 'Argentina', 'Ecuador', 'Paraguay', 'Bolivia', 'Costa Rica', 'Panamá', 'Guatemala', 'Rep. Dominicana', 'Otro'];

// Mensajes de la prospección. {negocio} se reemplaza por el nombre del negocio al copiar.
// "tu" = México, Colombia, Chile, Perú y el resto; "vos" = Argentina y Uruguay.
export const MENSAJES = {
  a: {
    nombre: 'A · Auditoría gratis',
    tu: 'Hola, ¿cómo estás? Vi {negocio} y me gustó mucho cómo muestran su trabajo. Te escribo de Vectyo: hacemos sistemas a medida para negocios como el tuyo (turnos online, recordatorios por WhatsApp, control de stock). Te puedo armar gratis una auditoría con 3 mejoras concretas para que te escriban y te reserven más fácil. Te la mando en 24 h por acá. ¿Te interesa?',
    vos: 'Hola, ¿cómo estás? Vi {negocio} y me gustó mucho cómo muestran su trabajo. Te escribo de Vectyo: hacemos sistemas a medida para negocios como el tuyo (turnos online, recordatorios por WhatsApp, control de stock). Te puedo armar gratis una auditoría con 3 mejoras concretas para que te escriban y te reserven más fácil. Te la mando en 24 h por acá. ¿Te interesa?',
  },
  b: {
    nombre: 'B · Pregunta por el problema',
    tu: 'Hola, ¿qué tal? Una pregunta rápida para {negocio}: ¿cómo están tomando los turnos hoy? ¿Por WhatsApp, por teléfono, en una agenda? Te pregunto porque en Vectyo armamos sistemas a medida para que eso se ordene solo, y siempre arrancamos entendiendo cómo trabaja cada negocio.',
    vos: 'Hola, ¿qué tal? Una pregunta rápida para {negocio}: ¿cómo están tomando los turnos hoy? ¿Por WhatsApp, por teléfono, en una agenda? Te pregunto porque en Vectyo armamos sistemas a medida para que eso se ordene solo, y siempre arrancamos entendiendo cómo trabaja cada negocio.',
  },
  seguimiento: {
    nombre: 'Seguimiento a las 48 h',
    tu: 'Hola de nuevo 👋 ¿Pudiste ver mi mensaje? La auditoría es gratis y sin compromiso: te la mando en 24 h por acá. Si no es buen momento, dime y no te escribo más.',
    vos: 'Hola de nuevo 👋 ¿Pudiste ver mi mensaje? La auditoría es gratis y sin compromiso: te la mando en 24 h por acá. Si no es buen momento, decime y no te escribo más.',
  },
  respuesta: {
    nombre: 'Al que responde',
    tu: '¡Genial, gracias por responder! Para armarte la auditoría necesito 2 datos: 1) cómo toman los turnos o los pedidos hoy (WhatsApp, teléfono, una planilla…) y 2) qué es lo que más tiempo les come en el día. Con eso, en 24 h te la mando por acá.',
    vos: '¡Genial, gracias por responder! Para armarte la auditoría necesito 2 datos: 1) cómo toman los turnos o los pedidos hoy (WhatsApp, teléfono, una planilla…) y 2) qué es lo que más tiempo les come en el día. Con eso, en 24 h te la mando por acá.',
  },
  llamada: {
    nombre: 'Después de la auditoría',
    tu: '¿Pudiste verla? Si quieres, lo charlamos en una llamada de 20 minutos y te muestro cómo quedaría en tu negocio. ¿Qué día y horario te queda cómodo?',
    vos: '¿Pudiste verla? Si querés, lo charlamos en una llamada de 20 minutos y te muestro cómo quedaría en tu negocio. ¿Qué día y horario te queda cómodo?',
  },
};

// ---------------------------------------------------------------
// Misión 1 · Prospección en Latinoamérica
// ---------------------------------------------------------------
// tipo de paso → qué herramienta dibuja el panel debajo del texto:
//   lista: cargar negocios · escribir: los que están en la lista, con el mensaje listo y "Le escribí"
//   responder: los que respondieron · seguir: los que no respondieron en 48 h · auditorias: interesados
// meta: { cuenta: 'lista' | 'hablados-hoy' | 'interesados', n } → contador "7 de 10" en el paso.
const dia = (n, extra = []) => [
  {
    id: `d${n}-escribir`, etapa: `Día ${n}`, titulo: `Escribile a 10 negocios de la lista`, tipo: 'escribir', meta: { cuenta: 'hablados-hoy', n: 10 },
    que: 'Tocá "Copiar mensaje" en cada negocio (ya sale con su nombre), mandalo por su canal y tocá "Le escribí". El sistema anota la hora para el seguimiento.',
    como: [
      'Escribí de 10 a 12 o de 16 a 19 (hora del país del negocio): es cuando los dueños miran el celular entre clientes.',
      'Si tenés un dato del negocio (un corte que publicaron, una reseña buena), agregalo al principio: se nota que no es un mensaje masivo.',
      'Nunca más de 10 por día por número: WhatsApp puede bloquear el número si escribís a muchos desconocidos de golpe.',
    ],
  },
  {
    id: `d${n}-responder`, etapa: `Día ${n}`, titulo: 'Respondé a los que contestaron', tipo: 'responder',
    que: 'Los que respondieron aparecen abajo. Contestá en menos de 1 hora con el mensaje "Al que responde" y marcá en qué quedó cada uno.',
    como: [
      'Si dice que sí: pasalo a "Interesado" y pedile los 2 datos del mensaje.',
      'Si pregunta el precio: decile que depende de lo que necesite y que con la auditoría le pasamos opciones. Nunca tires un número por chat.',
      'Si dice que no: agradecé, pasalo a "No le interesa" y anotá el motivo en notas (es oro para la conclusión).',
    ],
    mensajes: ['respuesta'],
  },
  ...extra,
];
const seguimiento = (n) => ({
  id: `d${n}-seguir`, etapa: `Día ${n}`, titulo: 'Seguimiento a los que no respondieron en 48 h', tipo: 'seguir',
  que: 'Abajo están los que recibieron el primer mensaje hace más de 48 h y no contestaron. Un solo seguimiento por negocio: después, se deja tranquilo.',
  como: ['Mandá el mensaje de seguimiento por el mismo canal y tocá "Mandé el seguimiento".', 'Si tampoco responde en 3 días, pasalo a "No le interesa" con la nota "sin respuesta".'],
  mensajes: ['seguimiento'],
});
const auditorias = (n) => ({
  id: `d${n}-auditorias`, etapa: `Día ${n}`, titulo: 'Auditorías de los interesados (en 24 h)', tipo: 'auditorias',
  que: 'Cada interesado recibe su auditoría en menos de 24 h. Es la promesa del mensaje: si llega tarde, se enfría.',
  como: [
    'Luciano la arma con /vectyo-auditoria-gratis y el link del negocio.',
    'Si no usás IA: pasale a Luciano por WhatsApp el nombre del negocio, su Instagram o web y los 2 datos que respondió.',
    'Cuando se manda, tocá "Auditoría enviada". Al otro día, mandá el mensaje "Después de la auditoría" para pedir la llamada.',
  ],
  mensajes: ['llamada'],
});

const LATAM = {
  id: 'latam-1',
  tipo: 'prospeccion',
  titulo: 'Prospección Latinoamérica · Ronda 1',
  icono: 'red',
  objetivo: 'Hablar con 50 negocios de Latinoamérica en 5 días hábiles y conseguir las primeras auditorías y llamadas.',
  porque: [
    'Hablamos el mismo idioma que el dueño del negocio, y en Latinoamérica casi ninguna pyme accede hoy a un software hecho a su medida: lo ven como algo de empresas grandes. Ese es el hueco que llenamos.',
    'No vendemos tecnología: vendemos tiempo y orden (turnos que se reservan solos, recordatorios, stock al día).',
    'Esta ronda es para aprender: qué país, qué rubro y qué mensaje responden mejor. La conclusión arma la ronda 2.',
  ],
  metas: [['hablados', 'Negocios con los que hablamos', 50], ['respondieron', 'Respondieron', 10], ['interesados', 'Interesados', 5], ['llamadas', 'Llamadas', 2]],
  pasos: [
    {
      id: 'elegir', etapa: 'Preparación', titulo: 'Elegí país y rubro de esta ronda',
      que: 'Una ronda = 1 o 2 países y 1 rubro. Si mezclamos todo, al final no sabemos qué funcionó.',
      como: [
        '**Recomendación para la ronda 1: México y Colombia, negocios con turnos** (barberías, centros de estética, consultorios, estudios de tatuaje).',
        'Por qué: son mercados grandes que se manejan por WhatsApp, y ya tenemos casos reales de reservas y turnos para mostrar.',
        'Argentina y Uruguay quedan para otra ronda con el mensaje en "vos", así comparamos.',
      ],
    },
    {
      id: 'perfil', etapa: 'Preparación', titulo: 'Revisá que nuestro perfil esté listo para recibir visitas',
      que: 'Antes de responder, el dueño va a mirar @vectyo.software y vectyo.com. Tienen que ver casos reales y cómo pedir la auditoría.',
      como: ['La bio dice qué hacemos y lleva a la auditoría gratis.', 'Las destacadas están arriba (Quiénes somos, Nuestros servicios).', 'Hay al menos 3 publicaciones con casos reales en la grilla.'],
    },
    {
      id: 'lista', etapa: 'Preparación', titulo: 'Armá la lista de 50 negocios', tipo: 'lista', meta: { cuenta: 'lista', n: 50 },
      que: 'Cargá cada negocio abajo con su país, ciudad, rubro, canal y su @ o teléfono público. Todo el equipo ve la lista: si ya está cargado, no lo repitas.',
      como: [
        'Buscá en Google Maps "barbería en Guadalajara", "estética en Medellín", etc., y en Instagram por ciudad.',
        '**Elegí los que:** publicaron en las últimas 2 semanas, tienen WhatsApp o mensajes abiertos y **toman turnos por mensaje** (no tienen link de reservas).',
        'Señal de oro: reseñas que se quejan de que "no contestan" o "no había lugar". Anotalo en notas.',
      ],
    },
    {
      id: 'mensaje', etapa: 'Preparación', titulo: 'Elegí con qué mensaje arrancás',
      que: 'Hay dos mensajes para el primer contacto. Usá A con la mitad de la lista y B con la otra mitad: en el cierre vemos cuál respondió mejor.',
      como: ['El mensaje A ofrece la auditoría gratis directo.', 'El mensaje B pregunta cómo toman los turnos hoy y abre la charla.', 'Cada vez que copiás un mensaje, el sistema anota cuál usaste en ese negocio.'],
      mensajes: ['a', 'b'],
    },
    ...dia(1),
    ...dia(2, [auditorias(2)]),
    ...dia(3, [seguimiento(3), auditorias(3)]),
    ...dia(4, [seguimiento(4), auditorias(4)]),
    ...dia(5, [seguimiento(5), auditorias(5)]),
    {
      id: 'repaso', etapa: 'Cierre', titulo: 'Poné al día el estado de cada negocio',
      que: 'Antes de cerrar, revisá la pestaña Contactos: cada negocio tiene que estar en el estado real (respondió, interesado, no le interesa…). De eso salen los números.',
      como: ['Los que nunca respondieron, aunque hayan recibido seguimiento, quedan en "Le escribimos".', 'Anotá en notas cualquier cosa que te haya dicho un dueño: objeciones, precios que esperaba, qué usa hoy.'],
    },
  ],
};

// ---------------------------------------------------------------
// Misión 2 · el Plan de contenido de Instagram, paso a paso
// ---------------------------------------------------------------
// Los pasos son las tareas de plan-contenido.js, en orden de calendario: perfil → semana 1 → … → historias.
function pasosDelPlan() {
  const pasos = [];
  const lista = (id) => PLAN.listas.find((l) => l.id === id);
  const revisiones = lista('revision')?.tareas || [];
  lista('perfil')?.tareas.forEach((t) => pasos.push({ id: t.id, etapa: 'Ordenar el perfil', titulo: t.txt, que: lista('perfil').sub }));
  PLAN.semanas.forEach((s, i) => {
    if (i > 0 && revisiones[i - 1]) {
      const r = revisiones[i - 1];
      pasos.push({ id: r.id, etapa: `Semana ${s.n} · ${s.fechas}`, titulo: r.txt, que: lista('revision').sub });
    }
    s.posts.forEach((p) => p.tareas.forEach((t) => pasos.push({
      id: t.id, etapa: `Semana ${s.n} · ${s.fechas}`, titulo: t.txt, post: p, foco: s.foco,
    })));
    const h = PLAN.historias[i];
    if (h) pasos.push({ id: h.id, etapa: `Semana ${s.n} · ${s.fechas}`, titulo: h.txt, que: 'De 1 a 3 por día: proceso de trabajo, pantallas de lo que estamos haciendo, encuestas. Una vez por semana, el llamado a la auditoría gratis.' });
  });
  revisiones.slice(PLAN.semanas.length - 1).forEach((r) => pasos.push({ id: r.id, etapa: 'Cierre del mes', titulo: r.txt, que: lista('revision').sub }));
  lista('eeuu')?.tareas.forEach((t) => pasos.push({ id: t.id, etapa: 'Prueba en Estados Unidos', titulo: t.txt, que: lista('eeuu').sub }));
  return pasos;
}

const PLAN_MISION = {
  id: 'plan-' + PLAN.id,
  plan: PLAN.id, // los pasos se guardan con marcarPlan (agenda), como en la pestaña del plan
  tipo: 'plan',
  titulo: 'Plan de contenido · Instagram',
  icono: 'camara',
  objetivo: PLAN.bajada,
  porque: ['Cuando le escribimos a un negocio, lo primero que hace es mirar nuestro Instagram. El perfil tiene que mostrar casos reales y cómo pedir la auditoría.', 'El objetivo no son los seguidores: son las consultas por DM y WhatsApp.'],
  metas: [['publicaciones', 'Publicaciones', 12], ['consultas', 'Consultas (DM + WhatsApp)', null]],
  // Números del cierre que se escriben a mano (los de publicaciones salen de los pasos).
  numerosCierre: [['consultas_dm', 'Consultas por DM'], ['consultas_wa', 'Consultas por WhatsApp'], ['auditorias', 'Auditorías pedidas'], ['seguidores', 'Seguidores nuevos']],
  verMas: '#/work/plan',
  pasos: pasosDelPlan(),
};

export const MISIONES = [LATAM, PLAN_MISION];
export const misionPorId = (id) => MISIONES.find((m) => m.id === id);
