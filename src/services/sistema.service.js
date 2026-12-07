// Núcleo · Salud del API, restablecimiento de la demo y tareas programadas.
import * as repository from '../repositories/sistema.repository.js';
import { env } from '../config/env.js';
import { forbidden, unauthorized } from '../utils/httpError.js';
import { vencerPendientes } from './ofertas.service.js';

export async function salud() {
  try {
    await repository.probarConexion();
    return { ok: true, baseDeDatos: 'conectada' };
  } catch {
    return { ok: false, baseDeDatos: 'sin conexión' };
  }
}

export async function restablecerDemo() {
  if (!env.permitirResetDemo) throw forbidden('El restablecimiento de datos está desactivado en este servidor.');
  await repository.recargarSemilla();
}

// Vercel Cron llama con «Authorization: Bearer <CRON_SECRET>».
export async function ejecutarVencimientos(authorization) {
  if (!env.cronSecret || authorization !== `Bearer ${env.cronSecret}`) throw unauthorized('Tarea programada no autorizada.');
  return { vencidas: await vencerPendientes() };
}
