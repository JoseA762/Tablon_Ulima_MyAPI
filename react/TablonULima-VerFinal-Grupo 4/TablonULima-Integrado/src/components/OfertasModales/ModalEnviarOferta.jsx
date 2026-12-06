import { useState, useEffect } from 'react';

const ulimaLogo = '/img/logo_ulima.png';

export default function ModalEnviarOferta({ isOpen, aviso, vendedor, onClose, onConfirmar }) {
  const [monto, setMonto] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');

  const precioPedido = Number(aviso?.precio || 0);
  const montoMinimo = Number(aviso?.minimo || 0);
  const pisoPermitido = Math.max(0, montoMinimo - 30);

  useEffect(() => {
    if (isOpen && aviso) {
      const montoInicial =
        montoMinimo > 0
          ? Math.max(pisoPermitido, montoMinimo)
          : precioPedido > 0
          ? precioPedido
          : 0;
      setMonto(montoInicial > 0 ? montoInicial.toFixed(2) : '');
      setMensaje('');
      setError('');
    }
  }, [isOpen, aviso, montoMinimo, pisoPermitido, precioPedido]);

  useEffect(() => {
    if (!isOpen) return;

    const manejarTecla = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', manejarTecla);
    return () => window.removeEventListener('keydown', manejarTecla);
  }, [isOpen, onClose]);

  if (!isOpen || !aviso) return null;

  const handleSubmit = () => {
    const val = parseFloat(monto);

    if (isNaN(val) || val <= 0) {
      setError('Ingresa un monto válido mayor a S/ 0.00.');
      return;
    }

    if (montoMinimo > 0 && val < pisoPermitido) {
      setError(
        `Monto demasiado bajo. No puede ser menor a S/ ${pisoPermitido.toFixed(2)} (máximo 30 soles menos que el mínimo de S/ ${montoMinimo.toFixed(2)}).`
      );
      return;
    }

    if (precioPedido > 0 && val > precioPedido) {
      setError(`El monto no puede superar el precio pedido de S/ ${precioPedido.toFixed(2)}.`);
      return;
    }

    onConfirmar({
      montoOfertado: val,
      mensaje: mensaje.trim()
    });
  };

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card">
        <div className="modal-header">
          <h3>Enviar una oferta</h3>
          <button type="button" className="close-modal-btn" onClick={onClose}>
            &times;
          </button>
        </div>

        <div className="modal-body">
          <div className="product-preview-box">
            <img
              src={aviso.imagen || aviso.galeria?.[0] || ulimaLogo}
              alt={aviso.titulo}
              className="product-thumb-img"
              onError={(e) => {
                e.target.src = ulimaLogo;
              }}
            />
            <div>
              <h4>{aviso.titulo}</h4>
              <p>
                {aviso.estado || 'Disponible'}
                {aviso.curso ? ` · ${aviso.curso}` : ''}
                {vendedor?.nombre ? ` · ${vendedor.nombre}` : ''}
              </p>
            </div>
          </div>

          <div className="helper-text">
            Precio pedido: <strong>S/ {precioPedido.toFixed(2)}</strong> · Monto mínimo
            aceptado: <strong>S/ {montoMinimo.toFixed(2)}</strong>
          </div>

          <div className="form-group">
            <label htmlFor="inputMontoOferta">MONTO DE TU OFERTA</label>
            <input
              type="number"
              id="inputMontoOferta"
              step="1.00"
              value={monto}
              onChange={(e) => {
                setMonto(e.target.value);
                if (error) setError('');
              }}
            />
            <span className="helper-text">
              Límite inferior permitido: S/ {pisoPermitido.toFixed(2)} (hasta S/ {precioPedido.toFixed(2)}).
            </span>
          </div>

          <div className="form-group">
            <label htmlFor="inputMensajeOferta">MENSAJE (OPCIONAL)</label>
            <textarea
              id="inputMensajeOferta"
              rows="2"
              placeholder="Hola, ¿podrías entregarlo en el campus?"
              value={mensaje}
              onChange={(e) => setMensaje(e.target.value)}
            />
          </div>

          <div className="rules-box">
            Solo puedes tener una oferta activa por aviso. Podrás retirarla mientras el vendedor no
            responda.
          </div>

          {error && <div className="alert-box-error">{error}</div>}
        </div>

        <div className="modal-footer">
          <button type="button" className="btn-text-plain" onClick={onClose}>
            Cancelar
          </button>
          <button type="button" className="btn-solid-terracota" onClick={handleSubmit}>
            Enviar oferta
          </button>
        </div>
      </div>
    </div>
  );
}