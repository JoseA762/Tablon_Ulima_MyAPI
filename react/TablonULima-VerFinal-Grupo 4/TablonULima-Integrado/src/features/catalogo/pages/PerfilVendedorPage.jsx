// 3.8 Perfil público del vendedor: reputación resumida, avisos publicados y últimas calificaciones.
import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { useAvisos, useCalificaciones, useReputacion, useUsuarios } from '../../../hooks/useData';
import { RUTAS } from '../../../utils/constants';
import { fecha, mesAnio, nombreCompleto, puntaje } from '../../../utils/format';
import { AvisoCard, Breadcrumb, EmptyState, Stars, UserAvatar } from '../../../components/shared';
import { useFavoritosUsuario } from '../hooks/useFavoritos';
import { ordenar } from '../filtrar';
import '../catalogo.css';

export default function PerfilVendedorPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const usuarios = useUsuarios();
  const avisos = useAvisos();
  const calificaciones = useCalificaciones();
  const fav = useFavoritosUsuario();
  const rep = useReputacion(id);
  const [pestana, setPestana] = useState('todos');
  const vendedor = usuarios.find(u => u.id === id && u.rol === 'USUARIO');

  const suyos = useMemo(() => ordenar(avisos.filter(a => a.vendedorId === id && a.estado !== 'borrador'), 'recientes'), [avisos, id]);
  const resenas = useMemo(
    () => calificaciones.filter(c => c.destinatarioId === id).sort((a, b) => b.creadaEn.localeCompare(a.creadaEn)).slice(0, 3),
    [calificaciones, id]
  );

  if (!vendedor || vendedor.bloqueado) {
    return (
      <div className="wrap">
        <EmptyState icon="fa-regular fa-user" title="No encontramos a este vendedor" text="El perfil que buscas no existe o ya no está disponible.">
          <Link className="btn btn-primary" to={RUTAS.catalogo}>Explorar catálogo</Link>
        </EmptyState>
      </div>
    );
  }

  const activos = suyos.filter(a => a.estado === 'publicado');
  const vendidos = suyos.filter(a => a.estado === 'vendido');
  const lista = pestana === 'activos' ? activos : pestana === 'vendidos' ? vendidos : suyos;
  const autor = c => usuarios.find(u => u.id === c.autorId);

  return (
    <div className="wrap cat-perfil">
      <Breadcrumb items={[{ label: 'Catálogo', to: RUTAS.catalogo }, { label: `Perfil de ${nombreCompleto(vendedor)}` }]} />

      <div className="panel cat-perfil-head">
        <div className="cat-perfil-id">
          <UserAvatar user={vendedor} size="xl" />
          <div>
            <div className="cat-perfil-nombre">
              <h1>{nombreCompleto(vendedor)}</h1>
              {rep.confiable && <span className="badge badge-ok">Vendedor confiable</span>}
            </div>
            <p className="muted">{vendedor.carrera} · {vendedor.ciclo?.toLowerCase()} ciclo · en el tablón desde {mesAnio(vendedor.creadoEn)}</p>
            <p className="cat-perfil-rep">
              <strong>{puntaje(rep.promedio)}</strong> <Stars value={rep.promedio} />
              <span className="muted">({rep.total} calificacion{rep.total === 1 ? '' : 'es'} recibida{rep.total === 1 ? '' : 's'})</span>
            </p>
          </div>
        </div>
        <div className="cat-perfil-metricas">
          <div><b>{rep.cerrados}</b><span>acuerdos cerrados</span></div>
          <div><b>{activos.length}</b><span>avisos activos</span></div>
          <div><b>{vendedor.tiempoRespuesta && vendedor.tiempoRespuesta !== '—' ? `${vendedor.tiempoRespuesta.split(' ')[0]} d` : '—'}</b><span>responde en</span></div>
          {user?.id !== vendedor.id && (
            <button type="button" className="btn-link" onClick={() => showToast('Los reportes pertenecen a la HU-7 (fuera del alcance de esta entrega).', 'info')}>Reportar usuario</button>
          )}
        </div>
      </div>

      <section className="cat-perfil-bloque">
        <div className="cat-perfil-bloque-head">
          <h2>Avisos publicados</h2>
          <div className="seg-tabs" role="tablist" aria-label="Filtrar avisos">
            {[['todos', `Todos · ${suyos.length}`], ['activos', `Activos · ${activos.length}`], ['vendidos', `Vendidos · ${vendidos.length}`]].map(([k, label]) => (
              <button key={k} type="button" role="tab" aria-selected={pestana === k} className={`chip${pestana === k ? ' active' : ''}`} onClick={() => setPestana(k)}>{label}</button>
            ))}
          </div>
        </div>
        {lista.length === 0
          ? <p className="muted">No hay avisos en esta sección.</p>
          : (
            <div className="cards-grid">
              {lista.map(a => (
                <AvisoCard key={a.id} aviso={a} detalle={a.condicion} onOpen={x => navigate(RUTAS.aviso(x.id))}
                  favorito={fav.esFavorito(a.id)}
                  onToggleFav={fav.puedeGuardar && a.estado === 'publicado' && a.vendedorId !== user?.id ? fav.toggle : undefined} />
              ))}
            </div>
          )}
      </section>

      <section className="cat-perfil-bloque">
        <div className="cat-perfil-bloque-head">
          <h2>Últimas calificaciones recibidas</h2>
          <Link className="btn-link" to={RUTAS.perfil(vendedor.id)}>Ver reputación completa →</Link>
        </div>
        {resenas.length === 0
          ? <p className="muted">Todavía no hay comentarios registrados.</p>
          : (
            <div className="cat-resenas">
              {resenas.map(c => {
                const a = autor(c);
                return (
                  <article key={c.id} className="panel cat-resena">
                    <div className="cat-resena-head"><Stars value={c.puntaje} /><span className="hint">{fecha(c.creadaEn)}</span></div>
                    <p>{c.comentario || 'Sin comentario.'}</p>
                    <span className="hint">{a ? `${nombreCompleto(a)} · ${a.carrera}` : 'Usuario del tablón'}</span>
                  </article>
                );
              })}
            </div>
          )}
      </section>
    </div>
  );
}
