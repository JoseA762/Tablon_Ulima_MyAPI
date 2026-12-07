// Conexión a PostgreSQL con Sequelize (basado en databaseOfertas.js de my-api).
// En la nube se usa DATABASE_URL; en local, las variables DB_*.
import Sequelize from 'sequelize';
import pg from 'pg';
import './env.js';

// En la nube (DATABASE_URL que no apunta a localhost) el SSL es obligatorio y el pool es pequeño:
// cada instancia serverless abre su propio pool y Neon limita las conexiones.
const url = process.env.DATABASE_URL || '';
const enNube = Boolean(url) && !/@(localhost|127\.0\.0\.1)/.test(url);
const useSsl = process.env.DB_SSL === 'true' || /sslmode=require/.test(url) || enNube;
const dialectOptions = useSsl ? { ssl: { require: true, rejectUnauthorized: false } } : {};

const opciones = {
  dialect: 'postgres',
  dialectModule: pg, // necesario para que Vercel incluya el driver
  dialectOptions,
  logging: false,
  define: { underscored: true, timestamps: false, freezeTableName: true },
  pool: { max: enNube ? 2 : 5, min: 0, idle: 10000, acquire: 30000 }
};

const sequelize = process.env.DATABASE_URL
  ? new Sequelize(process.env.DATABASE_URL, opciones)
  : new Sequelize(
      process.env.DB_NAME || 'tablon_ulima_db',
      process.env.DB_USER || 'postgres',
      process.env.DB_PASSWORD || '',
      { ...opciones, host: process.env.DB_HOST || 'localhost', port: Number(process.env.DB_PORT) || 5432 }
    );

export default sequelize;
