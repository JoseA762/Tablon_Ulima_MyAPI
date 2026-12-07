// Configuración de sequelize-cli (migraciones y seeders). Lee las mismas variables que el API.
require('dotenv').config();

const url = process.env.DATABASE_URL || '';
const enNube = Boolean(url) && !/@(localhost|127\.0\.0\.1)/.test(url);
const useSsl = process.env.DB_SSL === 'true' || /sslmode=require/.test(url) || enNube;

const base = {
  dialect: 'postgres',
  dialectOptions: useSsl ? { ssl: { require: true, rejectUnauthorized: false } } : {},
  logging: false,
  seederStorage: 'sequelize' // registra los seeders ejecutados para no repetirlos
};

const conexion = process.env.DATABASE_URL
  ? { ...base, use_env_variable: 'DATABASE_URL' }
  : {
      ...base,
      host: process.env.DB_HOST || 'localhost',
      port: Number(process.env.DB_PORT) || 5432,
      database: process.env.DB_NAME || 'tablon_ulima_db',
      username: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || null
    };

module.exports = { development: conexion, test: conexion, production: conexion };
