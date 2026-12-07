'use strict';
// Seeder: carga seed.json (usuarios, avisos, favoritos, ofertas, acuerdos y calificaciones)
// en orden de dependencias y con las contraseñas cifradas con bcrypt.
const { sembrar, limpiar } = require('../semilla.cjs');

module.exports = {
  async up(queryInterface) {
    await queryInterface.sequelize.transaction(async transaction => {
      await limpiar(queryInterface, transaction);
      await sembrar(queryInterface, transaction);
    });
  },
  async down(queryInterface) {
    await queryInterface.sequelize.transaction(t => limpiar(queryInterface, t));
  }
};
