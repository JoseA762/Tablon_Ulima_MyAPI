// HU-1 · Reglas de cuenta y acceso: registro, inicio de sesión con bloqueo temporal, perfil y contraseñas.
import bcrypt from 'bcryptjs';
import repository from '../repositories/cuenta.repository.js';
import { firmarDesafio, firmarToken, verificarDesafio } from '../utils/jwt.js';
import { cifrar, descifrar, generarCodigoRespaldo, generarSecreto, qrDataUrl, urlOtpauth, verificarCodigo } from '../utils/totp.js';
import { idUsuario } from '../utils/ids.js';
import { iso } from '../utils/formato.js';
import { LOGIN } from '../utils/constantes.js';
import { badRequest, conflict, forbidden, locked, notFound, unauthorized } from '../utils/httpError.js';
import * as acuerdosService from './acuerdos.service.js';

const MENSAJE_CREDENCIALES = 'No pudimos ingresar. El correo o la contraseña no coinciden.';
const REPUTACION_VACIA = { total: 0, suma: 0, cerrados: 0, distribucion: [0, 0, 0, 0, 0] };

// ===== Formas de respuesta (nunca incluyen password_hash) =====
function base(u) {
  return {
    id: u.id,
    nombres: u.nombres,
    apellidos: u.apellidos,
    carrera: u.carrera,
    ciclo: u.ciclo,
    puntoEncuentroPreferido: u.puntoEncuentroPreferido,
    rol: u.rol,
    bloqueado: u.bloqueado,
    verificado: u.verificado,
    foto: u.foto,
    creadoEn: iso(u.creadoEn),
    tiempoRespuesta: u.tiempoRespuesta,
    reputacionPrevia: u.reputacionPrevia || REPUTACION_VACIA
  };
}

// La propia cuenta: con correo y teléfono.
export const aPrivado = u => ({ ...base(u), correo: u.correo, telefono: u.telefono || '', dosPasos: Boolean(u.totpActivo) });

// Lo que ven los demás. El teléfono solo se comparte con quien tiene un acuerdo con el usuario.
const aPublico = (u, verTelefono = false) => ({ ...base(u), ...(verTelefono ? { telefono: u.telefono || '' } : {}) });

// ===== Uso de otros módulos =====
export async function usuarioActivo(id) {
  const u = await repository.findOne(id);
  return u && !u.bloqueado ? u : null;
}

export async function obtenerPublico(id) {
  const u = await repository.findOne(id);
  return u ? aPublico(u) : null;
}

export async function reputacionPrevia(id) {
  const u = await repository.findOne(id);
  return u?.reputacionPrevia || REPUTACION_VACIA;
}

// ===== Registro e inicio de sesión =====
export async function registrar(d) {
  const correo = d.correo.trim().toLowerCase();
  if (await repository.findByCorreo(correo)) throw conflict('Ya existe una cuenta con este correo.', { errores: { correo: 'Ya existe una cuenta con este correo.' } });
  const u = await repository.create({
    id: idUsuario(),
    nombres: d.nombres.trim(),
    apellidos: d.apellidos.trim(),
    correo,
    passwordHash: await bcrypt.hash(d.password, 10),
    carrera: d.carrera,
    ciclo: d.ciclo,
    telefono: '',
    puntoEncuentroPreferido: 'Biblioteca',
    rol: 'USUARIO',
    bloqueado: false,
    verificado: false,
    foto: null,
    tiempoRespuesta: '—',
    reputacionPrevia: REPUTACION_VACIA,
    creadoEn: new Date()
  });
  return aPrivado(u);
}

