// HU-2 · Publicaciones — tabla avisos.
import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Aviso = sequelize.define('avisos', {
  id: { type: DataTypes.STRING(40), primaryKey: true },
  vendedorId: { type: DataTypes.STRING(40), allowNull: false },
  titulo: { type: DataTypes.STRING(80), allowNull: false },
  descripcion: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
  categoria: { type: DataTypes.STRING(60), allowNull: false, defaultValue: '' },
  curso: { type: DataTypes.STRING(60), allowNull: true },
  condicion: { type: DataTypes.STRING(40), allowNull: false, defaultValue: '' },
  precio: { type: DataTypes.DECIMAL(10, 2), allowNull: true },
  aceptaOfertas: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
  minimo: { type: DataTypes.DECIMAL(10, 2), allowNull: true },
  estado: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'borrador' },
  creadoEn: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  actualizadoEn: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  publicadoEn: { type: DataTypes.DATE, allowNull: true },
  vendidoEn: { type: DataTypes.DATE, allowNull: true }
});

export default Aviso;
