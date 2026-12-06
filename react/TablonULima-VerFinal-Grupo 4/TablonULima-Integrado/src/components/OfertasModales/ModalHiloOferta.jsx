const ModalHiloOferta = ({
  data,
  usuarioActual,
  obtenerMontoVigente,
  esCerrada,
  coincideEstado,
  onClose,
  onAceptar,
  onAbrirContra,
  onRechazar,
  onRetirar,
  onIrAcuerdo
}) => {
  if (!data) return null;

  return (
    <div className="modal-backdrop">
      <div className="modal-card modal-hilo-card">
        <div className="modal-header">
          <div>
            <span className="subtitle-modal">Aviso: {data.tituloAviso}</span>
            <h3>Negociación con {data.comprador || data.vendedor}</h3>
          </div>
          <button className="close-modal-btn" onClick={onClose}>
            &times;
          </button>
        </div>

        <div className="modal-body">
          <div className="chat-history-box">
            {(data.historial || []).map((h, i) => {
              const esMio = h.emisor === usuarioActual;
              return (
                <div key={i} className={`hilo-msg-card ${esMio ? 'es-mio' : ''}`}>
                  <div className="hilo-msg-header">
                    <span className="hilo-msg-user">{h.emisor}</span>
                    <span className="hilo-msg-tag">{esMio ? 'Tu propuesta' : 'Contraparte'}</span>
                  </div>
                  <div className="hilo-msg-monto">S/ {Number(h.monto).toFixed(2)}</div>
                  <p className="hilo-msg-texto">«{h.texto}»</p>
                  <div className="hilo-msg-fecha">{h.fecha}</div>
                </div>
              );
            })}
          </div>

          {data.motivoCierre && (
            <div className="alert-banner alert-neutral">
              <span>{data.motivoCierre}</span>
            </div>
          )}

          <div className="hilo-actions-row">
            {esCerrada(data.estado) ? (
              <>
                {coincideEstado(data.estado, 'Aceptada') && (
                  <button
                    className="btn-green-agreement"
                    onClick={() => {
                      onClose();
                      onIrAcuerdo();
                    }}
                  >
                    Ir al acuerdo
                  </button>
                )}
                <button className="btn-outline-terracota" onClick={onClose}>
                  Cerrar
                </button>
              </>
            ) : coincideEstado(data.estado, 'Enviada') && !data.comprador ? (
              <>
                <button className="btn-text-plain" onClick={() => onRetirar(data.id)}>
                  Retirar oferta
                </button>
                <button className="btn-outline-terracota" onClick={onClose}>
                  Cerrar
                </button>
              </>
            ) : (
              <>
                <button
                  className="btn-green-agreement"
                  onClick={() => onAceptar(data, data.tituloAviso)}
                >
                  Aceptar S/ {obtenerMontoVigente(data).toFixed(2)}
                </button>
                <button
                  className="btn-outline-terracota"
                  onClick={() =>
                    onAbrirContra(data, data.tituloAviso, data.precioPedido, data.montoMinimo)
                  }
                >
                  Nueva contraoferta
                </button>
                <button className="btn-text-plain" onClick={() => onRechazar(data.id)}>
                  Rechazar
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ModalHiloOferta;