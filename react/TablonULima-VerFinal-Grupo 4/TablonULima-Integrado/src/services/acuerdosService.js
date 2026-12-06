// Servicio de acuerdos de entrega (dueño: HU-5 · Acuerdos de entrega).
// Ciclo: por_coordinar → propuesta ⇄ (alternativa) → acordado (código de entrega) → entregado (ambos confirman)
//        cualquier estado en curso → cancelado (con motivo; el aviso vuelve a publicado).
import { STORAGE_KEYS as K } from './keys';
import { read, update } from './storage';
import { ACUERDO, ACUERDOS_EN_CURSO, FRANJAS, MOTIVOS_CANCELACION, PUNTOS_ENCUENTRO } from '../utils/constants';
import { fecha as fmtFecha, isoDia, soles, sumarHoras } from '../utils/format';
import { obtener as obtenerAviso, cambiarEstadoSistema } from './avisosService';
import { findById } from './userService';

const NINGUNO = [];

export const listar = () => read(K.acuerdos, NINGUNO) || NINGUNO;
export const obtener = id => listar().find(a => a.id === id) || null;
export const deUsuario = userId => listar().filter(a => a.vendedorId === userId || a.compradorId === userId);
export const enCurso = a => ACUERDOS_EN_CURSO.includes(a.estado);

export function rolEn(a, userId) {
  if (a.vendedorId === userId) return 'vendedor';
  if (a.compradorId === userId) return 'comprador';
  return null;
}

export const contraparteId = (a, userId) => (a.vendedorId === userId ? a.compradorId : a.vendedorId);

// Pasaron 48 h sin coordinar: cualquiera puede cancelar sin penalidad.
export const pendiente = (a, ahora = new Date()) =>
  ['por_coordinar', 'propuesta'].includes(a.estado) && new Date(a.coordinarAntesDe) < ahora;

// Estado tal como lo ve cada parte (5.2 / 5.3)
export function estadoPara(a, userId) {
  if (a.estado === 'propuesta') return a.propuesta?.autorId === userId ? 'esperando' : 'recibida';
  return a.estado;
}

