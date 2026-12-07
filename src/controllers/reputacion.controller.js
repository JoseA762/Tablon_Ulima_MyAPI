// HU-6 · Controlador de calificaciones y reputación.
import * as service from '../services/reputacion.service.js';

const listar = async (req, res) => {
  res.status(200).json(await service.listar());
};

const calificar = async (req, res) => {
  const { acuerdoId, puntaje, destacados, comentario } = req.body;
  res.status(201).json(await service.calificar(acuerdoId, req.usuario.id, { puntaje, destacados, comentario }));
};

const editar = async (req, res) => {
  const { puntaje, destacados, comentario } = req.body;
  res.status(200).json(await service.editar(req.params.id, req.usuario.id, { puntaje, destacados, comentario }));
};

const eliminar = async (req, res) => {
  await service.eliminar(req.params.id, req.usuario.id);
  res.status(204).end();
};

const reputacion = async (req, res) => {
  res.status(200).json(await service.reputacion(req.params.userId));
};

export default { listar, calificar, editar, eliminar, reputacion };
