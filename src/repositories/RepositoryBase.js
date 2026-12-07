// Repositorio base (patrón de clase, a partir del RepositoryBase.js de my-api).
// Cada módulo crea su repositorio con su modelo y agrega las consultas propias de su historia.
// Los errores de la base de datos no se ocultan: suben al manejador de errores (500 o 409).
// «opciones» permite pasar { transaction } cuando la operación es parte de una transacción.
class RepositoryBase {
  constructor(model) {
    this.model = model;
  }

  async findAll(opciones = {}) {
    return this.model.findAll(opciones);
  }

  async findOne(id, opciones = {}) {
    return this.model.findOne({ ...opciones, where: { id } });
  }

  async create(entity, opciones = {}) {
    return this.model.create(entity, opciones);
  }

  // Devuelve el número de filas actualizadas.
  async update(entity, id, opciones = {}) {
    const [filas] = await this.model.update(entity, { ...opciones, where: { id } });
    return filas;
  }

  // Devuelve el número de filas eliminadas.
  async remove(id, opciones = {}) {
    return this.model.destroy({ ...opciones, where: { id } });
  }

  async removeWhere(where, opciones = {}) {
    return this.model.destroy({ ...opciones, where });
  }
}

export default RepositoryBase;
