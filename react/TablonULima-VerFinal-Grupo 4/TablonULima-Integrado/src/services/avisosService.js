// Servicio de avisos (dueño: HU-2 · Publicaciones).
// Lo leen Catálogo (HU-3), Ofertas (HU-4) y Acuerdos (HU-5); solo HU-2 crea, edita y elimina.
// Las reglas se validan aquí («en el servidor») aunque la vista también las valide.
import { STORAGE_KEYS as K } from './keys';
import { read, update } from './storage';
import { AVISO, CATEGORIAS, CONDICIONES } from '../utils/constants';
import { rechazarOfertasPorAviso } from './ofertasApi';

const NINGUNO = [];

export const listar = () => read(K.avisos, NINGUNO) || NINGUNO;
export const obtener = id => listar().find(a => a.id === id) || null;
export const delVendedor = userId => listar().filter(a => a.vendedorId === userId);
export const publicados = () => listar().filter(a => a.estado === 'publicado');

// Monto mínimo efectivo: si no acepta ofertas menores, el mínimo es el precio pedido.
export const minimoDe = aviso => (aviso.aceptaOfertas && aviso.minimo ? Number(aviso.minimo) : Number(aviso.precio));

// Transiciones permitidas al dueño. «reservado» y la venta por acuerdo las maneja HU-5.
export const TRANSICIONES = {
  borrador: ['publicado'],
  publicado: ['pausado', 'vendido'],
  pausado: ['publicado', 'vendido'],
  reservado: [],
  vendido: []
};

// Reglas para publicar. Devuelve { campo: 'mensaje' } (vacío si es válido).
export function validarAviso(d) {
  const e = {};
  const titulo = (d.titulo || '').trim();
  const descripcion = (d.descripcion || '').trim();
  const precio = Number(d.precio);
  const minimo = Number(d.minimo);
  if (titulo.length < AVISO.tituloMin) e.titulo = `El título debe tener al menos ${AVISO.tituloMin} caracteres e incluir autor o modelo.`;
  else if (titulo.length > AVISO.tituloMax) e.titulo = `El título no puede superar ${AVISO.tituloMax} caracteres.`;
  if (descripcion.length < AVISO.descripcionMin) e.descripcion = `Describe el producto con al menos ${AVISO.descripcionMin} caracteres.`;
  else if (descripcion.length > AVISO.descripcionMax) e.descripcion = `La descripción no puede superar ${AVISO.descripcionMax} caracteres.`;
  if (!CATEGORIAS.includes(d.categoria)) e.categoria = 'Este campo es obligatorio.';
  if (!CONDICIONES.includes(d.condicion)) e.condicion = 'Elige el estado del producto.';
  if (d.precio === '' || d.precio === null || d.precio === undefined || !(precio > 0)) e.precio = 'Ingresa un precio mayor que S/ 0.00.';
  else if (precio > AVISO.precioMax) e.precio = `El precio no puede superar S/ ${AVISO.precioMax.toLocaleString('en-US')}.00.`;
  if (d.aceptaOfertas) {
    if (d.minimo === '' || d.minimo === null || d.minimo === undefined || !(minimo > 0)) e.minimo = 'Ingresa el monto mínimo que aceptarás.';
    else if (precio > 0 && minimo > precio) e.minimo = 'El mínimo no puede ser mayor que el precio pedido.';
  }
  if (!d.fotos || d.fotos.length === 0) e.fotos = 'Necesitas al menos una fotografía para publicar.';
  else if (d.fotos.length > AVISO.fotosMax) e.fotos = `Puedes subir como máximo ${AVISO.fotosMax} fotografías.`;
  return e;
}

function limpiar(d) {
  const aceptaOfertas = Boolean(d.aceptaOfertas);
  return {
    titulo: (d.titulo || '').trim(),
    descripcion: (d.descripcion || '').trim(),
    categoria: d.categoria || '',
    curso: d.curso || null,
    condicion: d.condicion || '',
    precio: d.precio === '' || d.precio === null || d.precio === undefined ? null : Number(d.precio),
    aceptaOfertas,
    minimo: aceptaOfertas && d.minimo !== '' && d.minimo !== null && d.minimo !== undefined ? Number(d.minimo) : null,
    fotos: (d.fotos || []).slice(0, AVISO.fotosMax)
  };
}

function guardar(fn) {
  update(K.avisos, NINGUNO, fn);
}

function exigirDueno(id, userId) {
  const aviso = obtener(id);
  if (!aviso) throw new Error('El aviso ya no existe.');
  if (aviso.vendedorId !== userId) throw new Error('Solo el vendedor puede modificar este aviso.');
  return aviso;
}

const nuevoId = () => `AV-${Date.now().toString(36).toUpperCase()}${Math.floor(Math.random() * 1000)}`;

// estado: 'borrador' (se guarda aunque tenga errores) o 'publicado' (debe ser válido).
export function crear(vendedorId, datos, estado = 'borrador') {
  const d = limpiar(datos);
  if (estado === 'publicado') {
    const errores = validarAviso(d);
    if (Object.keys(errores).length) throw Object.assign(new Error('Revisa los campos marcados.'), { errores });
  }
  const ahora = new Date().toISOString();
  const aviso = {
    id: nuevoId(), vendedorId, ...d,
    titulo: d.titulo || 'Aviso sin título',
    estado: estado === 'publicado' ? 'publicado' : 'borrador',
    creadoEn: ahora, actualizadoEn: ahora,
    publicadoEn: estado === 'publicado' ? ahora : null,
    vendidoEn: null
  };
  guardar(lista => [aviso, ...lista]);
  return aviso;
}

