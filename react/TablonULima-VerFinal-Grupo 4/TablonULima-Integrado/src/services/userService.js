// Servicio de usuarios (dueño: HU-1). Mantiene la API original para no romper a quien ya lo usa.
// En la 2.ª entrega se reemplaza por llamadas a la API; la contraseña se cifrará en el servidor.
import { STORAGE_KEYS as K } from './keys';
import { read, write, update, session, readRaw, writeRaw } from './storage';

const NINGUNO = [];

export function getUsers() {
  return read(K.usuarios, NINGUNO) || NINGUNO;
}

export function findByEmail(email) {
  const e = (email || '').trim().toLowerCase();
  return getUsers().find(u => u.correo.toLowerCase() === e);
}

export function findById(id) {
  return getUsers().find(u => u.id === id);
}

export function createUser(data) {
  if (findByEmail(data.correo)) throw new Error('Ya existe una cuenta con este correo.');
  const user = {
    id: 'USR-' + Date.now(),
    nombres: data.nombres.trim(),
    apellidos: data.apellidos.trim(),
    correo: data.correo.trim().toLowerCase(),
    password: data.password,          // simulado: en la 2.ª entrega se almacena cifrada en el servidor
    carrera: data.carrera,
    ciclo: data.ciclo,
    telefono: '',
    puntoEncuentroPreferido: 'Biblioteca',
    rol: 'USUARIO',
    bloqueado: false,
    verificado: false,
    foto: null,
    creadoEn: new Date().toISOString(),
    tiempoRespuesta: '—',
    reputacionPrevia: { total: 0, suma: 0, cerrados: 0, distribucion: [0, 0, 0, 0, 0] }
  };
  write(K.usuarios, [...getUsers(), user]);
  return user;
}

export function updateUser(user) {
  update(K.usuarios, NINGUNO, lista => lista.map(u => (u.id === user.id ? user : u)));
  return user;
}

// Datos que cualquiera puede ver (sin contraseña, correo ni teléfono).
export function perfilPublico(id) {
  const u = findById(id);
  if (!u) return null;
  const { password, correo, telefono, ...publico } = u; // eslint-disable-line no-unused-vars
  return publico;
}

// ===== Sesión =====
// Se guarda como texto plano (no JSON) para seguir siendo compatible con los módulos anteriores.
// «Recordarme» = localStorage (sobrevive al cierre del navegador); sin marcar = sessionStorage.
export const getSessionId = () => readRaw(K.sesion) || session.get(K.sesion, null);

export function setSessionId(id, recordar = true) {
  clearSession();
  if (recordar) writeRaw(K.sesion, id);
  else session.set(K.sesion, id);
  notificarSesion();
}

export function clearSession() {
  writeRaw(K.sesion, null);
  session.remove(K.sesion);
  notificarSesion();
}

// Mismo evento que usaban los módulos anteriores para avisar cambios de sesión.
function notificarSesion() {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event('tablon:auth-changed'));
}
