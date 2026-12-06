const ulimaLogo = '/img/logo_ulima.png';

const ModalContraoferta = ({
  data,
  inputMonto,
  inputMensaje,
  error,
  obtenerMontoVigente,
  onChangeMonto,
  onChangeMensaje,
  onClose,
  onEnviar
}) => {
  if (!data) return null;

  const montoPropuesto = parseFloat(inputMonto) || 0;
  const montoVigente = obtenerMontoVigente(data);
  const montoMinimo = Number(data.montoMinimo || 0);
  const pisoPermitido = Math.max(0, montoMinimo - 30);

  return (
    <div className="modal-backdrop">
      <div className="modal-card">
        <div className="modal-header">
          <h3>Enviar contraoferta</h3>
          <button className="close-modal-btn" onClick={onClose}>
            &times;
          </button>
        </div>

        <div className="modal-body">
          <div className="product-preview-box">
            <img
              src={data.imagen}
              alt="Producto"
              className="product-thumb-img"
              onError={(e) => {
                e.target.src = ulimaLogo;
              }}
            />
            <div>
              <h4>{data.tituloAviso || data.titulo}</h4>
              <p>Muy buen estado · Estado activo</p>
            </div>
          </div>

          <div className="comparison-bar-container">
            <div className="comp-col">
              <span>Oferta vigente</span>
              <strong>S/ {montoVigente.toFixed(2)}</strong>
            </div>
            <div className="comp-col highlight-col">
              <span>Tu contraoferta</span>
              <strong>S/ {montoPropuesto.toFixed(2)}</strong>
            </div>
            <div className="comp-col">
              <span>Precio pedido</span>
              <strong>S/ {Number(data.precioPedido || 0).toFixed(2)}</strong>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="inputMontoContra">MONTO QUE PROPONES</label>
            <input
              type="number"
              id="inputMontoContra"
              step="1.00"
              value={inputMonto}
              onChange={(e) => onChangeMonto(e.target.value)}
            />
            <span className="helper-text">
              Diferencia de S/ {Math.abs(montoPropuesto - montoVigente).toFixed(2)} respecto a la
              oferta actual · mínimo aceptado S/ {montoMinimo.toFixed(2)} (límite máx. 30 soles
              menos: S/ {pisoPermitido.toFixed(2)}).
            </span>
          </div>

          <div className="form-group">
            <label htmlFor="inputMensajeContra">MENSAJE (OPCIONAL)</label>
            <textarea
              id="inputMensajeContra"
              rows="2"
              placeholder="Escribe un mensaje corto..."
              value={inputMensaje}
              onChange={(e) => onChangeMensaje(e.target.value)}
            />
          </div>

          {error && <div className="alert-box-error">{error}</div>}
        </div>

        <div className="modal-footer">
          <button className="btn-text-plain" onClick={onClose}>
            Cancelar
          </button>
          <button className="btn-solid-terracota" onClick={onEnviar}>
            Enviar contraoferta
          </button>
        </div>
      </div>
    </div>
  );
};

export default ModalContraoferta;