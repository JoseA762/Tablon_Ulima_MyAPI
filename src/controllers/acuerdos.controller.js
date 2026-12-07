// HU-5 · Controlador de acuerdos de entrega.
import * as service from '../services/acuerdos.service.js';

const listar = async (req, res) => {
  res.status(200).json(await service.deUsuario(req.usuario.id));
};

const obtener = async (req, res) => {
  res.status(200).json(await service.obtenerParaUsuario(req.params.id, req.usuario.id));
};

const proponer = async (req, res) => {
  const { lugar, fecha, franja, mensaje } = req.body;
  res.status(200).json(await service.proponer(req.params.id, req.usuario.id, { lugar, fecha, franja, mensaje }));
};

const aceptarPropuesta = async (req, res) => {
  res.status(200).json(await service.aceptarPropuesta(req.params.id, req.usuario.id));
};

// 201: el comprador cierra el acuerdo con el código de entrega.
const confirmarEntrega = async (req, res) => {
  res.status(201).json(await service.confirmarEntrega(req.params.id, req.usuario.id, req.body.codigo));
};

const cancelar = async (req, res) => {
  res.status(200).json(await service.cancelar(req.params.id, req.usuario.id, req.body.motivo, req.body.comentario));
};

export default { listar, obtener, proponer, aceptarPropuesta, confirmarEntrega, cancelar };
