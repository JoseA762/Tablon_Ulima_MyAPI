// Autorización por rol (se usa después de autenticar): requiereRol('USUARIO') → 403 si el rol no coincide.
import { forbidden, unauthorized } from '../utils/httpError.js';

export const requiereRol = (...roles) => (req, res, next) => {
  if (!req.usuario) throw unauthorized();
  if (!roles.includes(req.usuario.rol)) throw forbidden('Tu rol no tiene acceso a esta sección.');
  next();
};
