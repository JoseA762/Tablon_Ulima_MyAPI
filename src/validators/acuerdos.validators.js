// HU-5 · Validaciones de acuerdos de entrega.
import { FRANJAS, MOTIVOS_CANCELACION, PUNTOS_ENCUENTRO } from '../utils/constantes.js';
import { isoDia } from '../utils/formato.js';

const MENSAJE_MAX = 300;

export function validarPropuesta({ lugar, fecha, franja, mensaje }) {
  const e = {};
  if (!PUNTOS_ENCUENTRO.includes(lugar)) e.lugar = 'Elige un punto de encuentro del campus.';
  if (!fecha || !/^\d{4}-\d{2}-\d{2}$/.test(fecha)) e.fecha = 'Elige una fecha.';
  else if (fecha < isoDia()) e.fecha = 'La fecha no puede ser anterior a hoy.';
  if (!FRANJAS.includes(franja)) e.franja = 'Elige una franja horaria.';
  if (mensaje !== undefined && (typeof mensaje !== 'string' || mensaje.length > MENSAJE_MAX)) e.mensaje = `Máximo ${MENSAJE_MAX} caracteres.`;
  return e;
}

export function validarCancelacion({ motivo, comentario }) {
  const e = {};
  if (!MOTIVOS_CANCELACION.includes(motivo)) e.motivo = 'Selecciona un motivo para poder cancelar el acuerdo.';
  if (comentario !== undefined && (typeof comentario !== 'string' || comentario.length > MENSAJE_MAX)) e.comentario = `Máximo ${MENSAJE_MAX} caracteres.`;
  return e;
}

export function validarCuerpoCodigo({ codigo }) {
  return typeof codigo === 'string' && codigo.trim() ? {} : { codigo: 'Ingresa el código.' };
}
