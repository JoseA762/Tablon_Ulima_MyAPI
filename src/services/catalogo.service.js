// HU-3 · Favoritos por usuario. El listado, la búsqueda y los filtros del catálogo se resuelven
// sobre GET /api/avisos (HU-2); aquí solo se guardan, quitan y marcan los favoritos.
import repository from '../repositories/catalogo.repository.js';
import { iso } from '../utils/formato.js';
import { conflict, notFound } from '../utils/httpError.js';
import * as publicacionesService from './publicaciones.service.js';

const aDto = f => ({ avisoId: f.avisoId, guardadoEn: iso(f.guardadoEn), avisadoVendido: f.avisadoVendido });

export async function deUsuario(usuarioId) {
  return (await repository.deUsuario(usuarioId)).map(aDto);
}

export async function agregar(usuarioId, avisoId) {
  const aviso = await publicacionesService.obtener(avisoId);
  if (!aviso || aviso.estado === 'borrador') throw notFound('El aviso ya no existe.');
  if (await repository.buscar(usuarioId, avisoId)) throw conflict('Este aviso ya está en tus favoritos.');
  const f = await repository.create({ usuarioId, avisoId, guardadoEn: new Date(), avisadoVendido: false });
  return aDto(f);
}

export async function quitar(usuarioId, avisoId) {
  const filas = await repository.removeWhere({ usuarioId, avisoId });
  if (!filas) throw notFound('El aviso no estaba en tus favoritos.');
}

// Marca que ya se avisó al usuario que el favorito se vendió (para no repetir la notificación).
export async function marcarAvisados(usuarioId, avisoIds) {
  if (avisoIds.length) await repository.marcarAvisados(usuarioId, avisoIds);
  return deUsuario(usuarioId);
}
