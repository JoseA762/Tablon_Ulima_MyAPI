// HU-2 · Rutas /api/avisos. Leer es público; publicar y gestionar requiere sesión con rol USUARIO.
import express from 'express';
import controller from '../controllers/publicaciones.controller.js';
import { autenticar, autenticarOpcional } from '../middlewares/auth.js';
import { requiereRol } from '../middlewares/roles.js';
import { validar } from '../middlewares/validar.js';
import { validarCambioEstado, validarCuerpoAviso, validarCuerpoFotos } from '../validators/publicaciones.validators.js';

const router = express.Router();
const usuario = [autenticar, requiereRol('USUARIO')];

router.get('/', autenticarOpcional, controller.listar);
router.get('/:id', autenticarOpcional, controller.obtener);
router.post('/', usuario, validar(validarCuerpoAviso), controller.crear);
router.put('/:id', usuario, validar(validarCuerpoAviso), controller.actualizar);
router.put('/:id/fotos', usuario, validar(validarCuerpoFotos), controller.guardarFotos);
router.patch('/:id/estado', usuario, validar(validarCambioEstado), controller.cambiarEstado);
router.post('/:id/duplicados', usuario, controller.duplicar);
router.delete('/:id', usuario, controller.eliminar);

export default router;
