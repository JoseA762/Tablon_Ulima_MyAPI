// HU-2 · Reglas de publicaciones: creación, edición, fotografías, ciclo de vida, duplicado y eliminación.
// Otros módulos leen avisos con obtener() y cambian su estado solo con cambiarEstadoSistema().
import sequelize from '../config/database.js';
import repository from '../repositories/publicaciones.repository.js';
import { validarAviso } from '../validators/publicaciones.validators.js';
import { AVISO, TRANSICIONES } from '../utils/constantes.js';
import { iso, num } from '../utils/formato.js';
import { idAviso } from '../utils/ids.js';
import { badRequest, conflict, exigirSinErrores, forbidden, notFound } from '../utils/httpError.js';
import * as ofertasService from './ofertas.service.js';

export const aDto = a => ({
  id: a.id,
  vendedorId: a.vendedorId,
  titulo: a.titulo,
  descripcion: a.descripcion,
  categoria: a.categoria,
  curso: a.curso,
  condicion: a.condicion,
  precio: num(a.precio),
  aceptaOfertas: a.aceptaOfertas,
  minimo: num(a.minimo),
  fotos: (a.fotos || []).slice().sort((x, y) => x.orden - y.orden).map(f => f.url),
  estado: a.estado,
  creadoEn: iso(a.creadoEn),
  actualizadoEn: iso(a.actualizadoEn),
  publicadoEn: iso(a.publicadoEn),
  vendidoEn: iso(a.vendidoEn)
});

// Monto mínimo efectivo: si no acepta ofertas menores, el mínimo es el precio pedido.
export const minimoDe = aviso => (aviso.aceptaOfertas && aviso.minimo ? Number(aviso.minimo) : Number(aviso.precio));

function limpiar(d) {
  const aceptaOfertas = Boolean(d.aceptaOfertas);
  const vacio = v => v === '' || v === null || v === undefined;
  return {
    titulo: (d.titulo || '').trim(),
    descripcion: (d.descripcion || '').trim(),
    categoria: d.categoria || '',
    curso: d.curso || null,
    condicion: d.condicion || '',
    precio: vacio(d.precio) ? null : Number(d.precio),
    aceptaOfertas,
    minimo: aceptaOfertas && !vacio(d.minimo) ? Number(d.minimo) : null,
    fotos: (d.fotos || []).slice(0, AVISO.fotosMax)
  };
}

const exigirValido = (d, mensaje = 'Revisa los campos marcados.') => exigirSinErrores(validarAviso(d), mensaje);

async function exigirDueno(id, userId, opciones = {}) {
  const aviso = await repository.obtenerConFotos(id, opciones);
  if (!aviso) throw notFound('El aviso ya no existe.');
  if (aviso.vendedorId !== userId) throw forbidden('Solo el vendedor puede modificar este aviso.');
  return aviso;
}

// ===== Lectura =====
export async function listar(viewerId) {
  return (await repository.listarVisibles(viewerId)).map(aDto);
}

export async function obtener(id, opciones = {}) {
  const a = await repository.obtenerConFotos(id, opciones);
  return a ? aDto(a) : null;
}

export async function obtenerVisible(id, viewerId) {
  const a = await obtener(id);
  if (!a || (a.estado === 'borrador' && a.vendedorId !== viewerId)) throw notFound('El aviso no existe.');
  return a;
}

// ===== Escritura del vendedor =====
// estado: 'borrador' (se guarda aunque tenga errores) o 'publicado' (debe ser válido).
export async function crear(vendedorId, datos, estado = 'borrador') {
  const d = limpiar(datos);
  if (estado === 'publicado') exigirValido(d);
  const ahora = new Date();
  const id = idAviso();
  await sequelize.transaction(async transaction => {
    await repository.create({
      id, vendedorId,
      titulo: d.titulo || 'Aviso sin título',
      descripcion: d.descripcion, categoria: d.categoria, curso: d.curso, condicion: d.condicion,
      precio: d.precio, aceptaOfertas: d.aceptaOfertas, minimo: d.minimo,
      estado: estado === 'publicado' ? 'publicado' : 'borrador',
      creadoEn: ahora, actualizadoEn: ahora,
      publicadoEn: estado === 'publicado' ? ahora : null,
      vendidoEn: null
    }, { transaction });
    await repository.reemplazarFotos(id, d.fotos, { transaction });
  });
  return obtener(id);
}

