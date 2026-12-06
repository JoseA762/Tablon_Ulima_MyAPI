// 3.7 Favoritos: los avisos vendidos no se quitan de la lista; se marcan como vendidos y ofrecen avisos similares.
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAvisos } from '../../../hooks/useData';
import { RUTAS } from '../../../utils/constants';
import { fecha } from '../../../utils/format';
import { AvisoCard, EmptyState } from '../../../components/shared';
import { useFavoritosUsuario } from '../hooks/useFavoritos';
import '../catalogo.css';

const ORDENES = {
  recientes: { label: 'Guardados recientemente', fn: (a, b) => b.guardadoEn.localeCompare(a.guardadoEn) },
  asc: { label: 'Precio ascendente', fn: (a, b) => a.aviso.precio - b.aviso.precio },
  desc: { label: 'Precio descendente', fn: (a, b) => b.aviso.precio - a.aviso.precio }
};

export default function FavoritosPage() {
  const navigate = useNavigate();
  const avisos = useAvisos();
  const { favoritos, toggle } = useFavoritosUsuario();
  const [orden, setOrden] = useState('recientes');

  const lista = useMemo(() => favoritos
    .map(f => ({ ...f, aviso: avisos.find(a => a.id === f.avisoId) || null }))
    .filter(f => f.aviso && f.aviso.estado !== 'borrador')
    .sort(ORDENES[orden].fn), [favoritos, avisos, orden]);

  const eliminados = favoritos.length - lista.length;
  const vendidos = lista.filter(f => f.aviso.estado === 'vendido').length;
  const abrir = a => navigate(RUTAS.aviso(a.id));
  const similares = a => navigate(a.curso ? `${RUTAS.catalogo}?curso=${encodeURIComponent(a.curso)}` : `${RUTAS.catalogo}?categoria=${encodeURIComponent(a.categoria)}`);

  return (
    <div className="wrap cat-favoritos">
      <div className="page-header">
        <div>
          <h1>Favoritos</h1>
          <p className="sub">
            {lista.length} aviso{lista.length === 1 ? '' : 's'} guardado{lista.length === 1 ? '' : 's'}
            {vendidos > 0 && ` · ${vendidos} ya se vendió`}
          </p>
        </div>
        {lista.length > 0 && (
          <label className="cat-orden">
            Ordenar por
            <select value={orden} onChange={e => setOrden(e.target.value)}>
              {Object.entries(ORDENES).map(([k, o]) => <option key={k} value={k}>{o.label}</option>)}
            </select>
          </label>
        )}
      </div>

      {eliminados > 0 && (
        <div className="notice notice-neutral">
          {eliminados === 1 ? 'Un aviso que guardaste ya no está en el tablón.' : `${eliminados} avisos que guardaste ya no están en el tablón.`}
        </div>
      )}

      {lista.length === 0 ? (
        <EmptyState icon="fa-regular fa-heart" title="Aún no tienes favoritos"
          text="Toca el corazón en cualquier aviso para guardarlo y volver a él cuando quieras ofertar.">
          <button type="button" className="btn btn-primary" onClick={() => navigate(RUTAS.catalogo)}>Explorar catálogo</button>
        </EmptyState>
      ) : (
        <div className="cards-grid">
          {lista.map(({ aviso }) => {
            const vendido = aviso.estado === 'vendido';
            return (
              <AvisoCard key={aviso.id} aviso={aviso} onOpen={abrir} favorito onToggleFav={toggle}>
                {vendido && <span className="cat-nota-vendido">Ya se vendió · {fecha(aviso.vendidoEn)}</span>}
                {['pausado', 'reservado'].includes(aviso.estado) && <span className="cat-nota-pausa">No disponible por ahora</span>}
                <button type="button" className="btn-link cat-card-link"
                  onClick={e => { e.stopPropagation(); if (vendido) similares(aviso); else toggle(aviso); }}>
                  {vendido ? 'Ver avisos similares' : 'Quitar de favoritos'}
                </button>
              </AvisoCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
