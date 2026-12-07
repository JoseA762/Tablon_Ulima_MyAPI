// HU-3 · Validaciones de favoritos.
export function validarFavorito(d) {
  return typeof d.avisoId === 'string' && d.avisoId.trim() ? {} : { avisoId: 'Indica el aviso.' };
}

export function validarAvisados(d) {
  return Array.isArray(d.avisoIds) && d.avisoIds.every(x => typeof x === 'string') ? {} : { avisoIds: 'Indica los avisos.' };
}
