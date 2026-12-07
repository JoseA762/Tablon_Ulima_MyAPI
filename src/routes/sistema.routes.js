// Núcleo · /api/salud, /api/demo/restablecer y /api/tareas/vencer-ofertas (Vercel Cron).
import express from 'express';
import controller from '../controllers/sistema.controller.js';

const router = express.Router();
router.get('/salud', controller.salud);
router.post('/demo/restablecer', controller.restablecerDemo);
router.get('/tareas/vencer-ofertas', controller.vencerOfertas);

export default router;
