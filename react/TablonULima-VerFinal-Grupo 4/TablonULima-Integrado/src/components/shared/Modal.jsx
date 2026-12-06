// Modal compartido: fondo oscuro, cierre con Escape o clic fuera, foco inicial dentro del diálogo.
import { useEffect, useId, useRef } from 'react';

export default function Modal({ open, title, onClose, children, footer, tone, size = 'md', subtitle }) {
  const ref = useRef(null);
  const cerrarRef = useRef(onClose);
  const titleId = useId();
  cerrarRef.current = onClose;

  // Solo al abrir: foco inicial y tecla Escape (no se repite en cada render para no robar el foco).
  useEffect(() => {
    if (!open) return undefined;
    const onKey = e => { if (e.key === 'Escape') cerrarRef.current?.(); };
    document.addEventListener('keydown', onKey);
    document.body.classList.add('modal-abierto');
    const foco = ref.current?.querySelector('input, textarea, select, button:not(.modal-x)');
    foco?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.classList.remove('modal-abierto');
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className="modal-overlay" onMouseDown={e => { if (e.target === e.currentTarget) onClose?.(); }}>
      <div ref={ref} className={`modal modal-${size}${tone ? ` modal-${tone}` : ''}`} role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <div className="modal-head">
          {tone === 'danger' && <span className="modal-icon" aria-hidden="true">!</span>}
          <div className="modal-titles">
            <h2 id={titleId}>{title}</h2>
            {subtitle && <p className="hint">{subtitle}</p>}
          </div>
          {onClose && <button type="button" className="modal-x" aria-label="Cerrar" onClick={onClose}>✕</button>}
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-foot">{footer}</div>}
      </div>
    </div>
  );
}
