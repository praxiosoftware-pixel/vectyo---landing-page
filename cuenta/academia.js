// Academia de Vectyo (Work Now → Academia). Solo contenido: lo dibuja app.js (vistaAcademia y vistaLeccion).
// Se carga solo al abrir la academia. Solo la ven el equipo y el admin.
//
// Desde el 2026-12-04 (v2) cada lección es un RECORRIDO: una pantalla por paso, con Anterior y Siguiente.
// Regla de escritura: una idea por pantalla, título corto y 1 o 2 líneas (máximo ~25 palabras).
// Lo largo va en `mas` (queda plegado) o no va.
//
// Lección: id, n, oro, icono, tiempo, titulo, bajada (1 frase), cuando (corto), skill, carpeta,
//          pantallas [], checks [] (la pantalla final "¿Salió todo bien?"), errores [] (plegado), siguiente.
// Pantalla: eti (Preparar | Hacer | Revisar | Entregar | Ojo), t, d, y opcionales:
//   cmd      comando para la terminal          prompt   prompt para copiar (va en la pantalla donde se usa)
//   ojo      cartelito de aviso                duenos   el aviso es de precios (dorado: consultar a Luciano)
//   drive    'kit' | 'skills' (botón de bajar) maestro  muestra el prompt maestro dorado
//   lista    [[a, b], …] filas cortas          mensajes [{t, txt}] mensajes para copiar
//   objeciones [[dice, respondé], …] plegables  estudio  botón al estudio de personajes
//   mas      texto extra, plegado en "Ver más"
// Marcas: **negrita** y `código` (se dibujan sin innerHTML).
// Las skills se instalan con el paquete "Skills de Vectyo" (academia/armar_paquete.py lo copia a panel/web/descargas/):
// el integrante baja el ZIP y pega el prompt maestro en Claude Code, que las instala.
// Orden del proceso: recolectar → PDF prototipo → video → venta (5 envío y llamada, 6 presupuesto y cierre).

export const INTRO = {
  titulo: 'Academia Vectyo',
  bajada: 'Aprendé a trabajar en Vectyo paso a paso: de que aparece un cliente a que tiene su prototipo, su video y su presupuesto.',
};

const TENER_SKILL = (nombre) => ({
  eti: 'Preparar', t: 'Fijate que tengas la skill',
  d: `En Claude Code escribí \`/\` y buscá \`${nombre}\`.`,
  ojo: '¿No aparece? Volvé al paso 0 e instalá las skills.',
});
const EN_CLAUDE = 'Pegalo en Claude Code y cambiá lo que está entre < >.';

