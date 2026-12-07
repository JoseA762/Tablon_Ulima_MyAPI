// HU-6 · Reglas de reputación: una calificación por acuerdo y por parte, solo para acuerdos entregados,
// editable hasta 7 días después de la entrega; comentario sin teléfonos ni correos.
import repository from '../repositories/reputacion.repository.js';
import { validarCalificacion } from '../validators/reputacion.validators.js';
import { REPUTACION } from '../utils/constantes.js';
import { iso, sumarDias } from '../utils/formato.js';
import { idCalificacion } from '../utils/ids.js';
import { conflict, exigirSinErrores, forbidden, notFound } from '../utils/httpError.js';
import * as acuerdosService from './acuerdos.service.js';
import * as cuentaService from './cuenta.service.js';

export const aDto = c => ({
  id: c.id,
  acuerdoId: c.acuerdoId,
  autorId: c.autorId,
  destinatarioId: c.destinatarioId,
  rolDestinatario: c.rolDestinatario,
  puntaje: c.puntaje,
  destacados: c.destacados || [],
  comentario: c.comentario,
  creadaEn: iso(c.creadaEn),
  editadaEn: iso(c.editadaEn),
  editableHasta: iso(c.editableHasta)
});

export const editable = (c, ahora = new Date()) => new Date(c.editableHasta) >= ahora;
const plazoAbierto = (a, ahora = new Date()) => sumarDias(a.entregadoEn, REPUTACION.diasEdicion) >= ahora;

// Las calificaciones son públicas (perfil del usuario, promedio y comentarios recibidos).
export async function listar() {
  return (await repository.listar()).map(aDto);
}

export async function calificar(acuerdoId, autorId, datos) {
  const a = await acuerdosService.obtenerDto(acuerdoId);
  if (!a) throw notFound('El acuerdo no existe.');
  const rol = acuerdosService.rolEn(a, autorId);
  if (!rol) throw forbidden('Solo las partes del acuerdo pueden calificar.');
  if (a.estado !== 'entregado') throw conflict('Podrás calificar cuando el comprador cierre el acuerdo con el código de entrega.');
  if (await repository.deAcuerdo(acuerdoId, autorId)) throw conflict('Ya calificaste este acuerdo. Puedes editar tu calificación.');
  if (!plazoAbierto(a)) throw forbidden('El plazo para calificar este acuerdo venció.');
  exigirSinErrores(validarCalificacion(datos), 'Revisa tu calificación.');
  const c = await repository.create({
    id: idCalificacion(),
    acuerdoId, autorId,
    destinatarioId: rol === 'vendedor' ? a.compradorId : a.vendedorId,
    rolDestinatario: rol === 'vendedor' ? 'comprador' : 'vendedor',
    puntaje: Number(datos.puntaje),
    destacados: datos.destacados || [],
    comentario: (datos.comentario || '').trim(),
    creadaEn: new Date(), editadaEn: null,
    editableHasta: sumarDias(a.entregadoEn, REPUTACION.diasEdicion)
  });
  return aDto(c);
}

async function exigirEditable(id, autorId) {
  const c = await repository.findOne(id);
  if (!c) throw notFound('La calificación no existe.');
  if (c.autorId !== autorId) throw forbidden('Solo quien la escribió puede modificarla.');
  if (!editable(c)) throw forbidden('Plazo vencido. Ya no puedes editar esta calificación.');
  return c;
}

export async function editar(id, autorId, datos) {
  const c = await exigirEditable(id, autorId);
  const nuevos = { puntaje: datos.puntaje ?? c.puntaje, destacados: datos.destacados ?? c.destacados, comentario: datos.comentario ?? c.comentario };
  exigirSinErrores(validarCalificacion(nuevos), 'Revisa tu calificación.');
  await repository.update({ puntaje: Number(nuevos.puntaje), destacados: nuevos.destacados, comentario: nuevos.comentario.trim(), editadaEn: new Date() }, id);
  return aDto(await repository.findOne(id));
}

export async function eliminar(id, autorId) {
  await exigirEditable(id, autorId);
  await repository.remove(id);
}

// Reputación = calificaciones anteriores (reputacionPrevia) + las registradas + acuerdos cerrados.
export async function reputacion(userId) {
  const usuario = await cuentaService.obtenerPublico(userId);
  if (!usuario) throw notFound('El usuario no existe.');
  const previa = usuario.reputacionPrevia;
  const [propias, resumen] = await Promise.all([repository.recibidas(userId), acuerdosService.resumenPorUsuario()]);
  const distribucion = [...previa.distribucion];
  propias.forEach(c => { distribucion[c.puntaje - 1] += 1; });
  const total = previa.total + propias.length;
  const suma = previa.suma + propias.reduce((s, c) => s + c.puntaje, 0);
  const { entregados = 0, acordadosFallidos = 0 } = resumen[userId] || {};
  const cerrados = previa.cerrados + entregados;
  const base = previa.cerrados + entregados + acordadosFallidos;
  const promedio = total ? suma / total : null;
  return {
    promedio,
    total,
    distribucion,
    cerrados,
    entregasConfirmadas: base ? Math.round(((previa.cerrados + entregados) / base) * 100) : null,
    confiable: cerrados > REPUTACION.confiableMinCerrados && promedio !== null && promedio >= REPUTACION.confiableMinPromedio
  };
}
