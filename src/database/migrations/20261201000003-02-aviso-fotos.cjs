'use strict';
// 02 · HU-2 Publicaciones: aviso_fotos (depende de avisos; se borran con el aviso).
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('aviso_fotos', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      aviso_id: {
        type: Sequelize.STRING(40), allowNull: false,
        references: { model: 'avisos', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'CASCADE'
      },
      orden: { type: Sequelize.INTEGER, allowNull: false },
      url: { type: Sequelize.TEXT, allowNull: false }
    });
    await queryInterface.addIndex('aviso_fotos', ['aviso_id', 'orden']);
  },
  async down(queryInterface) {
    await queryInterface.dropTable('aviso_fotos');
  }
};
