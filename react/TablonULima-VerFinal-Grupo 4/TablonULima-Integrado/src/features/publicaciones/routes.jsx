// HU-2 · Publicaciones — rutas del módulo (se registran solas en App.jsx).
import { Navigate } from 'react-router-dom';
import { RUTAS } from '../../utils/constants';
import MisPublicacionesPage from './pages/MisPublicacionesPage';
import AvisoFormPage from './pages/AvisoFormPage';
import FotografiasPage from './pages/FotografiasPage';

const USUARIO = ['USUARIO'];

export default [
  { path: RUTAS.misPublicaciones, element: <MisPublicacionesPage />, roles: USUARIO },        // 2.1 · 2.2 · 2.6
  { path: RUTAS.publicar, element: <AvisoFormPage />, roles: USUARIO },                       // 2.3 · 2.4
  { path: '/mis-publicaciones/:id/editar', element: <AvisoFormPage />, roles: USUARIO },      // edición
  { path: '/mis-publicaciones/:id/fotografias', element: <FotografiasPage />, roles: USUARIO }, // 2.5
  // Direcciones antiguas del módulo anterior
  { path: '/tablon', element: <Navigate to={RUTAS.inicio} replace /> },
  { path: '/tablon/publicaciones', element: <Navigate to={RUTAS.misPublicaciones} replace /> },
  { path: '/tablon/publicar', element: <Navigate to={RUTAS.publicar} replace /> },
  { path: '/fotografias', element: <Navigate to={RUTAS.misPublicaciones} replace /> }
];
