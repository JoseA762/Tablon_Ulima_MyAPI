// HU-2 · Publicaciones — tabla aviso_fotos (la de orden 0 es la portada).
// url: 'img:<archivo>' (fotos de ejemplo del frontend) o data URL de una foto subida.
import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const AvisoFoto = sequelize.define('aviso_fotos', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  avisoId: { type: DataTypes.STRING(40), allowNull: false },
  orden: { type: DataTypes.INTEGER, allowNull: false },
  url: { type: DataTypes.TEXT, allowNull: false }
});

export default AvisoFoto;
