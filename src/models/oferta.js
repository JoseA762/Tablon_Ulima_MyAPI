// HU-4 · Ofertas — tabla ofertas.
// avisoSnapshot guarda { titulo, precio, minimo } por si el aviso se elimina.
import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Oferta = sequelize.define('ofertas', {
  id: { type: DataTypes.STRING(40), primaryKey: true },
  avisoId: { type: DataTypes.STRING(40), allowNull: true },
  compradorId: { type: DataTypes.STRING(40), allowNull: false },
  vendedorId: { type: DataTypes.STRING(40), allowNull: false },
  avisoSnapshot: { type: DataTypes.JSONB, allowNull: false },
  estado: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'enviada' },
  turno: { type: DataTypes.STRING(20), allowNull: true },
  montoComprador: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  montoVendedor: { type: DataTypes.DECIMAL(10, 2), allowNull: true },
  montoFinal: { type: DataTypes.DECIMAL(10, 2), allowNull: true },
  acuerdoId: { type: DataTypes.STRING(40), allowNull: true },
  creadaEn: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  actualizadaEn: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  venceEn: { type: DataTypes.DATE, allowNull: true }
});

export default Oferta;
