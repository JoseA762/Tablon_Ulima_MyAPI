// Generadores de identificadores con el formato del CONTRATO (USR-…, AV-…, OF-…, A-0000, CAL-…).
import crypto from 'node:crypto';

const sufijo = () => Date.now().toString(36).toUpperCase() + crypto.randomInt(100, 999);

export const idUsuario = () => `USR-${sufijo()}`;
export const idAviso = () => `AV-${sufijo()}`;
export const idOferta = () => `OF-${sufijo()}`;
export const idCalificacion = () => `CAL-${sufijo()}`;
export const idAcuerdo = () => `A-${crypto.randomInt(2300, 99999)}`;

// Código de entrega: 6 caracteres sin letras ni números ambiguos, p. ej. «4L9-KT2».
export function codigoEntrega() {
  const c = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const r = n => Array.from({ length: n }, () => c[crypto.randomInt(c.length)]).join('');
  return `${r(3)}-${r(3)}`;
}
