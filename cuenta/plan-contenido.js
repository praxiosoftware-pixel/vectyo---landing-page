// Plan de contenido de Instagram · 1 mes (7 de diciembre de 2026 al 3 de enero de 2027).
// Lo dibuja Work Now → "Plan de contenido" (#/work/plan) en app.js. Cada tarea tiene un id fijo:
// lo que cada cuenta tilda se guarda en su agenda privada (tabla agenda, nota "plan:<PLAN.id>:<id de tarea>").
// Si se cambia el texto de una tarea, no se pierde lo tildado mientras el id siga igual.
//
// REGLAS DE TEXTO (de Luciano): nunca mencionar que trabajamos con IA, ni nombres del equipo en las piezas,
// ni cifras o resultados sin medir. Usuario de Instagram: @vectyo.software.

export const PLAN = {
  id: '2026-12',
  titulo: 'Plan de contenido · Instagram',
  periodo: '7 de diciembre de 2026 al 3 de enero de 2027',
  bajada: 'Un mes para que el perfil se vea como una agencia seria y empiecen a entrar consultas. Tres publicaciones por semana, historias todos los días y el perfil ordenado desde la semana 1.',

  // Bloques de "qué y por qué": se ven plegados, se abren tocando el título.
  bases: [
    {
      id: 'objetivo', titulo: 'Objetivo', icono: 'trofeo',
      texto: [
        '**Conseguir consultas por DM y WhatsApp.** No crecer en seguidores por crecer.',
        'Semana 1: medir cuántas consultas entran hoy (la línea base). En la revisión del lunes 14 se fija la meta de consultas por semana.',
        'Cada pieza tiene que dejar claro qué hacemos, mostrar que ya lo hicimos para negocios reales y terminar con un paso fácil: la **auditoría gratis en 24 h**.',
      ],
    },
    {
      id: 'publico', titulo: 'A quién le hablamos', icono: 'clientes',
      texto: [
        'Dueños de pymes y comercios de Argentina y Latinoamérica: barberías, centros y estudios con turnos, comercios con stock, importadoras, escuelas e instituciones.',
        'Su dolor: turnos en un cuaderno, WhatsApp a toda hora, stock de memoria, una web que no trae consultas.',
        'Les hablamos de vos, claro y sin tecnicismos. Ellos no compran tecnología: compran tiempo y orden.',
      ],
    },
    {
      id: 'pilares', titulo: 'De qué hablamos (4 pilares)', icono: 'chispa',
      texto: [
        '**1 · Casos reales** (confianza): Allegra, Reisim, San Vicente, 420 Kioscos y los que vengan, siempre con permiso del cliente.',
        '**2 · Servicios y consejos** (educar y llevar a la auditoría): señales de que necesitás un sistema, qué hace un bot de WhatsApp, cómo pedir la auditoría.',
        '**3 · La oficina de Vectyo** (personalidad y alcance): los episodios con los personajes.',
        '**4 · Detrás de escena** (cercanía, sobre todo en historias): cómo trabajamos, pantallas de proyectos en curso, el día a día.',
      ],
    },
    {
      id: 'esteticas', titulo: 'Estéticas que usamos', icono: 'imagen',
      texto: [
        '**Carruseles de servicio:** editorial "The Startup": blanco hueso y negro con un solo acento, palabras clave en píldoras, flechas en cápsula. La base es el carrusel de Allegra (v2).',
        '**Casos:** foto real a sangre o captura del sistema, título grande y pesado, como Allegra y San Vicente.',
        '**Reels con motion graphics:** motor de Vectyo con cortes al ritmo de la música, golpes de color, transiciones y drop. Looks: editorial, minimal o brutalista según el tema.',
        '**La oficina de Vectyo:** personajes 3D con la remera de la marca y el título en la caja de arriba (como los episodios publicados).',
        '**Historias:** las 18 estéticas de las destacadas como plantillas (revista, suizo, cine, Y2K, terminal…) y fotos reales del día a día.',
        '**Portadas:** Instagram muestra la grilla en 3:4. Lo importante va en el centro, porque se recortan los costados.',
      ],
    },
    {
      id: 'grilla', titulo: 'Cómo se arma la grilla', icono: 'organigrama',
      texto: [
        'En el celular la grilla tiene 3 columnas y cada semana suma una fila: **lunes servicio · miércoles reel · viernes caso**.',
        'Así cada fila tiene un caso, un reel y un post de servicio, y la grilla se ve ordenada.',
        'Los reels que son solo para audiencia (por ejemplo, divulgación) se publican igual, pero sin mostrarlos en la grilla: quedan en la pestaña Reels.',
      ],
    },
    {
      id: 'herramientas', titulo: 'Herramientas', icono: 'terminal',
      texto: [
        '**`/vectyo-post`**: carruseles y placas (1080 × 1350) en el estilo editorial.',
        '**`/vectyo-reel`**: reels con motion graphics, con el motor de Vectyo.',
        '**`/vectyo-oficina`**: episodios de La oficina (idea → voces → video → MP4). Las historias están en Academia → Prompts disponibles.',
        '**`/vectyo-video-corporativo`**: videos más largos de casos o de la marca.',
        '**Artlist Pro**: fotos, música y video con licencia.',
        '**Plantillas de historias**: `instagram/destacadas/2026-12-destacadas/_fuente/historias.html`.',
        '**Meta Business Suite**: programar publicaciones y ver estadísticas. **WhatsApp Business**: respuestas rápidas.',
        '**Work Now → Pipeline**: cada consulta que entra se carga ahí con su etapa y su próxima acción.',
      ],
    },
    {
      id: 'reglas', titulo: 'Reglas de texto (no negociables)', icono: 'candado',
      texto: [
        '**Nunca mencionar que trabajamos con IA.** Se dice automatización, bots de WhatsApp, asistente virtual, sistemas a medida.',
        'Ni nombres del equipo en las piezas: la firma es siempre Vectyo, con el logo oficial.',
        'Nada de cifras ni resultados sin medir ("duplicá tus ventas", "miles de clientes"). Los casos, solo con permiso del cliente.',
        'Voseo, frases cortas, títulos en tipo oración. Cierre con un llamado: "Comentá PALABRA" o "Pedí tu auditoría gratis".',
        'Usuario: **@vectyo.software**. Marca: **Vectyo** (nunca "Vectyo Systems").',
      ],
    },
    {
      id: 'roles', titulo: 'Quién hace qué', icono: 'perfil',
      texto: [
        '**Luciano:** decide los temas, produce las piezas con las skills y las aprueba.',
        '**Juan:** publica desde el celular, sube las historias de cada día, responde los DMs con las respuestas rápidas y carga cada consulta en Work Now → Pipeline. Todo eso se hace sin IA.',
        'Cada uno tilda lo suyo en este checklist (lo tildado es de cada cuenta).',
      ],
    },
    {
      id: 'historias', titulo: 'Historias de todos los días', icono: 'camara',
      texto: [
        '**Lunes:** aviso del post nuevo + encuesta ("¿Cómo das los turnos hoy? Cuaderno · WhatsApp · Sistema").',
        '**Martes:** detrás de escena (una pantalla de un proyecto en curso, sin datos privados del cliente).',
        '**Miércoles:** compartir el reel + caja de preguntas.',
        '**Jueves:** un consejo rápido en una placa (con las plantillas de las destacadas).',
        '**Viernes:** compartir el caso + sticker de enlace a la auditoría gratis.',
        '**Sábado:** algo humano: la oficina, el mate, el escritorio.',
        '**Domingo:** descanso (o repostear algo de la semana).',
        'Las mejores se suman a la destacada que corresponda.',
      ],
    },
    {
      id: 'medir', titulo: 'Cómo medimos (revisión de los lunes)', icono: 'finanzas',
      texto: [
        '**Consultas por DM y WhatsApp** de la semana (la meta) y pedidos de auditoría gratis.',
        'Guardados y compartidos de cada post: dicen qué contenido sirve.',
        'Visitas al perfil y toques en el link.',
        'Seguidores y likes se miran, pero no deciden nada.',
      ],
    },
  ],

  // Tareas sueltas (además de las del calendario).
  listas: [
    {
      id: 'perfil', titulo: 'Semana 1 · Ordenar el perfil', sub: 'Desde el celular. Detalle en instagram/PLAN-PERFIL-PROFESIONAL.md',
      tareas: [
        { id: 'p-nombre', txt: 'Cambiar el nombre a "Vectyo | Software, webs y automatización"' },
        { id: 'p-bio', txt: 'Cambiar la bio (opción A del plan del perfil, sin mencionar IA)' },
        { id: 'p-cat', txt: 'Elegir y mostrar la categoría' },
        { id: 'p-botones', txt: 'Activar los botones de WhatsApp y correo; link a vectyo.com' },
        { id: 'p-destacadas', txt: 'Subir las 3 destacadas nuevas con sus portadas y sacar la "Quiénes somos" vieja' },
        { id: 'p-archivar', txt: 'Archivar el logo partido en 3' },
        { id: 'p-fijar', txt: 'Fijar Allegra + el reel de la medialuna + Reisim (hasta tener el post de auditoría)' },
        { id: 'p-ocultar', txt: 'Ocultar de la grilla "¿Por qué el cielo es azul?" y "03 Planificación"' },
        { id: 'p-texto03', txt: 'Corregir el texto de "03 Planificación" (dice "Vectyo Systems")' },
        { id: 'p-420', txt: 'Cambiar la portada del reel de 420 Kioscos' },
        { id: 'p-respuestas', txt: 'Cargar las respuestas rápidas de DM (auditoría, precios, qué hacen)' },
        { id: 'p-web', txt: 'Subir la web a GitHub (Instagram corregido + página para Estados Unidos)' },
      ],
    },
    {
      id: 'eeuu', titulo: 'Prueba en Estados Unidos', sub: 'Sin segundo Instagram: web en inglés + LinkedIn',
      tareas: [
        { id: 'u-mail', txt: 'Crear el mail de contacto y cargarlo en sitio/assets/main.js (email)' },
        { id: 'u-linkedin', txt: 'Armar la página de Vectyo en LinkedIn con los 3 casos en inglés' },
        { id: 'u-perfil', txt: 'Poner en el perfil de LinkedIn el link a vectyo.com/en/us-audit.html' },
        { id: 'u-usuario', txt: 'Reservar un usuario de Instagram para Estados Unidos (sin publicar todavía)' },
        { id: 'u-medir', txt: 'Revisar a fin de mes cuántas consultas llegaron desde la página de EE.UU.' },
      ],
    },
    {
      id: 'revision', titulo: 'Revisiones de los lunes', sub: 'Con /vectyo-revision-semanal y las estadísticas de Instagram',
      tareas: [
        { id: 'r-14', txt: 'Lunes 14: línea base de consultas y meta por semana' },
        { id: 'r-21', txt: 'Lunes 21: qué post funcionó mejor y por qué' },
        { id: 'r-28', txt: 'Lunes 28: ajustar los temas de la semana 4' },
        { id: 'r-04', txt: 'Lunes 4 de enero: balance del mes y plan de enero' },
      ],
    },
  ],

  // Calendario. Cada publicación tiene: tipo, pilar, estética, herramienta, qué decir y sus tareas.
  semanas: [
    {
      n: 1, fechas: '7 al 13 de diciembre', foco: 'Ordenar el perfil y abrir la puerta: la auditoría gratis.',
      posts: [
        {
          id: 's1-lun', dia: 'Lunes 7', tipo: 'Carrusel', pilar: 'Servicio', estetica: 'Editorial "The Startup"', herramienta: '/vectyo-post',
          titulo: 'Auditoría gratis en 24 h',
          que: 'Qué revisamos (web, Instagram, cómo te escriben los clientes), qué recibís (las 3 cosas que más clientes te cuestan) y cómo pedirla. Cierre: "Comentá AUDITORÍA". Se fija en el perfil.',
          tareas: [{ id: 's1-lun-p', txt: 'Producir el carrusel "Auditoría gratis en 24 h"' }, { id: 's1-lun-u', txt: 'Publicarlo y fijarlo (reemplaza a Reisim)' }],
        },
        {
          id: 's1-mie', dia: 'Miércoles 9', tipo: 'Reel', pilar: 'La oficina', estetica: 'Personajes 3D', herramienta: '/vectyo-oficina',
          titulo: 'Episodio nuevo de La oficina',
          que: 'Una historia de la categoría "clientes" de Prompts disponibles (la que más risa dé). 50 a 70 s, pausas marcadas, voces reales y subtítulos.',
          tareas: [{ id: 's1-mie-p', txt: 'Elegir la historia y hacer el episodio' }, { id: 's1-mie-u', txt: 'Publicar el reel con portada en el estilo de La oficina' }],
        },
        {
          id: 's1-vie', dia: 'Viernes 11', tipo: 'Carrusel', pilar: 'Caso', estetica: 'Foto real + título grande', herramienta: '/vectyo-post',
          titulo: 'Caso 420 Kioscos: el panel por dentro',
          que: 'El reel ya está: este carrusel muestra las pantallas y qué resuelve cada una. Solo con datos reales y con permiso del cliente.',
          tareas: [{ id: 's1-vie-p', txt: 'Confirmar el permiso y producir el carrusel de 420 Kioscos' }, { id: 's1-vie-u', txt: 'Publicarlo' }],
        },
      ],
    },
    {
      n: 2, fechas: '14 al 20 de diciembre', foco: 'Mostrar el problema que resolvemos: turnos, stock y mensajes.',
      posts: [
        {
          id: 's2-lun', dia: 'Lunes 14', tipo: 'Carrusel', pilar: 'Servicio', estetica: 'Editorial "The Startup"', herramienta: '/vectyo-post',
          titulo: '3 señales de que tu negocio necesita un sistema',
          que: 'Turnos que se pisan, stock que no cierra, ventas anotadas en un cuaderno. Cada señal con su solución en una línea. Cierre: "Comentá SISTEMA".',
          tareas: [{ id: 's2-lun-p', txt: 'Producir el carrusel de las 3 señales' }, { id: 's2-lun-u', txt: 'Publicarlo' }],
        },
        {
          id: 's2-mie', dia: 'Miércoles 16', tipo: 'Reel', pilar: 'Servicio', estetica: 'Motion graphics · look minimal', herramienta: '/vectyo-reel',
          titulo: 'Un mensaje a las 23:47',
          que: 'Un cliente escribe de noche y el bot de WhatsApp le contesta, le pasa el catálogo y le agenda el turno. Cortes al ritmo, chat en pantalla y cierre con "Comentá BOT". 20 a 30 s.',
          tareas: [{ id: 's2-mie-p', txt: 'Hacer el reel "Un mensaje a las 23:47"' }, { id: 's2-mie-u', txt: 'Publicarlo' }],
        },
        {
          id: 's2-vie', dia: 'Viernes 18', tipo: 'Carrusel', pilar: 'Caso', estetica: 'Captura del sistema + título grande', herramienta: '/vectyo-post',
          titulo: 'Allegra: un día con el sistema',
          que: 'De la apertura al cierre de caja: escanear, cobrar, el stock que baja solo y el catálogo web que se actualiza. Con las capturas reales del caso.',
          tareas: [{ id: 's2-vie-p', txt: 'Producir el carrusel de Allegra' }, { id: 's2-vie-u', txt: 'Publicarlo' }],
        },
      ],
    },
    {
      n: 3, fechas: '21 al 27 de diciembre', foco: 'Fiestas: cercanía y personalidad, sin dejar de vender.',
      posts: [
        {
          id: 's3-lun', dia: 'Lunes 21', tipo: 'Carrusel', pilar: 'Servicio', estetica: 'Editorial "The Startup"', herramienta: '/vectyo-post',
          titulo: 'Qué hace un bot de WhatsApp (y qué no)',
          que: 'Sí: responde preguntas, toma pedidos, agenda turnos y te pasa los casos difíciles. No: reemplazarte con tus clientes. Cierre: "Comentá BOT".',
          tareas: [{ id: 's3-lun-p', txt: 'Producir el carrusel del bot de WhatsApp' }, { id: 's3-lun-u', txt: 'Publicarlo' }],
        },
        {
          id: 's3-mie', dia: 'Miércoles 23', tipo: 'Reel', pilar: 'La oficina', estetica: 'Personajes 3D', herramienta: '/vectyo-oficina',
          titulo: 'Especial de fin de año en La oficina',
          que: 'El brindis, el amigo invisible o el pan dulce que nadie quiere cortar. Una historia que escala y un remate de B.',
          tareas: [{ id: 's3-mie-p', txt: 'Hacer el episodio especial de fin de año' }, { id: 's3-mie-u', txt: 'Publicarlo' }],
        },
        {
          id: 's3-sab', dia: 'Sábado 26', tipo: 'Carrusel', pilar: 'Caso', estetica: 'Foto real + título grande', herramienta: '/vectyo-post',
          titulo: 'Reisim por dentro',
          que: 'El 25 es Navidad: el caso sale el sábado. El problema (turnos pisados), el sistema (un solo stock de 4 simuladores) y lo que ve el local en su panel.',
          tareas: [{ id: 's3-sab-p', txt: 'Producir el carrusel de Reisim por dentro' }, { id: 's3-sab-u', txt: 'Publicarlo' }],
        },
      ],
    },
    {
      n: 4, fechas: '28 de diciembre al 3 de enero', foco: 'Cerrar el año con lo que construimos y arrancar 2027 vendiendo.',
      posts: [
        {
          id: 's4-lun', dia: 'Lunes 28', tipo: 'Reel', pilar: 'Caso', estetica: 'Motion graphics · look editorial', herramienta: '/vectyo-reel',
          titulo: 'De cuaderno a sistema',
          que: 'Antes y después en 20 s: el cuaderno de turnos se convierte en la agenda de Reisim y la caja de Allegra. Solo pantallas reales.',
          tareas: [{ id: 's4-lun-p', txt: 'Hacer el reel "De cuaderno a sistema"' }, { id: 's4-lun-u', txt: 'Publicarlo' }],
        },
        {
          id: 's4-mie', dia: 'Miércoles 30', tipo: 'Carrusel', pilar: 'Caso', estetica: 'Collage de casos', herramienta: '/vectyo-post',
          titulo: '2026 en Vectyo: lo que construimos',
          que: 'Una placa por proyecto entregado, con su foto y una línea. Solo trabajos reales y con permiso. Cierre: "¿El tuyo es el próximo?".',
          tareas: [{ id: 's4-mie-p', txt: 'Producir el resumen del año' }, { id: 's4-mie-u', txt: 'Publicarlo' }],
        },
        {
          id: 's4-sab', dia: 'Sábado 2 de enero', tipo: 'Carrusel', pilar: 'Servicio', estetica: 'Editorial "The Startup"', herramienta: '/vectyo-post',
          titulo: 'Empezá 2027 con tu negocio ordenado',
          que: 'El 1 es feriado: sale el sábado. Tres cosas para ordenar en enero (turnos, stock, mensajes) y la auditoría gratis como primer paso.',
          tareas: [{ id: 's4-sab-p', txt: 'Producir el carrusel de arranque de año' }, { id: 's4-sab-u', txt: 'Publicarlo' }],
        },
      ],
    },
  ],

  // Historias: una tarea por semana (se suben todos los días, según "Historias de todos los días").
  historias: [
    { id: 'h-s1', txt: 'Semana 1: historias de lunes a sábado' },
    { id: 'h-s2', txt: 'Semana 2: historias de lunes a sábado' },
    { id: 'h-s3', txt: 'Semana 3: historias de lunes a sábado (24 y 25, saludo de fiestas)' },
    { id: 'h-s4', txt: 'Semana 4: historias de lunes a sábado (31 y 1, saludo de año nuevo)' },
  ],
};

// Todas las tareas tildables, en orden, con su texto.
export function todasLasTareas() {
  const t = [];
  PLAN.listas.forEach((l) => t.push(...l.tareas));
  PLAN.semanas.forEach((s) => s.posts.forEach((p) => t.push(...p.tareas)));
  t.push(...PLAN.historias);
  return t;
}
