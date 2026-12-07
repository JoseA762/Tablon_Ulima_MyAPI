'use strict';
// 05 · HU-5 Acuerdos de entrega: acuerdo_confirmaciones (una confirmación de entrega por parte).
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('acuerdo_confirmaciones', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      acuerdo_id: {
        type: Sequelize.STRING(40), allowNull: false,
        references: { model: 'acuerdos', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'CASCADE'
      },
      rol: { type: Sequelize.STRING(20), allowNull: false },
      usuario_id: {
        type: Sequelize.STRING(40), allowNull: false,
        references: { model: 'usuarios', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'CASCADE'
      },
      fecha: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') }
    });
    await queryInterface.sequelize.query(
      "ALTER TABLE acuerdo_confirmaciones ADD CONSTRAINT acuerdo_conf_rol_chk CHECK (rol IN ('vendedor','comprador'))"
    );
    await queryInterface.addIndex('acuerdo_confirmaciones', ['acuerdo_id', 'rol'], { unique: true, name: 'acuerdo_conf_acuerdo_rol_uq' });
  },
  async down(queryInterface) {
    await queryInterface.dropTable('acuerdo_confirmaciones');
  }
};
