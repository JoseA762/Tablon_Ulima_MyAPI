// HU-3 · Catálogo y búsqueda — tabla favoritos (un aviso por usuario una sola vez).
import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Favorito = sequelize.define('favoritos', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  usuarioId: { type: DataTypes.STRING(40), allowNull: false },
  avisoId: { type: DataTypes.STRING(40), allowNull: false },
  guardadoEn: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  avisadoVendido: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false }
}, {
  indexes: [{ unique: true, fields: ['usuario_id', 'aviso_id'] }]
});

export default Favorito;
