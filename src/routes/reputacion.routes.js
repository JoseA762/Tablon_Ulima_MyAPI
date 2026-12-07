// HU-6 · Rutas /api/calificaciones y /api/reputacion.
import express from 'express';
import controller from '../controllers/reputacion.controller.js';
import { autenticar } from '../middlewares/auth.js';
import { requiereRol } from '../middlewares/roles.js';
import { validar } from '../middlewares/validar.js';
import { validarCalificacion, validarNuevaCalificacion } from '../validators/reputacion.validators.js';

const usuario = [autenticar, requiereRol('USUARIO')];

export const calificacionesRouter = express.Router();
calificacionesRouter.get('/', controller.listar);
calificacionesRouter.post('/', usuario, validar(validarNuevaCalificacion, 'Revisa tu calificación.'), controller.calificar);
calificacionesRouter.put('/:id', usuario, validar(validarCalificacion, 'Revisa tu calificación.'), controller.editar);
calificacionesRouter.delete('/:id', usuario, controller.eliminar);

export const reputacionRouter = express.Router();
reputacionRouter.get('/:userId', controller.reputacion);
