// 3.1 Catálogo con resultados · 3.2 sin resultados · 3.3 cargando con esqueletos.
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { useAvisos } from '../../../hooks/useData';
import { RUTAS } from '../../../utils/constants';
import { AvisoCard, EmptyState, Pagination, paginar } from '../../../components/shared';
import FiltrosSidebar from '../components/FiltrosSidebar';
import Esqueletos from '../components/Esqueletos';
import { useFiltrosCatalogo } from '../hooks/useFiltrosCatalogo';
import { useFavoritosUsuario } from '../hooks/useFavoritos';
import { chipsActivos, filtrar, ORDENES, ordenar, precioTope, TAM_PAGINA } from '../filtrar';
import '../catalogo.css';

const ESPERA_BUSQUEDA = 600; // simula la consulta al servidor

export default function CatalogoPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const avisos = useAvisos();
  const publicados = useMemo(() => avisos.filter(a => a.estado === 'publicado'), [avisos]);
  const tope = useMemo(() => precioTope(publicados), [publicados]);
  const { filtros, orden, pagina, ...acciones } = useFiltrosCatalogo(tope);
  const fav = useFavoritosUsuario();

  // 3.3: al cambiar el texto buscado se muestran esqueletos mientras «llega» la respuesta.
  const [cargando, setCargando] = useState(Boolean(filtros.q));
  const qAnterior = useRef(null);
  useEffect(() => {
    if (qAnterior.current === filtros.q) return undefined;
    const primera = qAnterior.current === null;
    qAnterior.current = filtros.q;
    if (primera && !filtros.q) return undefined;
    setCargando(true);
    const t = setTimeout(() => setCargando(false), ESPERA_BUSQUEDA);
    return () => clearTimeout(t);
  }, [filtros.q]);

  const resultados = useMemo(() => ordenar(filtrar(publicados, filtros, tope), orden), [publicados, filtros, tope, orden]);
  const conteos = useMemo(() => {
    const c = {};
    filtrar(publicados, filtros, tope, { ignorarCategoria: true }).forEach(a => { c[a.categoria] = (c[a.categoria] || 0) + 1; });
    return c;
  }, [publicados, filtros, tope]);
  const chips = chipsActivos(filtros, tope);
  const { items, page, totalPages, desde, hasta } = paginar(resultados, pagina, TAM_PAGINA);

  // 3.2 «Quizá te interese»: del mismo curso o categoría filtrada; si no, los más recientes.
  const sugerencias = useMemo(() => {
    const recientes = ordenar(publicados, 'recientes');
    const afines = recientes.filter(a => (filtros.curso && a.curso === filtros.curso) || filtros.categorias.includes(a.categoria));
    return [...afines, ...recientes.filter(a => !afines.includes(a))].slice(0, 4);
  }, [publicados, filtros.curso, filtros.categorias]);

  const abrir = a => navigate(RUTAS.aviso(a.id));

  const crearAlerta = () => {
    if (!user) { navigate(RUTAS.login, { state: { from: RUTAS.catalogo, needLogin: true } }); return; }
    showToast('Alerta creada. Te avisaremos cuando alguien publique algo parecido.');
  };

  if (cargando) return <Esqueletos />;

  const total = resultados.length;

  return (
    <div className="cat-layout">
      <FiltrosSidebar filtros={filtros} conteos={conteos} tope={tope} acciones={acciones} />

      <section className="cat-contenido" aria-label="Resultados">
        {chips.length > 0 && (
          <div className="cat-activos">
            <span className="muted">Filtros activos:</span>
            {chips.map(chip => (
              <span key={chip.clave} className="cat-chip">
                {chip.etiqueta}
                <button type="button" aria-label={`Quitar filtro ${chip.etiqueta}`} onClick={() => acciones.quitarChip(chip.quitar)}>✕</button>
              </span>
            ))}
            <button type="button" className="btn-link" onClick={acciones.limpiarFiltros}>Limpiar todo</button>
          </div>
        )}

        <div className="cat-barra">
          <p className="cat-total" role="status">
            <strong>{total}</strong> {total === 1 ? 'aviso encontrado' : 'avisos encontrados'}
            {filtros.q && <> para «{filtros.q}»</>}
          </p>
          {total > 0 && (
            <label className="cat-orden">
              Ordenar por
              <select value={orden} onChange={e => acciones.setOrden(e.target.value)}>
                {Object.entries(ORDENES).map(([k, label]) => <option key={k} value={k}>{label}</option>)}
              </select>
            </label>
          )}
        </div>

        {total === 0 ? (
          <>
            <EmptyState icon="fa-solid fa-magnifying-glass" title="Ningún aviso coincide con tu búsqueda"
              text="Prueba con menos filtros o amplía el rango de precio. También puedes crear una alerta y te avisamos cuando alguien publique algo parecido.">
              {chips.length > 0
                ? <button type="button" className="btn btn-primary" onClick={acciones.limpiarFiltros}>Limpiar filtros</button>
                : <button type="button" className="btn btn-primary" onClick={acciones.limpiarBusqueda}>Ver todo el catálogo</button>}
              <button type="button" className="btn btn-secondary" onClick={crearAlerta}>Crear alerta de búsqueda</button>
            </EmptyState>
            {sugerencias.length > 0 && (
              <div className="cat-sugerencias">
                <p className="eyebrow">Quizá te interese</p>
                <div className="cards-grid">
                  {sugerencias.map(a => <AvisoCard key={a.id} aviso={a} onOpen={abrir} />)}
                </div>
              </div>
            )}
          </>
        ) : (
          <>
            <div className="cards-grid">
              {items.map(a => (
                <AvisoCard key={a.id} aviso={a} onOpen={abrir}
                  favorito={fav.esFavorito(a.id)}
                  onToggleFav={fav.puedeGuardar && a.vendedorId !== user?.id ? fav.toggle : undefined} />
              ))}
            </div>
            <Pagination page={page} totalPages={totalPages} onChange={acciones.setPagina}
              info={`Mostrando ${desde}–${hasta} de ${total} resultado${total === 1 ? '' : 's'}`} />
          </>
        )}
      </section>
    </div>
  );
}

