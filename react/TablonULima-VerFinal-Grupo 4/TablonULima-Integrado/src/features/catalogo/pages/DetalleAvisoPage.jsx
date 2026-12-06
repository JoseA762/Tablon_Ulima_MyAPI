// 3.4 Detalle sin sesión · 3.5 con oferta activa propia · 3.6 aviso vendido (+ propio, pausado o reservado).
import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { useDialog } from '../../../context/DialogContext';
import { useAvisos, useOfertas, useUsuario } from '../../../hooks/useData';
import { minimoDe } from '../../../services/avisosService';
import { esActiva, retirar } from '../../../services/ofertasService';
import { getSlot } from '../../../routes/registry';
import { RUTAS } from '../../../utils/constants';
import { fecha, nombreCompleto, soles } from '../../../utils/format';
import { portada } from '../../../data/imagenes';
import { AvisoCard, Breadcrumb, EmptyState, Gallery, StatusBadge } from '../../../components/shared';
import VendedorCard from '../components/VendedorCard';
import OfertaActivaBox from '../components/OfertaActivaBox';
import { useFavoritosUsuario } from '../hooks/useFavoritos';
import { ordenar } from '../filtrar';
import '../catalogo.css';


export default function DetalleAvisoPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { showToast } = useToast();
  const { confirm } = useDialog();
  const navigate = useNavigate();
  const avisos = useAvisos();
  const ofertas = useOfertas();
  const fav = useFavoritosUsuario();
  const [ofertando, setOfertando] = useState(false);
  const aviso = avisos.find(a => a.id === id);
  const vendedor = useUsuario(aviso?.vendedorId);
  // HU-4 (modal 4.5) por slot del contrato. Se busca al renderizar (no al cargar el módulo). Si aún no está integrada, se usa la vista anterior.
  const EnviarOferta = getSlot('oferta.enviar');

  const delVendedor = useMemo(
    () => (aviso ? avisos.filter(a => a.vendedorId === aviso.vendedorId && a.estado === 'publicado') : []),
    [avisos, aviso]
  );
  const similares = useMemo(
    () => (aviso ? ordenar(avisos.filter(a => a.estado === 'publicado' && a.id !== aviso.id && (aviso.curso ? a.curso === aviso.curso : a.categoria === aviso.categoria)), 'recientes').slice(0, 3) : []),
    [avisos, aviso]
  );

  const esPropio = Boolean(user && aviso && aviso.vendedorId === user.id);
  const visible = aviso && (aviso.estado !== 'borrador' || esPropio);

  if (!visible || !vendedor) {
    return (
      <div className="wrap">
        <EmptyState icon="fa-regular fa-face-frown" title="Este aviso ya no está en el tablón"
          text="Puede que el vendedor lo haya retirado o que el enlace esté mal escrito. Busca algo parecido en el catálogo.">
          <Link className="btn btn-primary" to={RUTAS.catalogo}>Ir al catálogo</Link>
        </EmptyState>
      </div>
    );
  }

  const esUsuario = user?.rol === 'USUARIO';
  const vendido = aviso.estado === 'vendido';
  const disponible = aviso.estado === 'publicado';
  const miOferta = esUsuario && !esPropio ? ofertas.find(o => o.avisoId === aviso.id && o.compradorId === user.id && esActiva(o)) : null;
  const guardado = fav.esFavorito(aviso.id);
  const irALogin = () => navigate(RUTAS.login, { state: { from: RUTAS.aviso(aviso.id), needLogin: true } });
  const verCurso = () => navigate(aviso.curso ? `${RUTAS.catalogo}?curso=${encodeURIComponent(aviso.curso)}` : `${RUTAS.catalogo}?categoria=${encodeURIComponent(aviso.categoria)}`);

  const ofertar = () => {
    if (!user.verificado) { showToast('Cuenta sin verificar. Confirma tu correo para ofertar o publicar avisos.', 'warn'); return; }
    if (EnviarOferta) { setOfertando(true); return; }
    // Respaldo mientras la HU-4 no esté integrada: la vista anterior de Ofertas recibe la oferta por estado de navegación.
    navigate(RUTAS.ofertas, {
      state: {
        nuevaOferta: {
          id: `OFT-${Date.now()}`, titulo: aviso.titulo, imagen: portada(aviso) || '', vendedor: nombreCompleto(vendedor),
          calificacion: '', fecha: 'Hoy', montoOfertado: minimoDe(aviso), precioPedido: aviso.precio, montoMinimo: minimoDe(aviso),
          estado: 'Enviada', historial: []
        }
      }
    });
  };

  const retirarOferta = async () => {
    const ok = await confirm({
      title: 'Retirar oferta',
      message: `Vas a retirar tu oferta de ${soles(miOferta.montoComprador)} por «${aviso.titulo}». Luego podrás enviar otro monto.`,
      confirmLabel: 'Retirar oferta'
    });
    if (!ok) return;
    try {
      retirar(miOferta.id, user.id);
      showToast('Oferta retirada. Puedes enviar una nueva cuando quieras.', 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const crearAlerta = () => (user ? showToast('Alerta creada. Te avisaremos cuando alguien publique algo parecido.') : irALogin());
  const reportar = () => showToast('Los reportes pertenecen a la HU-7 (fuera del alcance de esta entrega).', 'info');

  const otrosActivos = delVendedor.filter(a => a.id !== aviso.id).length;

  return (
    <div className="wrap cat-detalle">
      <Breadcrumb items={[
        { label: 'Catálogo', to: RUTAS.catalogo },
        { label: aviso.categoria, to: `${RUTAS.catalogo}?categoria=${encodeURIComponent(aviso.categoria)}` },
        aviso.curso && { label: aviso.curso }
      ]} />

      <div className="cat-detalle-grid">
        <div className="cat-detalle-izq">
          <Gallery fotos={aviso.fotos} titulo={aviso.titulo} overlay={vendido ? <span className="cat-pill-vendido">Vendido</span> : null} />

          {vendido ? (
            <div className="panel cat-similares">
              <h2>Avisos similares {aviso.curso ? 'del mismo curso' : 'de la misma categoría'}</h2>
              {similares.length
                ? <div className="cat-similares-grid">{similares.map(a => <AvisoCard key={a.id} aviso={a} compacta onOpen={x => navigate(RUTAS.aviso(x.id))} />)}</div>
                : <p className="muted">Por ahora no hay avisos parecidos publicados.</p>}
            </div>
          ) : (
            <div className="panel">
              <h2>Descripción</h2>
              <p className="cat-descripcion">{aviso.descripcion || 'Sin descripción.'}</p>
              <dl className="cat-specs">
                <div><dt>Categoría</dt><dd>{aviso.categoria}</dd></div>
                <div><dt>Curso</dt><dd>{aviso.curso || '—'}</dd></div>
                <div><dt>Estado</dt><dd>{aviso.condicion}</dd></div>
                <div><dt>Publicado</dt><dd>{fecha(aviso.publicadoEn)}</dd></div>
              </dl>
            </div>
          )}
        </div>

        <div className="cat-detalle-der">
          <div className="panel cat-accion">
            {vendido
              ? <StatusBadge tone="ok">Vendido el {fecha(aviso.vendidoEn)}</StatusBadge>
              : <StatusBadge tipo="aviso" estado={aviso.estado} />}
            <h1 className={vendido ? 'is-vendido' : ''}>{aviso.titulo}</h1>
            <div className={`cat-precio${vendido ? ' is-vendido' : ''}`}>{soles(aviso.precio)}</div>

            {!vendido && (
              <p className="hint">{aviso.aceptaOfertas ? `Acepta ofertas desde ${soles(minimoDe(aviso))}` : 'No acepta ofertas por un monto menor'}</p>
            )}
            {!vendido && !miOferta && (
              <div className="cat-chips">
                <span className="badge badge-brand">{aviso.condicion}</span>
                {aviso.curso && <span className="badge badge-neutral">{aviso.curso}</span>}
              </div>
            )}

            {vendido && (
              <>
                <div className="notice notice-neutral">Este aviso ya se cerró y no acepta ofertas. Puedes ver avisos parecidos del mismo curso o crear una alerta de búsqueda.</div>
                <button type="button" className="btn btn-primary btn-block" onClick={verCurso}>Ver avisos de {aviso.curso || aviso.categoria}</button>
                <button type="button" className="btn btn-secondary btn-block" onClick={crearAlerta}>Crear alerta de búsqueda</button>
              </>
            )}

            {!vendido && !disponible && !esPropio && (
              <div className="notice notice-warn">
                {aviso.estado === 'reservado' ? 'Este aviso está reservado: el vendedor coordina la entrega con otro comprador.' : 'El vendedor pausó este aviso por ahora. Guárdalo en favoritos para volver luego.'}
              </div>
            )}

            {!vendido && esPropio && (
              <>
                <div className="notice notice-info">Este es tu aviso. Las ofertas que recibas aparecerán en tu bandeja de Ofertas.</div>
                <Link className="btn btn-primary btn-block" to={RUTAS.misPublicaciones}>Ver en Mis publicaciones</Link>
                <Link className="btn btn-secondary btn-block" to={RUTAS.ofertasRecibidas}>Ver ofertas recibidas</Link>
              </>
            )}

            {!vendido && !user && (
              <>
                <div className="notice notice-info">Inicia sesión con tu correo institucional para ofertar o guardar este aviso en favoritos.</div>
                <button type="button" className="btn btn-primary btn-block" onClick={irALogin}>Ingresar para ofertar</button>
                <button type="button" className="btn btn-secondary btn-block" onClick={irALogin}>♡ Guardar en favoritos</button>
              </>
            )}

            {!vendido && esUsuario && !esPropio && (
              <>
                {miOferta && <OfertaActivaBox oferta={miOferta} onRetirar={retirarOferta} />}
                {disponible && (
                  <button type="button" className="btn btn-primary btn-block" disabled={Boolean(miOferta)} onClick={ofertar}>Ofertar</button>
                )}
                {miOferta && <p className="hint cat-centro">Retira tu oferta actual para enviar otro monto.</p>}
                <button type="button" className={`btn btn-secondary btn-block${guardado ? ' is-guardado' : ''}`} aria-pressed={guardado} onClick={() => fav.toggle(aviso)}>
                  {guardado ? '♥ Guardado en favoritos' : '♡ Guardar en favoritos'}
                </button>
              </>
            )}
          </div>

          <VendedorCard
            vendedor={vendedor}
            variante={vendido ? 'vendido' : miOferta ? 'resumen' : 'completa'}
            otrosActivos={vendido ? delVendedor.length : otrosActivos}
            activosMismoCurso={delVendedor.filter(a => a.curso && a.curso === aviso.curso).length}
            curso={aviso.curso}
          />

          {!vendido && !esPropio && !miOferta && (
            <div className="cat-reporte">
              <span>¿Este aviso incumple las normas del tablón?</span>
              <button type="button" className="btn-link" onClick={reportar}>Reportar aviso</button>
            </div>
          )}
        </div>
      </div>

      {ofertando && EnviarOferta && (
        <EnviarOferta aviso={aviso} onClose={() => setOfertando(false)} onSent={() => setOfertando(false)} />
      )}
    </div>
  );
}
