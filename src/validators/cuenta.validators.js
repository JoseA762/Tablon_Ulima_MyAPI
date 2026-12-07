// HU-1 · Validaciones del servidor (las mismas reglas que src/utils/validators.js del frontend).
import { CARRERAS, CICLOS, EMAIL_RE, NAME_RE, PASS_RE, PHONE_RE, PUNTOS_ENCUENTRO } from '../utils/constantes.js';

const texto = v => (typeof v === 'string' ? v.trim() : '');
const FOTO_RE = /^data:image\/(png|jpe?g|webp);base64,/;
const FOTO_MAX_CHARS = 1_500_000; // ~1 MB: el frontend la reduce a 256 px antes de enviarla

export function validarRegistro(d) {
  const e = {};
  if (!NAME_RE.test(texto(d.nombres))) e.nombres = 'Ingresa tus nombres (solo letras).';
  if (!NAME_RE.test(texto(d.apellidos))) e.apellidos = 'Ingresa tus apellidos (solo letras).';
  if (!EMAIL_RE.test(texto(d.correo))) e.correo = 'El correo debe terminar en @aloe.ulima.edu.pe.';
  if (!PASS_RE.test(d.password || '')) e.password = 'Mínimo 8 caracteres, una mayúscula y un número.';
  if (!CARRERAS.includes(d.carrera)) e.carrera = 'Este campo es obligatorio.';
  if (!CICLOS.includes(d.ciclo)) e.ciclo = 'Este campo es obligatorio.';
  return e;
}

export function validarLogin(d) {
  const e = {};
  if (!EMAIL_RE.test(texto(d.correo))) e.correo = 'El correo debe terminar en @aloe.ulima.edu.pe.';
  if (!d.password) e.password = 'Este campo es obligatorio.';
  return e;
}

// Campos que el usuario puede cambiar de su propia cuenta (el correo, el rol y el bloqueo no).
export const CAMPOS_PERFIL = ['nombres', 'apellidos', 'telefono', 'carrera', 'ciclo', 'puntoEncuentroPreferido', 'foto'];

export function validarPerfil(d) {
  const e = {};
  const extra = Object.keys(d).filter(k => !CAMPOS_PERFIL.includes(k));
  if (extra.length) e[extra[0]] = 'Este dato no se puede modificar.';
  if ('nombres' in d && !NAME_RE.test(texto(d.nombres))) e.nombres = 'Ingresa tus nombres (solo letras).';
  if ('apellidos' in d && !NAME_RE.test(texto(d.apellidos))) e.apellidos = 'Ingresa tus apellidos (solo letras).';
  if ('telefono' in d) {
    const t = texto(d.telefono).replace(/\s/g, '');
    if (t && !PHONE_RE.test(t)) e.telefono = 'Ingresa un celular de 9 dígitos que empiece con 9.';
  }
  if ('carrera' in d && !CARRERAS.includes(d.carrera)) e.carrera = 'Carrera no válida.';
  if ('ciclo' in d && !CICLOS.includes(d.ciclo)) e.ciclo = 'Ciclo no válido.';
  if ('puntoEncuentroPreferido' in d && !PUNTOS_ENCUENTRO.includes(d.puntoEncuentroPreferido)) {
    e.puntoEncuentroPreferido = 'Elige un punto de encuentro del campus.';
  }
  if ('foto' in d && d.foto !== null) {
    if (typeof d.foto !== 'string' || !FOTO_RE.test(d.foto)) e.foto = 'Elige una imagen PNG, JPG o WEBP.';
    else if (d.foto.length > FOTO_MAX_CHARS) e.foto = 'La imagen es demasiado pesada.';
  }
  return e;
}

export function validarCambioPassword(d) {
  const e = {};
  if (!d.actual) e.current = 'Este campo es obligatorio.';
  if (!PASS_RE.test(d.nueva || '')) e.nueva = 'Mínimo 8 caracteres, una mayúscula y un número.';
  return e;
}

export function validarRecuperacion(d) {
  const e = {};
  if (!EMAIL_RE.test(texto(d.correo))) e.correo = 'El correo debe terminar en @aloe.ulima.edu.pe.';
  if (!PASS_RE.test(d.password || '')) e.password = 'Mínimo 8 caracteres, una mayúscula y un número.';
  return e;
}

export function validarCorreo(d) {
  return EMAIL_RE.test(texto(d.correo)) ? {} : { correo: 'El correo debe terminar en @aloe.ulima.edu.pe.' };
}

// ===== Verificación en dos pasos =====
export const CODIGO_TOTP_RE = /^\d{6}$/;
export const CODIGO_RESPALDO_RE = /^[A-Za-z0-9]{4}-[A-Za-z0-9]{4}$/;

// Código del autenticador (6 dígitos) o, si se permite, de respaldo (XXXX-XXXX).
function errorCodigo(codigo, permitirRespaldo) {
  const c = typeof codigo === 'string' ? codigo.trim() : '';
  if (CODIGO_TOTP_RE.test(c) || (permitirRespaldo && CODIGO_RESPALDO_RE.test(c))) return null;
  return permitirRespaldo ? 'Ingresa el código de 6 dígitos o un código de respaldo (XXXX-XXXX).' : 'Ingresa el código de 6 dígitos.';
}

export function validarActivacion2fa(d) {
  const m = errorCodigo(d.codigo, false);
  return m ? { codigo: m } : {};
}

export function validarLogin2fa(d) {
  const e = {};
  if (typeof d.desafio !== 'string' || !d.desafio.trim()) e.desafio = 'Este campo es obligatorio.';
  const m = errorCodigo(d.codigo, true);
  if (m) e.codigo = m;
  return e;
}

export function validarDesactivar2fa(d) {
  const e = {};
  if (!d.password) e.password = 'Este campo es obligatorio.';
  const m = errorCodigo(d.codigo, true);
  if (m) e.codigo = m;
  return e;
}
