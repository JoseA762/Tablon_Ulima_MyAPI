// 2.6 Cambio de estado del aviso (borrador → publicado · publicado ⇄ pausado · → vendido).
import { useState } from 'react';
import { Modal } from '../../../components/shared';
import { TRANSICIONES } from '../../../services/avisosService';

const OPCIONES = {
  publicado: { borrador: 'Publicar el aviso', pausado: 'Reactivar y volver a publicar' },
  pausado: 'Pausar temporalmente',
  vendido: 'Marcar como vendido'
};

const etiqueta = (destino, actual) => (destino === 'publicado' ? OPCIONES.publicado[actual] : OPCIONES[destino]);

export default function CambiarEstadoModal({ aviso, ofertasActivas, onCancelar, onConfirmar }) {
  const opciones = TRANSICIONES[aviso.estado] || [];
  const [elegido, setElegido] = useState(opciones[0] || null);
  const afectaOfertas = ofertasActivas > 0 && (elegido === 'pausado' || elegido === 'vendido');

  return (
    <Modal
      open
      title="Cambiar el estado del aviso"
      onClose={onCancelar}
      footer={(
        <>
          <button type="button" className="btn btn-secondary" onClick={onCancelar}>Cancelar</button>
          <button type="button" className="btn btn-primary" disabled={!elegido} onClick={() => onConfirmar(elegido)}>Confirmar cambio</button>
        </>
      )}
    >
      <p className="modal-text">
        «{aviso.titulo}» {elegido === 'publicado' ? 'volverá a aparecer en el catálogo.' : 'dejará de aparecer en el catálogo si lo pausas o lo marcas como vendido.'}
      </p>
      <div className="pub-opciones" role="radiogroup" aria-label="Nuevo estado">
        {opciones.map(destino => (
          <label key={destino} className={`pub-opcion${elegido === destino ? ' activa' : ''}`}>
            <input type="radio" name="nuevo-estado" value={destino} checked={elegido === destino} onChange={() => setElegido(destino)} />
            {etiqueta(destino, aviso.estado)}
          </label>
        ))}
      </div>
      {afectaOfertas && (
        <div className="notice notice-warn">
          <b>Atención.</b> {ofertasActivas === 1 ? 'La oferta activa' : `Las ${ofertasActivas} ofertas activas`} de este aviso quedará{ofertasActivas === 1 ? '' : 'n'} sin efecto y se avisará a los compradores.
        </div>
      )}
    </Modal>
  );
}
