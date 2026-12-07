// HU-5 · Reglas de acuerdos de entrega.
// Ciclo: por_coordinar → propuesta ⇄ (alternativa) → acordado (código de entrega) → entregado
//        El código lo ve SOLO el vendedor; el comprador lo ingresa para cerrar el acuerdo (única confirmación).
//        cualquier estado en curso → cancelado (con motivo; el aviso vuelve a publicado).
import sequelize from '../config/database.js';
import repository from '../repositories/acuerdos.repository.js';
import { validarPropuesta } from '../validators/acuerdos.validators.js';
import { ACUERDO, ACUERDOS_EN_CURSO } from '../utils/constantes.js';
import { fecha as fmtFecha, iso, num, soles, sumarHoras } from '../utils/formato.js';
import { codigoEntrega, idAcuerdo } from '../utils/ids.js';
import { badRequest, conflict, exigirSinErrores, forbidden, notFound } from '../utils/httpError.js';
import * as publicacionesService from './publicaciones.service.js';
import * as cuentaService from './cuenta.service.js';

export const enCurso = a => ACUERDOS_EN_CURSO.includes(a.estado);

export function rolEn(a, userId) {
  if (a.vendedorId === userId) return 'vendedor';
  if (a.compradorId === userId) return 'comprador';
  return null;
}

// Pasaron 48 h sin coordinar: cualquiera puede cancelar sin penalidad.
export const pendiente = (a, ahora = new Date()) =>
  ['por_coordinar', 'propuesta'].includes(a.estado) && new Date(a.coordinarAntesDe) < ahora;

// El código de entrega solo se incluye para el vendedor (userId). Sin userId (uso interno) nunca se expone.
export function aDto(a, userId = null) {
  const conf = { vendedor: null, comprador: null };
  (a.confirmaciones || []).forEach(c => { conf[c.rol] = iso(c.fecha); });
  return {
    id: a.id,
    ofertaId: a.ofertaId,
    avisoId: a.avisoId,
    vendedorId: a.vendedorId,
    compradorId: a.compradorId,
    monto: num(a.monto),
    estado: a.estado,
    aviso: a.avisoSnapshot,
    propuesta: a.propuesta,
    encuentro: a.encuentro,
    codigoEntrega: userId && a.vendedorId === userId ? a.codigoEntrega : null,
    fueAcordado: a.fueAcordado,
    confirmaciones: conf,
    cancelacion: a.cancelacion,
    historial: (a.historial || []).map(h => ({ tipo: h.tipo, texto: h.texto, autorId: h.autorId, fecha: iso(h.fecha) })),
    creadoEn: iso(a.creadoEn),
    coordinarAntesDe: iso(a.coordinarAntesDe),
    entregadoEn: iso(a.entregadoEn)
  };
}

const describir = p => `${p.lugar} · ${fmtFecha(p.fecha)} · ${p.franja}`;
const evento = (tipo, texto, autorId) => ({ tipo, texto, autorId, fecha: new Date() });

async function nuevoId(transaction) {
  let id;
  do { id = idAcuerdo(); } while (await repository.existe(id, { transaction }));
  return id;
}

async function exigir(id, userId, transaction) {
  const a = await repository.obtenerParaActualizar(id, transaction);
  if (!a) throw notFound('El acuerdo ya no existe.');
  const rol = rolEn(a, userId);
  if (!rol) throw forbidden('No participas en este acuerdo.');
  return { a, rol };
}

// ===== Lectura =====
export async function deUsuario(userId) {
  return (await repository.deUsuario(userId)).map(a => aDto(a, userId));
}

export async function obtenerDto(id, opciones = {}, userId = null) {
  const a = await repository.obtenerCompleto(id, opciones);
  return a ? aDto(a, userId) : null;
}

export async function obtenerParaUsuario(id, userId) {
  const a = await obtenerDto(id, {}, userId);
  if (!a) throw notFound('El acuerdo no existe.');
  if (!rolEn(a, userId)) throw forbidden('No participas en este acuerdo.');
  return a;
}

// ===== Uso interno de Ofertas (HU-4) al aceptarse una oferta, dentro de su transacción =====
export async function generar(oferta, aviso, aceptadaPor, { transaction } = {}) {
  const creadoEn = new Date();
  const id = await nuevoId(transaction);
  await repository.create({
    id, ofertaId: oferta.id, avisoId: oferta.avisoId,
    vendedorId: oferta.vendedorId, compradorId: oferta.compradorId, monto: oferta.montoFinal,
    estado: 'por_coordinar',
    avisoSnapshot: { titulo: aviso.titulo, precio: aviso.precio, categoria: aviso.categoria, curso: aviso.curso, condicion: aviso.condicion },
    propuesta: null, encuentro: null, codigoEntrega: null, fueAcordado: false, cancelacion: null,
    creadoEn, coordinarAntesDe: sumarHoras(creadoEn, ACUERDO.horasCoordinacion), entregadoEn: null
  }, { transaction });
  await repository.agregarHistorial(id, evento('aceptada', `Oferta aceptada — ${soles(oferta.montoFinal)}`, aceptadaPor), { transaction });
  return { id };
}

