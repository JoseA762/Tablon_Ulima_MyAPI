'use strict';
// 04 · HU-4 Ofertas: ofertas (depende de usuarios y avisos).
// acuerdo_id se crea aquí sin clave foránea; la FK hacia acuerdos se agrega en la migración 05.
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('ofertas', {
      id: { type: Sequelize.STRING(40), primaryKey: true },
      aviso_id: {
        type: Sequelize.STRING(40), allowNull: true,
        references: { model: 'avisos', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'SET NULL'
      },
      comprador_id: {
        type: Sequelize.STRING(40), allowNull: false,
        references: { model: 'usuarios', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'CASCADE'
      },
      vendedor_id: {
        type: Sequelize.STRING(40), allowNull: false,
        references: { model: 'usuarios', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'CASCADE'
      },
      aviso_snapshot: { type: Sequelize.JSONB, allowNull: false },
      estado: { type: Sequelize.STRING(20), allowNull: false, defaultValue: 'enviada' },
      turno: { type: Sequelize.STRING(20), allowNull: true },
      monto_comprador: { type: Sequelize.DECIMAL(10, 2), allowNull: false },
      monto_vendedor: { type: Sequelize.DECIMAL(10, 2), allowNull: true },
      monto_final: { type: Sequelize.DECIMAL(10, 2), allowNull: true },
      acuerdo_id: { type: Sequelize.STRING(40), allowNull: true },
      creada_en: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      actualizada_en: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      vence_en: { type: Sequelize.DATE, allowNull: true }
    });
    await queryInterface.sequelize.query(
      "ALTER TABLE ofertas ADD CONSTRAINT ofertas_estado_chk CHECK (estado IN ('enviada','contraofertada','aceptada','rechazada','vencida','retirada'))"
    );
    await queryInterface.addIndex('ofertas', ['aviso_id']);
    await queryInterface.addIndex('ofertas', ['comprador_id']);
    await queryInterface.addIndex('ofertas', ['vendedor_id']);
  },
  async down(queryInterface) {
    await queryInterface.dropTable('ofertas');
  }
};
