// Arranque local: conecta a PostgreSQL, inicia las tareas programadas y escucha en PORT.
// El esquema se crea con migraciones (npm run db:migrate), no con sequelize.sync().
import app from './app.js';
import sequelize from './src/config/database.js';
import { env } from './src/config/env.js';
import { iniciarTareas } from './src/jobs/vencimientos.js';

async function main() {
  try {
    await sequelize.authenticate();
    console.log('Conectado a PostgreSQL.');
  } catch (error) {
    console.error('No se pudo conectar a PostgreSQL. Revisa las variables de .env:', error.message);
    process.exit(1);
  }
  if (env.cronHabilitado) iniciarTareas();
  app.listen(env.port, () => {
    console.log(`API de Tablón ULima en http://localhost:${env.port}`);
  });
}

main();
