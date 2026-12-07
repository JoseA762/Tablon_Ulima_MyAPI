// HU-4 · Reglas de ofertas: una sola oferta activa por aviso y comprador; el monto va entre el mínimo y el
// precio pedido; el comprador la retira mientras el vendedor no responda; vence a los 7 días sin respuesta.
// Al aceptarse: genera el acuerdo (HU-5), reserva el aviso (HU-2) y rechaza las demás, en una sola transacción.
import sequelize from '../config/database.js';
import repository from '../repositories/ofertas.repository.js';
import { OFERTA, OFERTAS_ACTIVAS } from '../utils/constantes.js';
import { iso, num, soles, sumarDias } from '../utils/formato.js';
import { idOferta } from '../utils/ids.js';
import { badRequest, conflict, forbidden, notFound } from '../utils/httpError.js';
import * as publicacionesService from './publicaciones.service.js';
import * as acuerdosService from './acuerdos.service.js';

export const esActiva = o => OFERTAS_ACTIVAS.includes(o.estado);
const vence = () => sumarDias(new Date(), OFERTA.diasVencimiento);

export const aDto = o => ({
  id: o.id,
  avisoId: o.avisoId,
  compradorId: o.compradorId,
  vendedorId: o.vendedorId,
  aviso: o.avisoSnapshot,
  estado: o.estado,
  turno: o.turno,
  montoComprador: num(o.montoComprador),
  montoVendedor: num(o.montoVendedor),
  montoFinal: num(o.montoFinal),
  acuerdoId: o.acuerdoId,
  historial: (o.historial || []).map(h => ({
    autorId: h.autorId, tipo: h.tipo, monto: num(h.monto), mensaje: h.mensaje, fecha: iso(h.fecha)
  })),
  creadaEn: iso(o.creadaEn),
  actualizadaEn: iso(o.actualizadaEn),
  venceEn: iso(o.venceEn)
});

export const montoActual = o => (o.turno === 'comprador' && o.montoVendedor ? num(o.montoVendedor) : num(o.montoComprador));

export function rolEn(o, userId) {
  if (o.compradorId === userId) return 'comprador';
  if (o.vendedorId === userId) return 'vendedor';
  return null;
}

// Valida el monto contra el aviso. Devuelve '' si es válido o el mensaje de error.
export function validarMonto(aviso, monto) {
  const m = Number(monto);
  const minimo = publicacionesService.minimoDe(aviso);
  if (!(m > 0)) return 'Ingresa un monto mayor que S/ 0.00.';
  if (m < minimo) return `El vendedor no acepta ofertas por debajo de ${soles(minimo)}.`;
  if (m > Number(aviso.precio)) return `La oferta no puede superar el precio pedido de ${soles(aviso.precio)}.`;
  return '';
}

// ===== Vencimiento (node-cron, Vercel Cron y antes de cada lectura) =====
export async function vencerPendientes() {
  const ahora = new Date();
  return sequelize.transaction(async transaction => {
    const vencidas = await repository.vencidasSinMarcar(ahora, { transaction });
    for (const o of vencidas) {
      await repository.update({ estado: 'vencida', turno: null }, o.id, { transaction });
      await repository.agregarHistorial(o.id, {
        autorId: null, tipo: 'vencida', monto: null,
        mensaje: `Venció por falta de respuesta a los ${OFERTA.diasVencimiento} días.`, fecha: o.venceEn
      }, { transaction });
    }
    return vencidas.length;
  });
}

// ===== Lectura =====
export async function deUsuario(userId) {
  await vencerPendientes();
  return (await repository.deUsuario(userId)).map(aDto);
}

export async function obtener(id, userId) {
  await vencerPendientes();
  const o = await repository.obtenerConHistorial(id);
  if (!o) throw notFound('La oferta no existe.');
  if (!rolEn(o, userId)) throw forbidden('No participas en esta negociación.');
  return aDto(o);
}

