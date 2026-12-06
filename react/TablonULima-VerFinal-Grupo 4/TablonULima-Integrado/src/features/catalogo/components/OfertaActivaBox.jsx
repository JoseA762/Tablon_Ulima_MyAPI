// 3.5 Detalle con oferta activa propia: monto, estado y acciones (ver hilo / retirar mientras no respondan).
import { Link } from 'react-router-dom';
import { RUTAS } from '../../../utils/constants';
import { fecha, soles } from '../../../utils/format';
import { StatusBadge } from '../../../components/shared';

export default function OfertaActivaBox({ oferta, onRetirar }) {
  const respondio = oferta.historial.some(h => h.autorId === oferta.vendedorId);
  const contra = oferta.turno === 'comprador' && oferta.montoVendedor;
  return (
    <div className="cat-oferta">
      <div className="cat-oferta-head">
        <StatusBadge tipo="oferta" estado={oferta.estado}>{contra ? 'Contraoferta recibida' : 'Oferta enviada'}</StatusBadge>
        <span className="hint">{fecha(oferta.actualizadaEn)}</span>
      </div>
      <p className="cat-oferta-monto"><strong>{soles(oferta.montoComprador)}</strong> tu oferta activa</p>
      {contra ? (
        <p className="hint">El vendedor propone <b>{soles(oferta.montoVendedor)}</b>. Responde desde el hilo de negociación.</p>
      ) : (
        <p className="hint">El vendedor todavía no responde. Solo se admite una oferta activa por aviso.</p>
      )}
      <div className="cat-oferta-acciones">
        <Link className="btn btn-primary btn-sm" to={RUTAS.hilo(oferta.id)}>{contra ? 'Responder' : 'Ver el hilo'}</Link>
        {!respondio && <button type="button" className="btn btn-secondary btn-sm" onClick={onRetirar}>Retirar oferta</button>}
      </div>
    </div>
  );
}
