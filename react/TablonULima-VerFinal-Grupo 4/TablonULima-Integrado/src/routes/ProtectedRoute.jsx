// Protección de rutas por rol (contrato).
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { HOME_BY_ROLE, RUTAS } from '../utils/constants';

// Solo para usuarios con sesión y rol permitido: <RequireRole roles={['ADMINISTRADOR']}>
// Sin sesión → /login (vuelve a la ruta pedida al ingresar). Rol no permitido → /acceso-denegado.
export function RequireRole({ roles, children }) {
  const { user } = useAuth();
  const location = useLocation();
  const desde = location.pathname + location.search;
  if (!user) return <Navigate to={RUTAS.login} replace state={{ from: desde, needLogin: true }} />;
  if (!roles.includes(user.rol)) return <Navigate to={RUTAS.accesoDenegado} replace state={{ from: desde, roles }} />;
  return children;
}

// Solo para visitantes (login, registro, recuperar). Con sesión, redirige a la ruta pendiente o a su vista principal.
export function GuestOnly({ children }) {
  const { user } = useAuth();
  const location = useLocation();
  if (user) {
    const pendiente = location.state?.from;
    const esAdmin = user.rol === 'ADMINISTRADOR';
    // La ruta pendiente solo se usa si corresponde al rol que ingresó; si no, va a su vista principal.
    const valida = pendiente && (esAdmin
      ? pendiente.startsWith(RUTAS.admin) || pendiente.startsWith(RUTAS.miCuenta)
      : !pendiente.startsWith(RUTAS.admin));
    return <Navigate to={valida ? pendiente : HOME_BY_ROLE[user.rol]} replace />;
  }
  return children;
}

// Envuelve el elemento de una ruta del registro según su definición { roles, guestOnly }.
export function guard(ruta) {
  if (ruta.roles) return <RequireRole roles={ruta.roles}>{ruta.element}</RequireRole>;
  if (ruta.guestOnly) return <GuestOnly>{ruta.element}</GuestOnly>;
  return ruta.element;
}