// 401 credenciales · 423 bloqueo temporal tras 5 intentos · 403 cuenta bloqueada por moderación.
export async function login(correo, password) {
  const u = await repository.findByCorreoConPassword(correo.trim());
  if (!u) throw unauthorized(MENSAJE_CREDENCIALES, { reason: 'credenciales' });

  const ahora = new Date();
  if (u.bloqueadoHasta && new Date(u.bloqueadoHasta) > ahora) {
    const min = Math.ceil((new Date(u.bloqueadoHasta) - ahora) / 60000);
    throw locked(`Bloqueo temporal por demasiados intentos. Vuelve a intentarlo en ${min} min.`, { reason: 'bloqueo', minutos: min });
  }

  const ok = await bcrypt.compare(password, u.passwordHash);
  if (!ok) {
    const intentos = (u.bloqueadoHasta ? 0 : u.intentosFallidos) + 1;
    if (intentos >= LOGIN.maxIntentos) {
      await repository.update({ intentosFallidos: 0, bloqueadoHasta: new Date(ahora.getTime() + LOGIN.bloqueoMinutos * 60000) }, u.id);
      throw locked(`Bloqueo temporal por demasiados intentos. Vuelve a intentarlo en ${LOGIN.bloqueoMinutos} min.`, { reason: 'bloqueo', minutos: LOGIN.bloqueoMinutos });
    }
    await repository.update({ intentosFallidos: intentos, bloqueadoHasta: null }, u.id);
    throw unauthorized(MENSAJE_CREDENCIALES, { reason: 'credenciales', restantes: LOGIN.maxIntentos - intentos });
  }

  if (u.bloqueado) throw forbidden('Tu cuenta está bloqueada. Escribe a tablon@ulima.edu.pe.', { reason: 'bloqueado' });

  await repository.update({ intentosFallidos: 0, bloqueadoHasta: null }, u.id);
  // Con verificación en dos pasos activa no se entrega sesión: solo un desafío corto.
  if (u.totpActivo) return { requiere2fa: true, desafio: firmarDesafio(u) };
  return { token: firmarToken(u), usuario: aPrivado(u) };
}

// Valida un código TOTP o de respaldo. Los de respaldo se consumen al usarse. Devuelve true/false.
async function consumirSegundoFactor(u, codigo) {
  const c = String(codigo || '').trim();
  if (/^\d{6}$/.test(c)) return Boolean(u.totpSecret) && verificarCodigo(descifrar(u.totpSecret), c);
  const normal = c.toUpperCase();
  const hashes = Array.isArray(u.totpCodigosRespaldo) ? u.totpCodigosRespaldo : [];
  for (let i = 0; i < hashes.length; i++) {
    if (await bcrypt.compare(normal, hashes[i])) {
      await repository.update({ totpCodigosRespaldo: hashes.filter((_, j) => j !== i) }, u.id);
      return true;
    }
  }
  return false;
}

// Segundo paso del inicio de sesión: 401 desafío inválido o código malo · 423 bloqueo temporal · 403 cuenta bloqueada.
export async function login2fa(desafio, codigo) {
  let payload;
  try {
    payload = verificarDesafio(desafio);
  } catch {
    throw unauthorized('La verificación expiró. Vuelve a iniciar sesión.', { reason: 'desafio' });
  }
  const u = await repository.findByIdConSecretos(payload.sub);
  if (!u || !u.totpActivo) throw unauthorized('La verificación expiró. Vuelve a iniciar sesión.', { reason: 'desafio' });

  const ahora = new Date();
  if (u.bloqueadoHasta && new Date(u.bloqueadoHasta) > ahora) {
    const min = Math.ceil((new Date(u.bloqueadoHasta) - ahora) / 60000);
    throw locked(`Bloqueo temporal por demasiados intentos. Vuelve a intentarlo en ${min} min.`, { reason: 'bloqueo', minutos: min });
  }
  if (u.bloqueado) throw forbidden('Tu cuenta está bloqueada. Escribe a tablon@ulima.edu.pe.', { reason: 'bloqueado' });

  if (!(await consumirSegundoFactor(u, codigo))) {
    const intentos = (u.bloqueadoHasta ? 0 : u.intentosFallidos) + 1;
    if (intentos >= LOGIN.maxIntentos) {
      await repository.update({ intentosFallidos: 0, bloqueadoHasta: new Date(ahora.getTime() + LOGIN.bloqueoMinutos * 60000) }, u.id);
      throw locked(`Bloqueo temporal por demasiados intentos. Vuelve a intentarlo en ${LOGIN.bloqueoMinutos} min.`, { reason: 'bloqueo', minutos: LOGIN.bloqueoMinutos });
    }
    await repository.update({ intentosFallidos: intentos, bloqueadoHasta: null }, u.id);
    throw unauthorized('El código no es correcto.', { reason: 'codigo', restantes: LOGIN.maxIntentos - intentos });
  }

  await repository.update({ intentosFallidos: 0, bloqueadoHasta: null }, u.id);
  return { token: firmarToken(u), usuario: aPrivado(u) };
}

// ===== Verificación en dos pasos (gestión desde Mi cuenta) =====
export async function configurar2fa(id) {
  const u = await repository.findByIdConSecretos(id);
  if (!u) throw notFound('La cuenta no existe.');
  if (u.totpActivo) throw conflict('La verificación en dos pasos ya está activa.');
  const secreto = generarSecreto();
  await repository.update({ totpPendiente: cifrar(secreto) }, id);
  const otpauthUrl = urlOtpauth(u.correo, secreto);
  return { secreto, otpauthUrl, qr: await qrDataUrl(otpauthUrl) };
}

