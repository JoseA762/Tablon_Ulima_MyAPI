// Carga de los datos semilla del contrato (src/data/seed.json).
// Se ejecuta al iniciar la app. Si la versión guardada es distinta, se recargan las colecciones;
// las cuentas creadas por el usuario en el navegador se conservan.
import semilla from '../data/seed.json';
import { STORAGE_KEYS as K } from './keys';
import { read, write } from './storage';

export const SEED_VERSION = '2026-12-grupo4-v1';

const RELATIVA = /^@([+-]\d+)d(?:(\d{2}):(\d{2}))?(:date)?$/;
const pad = n => String(n).padStart(2, '0');

function resolverValor(valor, hoy) {
  if (typeof valor === 'string') {
    const m = valor.match(RELATIVA);
    if (!m) return valor;
    const d = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + Number(m[1]), Number(m[2] || 9), Number(m[3] || 0));
    return m[4] ? `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` : d.toISOString();
  }
  if (Array.isArray(valor)) return valor.map(v => resolverValor(v, hoy));
  if (valor && typeof valor === 'object') {
    return Object.fromEntries(Object.entries(valor).map(([k, v]) => [k, resolverValor(v, hoy)]));
  }
  return valor;
}

export function datosSemilla(hoy = new Date()) {
  const { _leeme, ...datos } = semilla; // eslint-disable-line no-unused-vars
  return resolverValor(datos, hoy);
}

export function ensureSeed() {
  if (read(K.versionSemilla) === SEED_VERSION) return false;
  const datos = datosSemilla();
  const previos = read(K.usuarios, []) || [];
  const propios = previos.filter(u => !datos.usuarios.some(s => s.id === u.id || s.correo === u.correo));
  write(K.usuarios, [...datos.usuarios, ...propios]);
  write(K.avisos, datos.avisos);
  write(K.favoritos, datos.favoritos);
  write(K.ofertas, datos.ofertas);
  write(K.acuerdos, datos.acuerdos);
  write(K.calificaciones, datos.calificaciones);
  write(K.versionSemilla, SEED_VERSION);
  return true;
}

// Vuelve a los datos de demostración (útil antes de una exposición).
export function restablecerDemo() {
  write(K.versionSemilla, null);
  write(K.usuarios, []);
  ensureSeed();
}
