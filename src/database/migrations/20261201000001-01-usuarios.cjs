'use strict';
// 01 · HU-1 Cuenta y acceso: usuarios (contraseña cifrada con bcrypt en password_hash).
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('usuarios', {
      id: { type: Sequelize.STRING(40), primaryKey: true },
      nombres: { type: Sequelize.STRING(80), allowNull: false },
      apellidos: { type: Sequelize.STRING(80), allowNull: false },
      correo: { type: Sequelize.STRING(120), allowNull: false, unique: true },
      password_hash: { type: Sequelize.STRING(100), allowNull: false },
      carrera: { type: Sequelize.STRING(60), allowNull: false },
      ciclo: { type: Sequelize.STRING(20), allowNull: false },
      telefono: { type: Sequelize.STRING(20), allowNull: false, defaultValue: '' },
      punto_encuentro_preferido: { type: Sequelize.STRING(60), allowNull: false, defaultValue: 'Biblioteca' },
      rol: { type: Sequelize.STRING(20), allowNull: false, defaultValue: 'USUARIO' },
      bloqueado: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
      verificado: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
      foto: { type: Sequelize.TEXT, allowNull: true },
      tiempo_respuesta: { type: Sequelize.STRING(30), allowNull: false, defaultValue: '—' },
      reputacion_previa: { type: Sequelize.JSONB, allowNull: false, defaultValue: { total: 0, suma: 0, cerrados: 0, distribucion: [0, 0, 0, 0, 0] } },
      intentos_fallidos: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      bloqueado_hasta: { type: Sequelize.DATE, allowNull: true },
      creado_en: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') }
    });
    await queryInterface.sequelize.query(
      "ALTER TABLE usuarios ADD CONSTRAINT usuarios_rol_chk CHECK (rol IN ('USUARIO','ADMINISTRADOR'))"
    );
  },
  async down(queryInterface) {
    await queryInterface.dropTable('usuarios');
  }
};
