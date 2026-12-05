// PUENTE DE INTEGRACIÓN (temporal).
// Mientras una historia no fusione su carpeta src/features/<modulo>/, aquí se montan sus vistas anteriores
// para que main siga funcionando en cada paso de la integración. Los import.meta.glob no fallan si el archivo
// ya no existe: cuando la historia borra su código anterior, su entrada desaparece sola.
// Cuando las seis ramas estén en main, este archivo puede eliminarse (ver CONTRATO.md § Limpieza final).
import { useEffect, useRef } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { hasFeature } from './registry';
import { RUTAS } from '../utils/constants';

const uno = mods => {
  const m = Object.values(mods)[0];
  return m ? (m.default || null) : null;
};

// ===== Vistas anteriores (si todavía existen) =====
const Anterior = {
  Landing: uno(import.meta.glob('../pages/auth/LandingPage.jsx', { eager: true })),
  Login: uno(import.meta.glob('../pages/auth/LoginPage.jsx', { eager: true })),
  Registro: uno(import.meta.glob('../pages/auth/RegisterPage.jsx', { eager: true })),
  Recuperar: uno(import.meta.glob('../pages/auth/RecoverPasswordPage.jsx', { eager: true })),
  Cuenta: uno(import.meta.glob('../pages/auth/AccountPage.jsx', { eager: true })),
  Denegado: uno(import.meta.glob('../pages/auth/ForbiddenPage.jsx', { eager: true })),
  NoEncontrado: uno(import.meta.glob('../pages/auth/NotFoundPage.jsx', { eager: true })),
  Admin: uno(import.meta.glob('../pages/auth/AdminPlaceholder.jsx', { eager: true })),
  Catalogo: uno(import.meta.glob('../pages/catalogo/CatalogoPage.jsx', { eager: true })),
  Ofertas: uno(import.meta.glob('../components/Ofertas/Ofertas.jsx', { eager: true })),
  Acuerdos: uno(import.meta.glob('../pages/acuerdos/MisAcuerdos.jsx', { eager: true })),
  Calificaciones: uno(import.meta.glob('../pages/ratings/Historia6.jsx', { eager: true })),
  Tablon: uno(import.meta.glob('../modules/tablon/TablonApp.jsx', { eager: true }))
};

// Estilos del módulo de publicaciones anterior (solo si existe).
import.meta.glob('../modules/tablon/tablon.css', { eager: true });

// Contextos que usaban las vistas anteriores.
const contextos = [
  import.meta.glob('../context/ofertaContext.jsx', { eager: true }),
  import.meta.glob('../context/AcuerdoContext.jsx', { eager: true }),
  import.meta.glob('../pages/catalogo/CatalogoContext.jsx', { eager: true })
];
const PROVEEDORES = contextos
  .map(mods => Object.values(mods)[0])
  .filter(Boolean)
  .map(m => m.OfertaProvider || m.AcuerdoProvider || m.CatalogoProvider)
  .filter(Boolean);

export function LegacyProviders({ children }) {
  return PROVEEDORES.reduceRight((hijos, Proveedor) => <Proveedor>{hijos}</Proveedor>, children);
}

const USUARIO = ['USUARIO'];
const rutas = [];
const agregar = (modulo, lista) => {
  if (!hasFeature(modulo)) rutas.push(...lista.filter(r => r.element));
};
const si = (Comp, el) => (Comp ? el : null);

agregar('cuenta', [
  { path: RUTAS.inicio, element: si(Anterior.Landing, <Anterior.Landing />) },
  { path: RUTAS.login, element: si(Anterior.Login, <Anterior.Login />), guestOnly: true },
  { path: RUTAS.registro, element: si(Anterior.Registro, <Anterior.Registro />), guestOnly: true },
  { path: RUTAS.recuperar, element: si(Anterior.Recuperar, <Anterior.Recuperar />), guestOnly: true },
  { path: RUTAS.miCuenta, element: si(Anterior.Cuenta, <Anterior.Cuenta />), roles: ['USUARIO', 'ADMINISTRADOR'] },
  { path: RUTAS.admin, element: si(Anterior.Admin, <Anterior.Admin />), roles: ['ADMINISTRADOR'] },
  { path: RUTAS.accesoDenegado, element: si(Anterior.Denegado, <Anterior.Denegado />) },
  { path: '*', element: si(Anterior.NoEncontrado, <Anterior.NoEncontrado />) }
]);