async function exigir(id, userId, opciones = {}) {
  const o = opciones.transaction
    ? await repository.obtenerParaActualizar(id, opciones.transaction)
    : await repository.findOne(id);
  if (!o) throw notFound('La oferta ya no existe.');
  const rol = rolEn(o, userId);
  if (!rol) throw forbidden('No participas en esta negociación.');
  if (o.venceEn && esActiva(o) && new Date(o.venceEn) < new Date()) throw conflict('La oferta ya está vencida.');
  if (!esActiva(o)) throw conflict(`La oferta ya está ${o.estado}.`);
  return { o, rol };
}

const devolver = async id => aDto(await repository.obtenerConHistorial(id));

// ===== Acciones =====
export async function crear({ avisoId, compradorId, monto, mensaje = '' }) {
  await vencerPendientes();
  const aviso = await publicacionesService.obtener(avisoId);
  if (!aviso || aviso.estado !== 'publicado') throw conflict('El aviso ya no recibe ofertas.');
  if (aviso.vendedorId === compradorId) throw forbidden('No puedes ofertar por tu propio aviso.');
  const previa = await repository.activaDe(avisoId, compradorId);
  if (previa) throw conflict(`Ya tienes una oferta activa de ${soles(montoActual(previa))} en este aviso.`);
  const error = validarMonto(aviso, monto);
  if (error) throw badRequest(error, { errores: { monto: error } });
  const ahora = new Date();
  const id = idOferta();
  await sequelize.transaction(async transaction => {
    await repository.create({
      id, avisoId, compradorId, vendedorId: aviso.vendedorId,
      avisoSnapshot: { titulo: aviso.titulo, precio: aviso.precio, minimo: publicacionesService.minimoDe(aviso) },
      estado: 'enviada', turno: 'vendedor',
      montoComprador: Number(monto), montoVendedor: null, montoFinal: null, acuerdoId: null,
      creadaEn: ahora, actualizadaEn: ahora, venceEn: vence()
    }, { transaction });
    await repository.agregarHistorial(id, { autorId: compradorId, tipo: 'oferta', monto: Number(monto), mensaje: (mensaje || '').trim(), fecha: ahora }, { transaction });
  });
  return devolver(id);
}

// Solo el comprador y solo mientras el vendedor no haya respondido.
export async function retirar(id, userId) {
  await sequelize.transaction(async transaction => {
    const { o, rol } = await exigir(id, userId, { transaction });
    if (rol !== 'comprador') throw forbidden('Solo el comprador puede retirar su oferta.');
    if (await repository.vendedorRespondio(o, { transaction })) throw conflict('El vendedor ya respondió: no puedes retirar la oferta.');
    const ahora = new Date();
    await repository.update({ estado: 'retirada', turno: null, actualizadaEn: ahora, venceEn: null }, id, { transaction });
    await repository.agregarHistorial(id, { autorId: userId, tipo: 'retirada', monto: null, mensaje: '', fecha: ahora }, { transaction });
  });
  return devolver(id);
}

// Cualquiera de las partes propone un monto nuevo; el turno pasa a la otra parte.
export async function contraofertar(id, userId, monto, mensaje = '') {
  await sequelize.transaction(async transaction => {
    const { o, rol } = await exigir(id, userId, { transaction });
    const aviso = await publicacionesService.obtener(o.avisoId, { transaction });
    if (!aviso || aviso.estado !== 'publicado') throw conflict('El aviso ya no recibe ofertas.');
    const m = Number(monto);
    const error = validarMonto(aviso, m);
    if (error) throw badRequest(error, { errores: { monto: error } });
    if (rol === 'vendedor' && m <= num(o.montoComprador)) throw badRequest(`La contraoferta debe ser mayor que la oferta recibida (${soles(o.montoComprador)}).`);
    if (rol === 'comprador' && o.montoVendedor && m >= num(o.montoVendedor)) throw badRequest(`Tu propuesta debe ser menor que la contraoferta del vendedor (${soles(o.montoVendedor)}).`);
    const ahora = new Date();
    await repository.update({
      estado: 'contraofertada', turno: rol === 'vendedor' ? 'comprador' : 'vendedor',
      ...(rol === 'vendedor' ? { montoVendedor: m } : { montoComprador: m }),
      actualizadaEn: ahora, venceEn: vence()
    }, id, { transaction });
    await repository.agregarHistorial(id, { autorId: userId, tipo: 'contraoferta', monto: m, mensaje: (mensaje || '').trim(), fecha: ahora }, { transaction });
  });
  return devolver(id);
}

