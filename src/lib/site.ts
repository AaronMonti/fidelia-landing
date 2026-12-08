// Contenido del sitio. Los campos marcados con TODO requieren dato real antes de publicar.

export const site = {
  name: 'fidelia',
  tagline: 'ingeniería de alimentos',
  // TODO: datos de contacto reales
  email: 'hola@fidelia.ar',
  whatsapp: '5491100000000',
  whatsappLabel: '+54 9 11 0000-0000',
  // TODO: ciudad y mercado reales
  location: 'Buenos Aires, Argentina',
};

export const navLinks = [
  { href: '#servicios', label: 'Servicios' },
  { href: '#metodo', label: 'Método' },
  { href: '#nosotras', label: 'Nosotras' },
  { href: '#preguntas', label: 'Preguntas' },
];

export const fields = [
  { value: '02', label: 'ingenieras en alimentos', detail: 'a cargo de cada proyecto, sin intermediarios' },
  { value: 'HACCP', label: 'inocuidad y sistema', detail: 'planes, registros y preparación de auditorías' },
  { value: 'Piloto a planta', label: 'transferencia', detail: 'parámetros validados en línea de producción' },
  { value: 'Codex·ANMAT', label: 'rotulado', detail: 'marco regulatorio y declaraciones' },
];

export const pains = [
  {
    title: 'El lote sale distinto',
    body: 'En la mesada funciona. En planta, cada corrida mueve algo: humedad, temperatura, tiempo de mezcla. La variación no se corrige con más controles de calidad, se corrige definiendo el proceso.',
  },
  {
    title: 'La auditoría llega antes que los papeles',
    body: 'Un plan HACCP armado a las corridas no se sostiene en una inspección. Tampoco un registro que nadie completó. El sistema tiene que existir antes de que lo pidan.',
  },
  {
    title: 'El producto no llega al estante',
    body: 'La vida útil no cierra, el rotulado no cumple, el costo unitario no deja margen. Cualquiera de los tres frena un desarrollo que ya estaba aprobado.',
  },
];

export const services = [
  {
    title: 'Inocuidad y HACCP',
    body: 'Diseño e implementación de planes HACCP, BPM y POES. Identificación de peligros, puntos críticos de control, límites y verificación.',
    tags: ['HACCP', 'BPM', 'POES', 'auditorías'],
  },
  {
    title: 'Desarrollo y reformulación',
    body: 'Formulación desde cero o ajuste de una receta existente: reducción de sodio, azúcar o grasa, limpieza de etiqueta, sustitución de aditivos.',
    tags: ['formulación', 'clean label', 'aditivos'],
  },
  {
    title: 'Escalado y transferencia',
    body: 'Del piloto a la línea. Definición de parámetros críticos, validación de proceso y acompañamiento en las primeras corridas de producción.',
    tags: ['escalado', 'validación', 'línea'],
  },
  {
    title: 'Vida útil y estabilidad',
    body: 'Estudios de vida útil, análisis de mecanismos de deterioro y criterios objetivos de liberación de lote.',
    tags: ['shelf life', 'estabilidad', 'liberación'],
  },
  {
    title: 'Rotulado y regulación',
    body: 'Ajuste de rótulos y declaraciones al marco vigente, revisión de alegaciones y consistencia entre ficha técnica y etiqueta.',
    tags: ['rotulado', 'Codex', 'alegaciones'],
  },
  {
    title: 'Costos y merma',
    body: 'Reformulación por costo, rendimiento de proceso y reducción de descarte sin comprometer la especificación del producto.',
    tags: ['rendimiento', 'merma', 'costo unitario'],
  },
];

