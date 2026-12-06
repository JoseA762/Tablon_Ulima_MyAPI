import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useOferta } from '../../context/ofertaContext.jsx';
import { useAcuerdo } from '../../context/AcuerdoContext.jsx';
import { obtenerMontoVigente } from '../../utils/ofertasHelpers.js';
import AvisoOfertasGrupo from '../../components/OfertasModales/AvisoOfertasGrupo.jsx';
import ModalHiloOferta from '../../components/OfertasModales/ModalHiloOferta.jsx';
import ModalContraoferta from '../../components/OfertasModales/ModalContraoferta.jsx';
import './Ofertas.css';

const ulimaLogo = 'http://localhost:3005/img/logo_ulima.png';

const coincideEstado = (estadoOferta, filtro) => {
  if (filtro === 'Todas') return true;
  const est = String(estadoOferta || '').toLowerCase().trim();
  const filt = String(filtro || '').toLowerCase().trim();
  return est === filt || est === filt.replace(/s$/, '') || est.replace(/s$/, '') === filt;
};

const esCerrada = (estado) =>
  coincideEstado(estado, 'Aceptada') ||
  coincideEstado(estado, 'Rechazada') ||
  coincideEstado(estado, 'Vencida');

const Ofertas = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { agregarAcuerdo } = useAcuerdo();
  const {
    usuarioActual,
    publicacionesRecibidas,
    ofertasEnviadas,
    actualizarEstadoOferta,
    aceptarOferta,
    retirarOfertaEnviada,
    registrarContraoferta,
    agregarOfertaEnviada
  } = useOferta();

  const [tabActual, setTabActual] = useState('recibidas');
  const [filtroSeleccionado, setFiltroSeleccionado] = useState('Todas');
  const [ofertaSeleccionadaId, setOfertaSeleccionadaId] = useState(null);
  const [modalHiloData, setModalHiloData] = useState(null);
  const [modalContraData, setModalContraData] = useState(null);
  const [inputMontoContra, setInputMontoContra] = useState('');
  const [inputMensajeContra, setInputMensajeContra] = useState('');
  const [errorContra, setErrorContra] = useState('');
  const [notificacion, setNotificacion] = useState(null);
  const [modalConfirmacion, setModalConfirmacion] = useState(null);

  const timeoutNotifRef = useRef(null);
  const nuevaOfertaProcesadaRef = useRef(null);

  const mostrarNotificacion = (titulo, mensaje, tipo = 'neutral') => {
    if (timeoutNotifRef.current) clearTimeout(timeoutNotifRef.current);
    setNotificacion({ titulo, mensaje, tipo });
    timeoutNotifRef.current = setTimeout(() => setNotificacion(null), 4500);
  };

  useEffect(() => () => clearTimeout(timeoutNotifRef.current), []);

  const cambiarTab = (tab) => {
    setTabActual(tab);
    setFiltroSeleccionado('Todas');
    setOfertaSeleccionadaId(null);
  };

  const procesarAcuerdo = (oferta, tituloAviso) => {
    aceptarOferta(oferta.id);
    const nuevoAcuerdo = {
      id: `ACU-${Date.now().toString().slice(-4)}`,
      producto: tituloAviso || oferta.titulo,
      contraparte: oferta.comprador || oferta.vendedor,
      rol: oferta.comprador ? 'Vendedor' : 'Comprador',
      monto: obtenerMontoVigente(oferta),
      estado: 'Pendiente',
      lugar: 'Por coordinar',
      fecha: new Date().toISOString().slice(0, 16),
      imagen: oferta.imagen
    };
    agregarAcuerdo(nuevoAcuerdo);
    setModalHiloData(null);
    mostrarNotificacion('Oferta aceptada.', `Se generó el acuerdo ${nuevoAcuerdo.id}.`, 'exito');
    navigate('/acuerdos');
  };

  const origenActual =
    tabActual === 'recibidas' ? publicacionesRecibidas.flatMap((p) => p.ofertas) : ofertasEnviadas;
  const keyActiva = tabActual === 'recibidas' ? 'Recibidas' : 'Enviadas';
  const conteos = {
    Todas: origenActual.length,
    [keyActiva]: origenActual.filter((o) => coincideEstado(o.estado, keyActiva)).length,
    Contraofertadas: origenActual.filter((o) => coincideEstado(o.estado, 'Contraofertadas')).length,
    Aceptadas: origenActual.filter((o) => coincideEstado(o.estado, 'Aceptadas')).length,
    Rechazadas: origenActual.filter((o) => coincideEstado(o.estado, 'Rechazadas')).length
  };

  const cantRecibidas = publicacionesRecibidas.reduce((acc, p) => acc + p.ofertas.length, 0);
  const cantEnviadas = ofertasEnviadas.length;

  const abrirModalHilo = (oferta, tituloAviso, precioPedido, montoMinimo) => {
    setModalHiloData({ ...oferta, tituloAviso, precioPedido, montoMinimo });
  };

  const abrirModalContra = (oferta, tituloAviso, precioPedido, montoMinimo) => {
    setModalHiloData(null);
    const montoBase = obtenerMontoVigente(oferta);
    const sugerido = Math.min(montoBase + 4, Number(precioPedido || montoBase + 4));
    setModalContraData({ ...oferta, tituloAviso, precioPedido, montoMinimo });
    setInputMontoContra(sugerido.toFixed(2));
    setInputMensajeContra('');
    setErrorContra('');
  };

  const enviarContraoferta = () => {
    const val = parseFloat(inputMontoContra);
    const minAceptado = Number(modalContraData?.montoMinimo || 0);
    const pisoPermitido = Math.max(0, minAceptado - 30);
    const precioPedido = Number(modalContraData?.precioPedido || 0);
    const montoActual = obtenerMontoVigente(modalContraData);

    if (isNaN(val) || val <= 0 || val < pisoPermitido) {
      return setErrorContra(
        `Monto demasiado bajo. No puede ser menor a S/ ${pisoPermitido.toFixed(2)} (30 soles por debajo del mínimo de S/ ${minAceptado.toFixed(2)}).`
      );
    }
    if (precioPedido > 0 && val > precioPedido) {
      return setErrorContra(
        `El monto no puede superar el precio pedido de S/ ${precioPedido.toFixed(2)}.`
      );
    }
    if (val === montoActual) {
      return setErrorContra(
        `Ingresa un monto diferente a la propuesta actual (S/ ${montoActual.toFixed(2)}).`
      );
    }

    registrarContraoferta(modalContraData.id, val, inputMensajeContra);
    setModalContraData(null);
    mostrarNotificacion('Éxito.', `Tu contraoferta de S/ ${val.toFixed(2)} se envió.`, 'exito');
  };

  const abrirConfirmacion = ({ titulo, mensaje, textoConfirmar, toastTitulo, toastMsg, accion }) => {
    setModalConfirmacion({
      titulo,
      mensaje,
      textoConfirmar,
      onConfirmar: () => {
        accion();
        setModalHiloData(null);
        setModalConfirmacion(null);
        mostrarNotificacion(toastTitulo, toastMsg, 'neutral');
      }
    });
  };

  const solicitarRechazo = (ofertaId) =>
    abrirConfirmacion({
      titulo: 'Rechazar oferta',
      mensaje: '¿Seguro que deseas rechazar esta oferta? Esta acción cerrará la negociación.',
      textoConfirmar: 'Sí, rechazar',
      toastTitulo: 'Oferta rechazada.',
      toastMsg: 'La negociación fue cerrada.',
      accion: () => actualizarEstadoOferta(ofertaId, 'Rechazada')
    });

  const solicitarRetiro = (ofertaId) =>
    abrirConfirmacion({
      titulo: 'Retirar oferta',
      mensaje: '¿Deseas retirar esta oferta? Podrás enviar una nueva por este aviso cuando quieras.',
      textoConfirmar: 'Sí, retirar',
      toastTitulo: 'Oferta retirada.',
      toastMsg: 'Puedes enviar una nueva cuando quieras.',
      accion: () => retirarOfertaEnviada(ofertaId)
    });

  useEffect(() => {
    const nuevaOferta = location.state?.nuevaOferta;
    const toastEnviada = location.state?.toastOfertaEnviada;
    if (!(nuevaOferta || toastEnviada) || nuevaOfertaProcesadaRef.current === location.key) return;

    nuevaOfertaProcesadaRef.current = location.key;
    setTabActual('enviadas');
    setFiltroSeleccionado('Todas');

    if (nuevaOferta) {
      const resultado = agregarOfertaEnviada(nuevaOferta);
      mostrarNotificacion(
        resultado.ok ? 'Éxito.' : 'Oferta activa existente.',
        resultado.mensaje,
        resultado.ok ? 'exito' : 'error'
      );
    } else {
      mostrarNotificacion('Éxito.', toastEnviada, 'exito');
    }

    window.history.replaceState({}, document.title);
  }, [location.state, location.key, agregarOfertaEnviada]);

  const publicacionesVisibles = publicacionesRecibidas
    .map((pub) => ({
      ...pub,
      ofertasFiltradas: pub.ofertas.filter((o) => coincideEstado(o.estado, filtroSeleccionado))
    }))
    .filter((pub) => pub.ofertasFiltradas.length > 0);

  const enviadasVisibles = ofertasEnviadas.filter((o) =>
    coincideEstado(o.estado, filtroSeleccionado)
  );

  return (
    <>
      <main className="ofertas-page">
        <div className="ofertas-container">
          <h1 className="page-title">Ofertas</h1>

          {notificacion && (
            <div
              className={
                notificacion.tipo === 'error' ? 'alert-box-error' : 'alert-banner alert-neutral'
              }
            >
              <span>
                <strong>{notificacion.titulo}</strong> {notificacion.mensaje}
              </span>
            </div>
          )}

          <div className="primary-tabs">
            {[
              ['recibidas', 'Recibidas', cantRecibidas],
              ['enviadas', 'Enviadas', cantEnviadas]
            ].map(([tab, label, total]) => (
              <button
                key={tab}
                className={`tab-main ${tabActual === tab ? 'active' : ''}`}
                onClick={() => cambiarTab(tab)}
              >
                {label} · <span>{total}</span>
              </button>
            ))}
          </div>

          <div className="filter-bar">
            <div className="filter-pills">
              {Object.keys(conteos).map((key) => (
                <button
                  key={key}
                  className={`pill ${filtroSeleccionado === key ? 'active' : ''}`}
                  onClick={() => setFiltroSeleccionado(key)}
                >
                  {key} - {conteos[key]}
                </button>
              ))}
            </div>
            <span className="filter-legend">
              {tabActual === 'enviadas'
                ? 'Ofertas realizadas en tus compras'
                : 'Agrupadas por aviso · ordenadas por monto · mejor oferta destacada'}
            </span>
          </div>

          {tabActual === 'recibidas' && (
            <div className="tab-view">
              {publicacionesVisibles.length === 0 ? (
                <div className="rules-box">
                  No hay ofertas recibidas en el estado <strong>{filtroSeleccionado}</strong>.
                </div>
              ) : (
                publicacionesVisibles.map((pub) => (
                  <AvisoOfertasGrupo
                    key={pub.idAviso}
                    aviso={pub}
                    ofertaSeleccionadaId={ofertaSeleccionadaId}
                    onToggleSeleccion={(id) =>
                      setOfertaSeleccionadaId((prev) => (prev === id ? null : id))
                    }
                    onAceptar={procesarAcuerdo}
                    onAbrirContra={abrirModalContra}
                    onAbrirHilo={abrirModalHilo}
                    onRechazar={solicitarRechazo}
                    onIrAcuerdo={() => navigate('/acuerdos')}
                    coincideEstado={coincideEstado}
                  />
                ))
              )}
            </div>
          )}

          {tabActual === 'enviadas' && (
            <div className="tab-view">
              <div className="sent-offers-list">
                {enviadasVisibles.length === 0 ? (
                  <div className="rules-box">
                    No tienes ofertas enviadas en el estado <strong>{filtroSeleccionado}</strong>.
                  </div>
                ) : (
                  enviadasVisibles.map((o) => {
                    const esSeleccionada = ofertaSeleccionadaId === o.id;
                    const esVencida = coincideEstado(o.estado, 'Vencida');
                    return (
                      <div
                        key={o.id}
                        className={`sent-card ${esSeleccionada ? 'highlighted-border' : ''}`}
                        onClick={(e) => {
                          if (e.target.tagName !== 'BUTTON') {
                            setOfertaSeleccionadaId((prev) => (prev === o.id ? null : o.id));
                          }
                        }}
                      >
                        <div className="sent-card-left">
                          <img
                            src={o.imagen}
                            alt="Producto"
                            className="product-thumb-img"
                            onError={(e) => {
                              e.target.src = ulimaLogo;
                            }}
                          />
                          <div className="item-info">
                            <h3>{o.titulo}</h3>
                            <p>
                              Vendedor: {o.vendedor} {o.calificacion && `· ${o.calificacion}`} ·{' '}
                              {esVencida
                                ? 'venció por falta de respuesta a los 7 días'
                                : `${o.estado.toLowerCase()} el ${o.fecha}`}
                            </p>
                          </div>
                        </div>

                        <div className="sent-card-right">
                          <div className="price-display">
                            <span className="main-val">S/ {Number(o.montoOfertado).toFixed(2)}</span>
                            {o.contraofertaMonto ? (
                              <span className="sub-val-orange">
                                contraoferta S/ {Number(o.contraofertaMonto).toFixed(2)}
                              </span>
                            ) : (
                              <span className="sub-val">
                                precio pedido S/ {Number(o.precioPedido).toFixed(2)}
                              </span>
                            )}
                          </div>

                          <span
                            className={`status-tag ${
                              esVencida
                                ? 'status-red'
                                : `status-${o.estado.toLowerCase().replace(' ', '')}`
                            }`}
                          >
                            {o.estado}
                          </span>

                          {esSeleccionada && (
                            <div className="action-buttons-group">
                              {coincideEstado(o.estado, 'Enviada') && (
                                <>
                                  <button
                                    className="btn-outline-terracota"
                                    onClick={() =>
                                      abrirModalHilo(o, o.titulo, o.precioPedido, o.montoMinimo)
                                    }
                                  >
                                    Ver hilo
                                  </button>
                                  <button
                                    className="btn-text-plain"
                                    onClick={() => solicitarRetiro(o.id)}
                                  >
                                    Retirar
                                  </button>
                                </>
                              )}
                              {coincideEstado(o.estado, 'Contraofertada') && (
                                <button
                                  className="btn-solid-terracota"
                                  onClick={() =>
                                    abrirModalHilo(o, o.titulo, o.precioPedido, o.montoMinimo)
                                  }
                                >
                                  Responder
                                </button>
                              )}
                              {coincideEstado(o.estado, 'Aceptada') && (
                                <button
                                  className="btn-green-agreement"
                                  onClick={() => navigate('/acuerdos')}
                                >
                                  Ir al acuerdo
                                </button>
                              )}
                              {(coincideEstado(o.estado, 'Rechazada') || esVencida) && (
                                <button
                                  className="btn-outline-terracota"
                                  onClick={() =>
                                    abrirModalHilo(o, o.titulo, o.precioPedido, o.montoMinimo)
                                  }
                                >
                                  Ver hilo
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              <div className="bottom-info-grid">
                <div className="rules-box">
                  <strong>Reglas de la negociación.</strong> Una sola oferta activa por aviso. Solo
                  puedes retirar tu oferta mientras el vendedor no haya respondido. Toda oferta sin
                  respuesta vence a los 7 días.
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      <ModalHiloOferta
        data={modalHiloData}
        usuarioActual={usuarioActual}
        obtenerMontoVigente={obtenerMontoVigente}
        esCerrada={esCerrada}
        coincideEstado={coincideEstado}
        onClose={() => setModalHiloData(null)}
        onAceptar={procesarAcuerdo}
        onAbrirContra={abrirModalContra}
        onRechazar={solicitarRechazo}
        onRetirar={solicitarRetiro}
        onIrAcuerdo={() => navigate('/acuerdos')}
      />

      <ModalContraoferta
        data={modalContraData}
        inputMonto={inputMontoContra}
        inputMensaje={inputMensajeContra}
        error={errorContra}
        obtenerMontoVigente={obtenerMontoVigente}
        onChangeMonto={(val) => {
          setInputMontoContra(val);
          if (errorContra) setErrorContra('');
        }}
        onChangeMensaje={setInputMensajeContra}
        onClose={() => setModalContraData(null)}
        onEnviar={enviarContraoferta}
      />

      {modalConfirmacion && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div className="modal-header">
              <h3>{modalConfirmacion.titulo}</h3>
              <button className="close-modal-btn" onClick={() => setModalConfirmacion(null)}>
                &times;
              </button>
            </div>
            <div className="modal-body">
              <p>{modalConfirmacion.mensaje}</p>
            </div>
            <div className="modal-footer">
              <button className="btn-text-plain" onClick={() => setModalConfirmacion(null)}>
                Cancelar
              </button>
              <button className="btn-solid-terracota" onClick={modalConfirmacion.onConfirmar}>
                {modalConfirmacion.textoConfirmar}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Ofertas;
