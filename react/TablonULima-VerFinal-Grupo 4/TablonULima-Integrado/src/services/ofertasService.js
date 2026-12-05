// Servicio de ofertas (dueño: HU-4 · Ofertas).
// Reglas: una sola oferta activa por aviso y comprador; el monto va entre el mínimo y el precio pedido;
// el comprador puede retirarla mientras el vendedor no responda; vence a los 7 días sin respuesta.
import { STORAGE_KEYS as K } from './keys';
import { read, update } from './storage';
import { OFERTA, OFERTAS_ACTIVAS } from '../utils/constants';
import { soles, sumarDias } from '../utils/format';
import { obtener as obtenerAviso, minimoDe, cambiarEstadoSistema } from './avisosService';
import { generar as generarAcuerdo } from './acuerdosService';

const NINGUNO = [];

export const esActiva = o => OFERTAS_ACTIVAS.includes(o.estado);

// Una oferta activa cuyo plazo pasó se considera vencida aunque aún no se haya guardado así.
export function conVencimiento(o, ahora = new Date()) {
  if (esActiva(o) && o.venceEn && new Date(o.venceEn) < ahora) {
    return {
      ...o, estado: 'vencida', turno: null,
      historial: [...o.historial, { autorId: null, tipo: 'vencida', monto: null, mensaje: `Venció por falta de respuesta a los ${OFERTA.diasVencimiento} días.`, fecha: o.venceEn }]
    };
  }
  return o;
}

const crudas = () => read(K.ofertas, NINGUNO) || NINGUNO;
export const listar = () => crudas().map(o => conVencimiento(o));
export const obtener = id => listar().find(o => o.id === id) || null;
export const recibidas = userId => listar().filter(o => o.vendedorId === userId);
export const enviadas = userId => listar().filter(o => o.compradorId === userId);
export const deAviso = avisoId => listar().filter(o => o.avisoId === avisoId);
export const activasDeAviso = avisoId => deAviso(avisoId).filter(esActiva);
export const activaDe = (avisoId, compradorId) =>
  listar().find(o => o.avisoId === avisoId && o.compradorId === compradorId && esActiva(o)) || null;

// Monto que propone ahora cada parte
export const montoActual = o => (o.turno === 'comprador' && o.montoVendedor ? o.montoVendedor : o.montoComprador);

// Guarda como vencidas las ofertas cuyo plazo pasó. Se llama al iniciar y cada minuto.
export function vencerPendientes() {
  const ahora = new Date();
  const lista = crudas();
  if (!lista.some(o => conVencimiento(o, ahora) !== o)) return 0;
  let n = 0;
  update(K.ofertas, NINGUNO, l => l.map(o => {
    const v = conVencimiento(o, ahora);
    if (v !== o) n += 1;
    return v;
  }));
  return n;
}

function guardar(fn) {
  update(K.ofertas, NINGUNO, l => fn(l.map(o => conVencimiento(o))));
}

function cambiar(id, fn) {
  guardar(l => l.map(o => (o.id === id ? fn(o) : o)));
  return obtener(id);
}

const ahoraIso = () => new Date().toISOString();
const vence = () => sumarDias(new Date(), OFERTA.diasVencimiento).toISOString();
const nuevoId = () => `OF-${Date.now().toString(36).toUpperCase()}${Math.floor(Math.random() * 100)}`;

export function rolEn(o, userId) {
  if (o.compradorId === userId) return 'comprador';
  if (o.vendedorId === userId) return 'vendedor';
  return null;
}

function exigir(id, userId) {
  const o = obtener(id);
  if (!o) throw new Error('La oferta ya no existe.');
  const rol = rolEn(o, userId);
  if (!rol) throw new Error('No participas en esta negociación.');
  if (!esActiva(o)) throw new Error(`La oferta ya está ${o.estado}.`);
  return { o, rol };
}

// Valida el monto contra el aviso. Devuelve '' si es válido o el mensaje de error.
export function validarMonto(aviso, monto) {
  const m = Number(monto);
  const minimo = minimoDe(aviso);
  if (!(m > 0)) return 'Ingresa un monto mayor que S/ 0.00.';
  if (m < minimo) return `El vendedor no acepta ofertas por debajo de ${soles(minimo)}.`;
  if (m > Number(aviso.precio)) return `La oferta no puede superar el precio pedido de ${soles(aviso.precio)}.`;
  return '';
}

export function crear({ avisoId, compradorId, monto, mensaje = '' }) {
  const aviso = obtenerAviso(avisoId);
  if (!aviso || aviso.estado !== 'publicado') throw new Error('El aviso ya no recibe ofertas.');
  if (aviso.vendedorId === compradorId) throw new Error('No puedes ofertar por tu propio aviso.');
  const previa = activaDe(avisoId, compradorId);
  if (previa) throw new Error(`Ya tienes una oferta activa de ${soles(montoActual(previa))} en este aviso.`);
  const error = validarMonto(aviso, monto);
  if (error) throw new Error(error);
  const fecha = ahoraIso();
  const oferta = {
    id: nuevoId(), avisoId, compradorId, vendedorId: aviso.vendedorId,
    aviso: { titulo: aviso.titulo, precio: aviso.precio, minimo: minimoDe(aviso) }, // copia por si el aviso se elimina
    estado: 'enviada', turno: 'vendedor',
    montoComprador: Number(monto), montoVendedor: null, montoFinal: null, acuerdoId: null,
    historial: [{ autorId: compradorId, tipo: 'oferta', monto: Number(monto), mensaje: mensaje.trim(), fecha }],
    creadaEn: fecha, actualizadaEn: fecha, venceEn: vence()
  };
  guardar(l => [oferta, ...l]);
  return oferta;
}

