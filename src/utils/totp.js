// Verificación en dos pasos (TOTP, compatible con Google Authenticator).
// Los secretos se guardan cifrados con AES-256-GCM (formato iv:tag:cipher en base64).
import crypto from 'node:crypto';
import { authenticator } from 'otplib';
import QRCode from 'qrcode';
import { env } from '../config/env.js';

authenticator.options = { window: 1 };
export const EMISOR = 'Tablón ULima';

// Clave de 32 bytes: TOTP_ENC_KEY (64 caracteres hex) o, si no existe, sha256 de JWT_SECRET.
function clave() {
  const hex = process.env.TOTP_ENC_KEY;
  if (hex && /^[0-9a-fA-F]{64}$/.test(hex.trim())) return Buffer.from(hex.trim(), 'hex');
  return crypto.createHash('sha256').update(env.jwtSecret).digest();
}

export const generarSecreto = () => authenticator.generateSecret();

export function cifrar(texto) {
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv('aes-256-gcm', clave(), iv);
  const datos = Buffer.concat([c.update(String(texto), 'utf8'), c.final()]);
  return [iv, c.getAuthTag(), datos].map(b => b.toString('base64')).join(':');
}

export function descifrar(cifrado) {
  const [iv, tag, datos] = String(cifrado).split(':').map(p => Buffer.from(p, 'base64'));
  const d = crypto.createDecipheriv('aes-256-gcm', clave(), iv);
  d.setAuthTag(tag);
  return Buffer.concat([d.update(datos), d.final()]).toString('utf8');
}

export function verificarCodigo(secretoPlano, codigo) {
  if (!/^\d{6}$/.test(String(codigo || ''))) return false;
  try { return authenticator.check(String(codigo), secretoPlano); } catch { return false; }
}

export const urlOtpauth = (correo, secreto) => authenticator.keyuri(correo, EMISOR, secreto);

export const qrDataUrl = otpauthUrl => QRCode.toDataURL(otpauthUrl, { margin: 1, width: 240 });

// Códigos de respaldo: XXXX-XXXX alfanumérico en mayúsculas (sin caracteres ambiguos).
const ALFABETO = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const grupo = () => Array.from(crypto.randomBytes(4), b => ALFABETO[b % ALFABETO.length]).join('');
export const generarCodigoRespaldo = () => `${grupo()}-${grupo()}`;
