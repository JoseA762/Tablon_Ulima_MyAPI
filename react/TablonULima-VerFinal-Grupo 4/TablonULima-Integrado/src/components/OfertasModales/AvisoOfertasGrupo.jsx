import FilaOfertaRecibida from './FilaOfertaRecibida';

const AvisoOfertasGrupo = ({
  aviso,
  ofertaSeleccionadaId,
  onToggleSeleccion,
  onAceptar,
  onAbrirContra,
  onAbrirHilo,
  onRechazar,
  onIrAcuerdo,
  coincideEstado
}) => {
  const listaAviso = aviso.ofertas || aviso.ofertasFiltradas || [];
  const totalOfertasAviso = listaAviso.length;
  const mejorOferta = listaAviso.find((o) => o.esMejorOferta) || listaAviso[0];
  const montoMejor = mejorOferta
    ? Number(mejorOferta.contraofertaMonto ?? mejorOferta.montoOfertado)
    : null;

  return (
    <div className="aviso-group-container">
      <div className="aviso-header-banner">
        <div>
          <strong>Aviso: {aviso.tituloAviso}</strong>
          <div className="helper-text">
            Precio pedido S/ {Number(aviso.precioPublicado).toFixed(2)}
            {aviso.montoMinimo ? ` · mínimo aceptado S/ ${Number(aviso.montoMinimo).toFixed(2)}` : ''}
            {` · ${totalOfertasAviso} ${totalOfertasAviso === 1 ? 'oferta' : 'ofertas'}`}
          </div>
        </div>

        <div>
          {montoMejor !== null && (
            <span className="best-offer-text">
              Mejor oferta: S/ {montoMejor.toFixed(2)}
            </span>
          )}
        </div>
      </div>

      {aviso.ofertasFiltradas.map((o) => (
        <FilaOfertaRecibida
          key={o.id}
          oferta={o}
          aviso={aviso}
          esSeleccionada={ofertaSeleccionadaId === o.id}
          onToggleSeleccion={onToggleSeleccion}
          onAceptar={onAceptar}
          onAbrirContra={onAbrirContra}
          onAbrirHilo={onAbrirHilo}
          onRechazar={onRechazar}
          onIrAcuerdo={onIrAcuerdo}
          coincideEstado={coincideEstado}
        />
      ))}
    </div>
  );
};

export default AvisoOfertasGrupo;

