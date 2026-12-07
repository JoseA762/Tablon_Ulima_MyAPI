// Tareas programadas con node-cron 4 (servidor Node en local o en un servicio siempre encendido).
// node-cron 4 no tiene dependencias (la versión 3 traía uuid@8, marcado por npm audit) y la tarea arranca sola.
// En Vercel (serverless) no hay procesos permanentes: la misma tarea corre con Vercel Cron
// (vercel.json → GET /api/tareas/vencer-ofertas) y, además, cada consulta de ofertas vence las pendientes.
import cron from 'node-cron';
import { vencerPendientes } from '../services/ofertas.service.js';

export function iniciarTareas() {
  // Cada 5 minutos: las ofertas sin respuesta por 7 días pasan a «vencida».
  // noOverlap: si una ejecución tarda más de 5 minutos, la siguiente no se superpone.
  const tarea = cron.schedule('*/5 * * * *', async () => {
    try {
      const n = await vencerPendientes();
      if (n) console.log(`[cron] ${n} oferta(s) vencida(s).`);
    } catch (err) {
      console.error('[cron] Error al vencer ofertas:', err.message);
    }
  }, { name: 'vencer-ofertas', noOverlap: true });
  return tarea;
}
