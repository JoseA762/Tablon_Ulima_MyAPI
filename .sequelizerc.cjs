// Rutas que usa sequelize-cli (migraciones y seeders en CommonJS: .cjs).
const path = require('path');

module.exports = {
  config: path.resolve('src', 'config', 'sequelize-cli.cjs'),
  'migrations-path': path.resolve('src', 'database', 'migrations'),
  'seeders-path': path.resolve('src', 'database', 'seeders'),
  'models-path': path.resolve('src', 'models')
};
