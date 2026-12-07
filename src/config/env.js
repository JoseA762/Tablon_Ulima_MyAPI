// Configuración leída de variables de entorno (.env en local, panel de Vercel en la nube).
import 'dotenv/config';

const produccion = process.env.NODE_ENV === 'production';
const enNube = produccion || Boolean(process.env.VERCEL);

// Sin JWT_SECRET no se arranca en producción ni en Vercel; en desarrollo se usa un valor local con advertencia.
let jwtSecret = process.env.JWT_SECRET;
if (!jwtSecret || jwtSecret === 'cambia-este-secreto') {
  if (enNube) throw new Error('Define JWT_SECRET en las variables de entorno de producción.');
  console.warn('[env] Falta JWT_SECRET: se usa un valor SOLO para desarrollo. Define JWT_SECRET en .env.');
  jwtSecret = 'tablon-ulima-solo-desarrollo';
}

export const env = {
  produccion,
  port: Number(process.env.PORT) || 3005,
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '8h',
  corsOrigin: (process.env.CORS_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map(o => o.trim())
    .filter(Boolean),
  permitirResetDemo: process.env.PERMITIR_RESET_DEMO === 'true',
  cronSecret: process.env.CRON_SECRET || '',
  cronHabilitado: process.env.CRON_HABILITADO !== 'false'
};
