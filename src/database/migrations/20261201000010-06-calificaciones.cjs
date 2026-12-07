'use strict';
// 06 · HU-6 Reputación: calificaciones (depende de acuerdos y usuarios).
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('calificaciones', {
      id: { type: Sequelize.STRING(40), primaryKey: true },
      acuerdo_id: {
        type: Sequelize.STRING(40), allowNull: false,
        references: { model: 'acuerdos', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'CASCADE'
      },
      autor_id: {
        type: Sequelize.STRING(40), allowNull: false,
        references: { model: 'usuarios', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'CASCADE'
      },
      destinatario_id: {
        type: Sequelize.STRING(40), allowNull: false,
        references: { model: 'usuarios', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'CASCADE'
      },
      rol_destinatario: { type: Sequelize.STRING(20), allowNull: false },
      puntaje: { type: Sequelize.INTEGER, allowNull: false },
      destacados: { type: Sequelize.JSONB, allowNull: false, defaultValue: [] },
      comentario: { type: Sequelize.STRING(300), allowNull: false, defaultValue: '' },
      creada_en: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      editada_en: { type: Sequelize.DATE, allowNull: true },
      editable_hasta: { type: Sequelize.DATE, allowNull: false }
    });
    await queryInterface.sequelize.query(
      'ALTER TABLE calificaciones ADD CONSTRAINT calificaciones_puntaje_chk CHECK (puntaje BETWEEN 1 AND 5)'
    );
    await queryInterface.addIndex('calificaciones', ['acuerdo_id', 'autor_id'], { unique: true, name: 'calificaciones_acuerdo_autor_uq' });
    await queryInterface.addIndex('calificaciones', ['destinatario_id']);
  },
  async down(queryInterface) {
    await queryInterface.dropTable('calificaciones');
  }
};