export async function activar2fa(id, codigo) {
  const u = await repository.findByIdConSecretos(id);
  if (!u) throw notFound('La cuenta no existe.');
  if (u.totpActivo) throw conflict('La verificación en dos pasos ya está activa.');
  if (!u.totpPendiente) throw conflict('Primero inicia la configuración de la verificación en dos pasos.');
  if (!verificarCodigo(descifrar(u.totpPendiente), String(codigo).trim())) {
    throw badRequest('El código no es correcto.', { errores: { codigo: 'El código no es correcto. Revisa tu app e inténtalo de nuevo.' } });
  }
  const codigosRespaldo = Array.from({ length: 10 }, generarCodigoRespaldo);
  await repository.update({
    totpSecret: u.totpPendiente,
    totpPendiente: null,
    totpActivo: true,
    totpCodigosRespaldo: await Promise.all(codigosRespaldo.map(c => bcrypt.hash(c, 10)))
  }, id);
  return { codigosRespaldo };
}

export async function desactivar2fa(id, password, codigo) {
  const u = await repository.findByIdConSecretos(id);
  if (!u) throw notFound('La cuenta no existe.');
  if (!u.totpActivo) throw conflict('La verificación en dos pasos no está activa.');
  if (!(await bcrypt.compare(password, u.passwordHash))) {
    throw badRequest('La contraseña no es correcta.', { errores: { password: 'La contraseña no es correcta.' } });
  }
  if (!(await consumirSegundoFactor(u, codigo))) {
    throw badRequest('El código no es correcto.', { errores: { codigo: 'El código no es correcto.' } });
  }
  await repository.update({ totpSecret: null, totpPendiente: null, totpActivo: false, totpCodigosRespaldo: [] }, id);
}

// Recuperación (sin envío real de correos, fuera del alcance): respuesta neutra, no revela si la cuenta existe.
export async function recuperar(correo, password) {
  const u = await repository.findByCorreo(correo.trim());
  if (u) await repository.update({ passwordHash: await bcrypt.hash(password, 10), intentosFallidos: 0, bloqueadoHasta: null }, u.id);
}

// Simula el clic en el enlace de verificación del correo.
export async function verificarCorreo(correo) {
  const u = await repository.findByCorreo(correo.trim());
  if (u) await repository.update({ verificado: true }, u.id);
}

// ===== Mi cuenta =====
export async function miCuenta(id) {
  const u = await repository.findOne(id);
  if (!u) throw notFound('La cuenta no existe.');
  return aPrivado(u);
}

export async function actualizarPerfil(id, patch) {
  const cambios = { ...patch };
  for (const k of ['nombres', 'apellidos', 'telefono']) if (typeof cambios[k] === 'string') cambios[k] = cambios[k].trim();
  await repository.update(cambios, id);
  return miCuenta(id);
}

export async function cambiarPassword(id, actual, nueva) {
  const u = await repository.findByIdConPassword(id);
  if (!u) throw notFound('La cuenta no existe.');
  if (!(await bcrypt.compare(actual, u.passwordHash))) {
    throw badRequest('La contraseña actual no es correcta.', { errores: { current: 'La contraseña actual no es correcta.' } });
  }
  if (await bcrypt.compare(nueva, u.passwordHash)) {
    throw badRequest('La nueva contraseña debe ser distinta de la actual.', { errores: { nueva: 'La nueva contraseña debe ser distinta de la actual.' } });
  }
  await repository.update({ passwordHash: await bcrypt.hash(nueva, 10) }, id);
}

// ===== Perfiles públicos =====
// estadisticas: acuerdos entregados y acuerdos cancelados después de acordar (para la reputación).
export async function listarPublicos(viewerId = null) {
  const [usuarios, contactos, resumen] = await Promise.all([
    repository.listar(),
    viewerId ? acuerdosService.contrapartesDe(viewerId) : new Set(),
    acuerdosService.resumenPorUsuario()
  ]);
  return usuarios.map(u => {
    if (u.id === viewerId) return { ...aPrivado(u), estadisticas: resumen[u.id] || { entregados: 0, acordadosFallidos: 0 } };
    return { ...aPublico(u, contactos.has(u.id)), estadisticas: resumen[u.id] || { entregados: 0, acordadosFallidos: 0 } };
  });
}

export async function perfilPublico(id, viewerId = null) {
  const u = await repository.findOne(id);
  if (!u) throw notFound('El usuario no existe.');
  if (u.id === viewerId) return aPrivado(u);
  const contactos = viewerId ? await acuerdosService.contrapartesDe(viewerId) : new Set();
  return aPublico(u, contactos.has(u.id));
}
