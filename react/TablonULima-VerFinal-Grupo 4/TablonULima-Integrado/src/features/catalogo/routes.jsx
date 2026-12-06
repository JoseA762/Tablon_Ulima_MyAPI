// HU-3 · Catálogo y búsqueda — rutas del módulo (se registran solas en App.jsx).
import { Navigate } from 'react-router-dom';
import { RUTAS } from '../../utils/constants';
import CatalogoPage from './pages/CatalogoPage';
import DetalleAvisoPage from './pages/DetalleAvisoPage';
import FavoritosPage from './pages/FavoritosPage';
import PerfilVendedorPage from './pages/PerfilVendedorPage';
import AvisoVendidoNotifier from './components/AvisoVendidoNotifier';

export default [
  { path: RUTAS.catalogo, element: <CatalogoPage /> },                                  // 3.1 · 3.2 · 3.3
  { path: '/catalogo/aviso/:id', element: <DetalleAvisoPage /> },                        // 3.4 · 3.5 · 3.6
  { path: RUTAS.favoritos, element: <FavoritosPage />, roles: ['USUARIO'] },            // 3.7
  { path: '/catalogo/vendedor/:id', element: <PerfilVendedorPage /> },                   // 3.8
  { path: '/tablon/catalogo', element: <Navigate to={RUTAS.catalogo} replace /> }       // dirección antigua
];

// Se monta una vez en toda la app: avisa cuando un favorito se vende.
export const Global = AvisoVendidoNotifier;
