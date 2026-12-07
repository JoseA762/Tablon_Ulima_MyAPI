// Autenticación con JWT: «Authorization: Bearer <token>».
import { verificarToken } from '../utils/jwt.js';
import { unauthorized } from '../utils/httpError.js';
import { usuarioActivo } from '../services/cuenta.service.js';

function leerToken(req) {
  const h = req.headers.authorization || '';
  return h.startsWith('Bearer ') ? h.slice(7) : null;
}

async function resolver(token) {
  let payload;
  try {
    payload = verificarToken(token);
  } catch {
    throw unauthorized('Tu sesión expiró. Vuelve a iniciar sesión.');
  }
  // Un desafío de segundo paso (propósito «2fa») no es una sesión.
  if (payload.purpose) throw unauthorized('Tu sesión expiró. Vuelve a iniciar sesión.');
  // La cuenta pudo eliminarse o bloquearse después de emitir el token.
  const usuario = await usuarioActivo(payload.sub);
  if (!usuario) throw unauthorized('Tu sesión ya no es válida. Vuelve a iniciar sesión.');
  return { id: usuario.id, rol: usuario.rol };
}

// Exige sesión: 401 si falta o es inválida.
export async function autenticar(req, res, next) {
  const token = leerToken(req);
  if (!token) throw unauthorized();
  req.usuario = await resolver(token);
  next();
}

// Sesión opcional: rutas públicas que muestran más datos si hay sesión.
export async function autenticarOpcional(req, res, next) {
  const token = leerToken(req);
  req.usuario = null;
  if (token) {
    try { req.usuario = await resolver(token); } catch { req.usuario = null; }
  }
  next();
}