export const PASOS = [
  {
    id: 'empezar', n: 0, oro: true, icono: 'chispa', tiempo: '20 min, una sola vez',
    titulo: 'Antes de todo: la carpeta, las skills y el prompt maestro',
    bajada: 'Sin esto, nada de lo que sigue funciona. Se hace una sola vez por compu.',
    cuando: 'El primer día',
    pantallas: [
      { eti: 'Preparar', t: 'Las 4 reglas de Vectyo', d: 'Valen para todo lo que hagas, desde el primer día.',
        lista: [['A nombre de Vectyo', 'Logos oficiales, vectyo.com y @vectyo. Nunca nombres del equipo.'], ['Nada inventado', 'Ni números, ni reseñas, ni casos. Lo que no sabés: `[A CONFIRMAR]`.'],
          ['Decide Luciano', 'Precios, clientes, la marca, el panel y los procesos los define Luciano. Vos aportás con tu trabajo; si se te ocurre una mejora, proponésela por el chat.'], ['Si te trabás, preguntá', 'En el chat de trabajo de Work Now.']] },
      { eti: 'Preparar', t: '¿Qué es una skill?', d: 'Una receta guardada para Claude. Ya sabe el paso a paso, los colores, los logos y las reglas: vos la llamás y sale con calidad Vectyo.',
        lista: [['Se usan en', 'Claude Code'], ['Viven en', '`Como trabaja Vectyo/.claude/skills/`'], ['Se llaman con', '`/` y el nombre, por ejemplo `/vectyo-pdf-prototipo`']],
        mas: 'Antes de construir, la skill te hace 2 o 3 preguntas. Contestalas con calma: de eso depende el resultado.' },
      { eti: 'Preparar', t: 'Instalá Claude Code', d: 'Es donde corren las skills. Bajá la app de escritorio de Claude y entrá a la pestaña **Code** con tu cuenta.' },
      { eti: 'Preparar', t: 'Instalá Python', d: 'Lo usan las skills para los PDF y los videos. Bajalo de python.org.', ojo: 'En la instalación, tildá **"Add python.exe to PATH"**.' },
      { eti: 'Hacer', t: 'Bajá la carpeta "Como trabaja Vectyo"', d: 'Descomprimila en un lugar fijo, por ejemplo `Documentos`. Después no la muevas.', drive: 'kit' },
      { eti: 'Hacer', t: 'Bajá el ZIP de las skills', d: 'Dejalo en la carpeta "Como trabaja Vectyo" o en Descargas. **No hace falta descomprimirlo.**', drive: 'skills' },
      { eti: 'Hacer', t: 'Pegá el prompt maestro', d: 'En Claude Code, abrí la carpeta "Como trabaja Vectyo", copiá el prompt maestro y pegalo como primer mensaje. **Instala solo las skills y los programas que usan.**', maestro: true,
        ojo: 'Cuando te pida permiso para instalar, decile que sí. Al terminar, cerrá Claude Code y abrilo de nuevo.',
        mas: 'Cuando haya skills nuevas, bajá el ZIP otra vez y volvé a pegar el prompt maestro: las reemplaza. En otra IA (Claude.ai, ChatGPT) el prompt maestro sirve solo como contexto de la marca.' },
      { eti: 'Revisar', t: 'Probá que esté todo', d: 'Con Claude Code abierto de nuevo en la carpeta, pegá este prompt de prueba.',
        prompt: 'Revisá que esta carpeta esté bien instalada: 1) decime en una línea qué es Vectyo y cómo habla, 2) listame las skills que tenés disponibles, 3) decime dónde están los logos oficiales de Vectyo y cuál usarías sobre fondo oscuro. No crees ni modifiques ningún archivo.' },
    ],
    checks: ['Claude habla de vos y dice "Vectyo" (nunca "Vectio").', 'Al escribir `/` aparecen las skills.', 'Sabe dónde están los logos oficiales.'],
    errores: ['Abrir en Claude Code una carpeta de más arriba (Documentos entero).', 'No reiniciar Claude Code después de instalar: las skills no aparecen.', 'Pedirle a una IA que dibuje el logo. Siempre los archivos oficiales.'],
    siguiente: 'marca',
  },
  {
    id: 'marca', n: 1, icono: 'lupa', tiempo: '10 min',
    titulo: 'Identificar la marca y el nicho',
    bajada: 'Antes de buscar nada: quién es, qué vende, a quién y en qué rubro está.',
    cuando: 'Apenas aparece un cliente', skill: '/vectyo-recolectar-cliente',
    pantallas: [
      { eti: 'Preparar', t: 'Juntá lo mínimo', d: 'El nombre del negocio y su @ de Instagram, su web o su Google Maps. Con uno alcanza.' },
      { eti: 'Hacer', t: 'Respondé 6 preguntas', d: 'Con eso ya sabés con quién estás hablando.',
        lista: [['1', 'El nombre exacto, como en su logo'], ['2', 'El nicho, en dos palabras'], ['3', 'Qué vende y a quién'], ['4', 'Dónde está'], ['5', 'Cómo le llegan los clientes y cómo toma pedidos'], ['6', 'Su estética, en una línea']] },
      { eti: 'Hacer', t: 'Pedíselo a la skill', d: EN_CLAUDE,
        prompt: '/vectyo-recolectar-cliente <nombre del negocio> <@instagram o link>\nPrimero solo el paso 1: identificá la marca y el nicho con las 6 preguntas y mostrámelas antes de seguir.' },
      { eti: 'Revisar', t: 'Lo que no sabés, marcalo', d: 'Lo que no se puede confirmar queda como `[A CONFIRMAR]`. Es una pregunta para la llamada, no un dato para inventar.',
        mas: 'Cada nicho tiene su idea estrella en `pdf-prototipo/nichos.md`. Si el rubro no está, se usa el más parecido.' },
    ],
    checks: ['Sabés el nicho en dos palabras.', 'El nombre está escrito como en su logo (Merlé, no Merle).', 'Los huecos dicen `[A CONFIRMAR]`.'],
    errores: ['Arrancar a diseñar sin saber el nicho.', 'Suponer cómo toma turnos sin haberlo visto.'],
    siguiente: 'recolectar',
  },
  {
    id: 'recolectar', n: 2, icono: 'carpeta', tiempo: '30 a 45 min',
    titulo: 'Recolectar la información del cliente',
    bajada: 'Juntás todo lo público del negocio en una carpeta ordenada. Es la base del prototipo, del video y del presupuesto.',
    cuando: 'Después del paso 1', skill: '/vectyo-recolectar-cliente', carpeta: 'clientes/<slug>/',
    pantallas: [
      TENER_SKILL('/vectyo-recolectar-cliente'),
      { eti: 'Hacer', t: 'Pegá este prompt', d: EN_CLAUDE,
        prompt: '/vectyo-recolectar-cliente <nombre del negocio> <@instagram o link de Google Maps>\nCreá su carpeta con la estructura de Vectyo, hacé el relevamiento completo con fuentes y fechas, y al final mostrame en 5 líneas: nicho, lo mejor que tiene, lo que más le falta, la idea estrella sugerida y qué hay que confirmar.',
        mas: 'Recorre Instagram, Google Maps (con 2 o 3 reseñas), la web, WhatsApp Business y 2 competidores. Cada dato queda con link y fecha en `fuentes.md`.' },
      { eti: 'Revisar', t: 'Así queda la carpeta', d: 'La arma la skill. Vos solo fijate que esté.',
        lista: [['notas.md', 'La ficha: próxima acción y avance'], ['01-relevamiento/', 'Datos y fuentes'], ['02-material/', 'Logo, fotos y textos'], ['03-prototipo/', 'El PDF (paso 3)'], ['04-video/', 'El video (paso 4)'], ['06-conversacion/', 'Chats y llamada (paso 5)'], ['05-presupuesto/', 'El presupuesto (paso 6)'], ['07-produccion/', 'Lo que se construye']] },
      { eti: 'Revisar', t: 'La ficha te dice qué sigue', d: 'Arriba de `notas.md` está la **próxima acción** con fecha. Abajo, los 8 pasos del proceso: cada skill tilda el suyo.',
        lista: [['1 y 2', 'Marca y relevamiento'], ['3 y 4', 'PDF y video'], ['5 y 6', 'Envío y llamada'], ['7 y 8', 'Presupuesto y arranque']] },
      { eti: 'Revisar', t: 'Leé el relevamiento', d: 'Abrí `01-relevamiento/relevamiento.md`. Se lee en 3 minutos.' },
      { eti: 'Ojo', t: '¿Te escribió él?', d: 'Contestale primero, en menos de 2 h, con `/vectyo-hablar-cliente`. Decile que le preparás una idea y cuándo la tiene (24 a 48 h).',
        ojo: 'Si le escribís vos, no le mandes nada todavía: el primer mensaje ya va con el PDF y el video.' },
      { eti: 'Ojo', t: 'Nombres y claves', d: 'Todo sin espacios ni tildes y con fechas `AAAA-MM-DD`: `2026-12-04-whatsapp.txt`.',
        ojo: '**Nunca guardes contraseñas** del cliente en la carpeta. Ni fotos de terceros para las piezas.' },
    ],
    checks: ['Está la carpeta con `notas.md`.', 'Cada dato tiene su fuente.', 'Hay una idea estrella sugerida.', 'Anotaste lo que falta preguntar.'],
    errores: ['Carpetas con nombres libres ("cliente nuevo final 2").', 'Datos sin fuente que nadie puede verificar.', 'Dos negocios en la misma carpeta.'],
    siguiente: 'prototipo',
  },
  {
    id: 'prototipo', n: 3, icono: 'imagen', tiempo: '40 min a 1 h',
    titulo: 'Armar el PDF prototipo',
    bajada: 'Una propuesta visual con la marca del cliente y una idea funcionando. Sin precio.',
    cuando: 'Con el relevamiento listo', skill: '/vectyo-pdf-prototipo', carpeta: 'clientes/<slug>/03-prototipo/',
    pantallas: [
      TENER_SKILL('/vectyo-pdf-prototipo'),
      { eti: 'Hacer', t: 'Pegá este prompt', d: 'Te va a preguntar 3 cosas. Contestá con el relevamiento al lado.',
        prompt: '/vectyo-pdf-prototipo <slug del cliente>\nUsá el relevamiento de su carpeta. Antes de construir, preguntame la idea estrella, las reglas clave y qué destacar. Guardá todo en 03-prototipo/ y mostrame la hoja de revisión.' },
      { eti: 'Hacer', t: 'Una sola idea estrella', d: 'Que se entienda en una frase y se vea en el celular.',
        lista: [['Barbería', 'Club de tokens'], ['Estudio de modelaje', 'Portal de alumnas'], ['Restaurante', 'Carta QR con pedido por WhatsApp']] },
      { eti: 'Revisar', t: 'Mirá la hoja de revisión', d: 'Buscá textos pisados, títulos de más de 2 líneas y pantallas cortadas.',
        cmd: 'python .claude/skills/vectyo-pdf-prototipo/armar.py clientes/<slug>/03-prototipo/contenido.json --png',
        mas: 'Para cambiar algo, pedíselo a Claude ("el título más corto") y que lo regenere. Los textos viven en `contenido.json`.' },
      { eti: 'Ojo', t: 'Solo a nombre de Vectyo', d: 'Firma solo Vectyo, con su logo oficial.', ojo: '**Sin precio** y sin prometer resultados ("vas a duplicar clientes" ✗).' },
      { eti: 'Entregar', t: 'Todavía no lo mandes', d: 'El PDF sale junto con el video y un mensaje, los tres el mismo día. Seguí con el video.' },
    ],
    checks: ['Se llama `Prototipo-<Negocio>.pdf`.', 'La idea se entiende con solo ver la portada.', 'No hay nada cortado ni pisado.', 'No tiene precio ni nombres del equipo.'],
    errores: ['Meter tres ideas en el mismo PDF.', 'Un diagnóstico que se burla de lo que tienen.', 'Usar fotos de reseñas o de clientes.'],
    siguiente: 'video',
  },
  {
    id: 'video', n: 4, icono: 'play', tiempo: '30 min',
    titulo: 'Ese PDF, en un video',
    bajada: 'El mismo prototipo en un video vertical de 30 a 50 s con música. Se manda junto con el PDF.',
    cuando: 'Con el PDF aprobado', skill: '/vectyo-video-prototipo', carpeta: 'clientes/<slug>/04-video/',
    pantallas: [
      TENER_SKILL('/vectyo-video-prototipo'),
      { eti: 'Hacer', t: 'Pegá este prompt', d: 'Arma el guion solo, a partir del PDF.',
        prompt: '/vectyo-video-prototipo <slug del cliente>\nArmá el video vertical a partir del PDF prototipo. Mostrame el guion en texto antes de exportar, revisá la hoja de cuadros y exportalo con música cálida como Video-<Negocio>.mp4.' },
      { eti: 'Revisar', t: 'Leé el guion', d: 'Gancho de 2 segundos, títulos de 8 palabras como mucho y 30 a 50 s en total.' },
      { eti: 'Revisar', t: 'Mirá los cuadros', d: 'Sale una imagen con un cuadro por escena. Buscá títulos cortados o el cartel `[LOGO OFICIAL VECTYO]`.',
        cmd: 'python .claude/skills/motor-vectyo/cuadros.py clientes/<slug>/04-video' },
      { eti: 'Entregar', t: 'Música y MP4', d: 'Música `calido` (comida, estética), `energico` (gimnasios) o `sobrio` (profesionales).',
        cmd: 'python .claude/skills/motor-vectyo/sonido.py clientes/<slug>/04-video --estilo calido\npython .claude/skills/motor-vectyo/exportar.py clientes/<slug>/04-video clientes/<slug>/04-video/Video-<Negocio>.mp4',
        ojo: 'Música solo la de la skill o de Artlist. El logo lo pone el motor: nunca a mano.' },
      { eti: 'Entregar', t: 'Ahora empieza la venta', d: 'Con el PDF y el video listos, seguís en el paso 5: el mensaje de envío y la llamada.',
        ojo: 'Si el MP4 pesa más de ~16 MB, por WhatsApp mandalo como **documento** para que no lo comprima.' },
    ],
    checks: ['Dura entre 30 y 50 s.', 'El gancho se entiende sin sonido.', 'Se ve el logo de Vectyo al final.', 'Lo miraste entero una vez.'],
    errores: ['Copiar los textos largos del PDF.', 'Exportar sin mirar los cuadros.', 'Mandar el video sin el PDF.'],
    siguiente: 'hablar',
  },
  {
    id: 'hablar', n: 5, icono: 'mensaje', tiempo: '20 min de llamada + mensajes',
    titulo: 'La venta: envío y llamada',
    bajada: 'Mandás el PDF y el video, conseguís la llamada de 20 minutos y escuchás. Sin precios todavía.',
    cuando: 'Con el PDF y el video listos', skill: '/vectyo-hablar-cliente', carpeta: 'clientes/<slug>/06-conversacion/',
    pantallas: [
      { eti: 'Preparar', t: 'Cada mensaje, un solo objetivo', d: 'Llevar a la persona al paso siguiente.',
        lista: [['Consulta', '→ prepararle su idea (PDF + video)'], ['Envío', '→ llamada de 20 min con día y hora'], ['Llamada', '→ presupuesto en 48 h'], ['Presupuesto', '→ seña y brief'], ['Seguimiento', '→ un sí, un no o una fecha']] },
      { eti: 'Hacer', t: 'Presentate', d: 'Corto y siempre como Vectyo.',
        mensajes: [{ t: 'Presentación', txt: 'Soy <tu nombre>, de Vectyo. Somos una comunidad de programadores, diseñadores y creadores que trabajan con IA y armamos lo que los negocios necesitan para vender más: webs, sistemas, asistentes de WhatsApp y redes.' }] },
      { eti: 'Hacer', t: 'Arrancá la charla', d: 'Contestá en menos de 2 h. Cerrá siempre con una pregunta.',
        mensajes: [
          { t: 'Si te escribió', txt: '¡Hola <nombre>! Gracias por escribir. Soy <tu nombre>, de Vectyo. Para ayudarte bien, ¿me pasás el @ o la web de tu negocio y qué vendés? Con eso te preparo una idea concreta para vos.' },
          { t: 'Si le escribís vos', txt: '¡Hola! Soy <tu nombre>, de Vectyo. Estuve mirando el Instagram de <negocio> y me encantó <algo real y concreto>. Armamos una idea de cómo podrían <resultado con sus palabras>. ¿Te la mando? Son 2 minutos de ver, sin compromiso.' }] },
      { eti: 'Hacer', t: 'Mandá el prototipo', d: 'En mensajes separados: una línea, el **video**, el **PDF** y la pregunta con dos horarios.',
        mensajes: [{ t: 'Prototipo y video', txt: '<nombre>, te paso la idea que armamos para <negocio> 👇\nLa pensamos a partir de lo que más elogian tus clientes: <algo real>. ¿Lo charlamos 20 minutos? ¿Te queda mejor el <día> a las <hora> o el <día> a las <hora>?' }] },
      { eti: 'Hacer', t: 'La llamada de 20 minutos', d: 'Escuchás más de lo que hablás. Qué le pareció el prototipo, qué le pasa hoy y para cuándo lo necesita.',
        lista: [['2 min', 'Apertura'], ['4 min', 'El prototipo'], ['7 min', 'El negocio y el problema'], ['3 min', 'El objetivo'], ['4 min', 'Resumen y fecha del presupuesto']],
        ojo: '**En la llamada no se dan precios.** "Te paso un número bien pensado el <día>."',
        prompt: '/vectyo-hablar-cliente <slug del cliente>\nTengo la llamada <hoy/mañana>. Preparame las preguntas con lo que falta saber del relevamiento y abrime la plantilla de notas.' },
      { eti: 'Entregar', t: 'Anotá la llamada', d: 'Ese mismo día: las notas en `06-conversacion/AAAA-MM-DD-llamada.md` (con sus frases textuales) y un mensaje de gracias con la fecha del presupuesto.',
        mas: 'El presupuesto se arma con esas notas. Si no están, sale genérico.' },
      { eti: 'Hacer', t: 'Preguntá bien', d: 'Tres tipos de pregunta, cada una para algo.',
        lista: [['Para saber más', '"¿Cómo te llegan hoy los clientes?"'], ['Para decidir', '"¿Jueves 11 o viernes 16?"'], ['Para confirmar', '"Entonces necesitás…, ¿es así?"']] },
      { eti: 'Hacer', t: 'Retrucá sin pelear', d: 'Validá, preguntá y proponé un paso. Tocá cada frase para ver qué contestar.',
        objeciones: [
          ['"¿Cuánto sale?" (de entrada)', 'Depende de lo que necesites: no es lo mismo una web que un sistema. Contame cómo te llegan los clientes hoy y te paso una idea concreta.'],
          ['"Está caro"', 'Te entiendo, es una inversión. ¿Lo comparás con algo o es por el momento? → ofrecé la opción más chica. Los cambios de precio los decide Luciano.'],
          ['"Lo pienso y te aviso"', 'Dale. ¿Hay algo que no te cerró o que te gustaría ver distinto? Y si no es para vos, decime tranquilo.'],
          ['"Ahora no es el momento"', 'Perfecto. ¿Te parece si te escribo el <fecha concreta>?'],
          ['"Ya me pasó que no cumplan"', 'Es lógico que desconfíes. Trabajamos por etapas con avances que ves, seña y el resto contra entrega.'],
          ['"No entiendo nada de esto"', 'No hace falta, para eso estamos. ¿Hacemos una llamada de 10 minutos y te lo muestro?'],
          ['"Lo hablo con mi socio"', 'Obvio. ¿Hacemos una llamada corta los tres, o te mando un resumen de 3 líneas para pasarle?'],
          ['"Mandame info"', 'Algo corto (el PDF o el video) y: "¿Lo que más te interesa es <A> o <B>?"'],
          ['No contesta', 'Escribile el día 3, el 7 y el 14. El último: "Te escribo por última vez para no llenarte el chat. Si lo querés retomar, acá estoy."']] },
      { eti: 'Ojo', t: 'Si pregunta precios', d: 'No respondas con números. Decile "lo reviso y te confirmo hoy".', duenos: true,
        ojo: 'Consultalo con **Luciano Duca o Juan Picco Stemphelet**.' },
      { eti: 'Hacer', t: '¿No sabés qué contestar?', d: 'Exportá el chat (WhatsApp → ⋮ → Más → Exportar chat) y pedíselo a la skill.',
        prompt: '/vectyo-hablar-cliente <slug del cliente>\nTe paso el chat (o te cuento la situación). Decime en qué etapa estamos, qué le preocupa y dame 2 o 3 mensajes para mandarle, con cuándo mandarlos.' },
      { eti: 'Entregar', t: 'Cerrá con fecha', d: 'Toda charla termina con algo acordado y fechado. Anotalo en `notas.md` del cliente: la skill tilda el paso y deja la próxima acción.' },
    ],
    checks: ['Mandaste PDF + video + mensaje juntos.', 'La llamada quedó anotada con sus palabras.', 'Cada mensaje cierra con una pregunta fácil.', 'No diste precios ni plazos sin confirmar.'],
    errores: ['Muros de texto o audios de 3 minutos.', 'Tres mensajes seguidos sin respuesta.', 'Inventar urgencias ("últimos cupos").', 'Cerrar con "cualquier cosa avisame".'],
    siguiente: 'presupuesto',
  },
  {
    id: 'presupuesto', n: 6, icono: 'pago', tiempo: '30 min + respuesta de Luciano',
    titulo: 'Presupuesto y cierre',
    bajada: 'Después de la llamada: las opciones, el precio que confirma Luciano, el envío y el arranque.',
    cuando: 'En las 48 h después de la llamada', skill: '/vectyo-pdf-presupuesto', carpeta: 'clientes/<slug>/05-presupuesto/',
    pantallas: [
      TENER_SKILL('/vectyo-pdf-presupuesto'),
      { eti: 'Hacer', t: 'Pegá este prompt', d: 'Te va a hacer 4 preguntas sobre las opciones.',
        prompt: '/vectyo-pdf-presupuesto <slug del cliente>\nUsá las notas de la llamada y el PDF prototipo. Desplegame las preguntas, armame el mensaje de consulta para Luciano y generá el borrador. Cuando te pase los precios confirmados, armá la versión final.' },
      { eti: 'Hacer', t: 'Consultá con Luciano', d: 'La skill te escribe el mensaje. Mandáselo por WhatsApp a **Luciano** y esperá la respuesta.', duenos: true,
        ojo: 'Es obligatorio. Ellos definen el precio, el plazo y la forma de pago.' },
      { eti: 'Hacer', t: 'Cargá los números tal cual', d: 'Pasale a Claude la respuesta. Los precios van exactos, sin redondear.' },
      { eti: 'Revisar', t: 'Generá el PDF', d: 'Si falta la confirmación, sale con la marca **BORRADOR**. Así no se manda por error.',
        cmd: 'python .claude/skills/vectyo-pdf-presupuesto/armar.py clientes/<slug>/05-presupuesto/presupuesto.json --png' },
      { eti: 'Ojo', t: 'El precio no se toca', d: 'Ni descuentos, ni cuotas, ni regalos por tu cuenta.', duenos: true,
        ojo: 'Los nombres del equipo van en la consulta, nunca en el PDF.' },
      { eti: 'Entregar', t: 'Mandalo y seguilo', d: 'Con `/vectyo-hablar-cliente` armás el mensaje de envío. Si no contesta: día 3, 7 y 14.',
        prompt: '/vectyo-hablar-cliente <slug del cliente>\nEl presupuesto ya está confirmado por Luciano. Dame el mensaje para mandárselo y el seguimiento.' },
      { eti: 'Entregar', t: 'Si dice que sí: el arranque', d: 'Seña, el brief (un formulario corto del negocio) y la fecha del primer avance.',
        mensajes: [{ t: 'Pasar al arranque', txt: '¡Buenísimo, <nombre>! Para arrancar: 1) la seña por <medio>, 2) te mando un formulario corto para conocer bien el negocio y 3) necesitamos <logo, fotos>. El primer avance lo ves el <fecha>.' }],
        ojo: 'Los accesos (Instagram, dominio) nunca por chat ni en la carpeta: por un canal seguro.' },
    ],
    checks: ['Hubo llamada antes del presupuesto.', 'Luciano confirmó por escrito.', 'El PDF no dice BORRADOR.', 'Hay una opción recomendada y como mucho una más chica.', 'En `notas.md` quedó tildado el paso 7 (y el 8 si arrancó).'],
    errores: ['Mandarlo sin consultar "porque ya sabía el precio".', 'Tres o más opciones: no elige ninguna.', 'Palabras técnicas ("deploy", "backend").'],
    siguiente: 'software',
  },
  {
    id: 'software', n: 7, pronto: true, icono: 'web', tiempo: 'Próximamente',
    titulo: 'Creación del software',
    bajada: 'Con la seña y el brief, el cliente pasa a producción. Esta etapa se planifica más adelante.',
  },
];