// Edita los datos. Si el aviso está publicado (o se publica ahora), debe seguir siendo válido.
export function actualizar(id, userId, datos, publicar = false) {
  const actual = exigirDueno(id, userId);
  if (['vendido', 'reservado'].includes(actual.estado)) throw new Error('Un aviso reservado o vendido ya no se puede editar.');
  const d = limpiar({ ...actual, ...datos });
  const quedaPublicado = publicar || actual.estado === 'publicado';
  if (quedaPublicado) {
    const errores = validarAviso(d);
    if (Object.keys(errores).length) throw Object.assign(new Error('Revisa los campos marcados.'), { errores });
  }
  const ahora = new Date().toISOString();
  const cambios = {
    ...d,
    titulo: d.titulo || 'Aviso sin título',
    actualizadoEn: ahora,
    ...(publicar && actual.estado === 'borrador' ? { estado: 'publicado', publicadoEn: ahora } : {})
  };
  guardar(lista => lista.map(a => (a.id === id ? { ...a, ...cambios } : a)));
  return obtener(id);
}

export function guardarFotos(id, userId, fotos) {
  const actual = exigirDueno(id, userId);
  if (actual.estado === 'publicado' && fotos.length === 0) throw new Error('Un aviso publicado necesita al menos una fotografía.');
  if (fotos.length > AVISO.fotosMax) throw new Error(`Puedes subir como máximo ${AVISO.fotosMax} fotografías.`);
  guardar(lista => lista.map(a => (a.id === id ? { ...a, fotos, actualizadoEn: new Date().toISOString() } : a)));
  return obtener(id);
}

// Cambio de estado por el dueño. Devuelve { aviso, ofertasAfectadas }.
export async function cambiarEstado(id, userId, nuevo) {
  const actual = exigirDueno(id, userId);
  if (!TRANSICIONES[actual.estado]?.includes(nuevo)) {
    throw new Error(`No se puede pasar de «${actual.estado}» a «${nuevo}».`);
  }
  if (nuevo === 'publicado') {
    const errores = validarAviso(actual);
    if (Object.keys(errores).length) throw Object.assign(new Error('Completa los datos del aviso antes de publicarlo.'), { errores });
  }
  const ahora = new Date().toISOString();
  guardar(lista => lista.map(a => (a.id === id ? {
    ...a,
    estado: nuevo,
    actualizadoEn: ahora,
    ...(nuevo === 'publicado' && !a.publicadoEn ? { publicadoEn: ahora } : {}),
    ...(nuevo === 'vendido' ? { vendidoEn: ahora } : {})
  } : a)));

  let ofertasAfectadas = 0;
  if (nuevo === 'pausado' || nuevo === 'vendido') {
    const motivo = nuevo === 'vendido'
      ? 'El vendedor marcó el aviso como vendido.'
      : 'El vendedor pausó el aviso.';
    try {
      ofertasAfectadas = await rechazarOfertasPorAviso(id, motivo);
    } catch (error) {
      console.error('No se pudieron rechazar las ofertas activas en el API:', error);
    }
  }
  return { aviso: obtener(id), ofertasAfectadas };
}

// Elimina el aviso y rechaza sus ofertas activas. Devuelve el número de ofertas rechazadas.
export async function eliminar(id, userId) {
  const actual = exigirDueno(id, userId);
  if (actual.estado === 'reservado') throw new Error('El aviso tiene un acuerdo en curso. Cancela el acuerdo antes de eliminarlo.');

  let rechazadas = 0;
  try {
    rechazadas = await rechazarOfertasPorAviso(id, 'El vendedor eliminó el aviso.');
  } catch (error) {
    console.error('No se pudieron rechazar las ofertas activas en el API:', error);
  }

  guardar(lista => lista.filter(a => a.id !== id));
  return rechazadas;
}

// Copia un aviso existente como nuevo borrador.
export function duplicar(id, userId) {
  const actual = exigirDueno(id, userId);
  const { id: _id, estado, creadoEn, actualizadoEn, publicadoEn, vendidoEn, ...datos } = actual; // eslint-disable-line no-unused-vars
  return crear(userId, { ...datos, titulo: `${actual.titulo} (copia)`.slice(0, AVISO.tituloMax) }, 'borrador');
}

// ===== Uso interno de Ofertas y Acuerdos (no lo llama la interfaz) =====
// reservado: al aceptarse una oferta · publicado: al cancelarse el acuerdo · vendido: al confirmarse la entrega.
export function cambiarEstadoSistema(id, estado) {
  if (!obtener(id)) return null;
  const ahora = new Date().toISOString();
  guardar(lista => lista.map(a => (a.id === id ? {
    ...a, estado, actualizadoEn: ahora,
    ...(estado === 'vendido' ? { vendidoEn: ahora } : {})
  } : a)));
  return obtener(id);
}
