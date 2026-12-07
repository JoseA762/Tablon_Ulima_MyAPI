// Ejecuta un validador del módulo sobre req.body. Si devuelve errores por campo responde 400.
// validador(body) → { campo: 'mensaje' } (vacío si es válido)
import { badRequest } from '../utils/httpError.js';

export const validar = (validador, mensaje = 'Revisa los campos marcados.') => (req, res, next) => {
  const errores = validador(req.body || {});
  if (errores && Object.keys(errores).length) throw badRequest(mensaje, { errores });
  next();
};