export async function rechazar(id, userId, mensaje = '') {
  await sequelize.transaction(async transaction => {
    await exigir(id, userId, { transaction });
    const ahora = new Date();
    await repository.update({ estado: 'rechazada', turno: null, actualizadaEn: ahora, venceEn: null }, id, { transaction });
    await repository.agregarHistorial(id, { autorId: userId, tipo: 'rechazada', monto: null, mensaje: (mensaje || '').trim(), fecha: ahora }, { transaction });
  });
  return devolver(id);
}

// Acepta la última propuesta de la otra parte. Devuelve { oferta, acuerdo, rechazadas }.
export async function aceptar(id, userId) {
  const { acuerdoId, rechazadas } = await sequelize.transaction(async transaction => {
    const { o, rol } = await exigir(id, userId, { transaction });
    const aviso = await publicacionesService.obtener(o.avisoId, { transaction });
    if (!aviso || aviso.estado !== 'publicado') throw conflict('El aviso ya no está disponible.');
    const montoFinal = rol === 'vendedor' ? num(o.montoComprador) : num(o.montoVendedor);
    if (!montoFinal) throw conflict('Todavía no hay una propuesta del vendedor para aceptar.');

    // HU-5: el acuerdo se crea mediante su servicio, dentro de la misma transacción.
    const acuerdo = await acuerdosService.generar({ id: o.id, avisoId: o.avisoId, vendedorId: o.vendedorId, compradorId: o.compradorId, montoFinal }, aviso, userId, { transaction });
    const ahora = new Date();
    await repository.update({ estado: 'aceptada', turno: null, montoFinal, acuerdoId: acuerdo.id, actualizadaEn: ahora, venceEn: null }, id, { transaction });
    await repository.agregarHistorial(id, { autorId: userId, tipo: 'aceptada', monto: montoFinal, mensaje: '', fecha: ahora }, { transaction });

    // Las demás ofertas activas del aviso se rechazan automáticamente.
    const otras = (await repository.activasDeAviso(o.avisoId, { transaction })).filter(x => x.id !== id);
    for (const x of otras) {
      await repository.update({ estado: 'rechazada', turno: null, actualizadaEn: ahora, venceEn: null }, x.id, { transaction });
      await repository.agregarHistorial(x.id, { autorId: null, tipo: 'rechazada', monto: null, mensaje: 'El vendedor aceptó otra oferta para este aviso.', fecha: ahora }, { transaction });
    }

    // HU-2: el aviso queda reservado mediante su servicio.
    await publicacionesService.cambiarEstadoSistema(o.avisoId, 'reservado', { transaction });
    return { acuerdoId: acuerdo.id, rechazadas: otras.length };
  });
  return { oferta: await devolver(id), acuerdo: await acuerdosService.obtenerDto(acuerdoId), rechazadas };
}

// ===== Uso interno de Publicaciones (HU-2): el aviso se pausó, vendió o eliminó =====
export async function rechazarActivasDeAviso(avisoId, motivo, opciones = {}) {
  const activas = await repository.activasDeAviso(avisoId, opciones);
  const ahora = new Date();
  for (const x of activas) {
    await repository.update({ estado: 'rechazada', turno: null, actualizadaEn: ahora, venceEn: null }, x.id, opciones);
    await repository.agregarHistorial(x.id, { autorId: null, tipo: 'rechazada', monto: null, mensaje: motivo, fecha: ahora }, opciones);
  }
  return activas.length;
}
