// Hooks de lectura de las colecciones del contrato. Las vistas se vuelven a renderizar
// cuando cambia el dato (en esta pestaña o en otra). Para escribir se usan los servicios.
import { useMemo } from 'react';
import { STORAGE_KEYS as K } from '../services/keys';
import { useStored } from '../services/storage';
import { reputacion } from '../services/calificacionesService';
import { useOferta } from '../context/ofertaContext';

const LISTA = [];
const MAPA = {};

export const useUsuarios = () => useStored(K.usuarios, LISTA) || LISTA;
export const useAvisos = () => useStored(K.avisos, LISTA) || LISTA;
export const useAcuerdos = () => useStored(K.acuerdos, LISTA) || LISTA;
export const useCalificaciones = () => useStored(K.calificaciones, LISTA) || LISTA;

export function useOfertas() {
  const { ofertas } = useOferta();
  return ofertas || LISTA;
}

export function useFavoritos(userId) {
  const mapa = useStored(K.favoritos, MAPA) || MAPA;
  return (userId && mapa[userId]) || LISTA;
}

export function useUsuario(id) {
  const usuarios = useUsuarios();
  return useMemo(() => usuarios.find(u => u.id === id) || null, [usuarios, id]);
}

export function useAviso(id) {
  const avisos = useAvisos();
  return useMemo(() => avisos.find(a => a.id === id) || null, [avisos, id]);
}

// Reputación calculada (se actualiza al publicarse una calificación o cerrarse un acuerdo).
export function useReputacion(userId) {
  const calificaciones = useCalificaciones();
  const acuerdos = useAcuerdos();
  const usuarios = useUsuarios();
  return useMemo(() => reputacion(userId, calificaciones, acuerdos), [userId, calificaciones, acuerdos, usuarios]); // eslint-disable-line react-hooks/exhaustive-deps
}
