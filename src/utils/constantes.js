// Valores del CONTRATO que el servidor valida (copia de src/utils/constants.js y validators.js del frontend).
// Si el grupo cambia un valor en el contrato, se cambia en ambos lados.

export const EMAIL_RE = /^[^\s@]+@aloe\.ulima\.edu\.pe$/i;
export const PASS_RE = /^(?=.*[A-Z])(?=.*\d).{8,}$/;
export const NAME_RE = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+([ '-][A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+)*$/;
export const PHONE_RE = /^9\d{8}$/;

export const CARRERAS = [
  'Administración', 'Arquitectura', 'Comunicación', 'Contabilidad', 'Derecho', 'Economía',
  'Ingeniería Civil', 'Ingeniería Industrial', 'Ingeniería de Sistemas', 'Marketing', 'Psicología'
];

export const CICLOS = ['Primer', 'Segundo', 'Tercer', 'Cuarto', 'Quinto', 'Sexto', 'Séptimo', 'Octavo', 'Noveno', 'Décimo'];

export const PUNTOS_ENCUENTRO = [
  'Biblioteca', 'Puerta 1', 'Cafetería del pabellón E', 'Explanada central', 'Patio del pabellón H'
];

export const LOGIN = { maxIntentos: 5, bloqueoMinutos: 5 };

export const CATEGORIAS = [
  'Libros de texto', 'Calculadoras', 'Instrumentos de dibujo', 'Apuntes y guías',
  'Laptops y accesorios', 'Uniformes y mandiles', 'Material de laboratorio'
];

export const CONDICIONES = ['Como nuevo', 'Muy buen estado', 'Buen estado', 'Con marcas de uso'];

export const AVISO = {
  tituloMin: 15,
  tituloMax: 80,
  descripcionMin: 20,
  descripcionMax: 600,
  precioMax: 5000,
  fotosMax: 6
};

export const ESTADOS_AVISO = ['borrador', 'publicado', 'pausado', 'reservado', 'vendido'];

// Transiciones permitidas al dueño. «reservado» y la venta por acuerdo las maneja el sistema (HU-4 / HU-5).
export const TRANSICIONES = {
  borrador: ['publicado'],
  publicado: ['pausado', 'vendido'],
  pausado: ['publicado', 'vendido'],
  reservado: [],
  vendido: []
};

export const OFERTA = { diasVencimiento: 7 };
export const OFERTAS_ACTIVAS = ['enviada', 'contraofertada'];

export const ACUERDO = { horasCoordinacion: 48 };
export const ACUERDOS_EN_CURSO = ['por_coordinar', 'propuesta', 'acordado'];
export const FRANJAS = ['08:00 – 10:00', '10:00 – 12:00', '14:00 – 16:00', '16:00 – 18:00'];
export const MOTIVOS_CANCELACION = [
  'Ya no puedo asistir al encuentro',
  'La contraparte no responde',
  'El producto ya no está disponible',
  'No llegamos a un acuerdo de horario',
  'Otro motivo'
];

export const REPUTACION = {
  diasEdicion: 7,
  comentarioMax: 300,
  confiableMinCerrados: 10,
  confiableMinPromedio: 4.5
};

export const DESTACADOS = ['Puntualidad', 'Buena comunicación', 'Producto como se describía', 'Flexibilidad con el horario'];

// Teléfonos (7+ dígitos) o correos en un comentario.
export const CONTACTO_RE = /(\d[\s.-]?){7,}|[^\s@]+@[^\s@]+\.[a-z]{2,}/i;
