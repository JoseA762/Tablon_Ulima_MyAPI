// HU-2 · Controlador de avisos.
import * as service from '../services/publicaciones.service.js';

const listar = async (req, res) => {
  res.status(200).json(await service.listar(req.usuario?.id || null));
};

const obtener = async (req, res) => {
  res.status(200).json(await service.obtenerVisible(req.params.id, req.usuario?.id || null));
};

const crear = async (req, res) => {
  const { estado = 'borrador', ...datos } = req.body;
  res.status(201).json(await service.crear(req.usuario.id, datos, estado));
};

const actualizar = async (req, res) => {
  const { publicar = false, ...datos } = req.body;
  res.status(200).json(await service.actualizar(req.params.id, req.usuario.id, datos, Boolean(publicar)));
};

const guardarFotos = async (req, res) => {
  res.status(200).json(await service.guardarFotos(req.params.id, req.usuario.id, req.body.fotos));
};

const cambiarEstado = async (req, res) => {
  res.status(200).json(await service.cambiarEstado(req.params.id, req.usuario.id, req.body.estado));
};

const eliminar = async (req, res) => {
  const ofertasRechazadas = await service.eliminar(req.params.id, req.usuario.id);
  res.status(200).json({ ofertasRechazadas });
};

const duplicar = async (req, res) => {
  res.status(201).json(await service.duplicar(req.params.id, req.usuario.id));
};

export default { listar, obtener, crear, actualizar, guardarFotos, cambiarEstado, eliminar, duplicar };
