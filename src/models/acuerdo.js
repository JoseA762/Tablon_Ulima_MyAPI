// HU-5 · Acuerdos de entrega — tabla acuerdos.
import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Acuerdo = sequelize.define('acuerdos', {
  id: { type: DataTypes.STRING(40), primaryKey: true },
  ofertaId: { type: DataTypes.STRING(40), allowNull: true },
  avisoId: { type: DataTypes.STRING(40), allowNull: true },
  vendedorId: { type: DataTypes.STRING(40), allowNull: false },
  compradorId: { type: DataTypes.STRING(40), allowNull: false },
  monto: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  estado: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'por_coordinar' },
  avisoSnapshot: { type: DataTypes.JSONB, allowNull: false },
  propuesta: { type: DataTypes.JSONB, allowNull: true },
  encuentro: { type: DataTypes.JSONB, allowNull: true },
  codigoEntrega: { type: DataTypes.STRING(10), allowNull: true },
  fueAcordado: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
  cancelacion: { type: DataTypes.JSONB, allowNull: true },
  creadoEn: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  coordinarAntesDe: { type: DataTypes.DATE, allowNull: false },
  entregadoEn: { type: DataTypes.DATE, allowNull: true }
});

export default Acuerdo;
