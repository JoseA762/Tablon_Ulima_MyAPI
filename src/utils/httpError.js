// Error con código HTTP. Los servicios lo lanzan; el middleware de errores lo convierte en respuesta JSON.
export class HttpError extends Error {
  constructor(status, message, extra = {}) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    Object.assign(this, extra); // p. ej. { errores: { campo: 'mensaje' } } o { restantes: 3 }
  }
}

export const badRequest = (message, extra) => new HttpError(400, message, extra);
export const unauthorized = (message = 'Inicia sesión para continuar.', extra) => new HttpError(401, message, extra);
export const forbidden = (message = 'No tienes permiso para realizar esta acción.', extra) => new HttpError(403, message, extra);
export const notFound = (message = 'No se encontró el recurso.', extra) => new HttpError(404, message, extra);
export const conflict = (message, extra) => new HttpError(409, message, extra);
export const locked = (message, extra) => new HttpError(423, message, extra);

// Lanza 400 con los errores por campo si el objeto de errores no está vacío.
export function exigirSinErrores(errores, message = 'Revisa los campos marcados.') {
  if (errores && Object.keys(errores).length) throw badRequest(message, { errores });
}
