// HU-4 · Controlador de ofertas.
import * as service from '../services/ofertas.service.js';

const listar = async (req, res) => {
  res.status(200).json(await service.deUsuario(req.usuario.id));
};

const obtener = async (req, res) => {
  res.status(200).json(await service.obtener(req.params.id, req.usuario.id));
};

const crear = async (req, res) => {
  const { avisoId, monto, mensaje } = req.body;
  res.status(201).json(await service.crear({ avisoId, compradorId: req.usuario.id, monto, mensaje }));
};

const contraofertar = async (req, res) => {
  res.status(200).json(await service.contraofertar(req.params.id, req.usuario.id, req.body.monto, req.body.mensaje));
};

const retirar = async (req, res) => {
  res.status(200).json(await service.retirar(req.params.id, req.usuario.id));
};

const rechazar = async (req, res) => {
  res.status(200).json(await service.rechazar(req.params.id, req.usuario.id, req.body.mensaje));
};

// 201: aceptar crea el acuerdo de entrega.
const aceptar = async (req, res) => {
  res.status(201).json(await service.aceptar(req.params.id, req.usuario.id));
};

export default { listar, obtener, crear, contraofertar, retirar, rechazar, aceptar };
