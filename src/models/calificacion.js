// HU-6 · Reputación — tabla calificaciones (una por acuerdo y por autor).
import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Calificacion = sequelize.define('calificaciones', {
  id: { type: DataTypes.STRING(40), primaryKey: true },
  acuerdoId: { type: DataTypes.STRING(40), allowNull: false },
  autorId: { type: DataTypes.STRING(40), allowNull: false },
  destinatarioId: { type: DataTypes.STRING(40), allowNull: false },
  rolDestinatario: { type: DataTypes.STRING(20), allowNull: false },
  puntaje: { type: DataTypes.INTEGER, allowNull: false },
  destacados: { type: DataTypes.JSONB, allowNull: false, defaultValue: [] },
  comentario: { type: DataTypes.STRING(300), allowNull: false, defaultValue: '' },
  creadaEn: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  editadaEn: { type: DataTypes.DATE, allowNull: true },
  editableHasta: { type: DataTypes.DATE, allowNull: false }
}, {
  indexes: [{ unique: true, fields: ['acuerdo_id', 'autor_id'] }]
});

export default Calificacion;
