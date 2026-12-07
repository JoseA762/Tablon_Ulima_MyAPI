'use strict';
// 05 · HU-5 Acuerdos de entrega: acuerdos (depende de ofertas, avisos y usuarios)
// y la clave foránea ofertas.acuerdo_id → acuerdos.id.
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('acuerdos', {
      id: { type: Sequelize.STRING(40), primaryKey: true },
      oferta_id: {
        type: Sequelize.STRING(40), allowNull: true,
        references: { model: 'ofertas', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'SET NULL'
      },
      aviso_id: {
        type: Sequelize.STRING(40), allowNull: true,
        references: { model: 'avisos', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'SET NULL'
      },
      vendedor_id: {
        type: Sequelize.STRING(40), allowNull: false,
        references: { model: 'usuarios', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'CASCADE'
      },
      comprador_id: {
        type: Sequelize.STRING(40), allowNull: false,
        references: { model: 'usuarios', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'CASCADE'
      },
      monto: { type: Sequelize.DECIMAL(10, 2), allowNull: false },
      estado: { type: Sequelize.STRING(20), allowNull: false, defaultValue: 'por_coordinar' },
      aviso_snapshot: { type: Sequelize.JSONB, allowNull: false },
      propuesta: { type: Sequelize.JSONB, allowNull: true },
      encuentro: { type: Sequelize.JSONB, allowNull: true },
      codigo_entrega: { type: Sequelize.STRING(10), allowNull: true },
      fue_acordado: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
      cancelacion: { type: Sequelize.JSONB, allowNull: true },
      creado_en: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      coordinar_antes_de: { type: Sequelize.DATE, allowNull: false },
      entregado_en: { type: Sequelize.DATE, allowNull: true }
    });
    await queryInterface.sequelize.query(
      "ALTER TABLE acuerdos ADD CONSTRAINT acuerdos_estado_chk CHECK (estado IN ('por_coordinar','propuesta','acordado','entregado','cancelado'))"
    );
    await queryInterface.addIndex('acuerdos', ['vendedor_id']);
    await queryInterface.addIndex('acuerdos', ['comprador_id']);
    await queryInterface.addConstraint('ofertas', {
      fields: ['acuerdo_id'],
      type: 'foreign key',
      name: 'ofertas_acuerdo_id_fkey',
      references: { table: 'acuerdos', field: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL'
    });
  },
  async down(queryInterface) {
    await queryInterface.removeConstraint('ofertas', 'ofertas_acuerdo_id_fkey');
    await queryInterface.dropTable('acuerdos');
  }
};
