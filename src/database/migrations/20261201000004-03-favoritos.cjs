'use strict';
// 03 · HU-3 Catálogo y búsqueda: favoritos (depende de usuarios y avisos).
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('favoritos', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      usuario_id: {
        type: Sequelize.STRING(40), allowNull: false,
        references: { model: 'usuarios', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'CASCADE'
      },
      aviso_id: {
        type: Sequelize.STRING(40), allowNull: false,
        references: { model: 'avisos', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'CASCADE'
      },
      guardado_en: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      avisado_vendido: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false }
    });
    await queryInterface.addIndex('favoritos', ['usuario_id', 'aviso_id'], { unique: true, name: 'favoritos_usuario_aviso_uq' });
  },
  async down(queryInterface) {
    await queryInterface.dropTable('favoritos');
  }
};
