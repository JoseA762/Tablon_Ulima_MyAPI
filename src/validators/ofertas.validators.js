// HU-4 · Validaciones de ofertas.
const MENSAJE_MAX = 300;

const monto = v => typeof v === 'number' || (typeof v === 'string' && v.trim() !== '');

export function validarNuevaOferta(d) {
  const e = {};
  if (typeof d.avisoId !== 'string' || !d.avisoId.trim()) e.avisoId = 'Indica el aviso.';
  if (!monto(d.monto) || !(Number(d.monto) > 0)) e.monto = 'Ingresa un monto mayor que S/ 0.00.';
  if (d.mensaje !== undefined && (typeof d.mensaje !== 'string' || d.mensaje.length > MENSAJE_MAX)) e.mensaje = `Máximo ${MENSAJE_MAX} caracteres.`;
  return e;
}

export function validarContraoferta(d) {
  const e = {};
  if (!monto(d.monto) || !(Number(d.monto) > 0)) e.monto = 'Ingresa un monto mayor que S/ 0.00.';
  if (d.mensaje !== undefined && (typeof d.mensaje !== 'string' || d.mensaje.length > MENSAJE_MAX)) e.mensaje = `Máximo ${MENSAJE_MAX} caracteres.`;
  return e;
}

export function validarMensajeOpcional(d) {
  return d.mensaje === undefined || (typeof d.mensaje === 'string' && d.mensaje.length <= MENSAJE_MAX)
    ? {}
    : { mensaje: `Máximo ${MENSAJE_MAX} caracteres.` };
}
