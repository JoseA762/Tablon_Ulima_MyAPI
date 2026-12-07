// HU-5 · Acceso a las tablas acuerdos, acuerdo_confirmaciones y acuerdo_historial.
import { Op } from 'sequelize';
import { Acuerdo, AcuerdoConfirmacion, AcuerdoHistorial } from '../models/relaciones.js';
import RepositoryBase from './RepositoryBase.js';

const completo = {
  include: [
    { model: AcuerdoConfirmacion, as: 'confirmaciones' },
    { model: AcuerdoHistorial, as: 'historial' }
  ],
  order: [['creadoEn', 'DESC'], [{ model: AcuerdoHistorial, as: 'historial' }, 'fecha', 'ASC'], [{ model: AcuerdoHistorial, as: 'historial' }, 'id', 'ASC']]
};

class AcuerdosRepository extends RepositoryBase {
  constructor() {
    super(Acuerdo);
  }

  deUsuario(userId) {
    return Acuerdo.findAll({ ...completo, where: { [Op.or]: [{ vendedorId: userId }, { compradorId: userId }] } });
  }

  obtenerCompleto(id, opciones = {}) {
    return Acuerdo.findOne({ ...completo, ...opciones, where: { id } });
  }

  obtenerParaActualizar(id, transaction) {
    return Acuerdo.findOne({ where: { id }, transaction, lock: transaction.LOCK.UPDATE });
  }

  existe(id, opciones = {}) {
    return Acuerdo.count({ ...opciones, where: { id } });
  }

  // Partes y estado de los acuerdos cerrados (para la reputación y los contactos).
  partes(where = {}) {
    return Acuerdo.findAll({ attributes: ['id', 'vendedorId', 'compradorId', 'estado', 'fueAcordado'], where });
  }

  confirmaciones(acuerdoId, opciones = {}) {
    return AcuerdoConfirmacion.findAll({ ...opciones, where: { acuerdoId } });
  }

  agregarConfirmacion(datos, opciones = {}) {
    return AcuerdoConfirmacion.create(datos, opciones);
  }

  borrarConfirmaciones(acuerdoId, opciones = {}) {
    return AcuerdoConfirmacion.destroy({ ...opciones, where: { acuerdoId } });
  }

  agregarHistorial(acuerdoId, evento, opciones = {}) {
    return AcuerdoHistorial.create({ acuerdoId, ...evento }, opciones);
  }
}

export default new AcuerdosRepository();
