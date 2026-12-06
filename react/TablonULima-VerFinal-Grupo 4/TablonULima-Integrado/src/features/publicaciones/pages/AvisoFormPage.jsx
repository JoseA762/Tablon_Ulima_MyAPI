// 2.3 Nuevo aviso · 2.4 errores de validación · edición de un aviso existente.
// Las reglas son las del servicio (avisosService.validarAviso): la vista y el «servidor» validan lo mismo.
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { useDialog } from '../../../context/DialogContext';
import { useAvisos } from '../../../hooks/useData';
import * as avisosService from '../../../services/avisosService';
import { AVISO, CATEGORIAS, CONDICIONES, CURSOS, RUTAS } from '../../../utils/constants';
import { solesCorto } from '../../../utils/format';
import { AvisoCard, Breadcrumb, EmptyState, FormField, StatusBadge } from '../../../components/shared';
import PhotoManager from '../components/PhotoManager';
import '../publicaciones.css';

const VACIO = { titulo: '', descripcion: '', categoria: '', curso: '', condicion: '', precio: '', aceptaOfertas: true, minimo: '', fotos: [] };

const NOMBRES = {
  titulo: 'Título del aviso', descripcion: 'Descripción', categoria: 'Categoría', condicion: 'Estado del producto',
  precio: 'Precio pedido', minimo: 'Monto mínimo', fotos: 'Fotografías'
};

const aFormulario = a => ({
  titulo: a.titulo === 'Aviso sin título' ? '' : a.titulo,
  descripcion: a.descripcion || '',
  categoria: a.categoria || '',
  curso: a.curso || '',
  condicion: a.condicion || '',
  precio: a.precio ?? '',
  aceptaOfertas: Boolean(a.aceptaOfertas),
  minimo: a.minimo ?? '',
  fotos: a.fotos || []
});

// «Rango sugerido para este título»: precios de avisos parecidos (mismo curso o, si no hay, misma categoría).
function rangoSugerido(avisos, v, idPropio) {
  const otros = avisos.filter(a => a.id !== idPropio && ['publicado', 'vendido', 'reservado'].includes(a.estado) && a.precio);
  let base = v.curso ? otros.filter(a => a.categoria === v.categoria && a.curso === v.curso) : [];
  if (base.length < 2) base = otros.filter(a => a.categoria === v.categoria);
  if (base.length < 2) return null;
  const precios = base.map(a => a.precio).sort((x, y) => x - y);
  const p = q => precios[Math.min(precios.length - 1, Math.floor(q * (precios.length - 1)))];
  return [p(0.2), p(0.8)];
}

