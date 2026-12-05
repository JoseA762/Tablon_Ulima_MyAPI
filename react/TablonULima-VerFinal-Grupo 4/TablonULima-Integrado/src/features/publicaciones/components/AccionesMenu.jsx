// Menú «Acciones ▾» de cada fila de Mis publicaciones.
import { useEffect, useRef, useState } from 'react';

export default function AccionesMenu({ acciones }) {
  const [abierto, setAbierto] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!abierto) return undefined;
    const fuera = e => { if (!ref.current?.contains(e.target)) setAbierto(false); };
    const esc = e => { if (e.key === 'Escape') setAbierto(false); };
    document.addEventListener('mousedown', fuera);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', fuera); document.removeEventListener('keydown', esc); };
  }, [abierto]);

  return (
    <div className="pub-acciones" ref={ref}>
      <button type="button" className="btn btn-secondary btn-sm" aria-haspopup="menu" aria-expanded={abierto} onClick={() => setAbierto(a => !a)}>
        Acciones ▾
      </button>
      {abierto && (
        <div className="pub-acciones-menu" role="menu">
          {acciones.filter(Boolean).map(a => (
            <button key={a.label} type="button" role="menuitem" className={a.peligro ? 'peligro' : ''}
              onClick={() => { setAbierto(false); a.onClick(); }}>
              {a.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
