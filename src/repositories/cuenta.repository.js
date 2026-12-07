// HU-1 · Acceso a la tabla usuarios (solo este módulo la consulta y la modifica).
import { Usuario } from '../models/relaciones.js';
import RepositoryBase from './RepositoryBase.js';

class CuentaRepository extends RepositoryBase {
  constructor() {
    super(Usuario);
  }

  // Incluye password_hash: solo para iniciar sesión o cambiar la contraseña.
  findByCorreoConPassword(correo) {
    return Usuario.scope('conPassword').findOne({ where: { correo: correo.toLowerCase() } });
  }

  findByIdConPassword(id) {
    return Usuario.scope('conPassword').findOne({ where: { id } });
  }

  // Incluye password_hash y los secretos 2FA: solo para el segundo paso y para activar/desactivar la verificación.
  findByIdConSecretos(id) {
    return Usuario.scope('conSecretos2fa').findOne({ where: { id } });
  }

  findByCorreo(correo) {
    return Usuario.findOne({ where: { correo: correo.toLowerCase() } });
  }

  listar() {
    return Usuario.findAll({ order: [['creadoEn', 'ASC']] });
  }
}

export default new CuentaRepository();
