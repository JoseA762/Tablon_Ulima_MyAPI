// Aplicación Express: middlewares, rutas por historia y manejo de errores.
import express from 'express';
import cors from 'cors';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { env } from './src/config/env.js';
import './src/models/relaciones.js';
import { authRouter, usuariosRouter } from './src/routes/cuenta.routes.js';
import avisosRouter from './src/routes/publicaciones.routes.js';
import favoritosRouter from './src/routes/catalogo.routes.js';
import ofertasRouter from './src/routes/ofertas.routes.js';
import acuerdosRouter from './src/routes/acuerdos.routes.js';
import { calificacionesRouter, reputacionRouter } from './src/routes/reputacion.routes.js';
import sistemaRouter from './src/routes/sistema.routes.js';
import { manejarErrores, rutaNoEncontrada } from './src/middlewares/errores.js';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)));
const app = express();

app.disable('x-powered-by');
app.use(cors({
  origin(origin, cb) {
    // Sin origen: herramientas como REST Client o curl. Con origen: solo los permitidos en CORS_ORIGIN.
    if (!origin || env.corsOrigin.includes('*') || env.corsOrigin.includes(origin)) return cb(null, true);
    // En desarrollo, Vite cambia de puerto si el 5173 está ocupado (5174, 5175…): se acepta cualquier puerto de localhost.
    if (process.env.NODE_ENV !== 'production' && !process.env.VERCEL && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) return cb(null, true);
    return cb(null, false);
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json({ limit: '4mb' })); // fotografías en base64 (Vercel admite hasta 4.5 MB por solicitud)
app.use('/img', express.static(path.join(raiz, 'public', 'img')));

app.get('/', (req, res) => res.status(200).json({ message: 'OK', api: 'Tablón ULima', version: '2.0.0' }));

// HU-1 Cuenta y acceso
app.use('/api/auth', authRouter);
app.use('/api/usuarios', usuariosRouter);
// HU-2 Publicaciones
app.use('/api/avisos', avisosRouter);
// HU-3 Catálogo y favoritos
app.use('/api/favoritos', favoritosRouter);
// HU-4 Ofertas
app.use('/api/ofertas', ofertasRouter);
// HU-5 Acuerdos de entrega
app.use('/api/acuerdos', acuerdosRouter);
// HU-6 Reputación
app.use('/api/calificaciones', calificacionesRouter);
app.use('/api/reputacion', reputacionRouter);
// Núcleo
app.use('/api', sistemaRouter);

app.use(rutaNoEncontrada);
app.use(manejarErrores);

export default app;
