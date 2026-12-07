// HU-5 · Rutas /api/acuerdos (solo usuarios con sesión y rol USUARIO).
import express from 'express';
import controller from '../controllers/acuerdos.controller.js';
import { autenticar } from '../middlewares/auth.js';
import { requiereRol } from '../middlewares/roles.js';
import { validar } from '../middlewares/validar.js';
import { validarCancelacion, validarCuerpoCodigo, validarPropuesta } from '../validators/acuerdos.validators.js';

const router = express.Router();
router.use(autenticar, requiereRol('USUARIO'));

router.get('/', controller.listar);
router.get('/:id', controller.obtener);
router.put('/:id/propuesta', validar(validarPropuesta, 'Revisa la propuesta.'), controller.proponer);
router.patch('/:id/propuesta/aceptacion', controller.aceptarPropuesta);
router.post('/:id/confirmaciones', validar(validarCuerpoCodigo), controller.confirmarEntrega);
router.patch('/:id/cancelacion', validar(validarCancelacion), controller.cancelar);

export default router;
