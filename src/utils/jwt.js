// Emisión y verificación de tokens JWT.
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export const firmarToken = usuario =>
  jwt.sign({ sub: usuario.id, rol: usuario.rol }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });

export const verificarToken = token => jwt.verify(token, env.jwtSecret);

// Desafío de segundo paso: JWT corto (5 min) con propósito «2fa»; no sirve como token de sesión.
export const PROPOSITO_2FA = '2fa';
export const firmarDesafio = usuario =>
  jwt.sign({ sub: usuario.id, purpose: PROPOSITO_2FA }, env.jwtSecret, { expiresIn: '5m' });

// Devuelve el payload solo si es un desafío 2FA válido; lanza si vence, es inválido o es un token de sesión.
export function verificarDesafio(token) {
  const p = jwt.verify(token, env.jwtSecret);
  if (p.purpose !== PROPOSITO_2FA) throw new Error('No es un desafío 2FA');
  return p;
}
