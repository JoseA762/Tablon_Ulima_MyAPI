// Sesión compartida por toda la app (contrato). Mantiene la API original:
// { user, isAuthenticated, login, logout, register, updateProfile, changePassword, resetPassword }.
// El usuario se lee del almacenamiento, así que cualquier cambio en sus datos se refleja al instante.
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  clearSession, createUser, findByEmail, findById, getSessionId, setSessionId, updateUser
} from '../services/userService';
import { useUsuarios } from '../hooks/useData';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [sessionId, setSession] = useState(getSessionId);
  const usuarios = useUsuarios();

  // Otro módulo o pestaña inició o cerró sesión.
  useEffect(() => {
    const sync = () => setSession(getSessionId());
    window.addEventListener('tablon:auth-changed', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('tablon:auth-changed', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const user = useMemo(() => {
    const u = sessionId && usuarios.find(x => x.id === sessionId);
    return u && !u.bloqueado ? u : null;
  }, [sessionId, usuarios]);

  // La sesión apunta a una cuenta inexistente o bloqueada: se cierra.
  useEffect(() => {
    if (sessionId && !user) clearSession();
  }, [sessionId, user]);

  // opciones.recordar: true = la sesión sobrevive al cierre del navegador.
  const login = (email, password, opciones = {}) => {
    const found = findByEmail(email);
    if (!found || found.password !== password) {
      return { ok: false, reason: 'credenciales', message: 'No pudimos ingresar. El correo o la contraseña no coinciden.' };
    }
    if (found.bloqueado) {
      return { ok: false, reason: 'bloqueado', message: 'Tu cuenta está bloqueada. Escribe a tablon@ulima.edu.pe.' };
    }
    setSessionId(found.id, opciones.recordar !== false);
    setSession(found.id);
    return { ok: true, user: found };
  };

  const logout = () => {
    clearSession();
    setSession(null);
  };

  const register = data => createUser(data);

  // patch: campos a modificar del usuario en sesión (datos personales, foto, verificación…)
  const updateProfile = patch => {
    const actual = findById(user.id);
    updateUser({ ...actual, ...patch });
  };

  const changePassword = (current, nueva) => {
    if (current !== user.password) return { ok: false, field: 'current', message: 'La contraseña actual no es correcta.' };
    if (nueva === user.password) return { ok: false, field: 'nueva', message: 'La nueva contraseña debe ser distinta de la actual.' };
    updateProfile({ password: nueva });
    return { ok: true };
  };

  // Recuperación: mensaje neutro, no revela si la cuenta existe.
  const resetPassword = (email, nueva) => {
    const found = findByEmail(email);
    if (found) updateUser({ ...found, password: nueva });
  };

  const value = { user, isAuthenticated: !!user, login, logout, register, updateProfile, changePassword, resetPassword };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
