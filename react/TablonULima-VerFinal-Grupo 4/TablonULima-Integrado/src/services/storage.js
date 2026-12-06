// Capa de persistencia local. Es la única que toca localStorage/sessionStorage.
// En la 2.ª entrega los servicios dejan de usarla y llaman a la API REST; las vistas no cambian.
import { useSyncExternalStore } from 'react';

const listeners = new Map();   // clave -> Set de callbacks
const cache = new Map();       // clave -> { raw, value } (misma referencia mientras no cambie)

export class StorageFullError extends Error {
  constructor() {
    super('No se pudo guardar en este navegador: el almacenamiento está lleno. Usa fotografías más livianas.');
    this.name = 'StorageFullError';
  }
}

function getRaw(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}

export function read(key, fallback = null) {
  const raw = getRaw(key);
  const hit = cache.get(key);
  if (hit && hit.raw === raw) return hit.value;
  let value = fallback;
  if (raw !== null) {
    try { value = JSON.parse(raw); } catch { value = fallback; }
  }
  cache.set(key, { raw, value });
  return value;
}

export function write(key, value) {
  const raw = JSON.stringify(value);
  try {
    localStorage.setItem(key, raw);
  } catch {
    throw new StorageFullError();
  }
  cache.set(key, { raw, value });
  emit(key);
  return value;
}

// Lee, transforma y guarda. fn recibe el valor actual y devuelve el nuevo (sin mutar el anterior).
export function update(key, fallback, fn) {
  return write(key, fn(read(key, fallback)));
}

export function remove(key) {
  try { localStorage.removeItem(key); } catch { /* sin acceso */ }
  cache.delete(key);
  emit(key);
}

// Texto plano (sin JSON). Se usa para la sesión, que otros módulos leen como texto.
export function readRaw(key) {
  return getRaw(key);
}

export function writeRaw(key, text) {
  try {
    if (text === null || text === undefined) localStorage.removeItem(key);
    else localStorage.setItem(key, text);
  } catch { /* sin acceso */ }
  cache.delete(key);
  emit(key);
}

// sessionStorage: datos que no deben sobrevivir al cierre del navegador.
export const session = {
  get(key, fallback = null) {
    try {
      const raw = sessionStorage.getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch { return fallback; }
  },
  set(key, value) {
    try { sessionStorage.setItem(key, JSON.stringify(value)); } catch { /* sin acceso */ }
  },
  remove(key) {
    try { sessionStorage.removeItem(key); } catch { /* sin acceso */ }
  }
};

function emit(key) {
  listeners.get(key)?.forEach(fn => fn());
}

export function subscribe(key, fn) {
  if (!listeners.has(key)) listeners.set(key, new Set());
  listeners.get(key).add(fn);
  return () => listeners.get(key)?.delete(fn);
}

// Otra pestaña cambió los datos: se notifica a las vistas suscritas.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', e => {
    if (e.key) emit(e.key);
    else listeners.forEach((_, key) => emit(key));
  });
}

// Hook: devuelve el valor guardado y vuelve a renderizar cuando cambia (en esta u otra pestaña).
export function useStored(key, fallback = null) {
  return useSyncExternalStore(
    cb => subscribe(key, cb),
    () => read(key, fallback)
  );
}
