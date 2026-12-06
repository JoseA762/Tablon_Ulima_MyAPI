const ulimaLogo = '/img/logo_ulima.png';

const obtenerDetalleFila = (oferta) => {
  const est = String(oferta.estado || '').toLowerCase().trim();
  if (est === 'vencida') {
    return oferta.motivoCierre || 'venció por falta de respuesta a los 7 días';
  }
  if (est === 'rechazada' && oferta.motivoCierre) {
    return oferta.motivoCierre;
  }
  const ultimoMsg = oferta.historial?.[oferta.historial.length - 1];
  if (ultimoMsg?.texto) {
    return `«${ultimoMsg.texto}»`;
  }
  return '';
};

const FilaOfertaRecibida = ({
  oferta,
  aviso,
  esSeleccionada,
  onToggleSeleccion,
  onAceptar,
  onAbrirContra,
  onAbrirHilo,
  onRechazar,
  onIrAcuerdo,
  coincideEstado
}) => {
  const esVencida = coincideEstado(oferta.estado, 'Vencida');
  const detalle = obtenerDetalleFila(oferta);

  return (
    <div
      className={`sent-card ${esSeleccionada ? 'highlighted-border' : ''}`}
      onClick={(e) => {
        if (e.target.tagName !== 'BUTTON') {
          onToggleSeleccion(oferta.id);
        }
      }}
    >
      <div className="sent-card-left">
        <img
          src={oferta.imagen}
          alt="Producto"
          className="product-thumb-img"
          onError={(e) => {
            e.target.src = ulimaLogo;
          }}
        />
        <div className="item-info">
          <h3>
            {oferta.comprador}{' '}
            {oferta.calificacion && <span className="rating-text">· {oferta.calificacion}</span>}
          </h3>
          <p>
            Ofertada el {oferta.fecha}
            {oferta.esMejorOferta && (
              <>
                {' '}
                · <strong className="best-offer-text">Mejor oferta</strong>
              </>
            )}
            {detalle && <> · {detalle}</>}
          </p>
        </div>
      </div>

      <div className="sent-card-right">
        <div className="price-display">
          <span className="main-val">S/ {Number(oferta.montoOfertado).toFixed(2)}</span>
          {oferta.contraofertaMonto ? (
            <span className="sub-val-orange">
              contraoferta S/ {Number(oferta.contraofertaMonto).toFixed(2)}
            </span>
          ) : (
            <span className="sub-val">
              precio pedido S/ {Number(aviso.precioPublicado).toFixed(2)}
            </span>
          )}
        </div>

        {coincideEstado(oferta.estado, 'Recibida') && (
          <span className="status-tag status-blue">Recibida</span>
        )}
        {coincideEstado(oferta.estado, 'Contraofertada') && (
          <span className="status-plain-text">Contraofertada</span>
        )}
        {coincideEstado(oferta.estado, 'Aceptada') && (
          <span className="status-plain-text">Aceptada</span>
        )}
        {coincideEstado(oferta.estado, 'Rechazada') && (
          <span className="status-tag status-red">Rechazada</span>
        )}
        {esVencida && <span className="status-tag status-red">Vencida</span>}

        {esSeleccionada && (
          <div className="action-buttons-group">
            {coincideEstado(oferta.estado, 'Recibida') && (
              <>
                <button
                  className="btn-solid-terracota"
                  onClick={() => onAceptar(oferta, aviso.tituloAviso)}
                >
                  Aceptar
                </button>
                <button
                  className="btn-outline-terracota"
                  onClick={() =>
                    onAbrirContra(
                      oferta,
                      aviso.tituloAviso,
                      aviso.precioPublicado,
                      aviso.montoMinimo
                    )
                  }
                >
                  Contraofertar
                </button>
                <button className="btn-text-plain" onClick={() => onRechazar(oferta.id)}>
                  Rechazar
                </button>
              </>
            )}

            {coincideEstado(oferta.estado, 'Contraofertada') && (
              <>
                <button
                  className="btn-outline-terracota"
                  onClick={() =>
                    onAbrirHilo(
                      oferta,
                      aviso.tituloAviso,
                      aviso.precioPublicado,
                      aviso.montoMinimo
                    )
                  }
                >
                  Ver hilo
                </button>
                <button className="btn-text-plain" onClick={() => onRechazar(oferta.id)}>
                  Rechazar
                </button>
              </>
            )}

            {(coincideEstado(oferta.estado, 'Rechazada') || esVencida) && (
              <button
                className="btn-outline-terracota"
                onClick={() =>
                  onAbrirHilo(
                    oferta,
                    aviso.tituloAviso,
                    aviso.precioPublicado,
                    aviso.montoMinimo
                  )
                }
              >
                Ver hilo
              </button>
            )}

            {coincideEstado(oferta.estado, 'Aceptada') && (
              <button className="btn-green-agreement" onClick={onIrAcuerdo}>
                Ir al acuerdo
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default FilaOfertaRecibida;