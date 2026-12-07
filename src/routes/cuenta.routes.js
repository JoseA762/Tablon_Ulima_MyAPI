// HU-1 · Rutas: /api/auth (sesión) y /api/usuarios (cuentas y perfiles públicos).
import express from 'express';
import controller from '../controllers/cuenta.controller.js';
import { autenticar, autenticarOpcional } from '../middlewares/auth.js';
import { validar } from '../middlewares/validar.js';
import {
  validarActivacion2fa, validarCambioPassword, validarCorreo, validarDesactivar2fa, validarLogin, validarLogin2fa, validarPerfil, validarRecuperacion, validarRegistro
} from '../validators/cuenta.validators.js';

export const authRouter = express.Router();
authRouter.post('/registro', validar(validarRegistro), controller.registrar);
authRouter.post('/login', validar(validarLogin), controller.login);
authRouter.post('/login/2fa', validar(validarLogin2fa), controller.login2fa);
authRouter.post('/recuperar', validar(validarRecuperacion), controller.recuperar);
authRouter.post('/verificar', validar(validarCorreo), controller.verificarCorreo);

export const usuariosRouter = express.Router();
usuariosRouter.get('/me', autenticar, controller.miCuenta);
usuariosRouter.patch('/me', autenticar, validar(validarPerfil), controller.actualizarPerfil);
usuariosRouter.put('/me/password', autenticar, validar(validarCambioPassword), controller.cambiarPassword);
usuariosRouter.post('/me/2fa/configuracion', autenticar, controller.configurar2fa);
usuariosRouter.post('/me/2fa/activacion', autenticar, validar(validarActivacion2fa), controller.activar2fa);
usuariosRouter.delete('/me/2fa', autenticar, validar(validarDesactivar2fa), controller.desactivar2fa);
usuariosRouter.get('/', autenticarOpcional, controller.listar);
usuariosRouter.get('/:id', autenticarOpcional, controller.obtener);
