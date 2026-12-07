// Núcleo · Controlador de salud, demo y tareas.
import * as service from '../services/sistema.service.js';

const salud = async (req, res) => {
  const r = await service.salud();
  res.status(r.ok ? 200 : 503).json(r);
};

const restablecerDemo = async (req, res) => {
  await service.restablecerDemo();
  res.status(204).end();
};

const vencerOfertas = async (req, res) => {
  res.status(200).json(await service.ejecutarVencimientos(req.headers.authorization));
};

export default { salud, restablecerDemo, vencerOfertas };