// Solo el comprador y solo mientras el vendedor no haya respondido.
export function retirar(id, userId) {
  const { o, rol } = exigir(id, userId);
  if (rol !== 'comprador') throw new Error('Solo el comprador puede retirar su oferta.');
  if (o.historial.some(h => h.autorId === o.vendedorId)) throw new Error('El vendedor ya respondió: no puedes retirar la oferta.');
  return cambiar(id, x => ({
    ...x, estado: 'retirada', turno: null, actualizadaEn: ahoraIso(), venceEn: null,
    historial: [...x.historial, { autorId: userId, tipo: 'retirada', monto: null, mensaje: '', fecha: ahoraIso() }]
  }));
}

// Cualquiera de las partes propone un monto nuevo; el turno pasa a la otra parte.
export function contraofertar(id, userId, monto, mensaje = '') {
  const { o, rol } = exigir(id, userId);
  const aviso = obtenerAviso(o.avisoId);
  if (!aviso || aviso.estado !== 'publicado') throw new Error('El aviso ya no recibe ofertas.');
  const m = Number(monto);
  const error = validarMonto(aviso, m);
  if (error) throw new Error(error);
  if (rol === 'vendedor' && m <= o.montoComprador) throw new Error(`La contraoferta debe ser mayor que la oferta recibida (${soles(o.montoComprador)}).`);
  if (rol === 'comprador' && o.montoVendedor && m >= o.montoVendedor) throw new Error(`Tu propuesta debe ser menor que la contraoferta del vendedor (${soles(o.montoVendedor)}).`);
  return cambiar(id, x => ({
    ...x, estado: 'contraofertada', turno: rol === 'vendedor' ? 'comprador' : 'vendedor',
    ...(rol === 'vendedor' ? { montoVendedor: m } : { montoComprador: m }),
    actualizadaEn: ahoraIso(), venceEn: vence(),
    historial: [...x.historial, { autorId: userId, tipo: 'contraoferta', monto: m, mensaje: mensaje.trim(), fecha: ahoraIso() }]
  }));
}

export function rechazar(id, userId, mensaje = '') {
  exigir(id, userId);
  return cambiar(id, x => ({
    ...x, estado: 'rechazada', turno: null, actualizadaEn: ahoraIso(), venceEn: null,
    historial: [...x.historial, { autorId: userId, tipo: 'rechazada', monto: null, mensaje: mensaje.trim(), fecha: ahoraIso() }]
  }));
}

// Acepta la última propuesta de la otra parte: genera el acuerdo, reserva el aviso
// y rechaza automáticamente las demás ofertas activas del aviso. Devuelve { oferta, acuerdo, rechazadas }.
export function aceptar(id, userId) {
  const { o, rol } = exigir(id, userId);
  const aviso = obtenerAviso(o.avisoId);
  if (!aviso || aviso.estado !== 'publicado') throw new Error('El aviso ya no está disponible.');
  const montoFinal = rol === 'vendedor' ? o.montoComprador : o.montoVendedor;
  if (!montoFinal) throw new Error('Todavía no hay una propuesta del vendedor para aceptar.');
  const acuerdo = generarAcuerdo({ ...o, montoFinal }, aviso, userId);
  const fecha = ahoraIso();
  let rechazadas = 0;
  guardar(l => l.map(x => {
    if (x.id === id) {
      return {
        ...x, estado: 'aceptada', turno: null, montoFinal, acuerdoId: acuerdo.id, actualizadaEn: fecha, venceEn: null,
        historial: [...x.historial, { autorId: userId, tipo: 'aceptada', monto: montoFinal, mensaje: '', fecha }]
      };
    }
    if (x.avisoId === o.avisoId && esActiva(x)) {
      rechazadas += 1;
      return {
        ...x, estado: 'rechazada', turno: null, actualizadaEn: fecha, venceEn: null,
        historial: [...x.historial, { autorId: null, tipo: 'rechazada', monto: null, mensaje: 'El vendedor aceptó otra oferta para este aviso.', fecha }]
      };
    }
    return x;
  }));
  cambiarEstadoSistema(o.avisoId, 'reservado');
  return { oferta: obtener(id), acuerdo, rechazadas };
}

// Uso interno: el aviso se pausó, vendió o eliminó. Devuelve cuántas ofertas se rechazaron.
export function rechazarActivasDeAviso(avisoId, motivo) {
  const activas = activasDeAviso(avisoId);
  if (!activas.length) return 0;
  const fecha = ahoraIso();
  guardar(l => l.map(x => (x.avisoId === avisoId && esActiva(x) ? {
    ...x, estado: 'rechazada', turno: null, actualizadaEn: fecha, venceEn: null,
    historial: [...x.historial, { autorId: null, tipo: 'rechazada', monto: null, mensaje: motivo, fecha }]
  } : x)));
  return activas.length;
}
