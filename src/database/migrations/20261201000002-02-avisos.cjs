'use strict';
// 02 · HU-2 Publicaciones: avisos (depende de usuarios).
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('avisos', {
      id: { type: Sequelize.STRING(40), primaryKey: true },
      vendedor_id: {
        type: Sequelize.STRING(40), allowNull: false,
        references: { model: 'usuarios', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'CASCADE'
      },
      titulo: { type: Sequelize.STRING(80), allowNull: false },
      descripcion: { type: Sequelize.TEXT, allowNull: false, defaultValue: '' },
      categoria: { type: Sequelize.STRING(60), allowNull: false, defaultValue: '' },
      curso: { type: Sequelize.STRING(60), allowNull: true },
      condicion: { type: Sequelize.STRING(40), allowNull: false, defaultValue: '' },
      precio: { type: Sequelize.DECIMAL(10, 2), allowNull: true },
      acepta_ofertas: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
      minimo: { type: Sequelize.DECIMAL(10, 2), allowNull: true },
      estado: { type: Sequelize.STRING(20), allowNull: false, defaultValue: 'borrador' },
      creado_en: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      actualizado_en: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      publicado_en: { type: Sequelize.DATE, allowNull: true },
      vendido_en: { type: Sequelize.DATE, allowNull: true }
    });
    await queryInterface.sequelize.query(
      "ALTER TABLE avisos ADD CONSTRAINT avisos_estado_chk CHECK (estado IN ('borrador','publicado','pausado','reservado','vendido'))"
    );
    await queryInterface.addIndex('avisos', ['vendedor_id']);
    await queryInterface.addIndex('avisos', ['estado']);
  },
  async down(queryInterface) {
    await queryInterface.dropTable('avisos');
  }
};
