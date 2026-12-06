import './index.css'; // primero la base: los estilos de cada módulo la pueden refinar
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext';
import { DialogProvider } from './context/DialogContext';
import { AuthProvider } from './context/AuthContext';
import { OfertaProvider } from './context/ofertaContext';
import { LegacyProviders } from './routes/legacyBridge';
import { ensureSeed } from './services/seed';
import App from './App';

// Carga los datos semilla del contrato (src/data/seed.json) antes del primer render.
ensureSeed();

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <ToastProvider>
      <DialogProvider>
        <AuthProvider>
          <LegacyProviders>
            <OfertaProvider>
              <App />
            </OfertaProvider>
          </LegacyProviders>
        </AuthProvider>
      </DialogProvider>
    </ToastProvider>
  </BrowserRouter>
);
