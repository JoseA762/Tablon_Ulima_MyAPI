// HU-3 · Acceso a la tabla favoritos.
import { Op } from 'sequelize';
import { Favorito } from '../models/relaciones.js';
import RepositoryBase from './RepositoryBase.js';

class CatalogoRepository extends RepositoryBase {
  constructor() {
    super(Favorito);
  }

  deUsuario(usuarioId) {
    return Favorito.findAll({ where: { usuarioId }, order: [['guardadoEn', 'DESC']] });
  }

  buscar(usuarioId, avisoId) {
    return Favorito.findOne({ where: { usuarioId, avisoId } });
  }

  marcarAvisados(usuarioId, avisoIds) {
    return Favorito.update({ avisadoVendido: true }, { where: { usuarioId, avisoId: { [Op.in]: avisoIds } } });
  }
}

export default new CatalogoRepository();
