// HU-6 · Acceso a la tabla calificaciones.
import { Calificacion } from '../models/relaciones.js';
import RepositoryBase from './RepositoryBase.js';

class ReputacionRepository extends RepositoryBase {
  constructor() {
    super(Calificacion);
  }

  listar() {
    return Calificacion.findAll({ order: [['creadaEn', 'DESC']] });
  }

  deAcuerdo(acuerdoId, autorId) {
    return Calificacion.findOne({ where: { acuerdoId, autorId } });
  }

  recibidas(destinatarioId) {
    return Calificacion.findAll({ where: { destinatarioId }, order: [['creadaEn', 'DESC']] });
  }
}

export default new ReputacionRepository();
