// Contenedor de la aplicación (contrato). No contiene rutas de ninguna historia: cada una declara las suyas
// en src/features/<modulo>/routes.jsx (ver src/routes/registry.jsx y CONTRATO.md).
import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
import { guard } from './routes/ProtectedRoute';
import { FeatureGlobals, featureRoutes } from './routes/registry';
import { legacyRoutes, TablonAnterior, useTablonAnterior } from './routes/legacyBridge';
import { vencerPendientes } from './services/ofertasService';

const RUTAS_APP = [...featureRoutes, ...legacyRoutes];

function PaginaNoEncontrada() {
  return (
    <div className="wrap empty">
      <div className="err-code">404</div>
      <h1>Página no encontrada</h1>
    </div>
  );
}

const tieneComodin = RUTAS_APP.some(r => r.path === '*');

export default function App() {
  const { pathname, hash } = useLocation();
  const tablonActivo = useTablonAnterior();

  // Al cambiar de página se vuelve arriba (o al ancla #seccion si existe).
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' });
    else window.scrollTo(0, 0);
  }, [pathname, hash]);

  // Mantenimiento de datos: ofertas sin respuesta pasan a vencidas (al iniciar y cada minuto).
  useEffect(() => {
    vencerPendientes();
    const t = setInterval(vencerPendientes, 60 * 1000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="app-shell">
      {!tablonActivo && <Header />}
      {!tablonActivo && (
        <main className="app-main">
          <Routes>
            {RUTAS_APP.map(r => <Route key={`${r.modulo || 'puente'}:${r.path}`} path={r.path} element={guard(r)} />)}
            {!tieneComodin && <Route path="*" element={<PaginaNoEncontrada />} />}
          </Routes>
        </main>
      )}
      {!tablonActivo && <Footer />}
      <TablonAnterior activo={tablonActivo} />
      <FeatureGlobals />
    </div>
  );
}
