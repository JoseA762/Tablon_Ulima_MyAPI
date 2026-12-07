// HU-2 · Acceso a las tablas avisos y aviso_fotos.
import { Op } from 'sequelize';
import { Aviso, AvisoFoto } from '../models/relaciones.js';
import RepositoryBase from './RepositoryBase.js';

const conFotos = { include: [{ model: AvisoFoto, as: 'fotos' }], order: [['creadoEn', 'DESC'], [{ model: AvisoFoto, as: 'fotos' }, 'orden', 'ASC']] };

class PublicacionesRepository extends RepositoryBase {
  constructor() {
    super(Aviso);
  }

  // Todos los avisos que no son borradores, más los borradores propios.
  listarVisibles(viewerId) {
    const where = viewerId
      ? { [Op.or]: [{ estado: { [Op.ne]: 'borrador' } }, { vendedorId: viewerId }] }
      : { estado: { [Op.ne]: 'borrador' } };
    return Aviso.findAll({ ...conFotos, where });
  }

  obtenerConFotos(id, opciones = {}) {
    return Aviso.findOne({ ...opciones, where: { id }, include: [{ model: AvisoFoto, as: 'fotos' }], order: [[{ model: AvisoFoto, as: 'fotos' }, 'orden', 'ASC']] });
  }

  async reemplazarFotos(avisoId, urls, opciones = {}) {
    await AvisoFoto.destroy({ ...opciones, where: { avisoId } });
    if (urls.length) await AvisoFoto.bulkCreate(urls.map((url, orden) => ({ avisoId, orden, url })), opciones);
  }
}

export default new PublicacionesRepository();
