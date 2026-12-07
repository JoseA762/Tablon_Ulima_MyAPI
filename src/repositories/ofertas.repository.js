// HU-4 · Acceso a las tablas ofertas y oferta_historial.
import { Op } from 'sequelize';
import { Oferta, OfertaHistorial } from '../models/relaciones.js';
import RepositoryBase from './RepositoryBase.js';
import { OFERTAS_ACTIVAS } from '../utils/constantes.js';

const conHistorial = {
  include: [{ model: OfertaHistorial, as: 'historial' }],
  order: [['creadaEn', 'DESC'], [{ model: OfertaHistorial, as: 'historial' }, 'fecha', 'ASC'], [{ model: OfertaHistorial, as: 'historial' }, 'id', 'ASC']]
};

class OfertasRepository extends RepositoryBase {
  constructor() {
    super(Oferta);
  }

  // Ofertas en las que participa el usuario (como comprador o como vendedor).
  deUsuario(userId) {
    return Oferta.findAll({ ...conHistorial, where: { [Op.or]: [{ compradorId: userId }, { vendedorId: userId }] } });
  }

  obtenerConHistorial(id, opciones = {}) {
    return Oferta.findOne({ ...conHistorial, ...opciones, where: { id } });
  }

  // Bloquea la fila durante la transacción para evitar dos aceptaciones simultáneas.
  obtenerParaActualizar(id, transaction) {
    return Oferta.findOne({ where: { id }, transaction, lock: transaction.LOCK.UPDATE });
  }

  activasDeAviso(avisoId, opciones = {}) {
    return Oferta.findAll({ ...opciones, where: { avisoId, estado: { [Op.in]: OFERTAS_ACTIVAS } } });
  }

  activaDe(avisoId, compradorId, opciones = {}) {
    return Oferta.findOne({ ...opciones, where: { avisoId, compradorId, estado: { [Op.in]: OFERTAS_ACTIVAS } } });
  }

  vencidasSinMarcar(ahora, opciones = {}) {
    return Oferta.findAll({ ...opciones, where: { estado: { [Op.in]: OFERTAS_ACTIVAS }, venceEn: { [Op.lt]: ahora } } });
  }

  agregarHistorial(ofertaId, evento, opciones = {}) {
    return OfertaHistorial.create({ ofertaId, ...evento }, opciones);
  }

  vendedorRespondio(oferta, opciones = {}) {
    return OfertaHistorial.count({ ...opciones, where: { ofertaId: oferta.id, autorId: oferta.vendedorId } });
  }
}

export default new OfertasRepository();