export default function AvisoFormPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { showToast } = useToast();
  const { confirm } = useDialog();
  const navigate = useNavigate();
  const avisos = useAvisos();
  const existente = id ? avisos.find(a => a.id === id) : null;
  const esEdicion = Boolean(id);

  const [v, setV] = useState(() => (existente ? aFormulario(existente) : VACIO));
  const [tocados, setTocados] = useState({});
  const [intento, setIntento] = useState(false);
  const [subiendo, setSubiendo] = useState(false);
  const [guardado, setGuardado] = useState(false);

  // Al editar, si el aviso cambió en otra pestaña antes de tocar el formulario, se cargan sus datos.
  useEffect(() => {
    if (existente && !Object.keys(tocados).length) setV(aFormulario(existente));
  }, [existente?.actualizadoEn]); // eslint-disable-line react-hooks/exhaustive-deps

  const errores = useMemo(() => avisosService.validarAviso(v), [v]);
  const visibles = Object.fromEntries(Object.entries(errores).filter(([k]) => intento || tocados[k]));
  const pendientes = intento ? Object.keys(errores) : [];
  const rango = useMemo(() => rangoSugerido(avisos, v, id), [avisos, v, id]);
  const sucio = JSON.stringify(v) !== JSON.stringify(existente ? aFormulario(existente) : VACIO);

  if (esEdicion && !existente) {
    return (
      <div className="wrap">
        <EmptyState icon="fa-solid fa-circle-question" title="Este aviso ya no existe" text="Puede que lo hayas eliminado.">
          <Link className="btn btn-primary" to={RUTAS.misPublicaciones}>Volver a mis publicaciones</Link>
        </EmptyState>
      </div>
    );
  }
  if (existente && existente.vendedorId !== user.id) {
    return (
      <div className="wrap">
        <EmptyState icon="fa-solid fa-lock" title="Este aviso no es tuyo" text="Solo el vendedor puede editarlo.">
          <Link className="btn btn-primary" to={RUTAS.aviso(existente.id)}>Ver el aviso</Link>
        </EmptyState>
      </div>
    );
  }
  if (existente && ['vendido', 'reservado'].includes(existente.estado) && !guardado) {
    return (
      <div className="wrap">
        <EmptyState icon="fa-solid fa-handshake" title="Este aviso ya no se puede editar"
          text={existente.estado === 'vendido' ? 'El aviso se vendió.' : 'El aviso tiene un acuerdo de entrega en curso.'}>
          <Link className="btn btn-primary" to={RUTAS.misPublicaciones}>Volver a mis publicaciones</Link>
          <button type="button" className="btn-link" onClick={() => duplicarYEditar()}>Duplicar como borrador</button>
        </EmptyState>
      </div>
    );
  }

  function duplicarYEditar() {
    try {
      const copia = avisosService.duplicar(existente.id, user.id);
      navigate(RUTAS.editarAviso(copia.id), { replace: true });
      showToast('Se creó una copia como borrador.');
    } catch (err) { showToast(err.message, 'error'); }
  }

  const set = (campo, valor) => setV(prev => ({ ...prev, [campo]: valor }));
  const tocar = campo => setTocados(prev => ({ ...prev, [campo]: true }));
  const bind = campo => ({
    name: campo,
    value: v[campo],
    onChange: e => set(campo, e.target.value),
    onBlur: () => tocar(campo),
    error: visibles[campo]
  });

  const terminar = (mensaje, destino = RUTAS.misPublicaciones) => {
    setGuardado(true);
    showToast(mensaje);
    navigate(destino);
  };

  const manejarError = err => {
    if (err.errores) setIntento(true);
    showToast(err.name === 'StorageFullError' ? err.message : `No pudimos guardar el aviso. ${err.message}`, 'error');
  };

  // Publicar (nuevo o borrador) o guardar cambios de un aviso publicado/pausado.
  const publicar = e => {
    e.preventDefault();
    setIntento(true);
    if (subiendo) return showToast('Espera a que terminen de subir las fotografías.', 'info');
    if (Object.keys(errores).length) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    try {
      if (!existente) {
        avisosService.crear(user.id, v, 'publicado');
        terminar('Éxito. Tu aviso se publicó correctamente.');
      } else if (existente.estado === 'borrador') {
        avisosService.actualizar(existente.id, user.id, v, true);
        terminar('Éxito. Tu aviso se publicó correctamente.');
      } else {
        avisosService.actualizar(existente.id, user.id, v);
        terminar('Los cambios del aviso se guardaron.');
      }
    } catch (err) { manejarError(err); }
  };

  // El borrador sí se guarda con errores.
  const guardarBorrador = () => {
    if (subiendo) return showToast('Espera a que terminen de subir las fotografías.', 'info');
    try {
      if (existente) avisosService.actualizar(existente.id, user.id, v);
      else avisosService.crear(user.id, v, 'borrador');
      terminar('Borrador guardado. Puedes publicarlo cuando quieras.');
    } catch (err) { manejarError(err); }
  };

  const cancelar = async () => {
    if (sucio && !(await confirm({ title: 'Descartar cambios', message: 'Los cambios que no guardaste se perderán.', confirmLabel: 'Descartar', tone: 'danger' }))) return;
    navigate(RUTAS.misPublicaciones);
  };

  const esBorrador = !existente || existente.estado === 'borrador';
  const titulo = esEdicion ? 'Editar aviso' : 'Nuevo aviso';
  const vista = { ...v, precio: Number(v.precio) || 0, estado: 'publicado', curso: v.curso || null };

  return (
    <div className="wrap pub">
      <Breadcrumb items={[{ label: 'Mis publicaciones', to: RUTAS.misPublicaciones }, { label: titulo }]} />
      <div className="pub-form-titulo">
        <h1>{titulo}</h1>
        {existente && <StatusBadge tipo="aviso" estado={existente.estado} />}
      </div>

      {pendientes.length > 0 && (
        <div className="alert alert-error" role="alert">
          <b>No pudimos publicar el aviso.</b> Revisa {pendientes.length === 1 ? '1 campo' : `${pendientes.length} campos`}: {pendientes.map(k => NOMBRES[k].toLowerCase()).join(', ')}.
        </div>
      )}

      <form className="pub-form" onSubmit={publicar} noValidate>
        <div className="pub-form-main">
          <section className="panel">
            <h2>1 · Producto</h2>
            <FormField label="Título del aviso" maxLength={AVISO.tituloMax} placeholder="Ej. Cálculo de una variable — Stewart, 8.ª ed."
              hint="Incluye autor y edición: así lo buscan tus compañeros." counter={`${v.titulo.length}/${AVISO.tituloMax} caracteres.`} {...bind('titulo')} />
            <FormField label="Descripción" multiline maxLength={AVISO.descripcionMax}
              placeholder="Cuéntales cómo está: uso, anotaciones, qué incluye…" {...bind('descripcion')} />
            <div className="row2">
              <FormField label="Categoría" options={CATEGORIAS} placeholder="Selecciona" {...bind('categoria')} />
              <FormField label="Curso asociado" options={CURSOS} placeholder="Sin curso asociado" {...bind('curso')} />
            </div>
          </section>

          <section className="panel">
            <h2>2 · Condición</h2>
            <div className="field">
              <span className="eyebrow-label" id="condicion-label">Estado del producto</span>
              <div className="chips" role="radiogroup" aria-labelledby="condicion-label">
                {CONDICIONES.map(c => (
                  <button key={c} type="button" role="radio" aria-checked={v.condicion === c}
                    className={`chip${v.condicion === c ? ' active' : ''}${visibles.condicion ? ' is-invalid' : ''}`}
                    onClick={() => { set('condicion', c); tocar('condicion'); }}>{c}</button>
                ))}
              </div>
              <span className="hint">Sé honesto: la calificación después del acuerdo depende de esto.</span>
              {visibles.condicion && <span className="error-msg">{visibles.condicion}</span>}
            </div>
          </section>

          <section className="panel">
            <h2>3 · Precio</h2>
            <div className="row2">
              <FormField label="Precio pedido" type="number" min="1" step="0.5" inputMode="decimal" prefix="S/" placeholder="95.00"
                hint={rango ? `Rango sugerido para este título: ${solesCorto(rango[0])} – ${solesCorto(rango[1])}.` : undefined} {...bind('precio')} />
              {v.aceptaOfertas && (
                <FormField label="Monto mínimo que aceptarás" type="number" min="1" step="0.5" inputMode="decimal" prefix="S/" placeholder="70.00" {...bind('minimo')} />
              )}
            </div>
            <label className="check-label">
              <input type="checkbox" checked={v.aceptaOfertas} onChange={e => set('aceptaOfertas', e.target.checked)} />
              Acepto ofertas por un monto menor
            </label>
          </section>

          <section className="panel">
            <div className="pub-panel-head">
              <h2>4 · Fotografías</h2>
              {existente && <Link to={RUTAS.fotosAviso(existente.id)} className="btn-link">Abrir la vista de fotografías</Link>}
            </div>
            <PhotoManager fotos={v.fotos} onChange={fotos => { set('fotos', fotos); tocar('fotos'); }} onPendientes={setSubiendo} error={visibles.fotos} />
          </section>
        </div>

        <aside className="pub-form-side">
          <p className="eyebrow">Vista previa de la tarjeta</p>
          <AvisoCard aviso={vista} />
          {pendientes.length > 0 ? (
            <div className="notice notice-err">
              <b>Campos por corregir</b>
              <ul className="pub-lista-errores">{pendientes.map(k => <li key={k}>{NOMBRES[k]}</li>)}</ul>
            </div>
          ) : (
            <div className="notice notice-neutral">
              <b>Antes de publicar.</b> Toma las fotos con luz natural, muestra la portada y el estado real de las hojas.
              Un aviso con 3 fotografías recibe el doble de ofertas.
            </div>
          )}
          <button type="submit" className="btn btn-primary btn-block" disabled={subiendo}>
            {esBorrador ? 'Publicar' : 'Guardar cambios'}
          </button>
          {esBorrador && <button type="button" className="btn btn-secondary btn-block" disabled={subiendo} onClick={guardarBorrador}>Guardar borrador</button>}
          {esBorrador && pendientes.length > 0 && <p className="hint pub-centro">El borrador sí se guarda con errores.</p>}
          <button type="button" className="btn btn-ghost btn-block" onClick={cancelar}>Cancelar</button>
        </aside>
      </form>
    </div>
  );
}
