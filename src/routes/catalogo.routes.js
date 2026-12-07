// HU-3 · Rutas /api/favoritos (solo usuarios con sesión).
import express from 'express';
import controller from '../controllers/catalogo.controller.js';
import { autenticar } from '../middlewares/auth.js';
import { requiereRol } from '../middlewares/roles.js';
import { validar } from '../middlewares/validar.js';
import { validarAvisados, validarFavorito } from '../validators/catalogo.validators.js';

const router = express.Router();
router.use(autenticar, requiereRol('USUARIO'));

router.get('/', controller.listar);
router.post('/', validar(validarFavorito), controller.agregar);
router.patch('/avisados', validar(validarAvisados), controller.marcarAvisados);
router.delete('/:avisoId', controller.quitar);

export default router;
