// HU-1 · Cuenta y acceso — tabla usuarios.
import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const SECRETOS_2FA = ['totpSecret', 'totpPendiente', 'totpCodigosRespaldo'];

const Usuario = sequelize.define('usuarios', {
  id: { type: DataTypes.STRING(40), primaryKey: true },
  nombres: { type: DataTypes.STRING(80), allowNull: false },
  apellidos: { type: DataTypes.STRING(80), allowNull: false },
  correo: { type: DataTypes.STRING(120), allowNull: false, unique: true },
  passwordHash: { type: DataTypes.STRING(100), allowNull: false },
  carrera: { type: DataTypes.STRING(60), allowNull: false },
  ciclo: { type: DataTypes.STRING(20), allowNull: false },
  telefono: { type: DataTypes.STRING(20), allowNull: false, defaultValue: '' },
  puntoEncuentroPreferido: { type: DataTypes.STRING(60), allowNull: false, defaultValue: 'Biblioteca' },
  rol: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'USUARIO' },
  bloqueado: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
  verificado: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
  foto: { type: DataTypes.TEXT, allowNull: true },
  tiempoRespuesta: { type: DataTypes.STRING(30), allowNull: false, defaultValue: '—' },
  reputacionPrevia: { type: DataTypes.JSONB, allowNull: false, defaultValue: { total: 0, suma: 0, cerrados: 0, distribucion: [0, 0, 0, 0, 0] } },
  intentosFallidos: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  bloqueadoHasta: { type: DataTypes.DATE, allowNull: true },
  // Verificación en dos pasos: secretos cifrados (AES-256-GCM) y hashes bcrypt; nunca salen en las consultas normales.
  totpSecret: { type: DataTypes.STRING(255), allowNull: true },
  totpPendiente: { type: DataTypes.STRING(255), allowNull: true },
  totpActivo: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
  totpCodigosRespaldo: { type: DataTypes.JSONB, allowNull: false, defaultValue: [] },
  creadoEn: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW }
}, {
  // El hash de la contraseña nunca sale en las consultas normales.
  defaultScope: { attributes: { exclude: ['passwordHash', ...SECRETOS_2FA] } },
  scopes: {
    conPassword: { attributes: { exclude: SECRETOS_2FA } },
    conSecretos2fa: { attributes: { include: ['passwordHash', ...SECRETOS_2FA] } }
  }
});

export default Usuario;
