// HU-6 · Validaciones de calificaciones (mismas reglas que validarCalificacion del frontend).
import { CONTACTO_RE, DESTACADOS, REPUTACION } from '../utils/constantes.js';

export function validarCalificacion({ puntaje, comentario = '', destacados = [] }) {
  const e = {};
  const p = Number(puntaje);
  if (!(Number.isInteger(p) && p >= 1 && p <= 5)) e.puntaje = 'Selecciona un puntaje para publicar tu calificación.';
  if (typeof comentario !== 'string') e.comentario = 'El comentario debe ser texto.';
  else if (comentario.length > REPUTACION.comentarioMax) e.comentario = `Máximo ${REPUTACION.comentarioMax} caracteres.`;
  else if (CONTACTO_RE.test(comentario)) e.comentario = 'Evita datos personales como teléfonos o correos.';
  if (!Array.isArray(destacados) || destacados.some(d => !DESTACADOS.includes(d))) e.destacados = 'Destacado no válido.';
  return e;
}

export function validarNuevaCalificacion(d) {
  const e = validarCalificacion(d);
  if (typeof d.acuerdoId !== 'string' || !d.acuerdoId.trim()) e.acuerdoId = 'Indica el acuerdo.';
  return e;
}