// Edita los datos. Si el aviso está publicado (o se publica ahora), debe seguir siendo válido.
export async function actualizar(id, userId, datos, publicar = false) {
  const actual = aDto(await exigirDueno(id, userId));
  if (['vendido', 'reservado'].includes(actual.estado)) throw conflict('Un aviso reservado o vendido ya no se puede editar.');
  const d = limpiar({ ...actual, ...datos });
  const quedaPublicado = publicar || actual.estado === 'publicado';
  if (quedaPublicado) exigirValido(d);
  const ahora = new Date();
  await sequelize.transaction(async transaction => {
    await repository.update({
      titulo: d.titulo || 'Aviso sin título',
      descripcion: d.descripcion, categoria: d.categoria, curso: d.curso, condicion: d.condicion,
      precio: d.precio, aceptaOfertas: d.aceptaOfertas, minimo: d.minimo,
      actualizadoEn: ahora,
      ...(publicar && actual.estado === 'borrador' ? { estado: 'publicado', publicadoEn: ahora } : {})
    }, id, { transaction });
    if (datos.fotos !== undefined) await repository.reemplazarFotos(id, d.fotos, { transaction });
  });
  return obtener(id);
}

export async function guardarFotos(id, userId, fotos) {
  const actual = await exigirDueno(id, userId);
  if (actual.estado === 'publicado' && fotos.length === 0) throw badRequest('Un aviso publicado necesita al menos una fotografía.');
  if (fotos.length > AVISO.fotosMax) throw badRequest(`Puedes subir como máximo ${AVISO.fotosMax} fotografías.`);
  await sequelize.transaction(async transaction => {
    await repository.reemplazarFotos(id, fotos, { transaction });
    await repository.update({ actualizadoEn: new Date() }, id, { transaction });
  });
  return obtener(id);
}

// Cambio de estado por el dueño. Pausar o vender rechaza las ofertas activas (HU-4) en la misma transacción.
export async function cambiarEstado(id, userId, nuevo) {
  const actual = aDto(await exigirDueno(id, userId));
  if (!TRANSICIONES[actual.estado]?.includes(nuevo)) {
    throw conflict(`No se puede pasar de «${actual.estado}» a «${nuevo}».`);
  }
  if (nuevo === 'publicado') exigirValido(actual, 'Completa los datos del aviso antes de publicarlo.');
  const ahora = new Date();
  let ofertasAfectadas = 0;
  await sequelize.transaction(async transaction => {
    await repository.update({
      estado: nuevo,
      actualizadoEn: ahora,
      ...(nuevo === 'publicado' && !actual.publicadoEn ? { publicadoEn: ahora } : {}),
      ...(nuevo === 'vendido' ? { vendidoEn: ahora } : {})
    }, id, { transaction });
    if (nuevo === 'pausado' || nuevo === 'vendido') {
      ofertasAfectadas = await ofertasService.rechazarActivasDeAviso(id, nuevo === 'vendido'
        ? 'El vendedor marcó el aviso como vendido.'
        : 'El vendedor pausó el aviso.', { transaction });
    }
  });
  return { aviso: await obtener(id), ofertasAfectadas };
}

// Elimina el aviso y rechaza sus ofertas activas. Devuelve el número de ofertas rechazadas.
export async function eliminar(id, userId) {
  const actual = await exigirDueno(id, userId);
  if (actual.estado === 'reservado') throw conflict('El aviso tiene un acuerdo en curso. Cancela el acuerdo antes de eliminarlo.');
  return sequelize.transaction(async transaction => {
    const rechazadas = await ofertasService.rechazarActivasDeAviso(id, 'El vendedor eliminó el aviso.', { transaction });
    await repository.remove(id, { transaction }); // fotos y favoritos se eliminan por la clave foránea (ON DELETE CASCADE)
    return rechazadas;
  });
}

// Copia un aviso existente como nuevo borrador.
export async function duplicar(id, userId) {
  const actual = aDto(await exigirDueno(id, userId));
  const { id: _id, estado, creadoEn, actualizadoEn, publicadoEn, vendidoEn, vendedorId, ...datos } = actual; // eslint-disable-line no-unused-vars
  return crear(userId, { ...datos, titulo: `${actual.titulo} (copia)`.slice(0, AVISO.tituloMax) }, 'borrador');
}

// ===== Uso interno de Ofertas (HU-4) y Acuerdos (HU-5) =====
// reservado: al aceptarse una oferta · publicado: al cancelarse el acuerdo · vendido: al confirmarse la entrega.
export async function cambiarEstadoSistema(id, estado, opciones = {}) {
  if (!id) return null;
  const ahora = new Date();
  const filas = await repository.update({
    estado, actualizadoEn: ahora, ...(estado === 'vendido' ? { vendidoEn: ahora } : {})
  }, id, opciones);
  return filas > 0;
}
