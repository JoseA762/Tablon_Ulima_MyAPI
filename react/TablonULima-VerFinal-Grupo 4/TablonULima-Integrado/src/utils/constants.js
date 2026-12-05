// CONTRATO · Constantes compartidas por las seis historias.
// Rutas, catálogos de valores y estados. Cambiar un valor requiere acuerdo del grupo (ver CONTRATO.md).

// ===== Rutas =====
export const RUTAS = {
  // HU-1 · Cuenta y acceso
  inicio: '/',
  login: '/login',
  registro: '/registro',
  recuperar: '/recuperar',
  miCuenta: '/mi-cuenta',
  accesoDenegado: '/acceso-denegado',
  admin: '/admin',
  // HU-2 · Publicaciones
  misPublicaciones: '/mis-publicaciones',
  publicar: '/publicar',
  editarAviso: id => `/mis-publicaciones/${id}/editar`,
  fotosAviso: id => `/mis-publicaciones/${id}/fotografias`,
  // HU-3 · Catálogo y búsqueda
  catalogo: '/catalogo',
  aviso: id => `/catalogo/aviso/${id}`,
  vendedor: id => `/catalogo/vendedor/${id}`,
  favoritos: '/favoritos',
  // HU-4 · Ofertas
  ofertas: '/ofertas',
  ofertasRecibidas: '/ofertas?tab=recibidas',
  ofertasEnviadas: '/ofertas?tab=enviadas',
  hilo: id => `/ofertas/${id}`,
  // HU-5 · Acuerdos de entrega
  acuerdos: '/acuerdos',
  acuerdo: id => `/acuerdos/${id}`,
  coordinar: id => `/acuerdos/${id}/coordinar`,
  acuerdoGenerado: id => `/acuerdos/${id}/generado`,
  // HU-6 · Reputación
  calificaciones: '/calificaciones',
  calificar: acuerdoId => `/calificaciones/calificar/${acuerdoId}`,
  perfil: userId => `/perfil/${userId}`
};

export const HOME_BY_ROLE = { USUARIO: RUTAS.catalogo, ADMINISTRADOR: RUTAS.admin };

export const ROLES = { visitante: 'VISITANTE', usuario: 'USUARIO', admin: 'ADMINISTRADOR' };

export const TABS = {
  USUARIO: [
    { label: 'Catálogo', to: RUTAS.catalogo },
    { label: 'Mis publicaciones', to: RUTAS.misPublicaciones, also: [RUTAS.publicar] },
    { label: 'Favoritos', to: RUTAS.favoritos },
    { label: 'Ofertas', to: RUTAS.ofertas },
    { label: 'Acuerdos', to: RUTAS.acuerdos },
    { label: 'Calificaciones', to: RUTAS.calificaciones, also: ['/perfil'] },
    { label: 'Mi cuenta', to: RUTAS.miCuenta }
  ],
  // HU-7 no forma parte del alcance: solo «Reportes» tiene vista.
  ADMINISTRADOR: [
    { label: 'Reportes', to: RUTAS.admin },
    { label: 'Usuarios' },
    { label: 'Tablero de métricas' },
    { label: 'Categorías y cursos' },
    { label: 'Normas del tablón' }
  ]
};

// ===== Usuarios =====
export const CARRERAS = [
  'Administración', 'Arquitectura', 'Comunicación', 'Contabilidad', 'Derecho', 'Economía',
  'Ingeniería Civil', 'Ingeniería Industrial', 'Ingeniería de Sistemas', 'Marketing', 'Psicología'
];

export const CICLOS = ['Primer', 'Segundo', 'Tercer', 'Cuarto', 'Quinto', 'Sexto', 'Séptimo', 'Octavo', 'Noveno', 'Décimo'];

export const PUNTOS_ENCUENTRO = [
  'Biblioteca', 'Puerta 1', 'Cafetería del pabellón E', 'Explanada central', 'Patio del pabellón H'
];

// ===== Avisos =====
export const CATEGORIAS = [
  'Libros de texto', 'Calculadoras', 'Instrumentos de dibujo', 'Apuntes y guías',
  'Laptops y accesorios', 'Uniformes y mandiles', 'Material de laboratorio'
];

export const CURSOS = [
  'Cálculo I', 'Cálculo II', 'Física I', 'Física II', 'Química General', 'Dibujo Técnico',
  'Contabilidad General', 'Estadística Aplicada', 'Matemática Financiera', 'Microeconomía',
  'Programación Web', 'Derecho Civil'
];

export const CONDICIONES = ['Como nuevo', 'Muy buen estado', 'Buen estado', 'Con marcas de uso'];

export const AVISO = {
  tituloMin: 15,
  tituloMax: 80,
  descripcionMin: 20,
  descripcionMax: 600,
  precioMax: 5000,
  fotosMax: 6,
  fotoMaxBytes: 5 * 1024 * 1024,
  fotoTipos: ['image/jpeg', 'image/png']
};

// Estado del aviso → texto y tono del badge (siempre texto y color, nunca solo color).
export const ESTADOS_AVISO = {
  borrador: { label: 'Borrador', tone: 'neutral' },
  publicado: { label: 'Publicado', tone: 'info' },
  pausado: { label: 'Pausado', tone: 'warn' },
  reservado: { label: 'Reservado', tone: 'warn' },
  vendido: { label: 'Vendido', tone: 'ok' }
};

// ===== Ofertas =====
export const OFERTA = { diasVencimiento: 7 };

export const ESTADOS_OFERTA = {
  enviada: { label: 'Enviada', tone: 'info' },
  contraofertada: { label: 'Contraofertada', tone: 'warn' },
  aceptada: { label: 'Aceptada', tone: 'ok' },
  rechazada: { label: 'Rechazada', tone: 'err' },
  vencida: { label: 'Vencida', tone: 'neutral' },
  retirada: { label: 'Retirada', tone: 'neutral' }
};

export const OFERTAS_ACTIVAS = ['enviada', 'contraofertada'];

// ===== Acuerdos =====
export const ACUERDO = { horasCoordinacion: 48 };

export const FRANJAS = ['08:00 – 10:00', '10:00 – 12:00', '14:00 – 16:00', '16:00 – 18:00'];

export const ESTADOS_ACUERDO = {
  por_coordinar: { label: 'Sin punto definido', tone: 'warn' },
  propuesta: { label: 'Propuesta enviada', tone: 'info' },
  acordado: { label: 'Acordado', tone: 'ok' },
  entregado: { label: 'Entregado', tone: 'ok' },
  cancelado: { label: 'Cancelado', tone: 'err' }
};

export const ACUERDOS_EN_CURSO = ['por_coordinar', 'propuesta', 'acordado'];

export const MOTIVOS_CANCELACION = [
  'Ya no puedo asistir al encuentro',
  'La contraparte no responde',
  'El producto ya no está disponible',
  'No llegamos a un acuerdo de horario',
  'Otro motivo'
];

// ===== Reputación =====
export const REPUTACION = {
  diasEdicion: 7,
  comentarioMax: 300,
  confiableMinCerrados: 10,   // «más de 10 acuerdos cerrados»
  confiableMinPromedio: 4.5   // «promedio mayor o igual a 4.5»
};

export const TEXTOS_PUNTAJE = ['Malo', 'Regular', 'Aceptable', 'Bueno', 'Excelente'];

export const DESTACADOS = ['Puntualidad', 'Buena comunicación', 'Producto como se describía', 'Flexibilidad con el horario'];
