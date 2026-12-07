// Ruta inexistente (404) y manejador central de errores.
// Express 5 envía aquí también los errores de los controladores async.
import { HttpError } from '../utils/httpError.js';

export function rutaNoEncontrada(req, res) {
  res.status(404).json({ success: false, message: `No existe la ruta ${req.method} ${req.originalUrl}.` });
}

// eslint-disable-next-line no-unused-vars
export function manejarErrores(err, req, res, next) {
  if (err instanceof HttpError) {
    const { status, message, name, stack, ...extra } = err; // eslint-disable-line no-unused-vars
    return res.status(status).json({ success: false, message, ...extra });
  }
  // JSON mal formado en el cuerpo
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ success: false, message: 'El cuerpo de la solicitud no es un JSON válido.' });
  }
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ success: false, message: 'Las fotografías son demasiado pesadas. Usa imágenes más livianas.' });
  }
  // Restricciones de la base de datos
  if (err.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json({ success: false, message: 'El registro ya existe.' });
  }
  if (err.name === 'SequelizeForeignKeyConstraintError') {
    return res.status(409).json({ success: false, message: 'El registro está relacionado con otros datos.' });
  }
  if (err.name === 'SequelizeValidationError') {
    return res.status(400).json({ success: false, message: err.errors?.[0]?.message || 'Datos no válidos.' });
  }
  console.error(err);
  return res.status(500).json({ success: false, message: 'Ocurrió un error en el servidor. Inténtalo nuevamente.' });
}