export function validarCodigo(id, codigo) {
  const a = obtener(id);
  const limpio = s => (s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  return Boolean(a?.codigoEntrega) && limpio(codigo) === limpio(a.codigoEntrega);
}

function guardar(fn) {
  update(K.acuerdos, NINGUNO, fn);
}

function cambiar(id, fn) {
  guardar(l => l.map(a => (a.id === id ? fn(a) : a)));
  return obtener(id);
}

const ahoraIso = () => new Date().toISOString();
const evento = (tipo, texto, autorId) => ({ tipo, texto, autorId, fecha: ahoraIso() });

function nuevoId() {
  const usados = new Set(listar().map(a => a.id));
  let id;
  do { id = `A-${2300 + Math.floor(Math.random() * 7000)}`; } while (usados.has(id));
  return id;
}

function nuevoCodigo() {
  const c = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const r = n => Array.from({ length: n }, () => c[Math.floor(Math.random() * c.length)]).join('');
  return `${r(3)}-${r(3)}`;
}

function exigir(id, userId) {
  const a = obtener(id);
  if (!a) throw new Error('El acuerdo ya no existe.');
  const rol = rolEn(a, userId);
  if (!rol) throw new Error('No participas en este acuerdo.');
  return { a, rol };
}

const describir = p => `${p.lugar} · ${fmtFecha(p.fecha)} · ${p.franja}`;

// Uso interno de Ofertas al aceptarse una oferta. oferta.montoFinal = monto pactado.
export function generar(oferta, aviso, aceptadaPor) {
  const creadoEn = ahoraIso();
  const acuerdo = {
    id: nuevoId(), ofertaId: oferta.id, avisoId: oferta.avisoId,
    vendedorId: oferta.vendedorId, compradorId: oferta.compradorId, monto: oferta.montoFinal,
    estado: 'por_coordinar',
    aviso: { titulo: aviso.titulo, precio: aviso.precio, categoria: aviso.categoria, curso: aviso.curso, condicion: aviso.condicion },
    propuesta: null, encuentro: null, codigoEntrega: null, fueAcordado: false,
    confirmaciones: { vendedor: null, comprador: null }, cancelacion: null,
    historial: [{ tipo: 'aceptada', texto: `Oferta aceptada — ${soles(oferta.montoFinal)}`, autorId: aceptadaPor, fecha: creadoEn }],
    creadoEn, coordinarAntesDe: sumarHoras(creadoEn, ACUERDO.horasCoordinacion).toISOString(), entregadoEn: null
  };
  guardar(l => [acuerdo, ...l]);
  return acuerdo;
}

export function validarPropuesta({ lugar, fecha, franja }) {
  const e = {};
  if (!PUNTOS_ENCUENTRO.includes(lugar)) e.lugar = 'Elige un punto de encuentro del campus.';
  if (!fecha) e.fecha = 'Elige una fecha.';
  else if (fecha < isoDia()) e.fecha = 'La fecha no puede ser anterior a hoy.';
  if (!FRANJAS.includes(franja)) e.franja = 'Elige una franja horaria.';
  return e;
}

// Propone punto y horario (o una alternativa a la propuesta de la otra parte, o modifica uno ya acordado).
export function proponer(id, userId, { lugar, fecha, franja, mensaje = '' }) {
  const { a } = exigir(id, userId);
  if (!enCurso(a)) throw new Error('El acuerdo ya está cerrado.');
  const errores = validarPropuesta({ lugar, fecha, franja });
  if (Object.keys(errores).length) throw Object.assign(new Error('Revisa la propuesta.'), { errores });
  const propuesta = { lugar, fecha, franja, mensaje: mensaje.trim(), autorId: userId, enviadaEn: ahoraIso() };
  const tipoTexto = a.estado === 'acordado'
    ? 'Cambio de encuentro propuesto'
    : (a.propuesta && a.propuesta.autorId !== userId ? 'Alternativa' : 'Propuesta de encuentro');
  return cambiar(id, x => ({
    ...x, estado: 'propuesta', propuesta, encuentro: null, codigoEntrega: null,
    confirmaciones: { vendedor: null, comprador: null },
    historial: [...x.historial, evento('propuesta', `${tipoTexto}: ${describir(propuesta)}`, userId)]
  }));
}

// La contraparte acepta la propuesta: se fija el encuentro y se genera el código de entrega.
export function aceptarPropuesta(id, userId) {
  const { a } = exigir(id, userId);
  if (a.estado !== 'propuesta' || !a.propuesta) throw new Error('No hay una propuesta pendiente.');
  if (a.propuesta.autorId === userId) throw new Error('Espera a que la otra parte responda tu propuesta.');
  const { lugar, fecha, franja } = a.propuesta;
  return cambiar(id, x => ({
    ...x, estado: 'acordado', encuentro: { lugar, fecha, franja }, propuesta: null,
    codigoEntrega: nuevoCodigo(), fueAcordado: true,
    historial: [...x.historial, evento('acordado', `Punto y horario acordados: ${describir({ lugar, fecha, franja })}`, userId)]
  }));
}

// Cada parte confirma la entrega. Cuando confirman ambas: entregado, aviso vendido y se abre la calificación.
export function confirmarEntrega(id, userId) {
  const { a, rol } = exigir(id, userId);
  if (a.estado !== 'acordado') throw new Error('Solo se confirma la entrega de un acuerdo con punto y horario acordados.');
  if (a.confirmaciones[rol]) throw new Error('Ya confirmaste esta entrega.');
  const ahora = ahoraIso();
  const confirmaciones = { ...a.confirmaciones, [rol]: ahora };
  const ambos = Boolean(confirmaciones.vendedor && confirmaciones.comprador);
  const quien = findById(userId);
  const texto = `Entrega confirmada por ${rol === 'vendedor' ? 'el vendedor' : 'el comprador'}${quien ? ` (${quien.nombres.split(' ')[0]})` : ''}`;
  const actualizado = cambiar(id, x => ({
    ...x, confirmaciones,
    ...(ambos ? { estado: 'entregado', entregadoEn: ahora } : {}),
    historial: [
      ...x.historial,
      evento('confirmacion', texto, userId),
      ...(ambos ? [evento('entregado', 'Entrega confirmada por ambas partes. El aviso pasó a vendido.', userId)] : [])
    ]
  }));
  if (ambos && a.avisoId) cambiarEstadoSistema(a.avisoId, 'vendido');
  return actualizado;
}

// Cancela con motivo obligatorio. El aviso vuelve a publicado y puede recibir ofertas otra vez.
export function cancelar(id, userId, motivo, comentario = '') {
  const { a } = exigir(id, userId);
  if (!enCurso(a)) throw new Error('El acuerdo ya está cerrado.');
  if (!MOTIVOS_CANCELACION.includes(motivo)) throw new Error('Selecciona un motivo para poder cancelar el acuerdo.');
  const sinPenalidad = pendiente(a);
  const actualizado = cambiar(id, x => ({
    ...x, estado: 'cancelado', propuesta: null,
    cancelacion: { motivo, comentario: comentario.trim(), autorId: userId, fecha: ahoraIso(), sinPenalidad },
    historial: [...x.historial, evento('cancelado', `Acuerdo cancelado: ${motivo}`, userId)]
  }));
  const aviso = a.avisoId && obtenerAviso(a.avisoId);
  if (aviso && aviso.estado === 'reservado') cambiarEstadoSistema(a.avisoId, 'publicado');
  return actualizado;
}
