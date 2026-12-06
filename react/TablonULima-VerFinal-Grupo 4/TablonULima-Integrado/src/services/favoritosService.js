// Servicio de favoritos (dueño: HU-3 · Catálogo y búsqueda). Persisten por usuario.
// Estructura: { [userId]: [{ avisoId, guardadoEn, avisadoVendido }] }
import { STORAGE_KEYS as K } from './keys';
import { read, update } from './storage';

const VACIO = {};
const NINGUNO = [];

export const todos = () => read(K.favoritos, VACIO) || VACIO;
export const deUsuario = userId => (userId && todos()[userId]) || NINGUNO;
export const esFavorito = (userId, avisoId) => deUsuario(userId).some(f => f.avisoId === avisoId);

function guardar(userId, fn) {
  update(K.favoritos, VACIO, mapa => ({ ...mapa, [userId]: fn(mapa[userId] || []) }));
}

// Devuelve true si quedó guardado, false si se quitó.
export function alternar(userId, avisoId) {
  if (!userId) throw new Error('Inicia sesión para guardar favoritos.');
  const estaba = esFavorito(userId, avisoId);
  guardar(userId, lista => (estaba
    ? lista.filter(f => f.avisoId !== avisoId)
    : [{ avisoId, guardadoEn: new Date().toISOString(), avisadoVendido: false }, ...lista]));
  return !estaba;
}

export function quitar(userId, avisoId) {
  guardar(userId, lista => lista.filter(f => f.avisoId !== avisoId));
}

// Marca que ya se avisó al usuario que el favorito se vendió (para no repetir la notificación).
export function marcarAvisados(userId, avisoIds) {
  if (!avisoIds.length) return;
  guardar(userId, lista => lista.map(f => (avisoIds.includes(f.avisoId) ? { ...f, avisadoVendido: true } : f)));
}
