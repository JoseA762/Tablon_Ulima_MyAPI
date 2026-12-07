// HU-3 · Controlador de favoritos.
import * as service from '../services/catalogo.service.js';

const listar = async (req, res) => {
  res.status(200).json(await service.deUsuario(req.usuario.id));
};

const agregar = async (req, res) => {
  res.status(201).json(await service.agregar(req.usuario.id, req.body.avisoId));
};

const quitar = async (req, res) => {
  await service.quitar(req.usuario.id, req.params.avisoId);
  res.status(204).end();
};

const marcarAvisados = async (req, res) => {
  res.status(200).json(await service.marcarAvisados(req.usuario.id, req.body.avisoIds));
};

export default { listar, agregar, quitar, marcarAvisados };
