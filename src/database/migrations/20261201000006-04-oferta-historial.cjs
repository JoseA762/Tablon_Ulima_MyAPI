'use strict';
// 04 · HU-4 Ofertas: oferta_historial (secuencia de la negociación; depende de ofertas).
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('oferta_historial', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      oferta_id: {
        type: Sequelize.STRING(40), allowNull: false,
        references: { model: 'ofertas', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'CASCADE'
      },
      autor_id: {
        type: Sequelize.STRING(40), allowNull: true,
        references: { model: 'usuarios', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'SET NULL'
      },
      tipo: { type: Sequelize.STRING(20), allowNull: false },
      monto: { type: Sequelize.DECIMAL(10, 2), allowNull: true },
      mensaje: { type: Sequelize.TEXT, allowNull: false, defaultValue: '' },
      fecha: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') }
    });
    await queryInterface.addIndex('oferta_historial', ['oferta_id']);
  },
  async down(queryInterface) {
    await queryInterface.dropTable('oferta_historial');
  }
};
