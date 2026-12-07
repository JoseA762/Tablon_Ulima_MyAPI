// HU-5 · Acuerdos de entrega — tabla acuerdo_confirmaciones (una por parte).
import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const AcuerdoConfirmacion = sequelize.define('acuerdo_confirmaciones', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  acuerdoId: { type: DataTypes.STRING(40), allowNull: false },
  rol: { type: DataTypes.STRING(20), allowNull: false }, // 'vendedor' | 'comprador'
  usuarioId: { type: DataTypes.STRING(40), allowNull: false },
  fecha: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW }
}, {
  indexes: [{ unique: true, fields: ['acuerdo_id', 'rol'] }]
});

export default AcuerdoConfirmacion;
