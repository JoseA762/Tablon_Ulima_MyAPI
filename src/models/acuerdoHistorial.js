// HU-5 · Acuerdos de entrega — tabla acuerdo_historial (trazabilidad de cambios).
import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const AcuerdoHistorial = sequelize.define('acuerdo_historial', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  acuerdoId: { type: DataTypes.STRING(40), allowNull: false },
  tipo: { type: DataTypes.STRING(20), allowNull: false },
  texto: { type: DataTypes.TEXT, allowNull: false },
  autorId: { type: DataTypes.STRING(40), allowNull: true },
  fecha: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW }
});

export default AcuerdoHistorial;