// Crear contenido para redes: cada uno con su recorrido y su skill.
export const REDES = [
  {
    id: 'motion', icono: 'crear', titulo: 'Motion graphics', sub: 'La oficina de Vectyo', skill: '/vectyo-oficina', tiempo: '1 a 2 días',
    bajada: 'La serie animada en 3D con los personajes de Vectyo. Videos de 50 a 70 s para ganar audiencia.',
    cuando: 'Con una historia elegida',
    pantallas: [
      TENER_SKILL('/vectyo-oficina'),
      { eti: 'Preparar', t: 'Elegí la historia', d: 'En el estudio, pestaña **Prompts disponibles**: hay más de 300. Tocá **Copiar prompt**.', estudio: true },
      { eti: 'Preparar', t: 'Conocé al elenco', d: 'Cada personaje tiene su forma de ser. Siempre con la remera negra de Vectyo.',
        lista: [['G', 'Vende'], ['F', 'Creativo'], ['D', 'Datos'], ['C', 'Dramático'], ['E', 'Modera'], ['B', 'Remata con una sola palabra']] },
      { eti: 'Hacer', t: 'Pegá el prompt', d: 'La skill propone la idea, escribe las líneas para las voces y espera.', prompt: '/vectyo-oficina <pegá acá el prompt de la historia que elegiste>' },
      { eti: 'Hacer', t: 'Hacé las voces', d: 'Un archivo por línea (`03-f.mp3`) en la carpeta `voces/` del episodio. Con una IA de voces, como ElevenLabs.' },
      { eti: 'Entregar', t: 'Video, sonido y MP4', d: 'La skill hace el resto. Revisá la hoja de cuadros y miralo entero.',
        ojo: 'Funciona lo que se entiende **sin sonido** y escala, con pausas antes del remate.' },
    ],
    checks: ['Dura entre 50 y 70 s.', 'Se entiende sin sonido.', 'B cierra con una sola palabra.'],
    errores: ['Videos de menos de 40 s sin pausas.', 'Cambiar la remera de los personajes.', 'Publicarlo vos: lo sube la cuenta de Vectyo.'],
  },
  {
    id: 'reels', icono: 'celular', titulo: 'Reels', sub: 'Videos cortos de 15 a 40 s', skill: '/vectyo-reel', tiempo: '1 a 2 h',
    bajada: 'Videos verticales con motion graphics: un gancho, una idea y un llamado a la acción.',
    cuando: '2 o 3 por semana',
    pantallas: [
      TENER_SKILL('/vectyo-reel'),
      { eti: 'Hacer', t: 'Pedí 3 ideas', d: 'Elegí una. Si es un dato curioso, tiene que tener fuente.',
        prompt: '/vectyo-reel <tema o problema del cliente>\nProponeme 3 ideas en texto. Cuando elija, armá el guion, mostrame la hoja de cuadros y exportalo con música enérgica y su descripción.' },
      { eti: 'Hacer', t: 'Gancho en 2 segundos', d: 'Una frase corta que frene el dedo: "Te escriben a las 23:40. ¿Y vos?". Una sola idea por reel.' },
      { eti: 'Hacer', t: 'Mostrá, no cuentes', d: 'Chats de WhatsApp, antes y después, pantallas y números grandes. Nada de listas largas.' },
      { eti: 'Entregar', t: 'Revisá y exportá', d: 'Carpeta `redes/AAAA-MM-DD-<tema>/`. Sale con su `descripcion.md`.',
        cmd: 'python .claude/skills/motor-vectyo/cuadros.py redes/<carpeta>\npython .claude/skills/motor-vectyo/sonido.py redes/<carpeta> --estilo energico\npython .claude/skills/motor-vectyo/exportar.py redes/<carpeta>',
        ojo: 'Nada inventado ni prometido ("duplicá tus ventas" ✗).' },
    ],
    checks: ['El gancho se entiende sin sonido.', 'Dura entre 15 y 40 s.', 'Cierra con el logo y un llamado claro.'],
    errores: ['Dos ideas en el mismo reel.', 'Títulos largos que no se llegan a leer.', 'Música sin licencia.'],
  },
  {
    id: 'posts', icono: 'imagen', titulo: 'Posts y carruseles', sub: 'Placas de 1080×1350', skill: '/vectyo-post', tiempo: '1 h',
    bajada: 'Placas de Instagram con el diseño editorial de Vectyo: fotos de marca a sangre, letra enorme y palabras clave en píldoras.',
    cuando: 'Según el calendario',
    pantallas: [
      TENER_SKILL('/vectyo-post'),
      { eti: 'Hacer', t: 'Elegí el enfoque', d: 'Un problema que el dueño reconoce, un caso real o algo para enseñar.',
        prompt: '/vectyo-post <tema>\nProponeme 2 o 3 enfoques. Cuando elija, armá el carrusel con la estética de Vectyo, mostrame la vista previa y escribí la descripción.' },
      { eti: 'Hacer', t: 'De 5 a 8 placas', d: 'Portada con el gancho y una foto de marca a sangre, y cierre con "Comentá *PALABRA*". Casi todas las placas llevan foto: sin fotos queda genérico.' },
      { eti: 'Revisar', t: 'Mirá la vista previa', d: 'Si ves `[FOTO O CAPTURA REAL]`, falta una imagen.', cmd: 'python .claude/skills/vectyo-post/editorial.py redes/<carpeta>/post.json' },
      { eti: 'Ojo', t: 'Fotos reales', d: 'Capturas reales con permiso del cliente o fotos de Artlist. Nunca de bancos genéricos.' },
    ],
    checks: ['Ningún título pasa de 3 renglones.', 'El texto no tapa la cara, el logo ni la pantalla de la foto.', 'No queda ningún `[FOTO O CAPTURA REAL]` ni AVISO.', 'La última placa pide comentar.'],
    errores: ['Placas de fondo liso sin foto.', 'Placas con mucho texto chico.', 'Números sin fuente.', 'Logo recreado o en dos colores.'],
  },
  {
    id: 'corporativo', icono: 'play', titulo: 'Videos corporativos', sub: 'De 45 a 75 s', skill: '/vectyo-video-corporativo', tiempo: '2 a 3 h',
    bajada: 'Qué es Vectyo, un servicio, el caso de un cliente o el video institucional de un cliente.',
    cuando: 'Para lanzar algo o mostrar un trabajo',
    pantallas: [
      TENER_SKILL('/vectyo-video-corporativo'),
      { eti: 'Preparar', t: 'Elegí el tipo', d: 'Cada uno con su marca.',
        lista: [['Vectyo o un servicio', 'Con la marca de Vectyo'], ['Caso de un cliente', 'Con capturas reales y permiso'], ['Institucional', 'Con la marca y el logo del cliente']] },
      { eti: 'Hacer', t: 'Guion en texto primero', d: 'Una línea por escena, de 7 a 10. Leelo en voz alta antes de animar.',
        prompt: '/vectyo-video-corporativo <qué es Vectyo | servicio | slug del cliente>\nPreguntame el tipo de video, escribime el guion en texto para aprobarlo y después armalo, revisalo y exportalo.' },
      { eti: 'Entregar', t: 'Revisá y exportá', d: 'Música sobria. Si hay locución, va en `audio/`.',
        cmd: 'python .claude/skills/motor-vectyo/cuadros.py <carpeta>\npython .claude/skills/motor-vectyo/sonido.py <carpeta> --estilo sobrio\npython .claude/skills/motor-vectyo/exportar.py <carpeta>',
        ojo: 'Casos solo reales y con permiso. Firma solo Vectyo.' },
    ],
    checks: ['Dura entre 45 y 75 s.', 'El guion se aprobó antes de animar.', 'Las pantallas son capturas reales.'],
    errores: ['Animar sin guion aprobado.', 'Usar capturas de un cliente sin permiso.'],
  },
];
