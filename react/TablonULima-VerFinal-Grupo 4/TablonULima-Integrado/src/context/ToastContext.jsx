// Sistema único de notificaciones del grupo (contrato). Reemplaza alert().
// showToast('Tu aviso se publicó correctamente.', 'success')  → «Éxito. Tu aviso se publicó correctamente.»
// showToast(mensaje, tipo, { titulo: 'Oferta retirada.' }) para un título distinto.
import { createContext, useCallback, useContext, useState } from 'react';

const ToastContext = createContext(null);

const TITULOS = { success: 'Éxito.', error: 'Error.', info: '', warn: 'Atención.' };

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const cerrar = useCallback(id => setToasts(prev => prev.filter(t => t.id !== id)), []);

  const showToast = useCallback((message, type = 'success', opciones = {}) => {
    const id = Date.now() + Math.random();
    // «Oferta retirada. Puedes enviar…» → la primera frase corta se muestra en negrita como título.
    const partes = !opciones.titulo && String(message).match(/^([^.]{1,32}\.)\s(.+)$/);
    const titulo = opciones.titulo ?? (partes ? partes[1] : TITULOS[type] ?? '');
    const texto = partes ? partes[2] : message;
    setToasts(prev => [...prev, { id, message: texto, type, titulo }]);
    setTimeout(() => cerrar(id), opciones.duracion || 4200);
  }, [cerrar]);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div id="toastArea" aria-live="polite" role="status">
        {toasts.map(t => (
          <div key={t.id} className={`toast toast-${t.type}`}>
            <span>{t.titulo && <b>{t.titulo} </b>}{t.message}</span>
            <button type="button" className="toast-close" aria-label="Cerrar notificación" onClick={() => cerrar(t.id)}>✕</button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