agregar('catalogo', [
  { path: RUTAS.catalogo, element: si(Anterior.Catalogo, <Anterior.Catalogo vista="lista" />) },
  { path: '/catalogo/aviso/:id', element: si(Anterior.Catalogo, <Anterior.Catalogo vista="detalle" />) },
  { path: '/catalogo/vendedor/:id', element: si(Anterior.Catalogo, <Anterior.Catalogo vista="perfil" />) },
  { path: RUTAS.favoritos, element: si(Anterior.Catalogo, <Anterior.Catalogo vista="favoritos" />), roles: USUARIO },
  { path: '/tablon/catalogo', element: <Navigate to={RUTAS.catalogo} replace /> }
]);

agregar('ofertas', [
  { path: RUTAS.ofertas, element: si(Anterior.Ofertas, <Anterior.Ofertas />), roles: USUARIO },
  { path: '/ofertas/:id', element: <Navigate to={RUTAS.ofertas} replace />, roles: USUARIO }
]);

agregar('acuerdos', [
  { path: RUTAS.acuerdos, element: si(Anterior.Acuerdos, <Anterior.Acuerdos />), roles: USUARIO },
  { path: '/acuerdos/*', element: <Navigate to={RUTAS.acuerdos} replace />, roles: USUARIO }
]);

agregar('reputacion', [
  { path: RUTAS.calificaciones, element: si(Anterior.Calificaciones, <Anterior.Calificaciones />), roles: USUARIO },
  { path: '/calificaciones/*', element: <Navigate to={RUTAS.calificaciones} replace />, roles: USUARIO },
  { path: '/perfil/:id', element: <Navigate to={RUTAS.calificaciones} replace />, roles: USUARIO }
]);

agregar('publicaciones', [
  { path: '/mis-publicaciones/*', element: <Navigate to={RUTAS.misPublicaciones} replace />, roles: USUARIO }
]);

export const legacyRoutes = rutas;

// ===== Publicaciones anteriores (HU-2): árbol propio con su encabezado =====
const VISTAS_TABLON = {
  '/mis-publicaciones': 'misPublicacionesView',
  '/publicar': 'nuevoAvisoView',
  '/fotografias': 'fotosAvisoView',
  '/tablon': 'landingView',
  '/tablon/publicaciones': 'misPublicacionesView',
  '/tablon/publicar': 'nuevoAvisoView'
};

const usaTablon = !hasFeature('publicaciones') && Boolean(Anterior.Tablon);

export function useTablonAnterior() {
  const { pathname } = useLocation();
  return usaTablon && pathname in VISTAS_TABLON;
}

// Se monta una sola vez para conservar las funciones del módulo anterior, pero recién al visitar una de sus rutas.
// Al iniciarse, el módulo anterior ejecutaba goHome() y llevaba a /catalogo aunque la ruta fuera otra
// (observación G1-1): aquí se monta tarde y se deshace ese salto, así ninguna rama se ve afectada.
export function TablonAnterior({ activo }) {
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const rutaInicial = useRef(null);
  const corregido = useRef(false);
  if (activo && !rutaInicial.current) rutaInicial.current = pathname + search;
  const montado = Boolean(rutaInicial.current);

  useEffect(() => {
    if (!montado || corregido.current) return;
    corregido.current = true;
    const ahora = window.location.pathname + window.location.search;
    if (ahora !== rutaInicial.current) navigate(rutaInicial.current, { replace: true });
  }, [montado, navigate]);

  if (!usaTablon || !montado) return null;
  const Tablon = Anterior.Tablon;
  return (
    <div className={activo ? '' : 'legacy-oculto'}>
      <div className="tablon-app">
        <Tablon active={activo} targetView={VISTAS_TABLON[pathname]} />
      </div>
    </div>
  );
}
