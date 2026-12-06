// Tarjeta del vendedor en el detalle del aviso (3.4 · 3.5 · 3.6).
import { Link } from 'react-router-dom';
import { useReputacion } from '../../../hooks/useData';
import { RUTAS } from '../../../utils/constants';
import { fecha, nombreCompleto, puntaje } from '../../../utils/format';
import { Stars, UserAvatar } from '../../../components/shared';

// variante: 'completa' (3.4) · 'resumen' (3.5, con tiempo de respuesta) · 'vendido' (3.6)
export default function VendedorCard({ vendedor, variante = 'completa', otrosActivos = 0, activosMismoCurso = 0, curso }) {
  const rep = useReputacion(vendedor.id);
  const desde = fecha(vendedor.creadoEn).slice(3); // MM/AAAA
  const cerrados = `${rep.cerrados} acuerdo${rep.cerrados === 1 ? '' : 's'} cerrado${rep.cerrados === 1 ? '' : 's'}`;

  return (
    <div className="cat-vendedor">
      <span className="eyebrow">Vendedor</span>
      <div className="cat-vendedor-head">
        <UserAvatar user={vendedor} size="md" />
        <div className="cat-vendedor-datos">
          <strong>{nombreCompleto(vendedor)}</strong>
          {variante === 'completa'
            ? <p>{vendedor.carrera} · {vendedor.ciclo?.toLowerCase()} ciclo · en el tablón desde {desde}</p>
            : <p>{puntaje(rep.promedio)} ★ · {cerrados}{variante === 'resumen' && vendedor.tiempoRespuesta && vendedor.tiempoRespuesta !== '—' ? ` · responde en ${vendedor.tiempoRespuesta}` : ''}</p>}
        </div>
        {variante !== 'completa' && <Link className="btn-link" to={RUTAS.vendedor(vendedor.id)}>Ver perfil</Link>}
      </div>
      {variante === 'completa' && (
        <>
          <div className="cat-vendedor-rep">
            <strong>{puntaje(rep.promedio)}</strong>
            <Stars value={rep.promedio} />
            <span className="muted">· {cerrados}</span>
            {rep.confiable && <span className="badge badge-ok">Vendedor confiable</span>}
          </div>
          <Link className="btn-link" to={RUTAS.vendedor(vendedor.id)}>
            Ver perfil{otrosActivos ? ` y sus otros ${otrosActivos} aviso${otrosActivos === 1 ? '' : 's'}` : ''} →
          </Link>
        </>
      )}
      {variante === 'vendido' && (
        <p className="hint">Tiene {otrosActivos} aviso{otrosActivos === 1 ? '' : 's'} activo{otrosActivos === 1 ? '' : 's'}{curso ? `, ${activosMismoCurso} de ellos de ${curso}` : ''}.</p>
      )}
    </div>
  );
}
