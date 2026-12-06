// 2.1 Mis publicaciones · con datos · 2.2 estado vacío · 2.6 cambio de estado y eliminación.
// Filtro por estado, búsqueda y página viven en la URL (?estado=&q=&p=) para sobrevivir a la recarga.
import { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { useDialog } from '../../../context/DialogContext';
import { useAcuerdos, useAvisos, useOfertas } from '../../../hooks/useData';
import * as avisosService from '../../../services/avisosService';
import { RUTAS } from '../../../utils/constants';
import { fecha, norm, soles } from '../../../utils/format';
import { portada } from '../../../data/imagenes';
import { EmptyState, Pagination, paginar, StatusBadge } from '../../../components/shared';
import AccionesMenu from '../components/AccionesMenu';
import CambiarEstadoModal from '../components/CambiarEstadoModal';
import '../publicaciones.css';

const POR_PAGINA = 10;
const FILTROS = [
  ['todos', 'Todos'], ['publicado', 'Publicados'], ['pausado', 'Pausados'],
  ['borrador', 'Borradores'], ['reservado', 'Reservados'], ['vendido', 'Vendidos']
];

const ESTADOS_ACTIVOS = new Set(['enviada', 'recibida', 'contrafertada', 'contraoferta']);
const esActiva = o => ESTADOS_ACTIVOS.has(String(o?.estado || '').trim().toLowerCase());

const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;

export default function MisPublicacionesPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const { confirm } = useDialog();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const avisos = useAvisos();
  const ofertas = useOfertas();
  const acuerdos = useAcuerdos();
  const [cambiando, setCambiando] = useState(null);

  const estado = params.get('estado') || 'todos';
  const q = params.get('q') || '';
  const pagina = Number(params.get('p')) || 1;

  const setFiltro = cambios => {
    const next = new URLSearchParams(params);
    Object.entries(cambios).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    if (!('p' in cambios)) next.delete('p');
    setParams(next, { replace: true });
  };

  const mios = useMemo(
    () => avisos.filter(a => a.vendedorId === user.id)
      .sort((a, b) => (b.actualizadoEn || b.creadoEn || '').localeCompare(a.actualizadoEn || a.creadoEn || '')),
    [avisos, user.id]
  );

  const activasPorAviso = useMemo(() => {
    const m = {};
    ofertas.filter(esActiva).forEach(o => {
      const claveAviso = o.avisoId ?? o.idAviso;
      if (claveAviso != null) m[claveAviso] = (m[claveAviso] || 0) + 1;
    });
    return m;
  }, [ofertas]);

  const porResponder = useMemo(
    () => ofertas.filter(o => o.vendedorId === user.id && esActiva(o) && o.turno === 'vendedor').length,
    [ofertas, user.id]
  );

  const conteo = useMemo(() => {
    const c = { todos: mios.length };
    mios.forEach(a => { c[a.estado] = (c[a.estado] || 0) + 1; });
    return c;
  }, [mios]);

  const filtrados = useMemo(() => mios.filter(a =>
    (estado === 'todos' || a.estado === estado) &&
    (!q || norm(`${a.titulo} ${a.curso || ''} ${a.categoria}`).includes(norm(q)))
  ), [mios, estado, q]);

  const { items, page, totalPages, desde, hasta } = paginar(filtrados, pagina, POR_PAGINA);

  const acuerdoDe = avisoId => acuerdos.find(a => a.avisoId === avisoId && ['por_coordinar', 'propuesta', 'acordado'].includes(a.estado));

  const ofertasTexto = a => {
    if (a.estado === 'vendido') return 'Cerrado';
    if (a.estado === 'reservado') {
      const ac = acuerdoDe(a.id);
      return ac ? <Link to={RUTAS.acuerdo(ac.id)}>Acuerdo {ac.id}</Link> : 'Reservado';
    }
    const n = activasPorAviso[a.id] || 0;
    return n ? <Link to={`${RUTAS.ofertasRecibidas}&aviso=${a.id}`}>{plural(n, 'oferta', 'ofertas')}</Link> : 'Sin ofertas';
  };

  // ===== Acciones =====
  const ejecutar = (fn, exito) => {
    try {
      const r = fn();
      if (exito) showToast(typeof exito === 'function' ? exito(r) : exito, 'success');
      return r;
    } catch (err) {
      showToast(err.message, 'error');
      if (err.errores) return 'errores';
      return null;
    }
  };

  const confirmarEstado = nuevo => {
    const aviso = cambiando;
    setCambiando(null);
    const r = ejecutar(() => avisosService.cambiarEstado(aviso.id, user.id, nuevo));
    if (r === 'errores') { navigate(RUTAS.editarAviso(aviso.id)); return; }
    if (!r) return;
    const extra = r.ofertasAfectadas ? ` Se rechazaron ${plural(r.ofertasAfectadas, 'oferta activa', 'ofertas activas')} y se avisó a los compradores.` : '';
    if (nuevo === 'vendido') showToast(`Éxito. El aviso se marcó como vendido y salió del catálogo.${extra}`);
    else if (nuevo === 'pausado') showToast(`Aviso pausado. Ya no aparece en el catálogo.${extra}`, 'info');
    else showToast('Éxito. Tu aviso se publicó correctamente.');
  };

  const eliminar = async aviso => {
    const activas = activasPorAviso[aviso.id] || 0;
    const ok = await confirm({
      title: 'Eliminar aviso',
      tone: 'danger',
      message: `Vas a eliminar «${aviso.titulo}». Esta acción no se puede deshacer.`,
      warning: activas ? `El aviso tiene ${plural(activas, 'oferta activa', 'ofertas activas')}. Se rechazará${activas === 1 ? '' : 'n'} automáticamente al eliminarlo.` : null,
      typeToConfirm: 'ELIMINAR',
      confirmLabel: 'Eliminar aviso'
    });
    if (!ok) return;
    const n = ejecutar(() => avisosService.eliminar(aviso.id, user.id));
    if (n === null) return;
    showToast(n
      ? `Aviso eliminado. Se rechazaron ${plural(n, 'oferta activa', 'ofertas activas')} y se notificó a los compradores.`
      : 'Aviso eliminado. Ya no aparece en tus publicaciones.', 'success');
  };

  const duplicar = aviso => {
    const copia = ejecutar(() => avisosService.duplicar(aviso.id, user.id), 'Se creó una copia como borrador.');
    if (copia) navigate(RUTAS.editarAviso(copia.id));
  };

  const accionesDe = a => {
    const editable = !['vendido', 'reservado'].includes(a.estado);
    return [
      a.estado !== 'borrador' && { label: 'Ver en el catálogo', onClick: () => navigate(RUTAS.aviso(a.id)) },
      editable && { label: 'Editar', onClick: () => navigate(RUTAS.editarAviso(a.id)) },
      editable && { label: 'Fotografías', onClick: () => navigate(RUTAS.fotosAviso(a.id)) },
      avisosService.TRANSICIONES[a.estado]?.length > 0 && { label: 'Cambiar estado', onClick: () => setCambiando(a) },
      (activasPorAviso[a.id] || 0) > 0 && { label: 'Ver ofertas', onClick: () => navigate(`${RUTAS.ofertasRecibidas}&aviso=${a.id}`) },
      { label: 'Duplicar como borrador', onClick: () => duplicar(a) },
      a.estado !== 'reservado' && { label: 'Eliminar', peligro: true, onClick: () => eliminar(a) }
    ];
  };

  const sinAvisos = mios.length === 0;

  return (
    <div className="wrap pub">
      <div className="page-header">
        <div>
          <h1>Mis publicaciones</h1>
          <p className="sub">
            {sinAvisos ? 'Ningún aviso todavía' : `${plural(mios.length, 'aviso', 'avisos')} · ${plural(porResponder, 'oferta por responder', 'ofertas por responder')}`}
          </p>
        </div>
        <Link className="btn btn-primary" to={RUTAS.publicar}><i className="fa-solid fa-plus" aria-hidden="true" /> Nuevo aviso</Link>
      </div>

      <div className="pub-barra">
        <div className="seg-tabs" role="tablist" aria-label="Filtrar por estado">
          {FILTROS.filter(([k]) => k !== 'reservado' || conteo.reservado).map(([k, label]) => (
            <button key={k} type="button" role="tab" aria-selected={estado === k}
              className={`chip${estado === k ? ' active' : ''}`} onClick={() => setFiltro({ estado: k === 'todos' ? '' : k })}>
              {label} · {conteo[k] || 0}
            </button>
          ))}
        </div>
        {!sinAvisos && (
          <input type="search" className="pub-buscar" aria-label="Buscar en mis avisos" placeholder="Buscar en mis avisos…"
            value={q} onChange={e => setFiltro({ q: e.target.value })} />
        )}
      </div>

      {sinAvisos && (
        <EmptyState icon="fa-solid fa-book-open" title="Todavía no publicas nada"
          text="Ese libro del ciclo pasado le puede servir a alguien esta semana. Publicar un aviso toma menos de tres minutos.">
          <Link className="btn btn-primary" to={RUTAS.publicar}>Crear mi primer aviso</Link>
          <Link className="btn-link" to={`${RUTAS.inicio}#como-funciona`}>Ver cómo funciona el tablón</Link>
        </EmptyState>
      )}

      {!sinAvisos && filtrados.length === 0 && (
        <EmptyState compact icon="fa-solid fa-magnifying-glass" title="Ningún aviso coincide"
          text="Prueba con otro estado o cambia el texto de búsqueda.">
          <button type="button" className="btn btn-secondary" onClick={() => setParams({}, { replace: true })}>Ver todos mis avisos</button>
        </EmptyState>
      )}

      {filtrados.length > 0 && (
        <>
          <div className="pub-tabla-wrap">
            <table className="pub-tabla">
              <thead>
                <tr>
                  <th scope="col">Foto</th><th scope="col">Aviso</th><th scope="col">Precio</th><th scope="col">Estado</th>
                  <th scope="col">Ofertas</th><th scope="col">Publicado</th><th scope="col"><span className="sr-only">Acciones</span></th>
                </tr>
              </thead>
              <tbody>
                {items.map(a => (
                  <tr key={a.id} className={a.estado === 'pausado' ? 'is-pausado' : ''}>
                    <td>
                      <div className="pub-foto">
                        {portada(a) ? <img src={portada(a)} alt="" /> : <span>sin foto</span>}
                      </div>
                    </td>
                    <td>
                      <Link className="pub-titulo" to={a.estado === 'borrador' ? RUTAS.editarAviso(a.id) : RUTAS.aviso(a.id)}>{a.titulo}</Link>
                      <span className="pub-meta">{[a.categoria, a.curso, a.condicion].filter(Boolean).join(' · ')}</span>
                    </td>
                    <td className="pub-precio">{a.precio ? soles(a.precio) : '—'}</td>
                    <td><StatusBadge tipo="aviso" estado={a.estado} /></td>
                    <td className="pub-ofertas">{ofertasTexto(a)}</td>
                    <td className="pub-fecha">{a.estado === 'borrador' ? 'Sin publicar' : fecha(a.publicadoEn)}</td>
                    <td><AccionesMenu acciones={accionesDe(a)} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={page} totalPages={totalPages} onChange={p => setFiltro({ p: String(p) })}
            info={`Mostrando ${desde}–${hasta} de ${plural(filtrados.length, 'aviso', 'avisos')}`} />
        </>
      )}

      {cambiando && (
        <CambiarEstadoModal aviso={cambiando} ofertasActivas={activasPorAviso[cambiando.id] || 0}
          onCancelar={() => setCambiando(null)} onConfirmar={confirmarEstado} />
      )}
    </div>
  );
}
