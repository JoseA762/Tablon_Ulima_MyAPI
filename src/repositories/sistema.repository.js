// Núcleo · Operaciones de mantenimiento sobre la base de datos (salud y datos de demostración).
import sequelize from '../config/database.js';
import semilla from '../database/semilla.cjs';

export async function probarConexion() {
  await sequelize.authenticate();
}

// Vacía las tablas y vuelve a cargar seed.json (mismo código que el seeder de sequelize-cli).
export async function recargarSemilla() {
  const qi = sequelize.getQueryInterface();
  await sequelize.transaction(async transaction => {
    await semilla.limpiar(qi, transaction);
    await semilla.sembrar(qi, transaction);
  });
}
