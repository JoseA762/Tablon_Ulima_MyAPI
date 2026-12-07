// HU-4 · Ofertas — tabla oferta_historial (secuencia de montos y respuestas de la negociación).
import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const OfertaHistorial = sequelize.define('oferta_historial', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  ofertaId: { type: DataTypes.STRING(40), allowNull: false },
  autorId: { type: DataTypes.STRING(40), allowNull: true }, // null = evento del sistema (vencida, rechazo automático)
  tipo: { type: DataTypes.STRING(20), allowNull: false },
  monto: { type: DataTypes.DECIMAL(10, 2), allowNull: true },
  mensaje: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
  fecha: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW }
});

export default OfertaHistorial;
