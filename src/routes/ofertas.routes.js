// HU-4 · Rutas /api/ofertas (solo usuarios con sesión).
import express from 'express';
import controller from '../controllers/ofertas.controller.js';
import { autenticar } from '../middlewares/auth.js';
import { requiereRol } from '../middlewares/roles.js';
import { validar } from '../middlewares/validar.js';
import { validarContraoferta, validarMensajeOpcional, validarNuevaOferta } from '../validators/ofertas.validators.js';

const router = express.Router();
router.use(autenticar, requiereRol('USUARIO'));

router.get('/', controller.listar);
router.get('/:id', controller.obtener);
router.post('/', validar(validarNuevaOferta), controller.crear);
router.post('/:id/contraofertas', validar(validarContraoferta), controller.contraofertar);
router.patch('/:id/retiro', controller.retirar);
router.patch('/:id/rechazo', validar(validarMensajeOpcional), controller.rechazar);
router.post('/:id/aceptacion', controller.aceptar);

export default router;
