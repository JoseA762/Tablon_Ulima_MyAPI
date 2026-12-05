// Tarjeta de aviso (sistema de diseño). La usan Inicio, Catálogo, Favoritos, Perfil y la vista previa de Nuevo aviso.
//   onOpen: al hacer clic en la tarjeta · onToggleFav + favorito: corazón · children: pie opcional (enlaces)
import { portada } from '../../data/imagenes';
import { soles } from '../../utils/format';

export function Corazon({ lleno }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" fill={lleno ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round">
      <path d="M12 21C5 16.5 2 12.5 2 8.8 2 6.1 4.1 4 6.7 4c1.9 0 3.7 1 5.3 3 1.6-2 3.4-3 5.3-3C19.9 4 22 6.1 22 8.8c0 3.7-3 7.7-10 12.2z" />
    </svg>
  );
}

export default function AvisoCard({ aviso, onOpen, favorito = false, onToggleFav, detalle, children, compacta = false }) {
  const vendido = aviso.estado === 'vendido';
  const foto = portada(aviso);
  const texto = detalle ?? [aviso.condicion, aviso.curso || aviso.categoria].filter(Boolean).join(' · ');
  const abrir = onOpen ? () => onOpen(aviso) : undefined;

  return (
    <article
      className={`aviso-card${vendido ? ' is-vendido' : ''}${abrir ? ' is-clicable' : ''}${compacta ? ' is-compacta' : ''}`}
      onClick={abrir}
      onKeyDown={abrir ? e => { if (e.key === 'Enter') abrir(); } : undefined}
      tabIndex={abrir ? 0 : undefined}
      role={abrir ? 'link' : undefined}
      aria-label={abrir ? `${aviso.titulo}, ${soles(aviso.precio)}` : undefined}
    >
      <div className="aviso-card-img">
        {foto ? <img src={foto} alt={aviso.titulo} loading="lazy" /> : <span className="aviso-card-sinfoto">sin fotografía</span>}
        {vendido && <span className="aviso-card-pill">Vendido</span>}
        {onToggleFav && (
          <button
            type="button"
            className={`aviso-card-fav${favorito ? ' active' : ''}`}
            aria-label={favorito ? 'Quitar de favoritos' : 'Guardar en favoritos'}
            aria-pressed={favorito}
            onClick={e => { e.stopPropagation(); onToggleFav(aviso); }}
            onKeyDown={e => e.stopPropagation()}
          >
            <Corazon lleno={favorito} />
          </button>
        )}
      </div>
      <div className="aviso-card-body">
        <h3 className="aviso-card-title">{aviso.titulo || 'Aviso sin título'}</h3>
        <div className="aviso-card-price">{aviso.precio ? soles(aviso.precio) : 'S/ —'}</div>
        {texto && <div className="aviso-card-meta">{texto}</div>}
        {children}
      </div>
    </article>
  );
}