// ===== Acciones de las partes =====
// Propone punto y horario (o una alternativa a la propuesta de la otra parte, o modifica uno ya acordado).
export async function proponer(id, userId, { lugar, fecha, franja, mensaje = '' }) {
  exigirSinErrores(validarPropuesta({ lugar, fecha, franja }), 'Revisa la propuesta.');
  await sequelize.transaction(async transaction => {
    const { a } = await exigir(id, userId, transaction);
    if (!enCurso(a)) throw conflict('El acuerdo ya está cerrado.');
    const propuesta = { lugar, fecha, franja, mensaje: (mensaje || '').trim(), autorId: userId, enviadaEn: new Date().toISOString() };
    const tipoTexto = a.estado === 'acordado'
      ? 'Cambio de encuentro propuesto'
      : (a.propuesta && a.propuesta.autorId !== userId ? 'Alternativa' : 'Propuesta de encuentro');
    await repository.update({ estado: 'propuesta', propuesta, encuentro: null, codigoEntrega: null }, id, { transaction });
    await repository.borrarConfirmaciones(id, { transaction });
    await repository.agregarHistorial(id, evento('propuesta', `${tipoTexto}: ${describir(propuesta)}`, userId), { transaction });
  });
  return obtenerDto(id, {}, userId);
}

// La contraparte acepta la propuesta: se fija el encuentro y se genera el código de entrega.
export async function aceptarPropuesta(id, userId) {
  await sequelize.transaction(async transaction => {
    const { a } = await exigir(id, userId, transaction);
    if (a.estado !== 'propuesta' || !a.propuesta) throw conflict('No hay una propuesta pendiente.');
    if (a.propuesta.autorId === userId) throw conflict('Espera a que la otra parte responda tu propuesta.');
    const { lugar, fecha, franja } = a.propuesta;
    await repository.update({ estado: 'acordado', encuentro: { lugar, fecha, franja }, propuesta: null, codigoEntrega: codigoEntrega(), fueAcordado: true }, id, { transaction });
    await repository.agregarHistorial(id, evento('acordado', `Punto y horario acordados: ${describir({ lugar, fecha, franja })}`, userId), { transaction });
  });
  return obtenerDto(id, {}, userId);
}

// El COMPRADOR cierra el acuerdo ingresando el código de entrega que solo ve el vendedor.
// Es la única confirmación: el acuerdo pasa a entregado y el aviso a vendido (HU-2).
export async function confirmarEntrega(id, userId, codigo) {
  const limpio = x => String(x || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const quien = await cuentaService.obtenerPublico(userId);
  await sequelize.transaction(async transaction => {
    const { a, rol } = await exigir(id, userId, transaction);
    if (rol !== 'comprador') throw forbidden('Solo el comprador cierra el acuerdo, ingresando el código que le muestre el vendedor.');
    if (a.estado !== 'acordado') throw conflict('Solo se cierra un acuerdo con punto y horario acordados.');
    if (!a.codigoEntrega || limpio(codigo) !== limpio(a.codigoEntrega)) {
      throw badRequest('El código no coincide. No recibas el producto hasta verificarlo.', { errores: { codigo: 'El código no coincide con el del vendedor.' } });
    }
    const ahora = new Date();
    await repository.agregarConfirmacion({ acuerdoId: id, rol, usuarioId: userId, fecha: ahora }, { transaction });
    const nombre = quien ? ` (${quien.nombres.split(' ')[0]})` : '';
    await repository.agregarHistorial(id, evento('confirmacion', `El comprador${nombre} ingresó el código de entrega correcto`, userId), { transaction });
    await repository.update({ estado: 'entregado', entregadoEn: ahora }, id, { transaction });
    await repository.agregarHistorial(id, evento('entregado', 'Entrega confirmada con el código. Acuerdo cerrado y aviso vendido.', userId), { transaction });
    if (a.avisoId) await publicacionesService.cambiarEstadoSistema(a.avisoId, 'vendido', { transaction });
  });
  return obtenerDto(id, {}, userId);
}

// Cancela con motivo obligatorio. El aviso vuelve a publicado (HU-2) y puede recibir ofertas otra vez.
export async function cancelar(id, userId, motivo, comentario = '') {
  await sequelize.transaction(async transaction => {
    const { a } = await exigir(id, userId, transaction);
    if (!enCurso(a)) throw conflict('El acuerdo ya está cerrado.');
    const sinPenalidad = pendiente(a);
    await repository.update({
      estado: 'cancelado', propuesta: null,
      cancelacion: { motivo, comentario: (comentario || '').trim(), autorId: userId, fecha: new Date().toISOString(), sinPenalidad }
    }, id, { transaction });
    await repository.agregarHistorial(id, evento('cancelado', `Acuerdo cancelado: ${motivo}`, userId), { transaction });
    const aviso = a.avisoId && await publicacionesService.obtener(a.avisoId, { transaction });
    if (aviso && aviso.estado === 'reservado') await publicacionesService.cambiarEstadoSistema(a.avisoId, 'publicado', { transaction });
  });
  return obtenerDto(id, {}, userId);
}

// ===== Uso interno de Cuenta (HU-1) y Reputación (HU-6) =====
// Usuarios con los que userId tiene un acuerdo (pueden ver su teléfono).
export async function contrapartesDe(userId) {
  const lista = await repository.partes();
  const set = new Set();
  lista.forEach(a => {
    if (a.vendedorId === userId) set.add(a.compradorId);
    if (a.compradorId === userId) set.add(a.vendedorId);
  });
  return set;
}

// { userId: { entregados, acordadosFallidos } } para calcular la reputación pública.
export async function resumenPorUsuario() {
  const lista = await repository.partes();
  const r = {};
  const sumar = (id, campo) => {
    r[id] = r[id] || { entregados: 0, acordadosFallidos: 0 };
    r[id][campo] += 1;
  };
  lista.forEach(a => {
    if (a.estado === 'entregado') { sumar(a.vendedorId, 'entregados'); sumar(a.compradorId, 'entregados'); }
    if (a.estado === 'cancelado' && a.fueAcordado) { sumar(a.vendedorId, 'acordadosFallidos'); sumar(a.compradorId, 'acordadosFallidos'); }
  });
  return r;
}

