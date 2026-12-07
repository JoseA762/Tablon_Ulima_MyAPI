'use strict';
// 01 · HU-1 Verificación en dos pasos (TOTP): secretos cifrados (AES-256-GCM) y hashes bcrypt de los códigos de respaldo.
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('usuarios', 'totp_secret', { type: Sequelize.STRING(255), allowNull: true });
    await queryInterface.addColumn('usuarios', 'totp_pendiente', { type: Sequelize.STRING(255), allowNull: true });
    await queryInterface.addColumn('usuarios', 'totp_activo', { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false });
    await queryInterface.addColumn('usuarios', 'totp_codigos_respaldo', { type: Sequelize.JSONB, allowNull: false, defaultValue: [] });
  },
  async down(queryInterface) {
    await queryInterface.removeColumn('usuarios', 'totp_codigos_respaldo');
    await queryInterface.removeColumn('usuarios', 'totp_activo');
    await queryInterface.removeColumn('usuarios', 'totp_pendiente');
    await queryInterface.removeColumn('usuarios', 'totp_secret');
  }
};
