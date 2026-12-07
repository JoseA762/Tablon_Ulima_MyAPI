// HU-1 · Controlador: recibe la solicitud, llama al servicio y responde con el código HTTP correcto.
import * as service from '../services/cuenta.service.js';

const registrar = async (req, res) => {
  res.status(201).json(await service.registrar(req.body));
};

const login = async (req, res) => {
  res.status(200).json(await service.login(req.body.correo, req.body.password));
};

const login2fa = async (req, res) => {
  res.status(200).json(await service.login2fa(req.body.desafio, req.body.codigo));
};

const configurar2fa = async (req, res) => {
  res.status(200).json(await service.configurar2fa(req.usuario.id));
};

const activar2fa = async (req, res) => {
  res.status(200).json(await service.activar2fa(req.usuario.id, req.body.codigo));
};

const desactivar2fa = async (req, res) => {
  await service.desactivar2fa(req.usuario.id, req.body.password, req.body.codigo);
  res.status(204).end();
};

const recuperar = async (req, res) => {
  await service.recuperar(req.body.correo, req.body.password);
  res.status(204).end();
};

const verificarCorreo = async (req, res) => {
  await service.verificarCorreo(req.body.correo);
  res.status(204).end();
};

const miCuenta = async (req, res) => {
  res.status(200).json(await service.miCuenta(req.usuario.id));
};

const actualizarPerfil = async (req, res) => {
  res.status(200).json(await service.actualizarPerfil(req.usuario.id, req.body));
};

const cambiarPassword = async (req, res) => {
  await service.cambiarPassword(req.usuario.id, req.body.actual, req.body.nueva);
  res.status(204).end();
};

const listar = async (req, res) => {
  res.status(200).json(await service.listarPublicos(req.usuario?.id || null));
};

const obtener = async (req, res) => {
  res.status(200).json(await service.perfilPublico(req.params.id, req.usuario?.id || null));
};

export default { registrar, login, login2fa, configurar2fa, activar2fa, desactivar2fa, recuperar, verificarCorreo, miCuenta, actualizarPerfil, cambiarPassword, listar, obtener };
