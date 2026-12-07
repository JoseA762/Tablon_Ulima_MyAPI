'use strict';
// 05 · HU-5 Acuerdos de entrega: acuerdo_historial (trazabilidad).
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('acuerdo_historial', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      acuerdo_id: {
        type: Sequelize.STRING(40), allowNull: false,
        references: { model: 'acuerdos', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'CASCADE'
      },
      tipo: { type: Sequelize.STRING(20), allowNull: false },
      texto: { type: Sequelize.TEXT, allowNull: false },
      autor_id: {
        type: Sequelize.STRING(40), allowNull: true,
        references: { model: 'usuarios', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'SET NULL'
      },
      fecha: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') }
    });
    await queryInterface.addIndex('acuerdo_historial', ['acuerdo_id']);
  },
  async down(queryInterface) {
    await queryInterface.dropTable('acuerdo_historial');
  }
};