export const methodSteps = [
  {
    title: 'Diagnóstico',
    body: 'Relevamiento de planta, proceso, documentación y producto. Se define qué falla y qué se puede sostener con los recursos disponibles.',
  },
  {
    title: 'Rediseño',
    body: 'Formulación, parámetros y especificación. Primero en papel, después en mesada, con criterios medibles de aceptación.',
  },
  {
    title: 'Piloto',
    body: 'Corridas chicas con medición. Se ajusta lo que la teoría no anticipó y se fija el rango real de operación.',
  },
  {
    title: 'Escalado',
    body: 'Transferencia a línea con validación en producción. El proceso se documenta con los números de la planta, no del laboratorio.',
  },
  {
    title: 'Acompañamiento',
    body: 'Seguimiento de las primeras producciones, auditoría interna y ajuste del sistema cuando cambia un insumo o un equipo.',
  },
];

export const deliverables = [
  { title: 'Protocolo de proceso', body: 'Parámetros críticos, rangos y puntos de control, escritos para que los use quien opera.' },
  { title: 'Ficha técnica', body: 'Especificación de producto terminado y de materias primas, con métodos de análisis.' },
  { title: 'Plan HACCP', body: 'Análisis de peligros, PCC, límites críticos, monitoreo y registros asociados.' },
  { title: 'Informe de vida útil', body: 'Diseño del estudio, resultados y criterios de liberación de lote.' },
  { title: 'Plan de validación', body: 'Qué se mide en la línea, con qué método y qué resultado se considera conforme.' },
];

export const faq = [
  {
    q: '¿Trabajan con empresas chicas o solo con plantas grandes?',
    // TODO: confirmar el criterio comercial real antes de publicar
    a: 'Trabajamos con el tamaño de operación que exista. Un emprendimiento con un solo equipo y una planta con varias líneas necesitan cosas distintas, pero el criterio es el mismo: que el proceso se pueda repetir y documentar.',
  },
  {
    q: '¿Pueden tomar un producto que ya está en producción?',
    a: 'Sí. La mayoría de los proyectos empiezan con algo que ya se vende y no termina de salir igual. Se diagnostica sobre lo que hay, sin rearmar desde cero lo que ya funciona.',
  },
  {
    q: '¿Firman acuerdos de confidencialidad?',
    a: 'Sí, antes de recibir formulaciones, planos de proceso o información de proveedores.',
  },
  {
    q: '¿Trabajan en planta o a distancia?',
    a: 'El diagnóstico y la validación requieren presencia en planta. El desarrollo, la documentación y el seguimiento se pueden hacer a distancia.',
  },
  {
    q: '¿Qué pasa si el producto no se puede reformular?',
    a: 'Se dice. Si el problema es de costo, de equipamiento o de mercado y no de formulación, conviene saberlo antes de invertir en un desarrollo.',
  },
];

export const people = [
  {
    // TODO: nombre real, especialidad y credenciales
    name: '[ nombre ]',
    role: 'Dirección técnica',
    bio: 'Inocuidad, sistemas de gestión y cumplimiento normativo. Acompaña la implementación en planta hasta que el sistema funciona sin nosotras.',
  },
  {
    // TODO: nombre real, especialidad y credenciales
    name: '[ nombre ]',
    role: 'Desarrollo y proceso',
    bio: 'Formulación, escalado y transferencia a línea. Traduce una receta de mesada en parámetros que la planta puede repetir.',
  },
];

export const contact = {
  headline: 'Contame qué está fallando.',
  sub: 'Un párrafo con el problema alcanza. Respondemos con una primera lectura y, si hace falta, una llamada.',
};

export const contactForm = {
  label: 'formulario',
  title: 'Escribinos',
  topics: [
    { value: 'diagnostico', label: 'Diagnóstico' },
    { value: 'consulta', label: 'Consulta general' },
    { value: 'otro', label: 'Otro' },
  ],
  name: 'Nombre',
  namePlaceholder: 'Tu nombre',
  email: 'Email',
  emailPlaceholder: 'nombre@empresa.com',
  topic: 'Motivo',
  message: 'Mensaje',
  messagePlaceholder: 'Producto, qué no sale igual, planta y escala…',
  submit: 'Enviar consulta',
  sending: 'Enviando…',
  sent: 'Enviado',
  privacy: 'Usamos tus datos solo para responder esta consulta.',
  error: 'No pudimos enviar el mensaje. Probá de nuevo o escribinos por WhatsApp.',
};
