// Diálogos de confirmación compartidos (contrato). Reemplaza window.confirm().
//   const { confirm } = useDialog();
//   if (await confirm({ title: 'Retirar oferta', message: '…', confirmLabel: 'Retirar', tone: 'danger' })) { … }
// typeToConfirm: 'ELIMINAR' obliga a escribir la palabra para habilitar el botón (acciones destructivas).
import { createContext, useCallback, useContext, useRef, useState } from 'react';
import Modal from '../components/shared/Modal';

const DialogContext = createContext(null);

export function DialogProvider({ children }) {
  const [dialog, setDialog] = useState(null);
  const [texto, setTexto] = useState('');
  const resolver = useRef(null);

  const confirm = useCallback(opciones => new Promise(resolve => {
    resolver.current = resolve;
    setTexto('');
    setDialog({ cancelLabel: 'Cancelar', confirmLabel: 'Confirmar', tone: 'primary', ...opciones });
  }), []);

  const cerrar = valor => {
    resolver.current?.(valor);
    resolver.current = null;
    setDialog(null);
  };

  const bloqueado = dialog?.typeToConfirm && texto.trim().toUpperCase() !== dialog.typeToConfirm;

  return (
    <DialogContext.Provider value={{ confirm }}>
      {children}
      {dialog && (
        <Modal
          open
          title={dialog.title}
          tone={dialog.tone === 'danger' ? 'danger' : undefined}
          onClose={() => cerrar(false)}
          footer={(
            <>
              <button type="button" className="btn btn-secondary" onClick={() => cerrar(false)}>{dialog.cancelLabel}</button>
              <button type="button" className={`btn ${dialog.tone === 'danger' ? 'btn-danger' : 'btn-primary'}`} disabled={bloqueado} onClick={() => cerrar(true)}>
                {dialog.confirmLabel}
              </button>
            </>
          )}
        >
          {dialog.message && <p className="modal-text">{dialog.message}</p>}
          {dialog.warning && <div className={`notice notice-${dialog.tone === 'danger' ? 'err' : 'warn'}`}>{dialog.warning}</div>}
          {dialog.typeToConfirm && (
            <div className="field">
              <label htmlFor="dialog-confirm">Escribe {dialog.typeToConfirm} para confirmar</label>
              <input id="dialog-confirm" value={texto} onChange={e => setTexto(e.target.value)} autoComplete="off" placeholder={dialog.typeToConfirm} />
            </div>
          )}
        </Modal>
      )}
    </DialogContext.Provider>
  );
}

export const useDialog = () => useContext(DialogContext);
