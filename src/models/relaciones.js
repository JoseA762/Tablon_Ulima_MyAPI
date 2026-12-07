// Modelos y asociaciones (equivale a relaciones.js de my-api); app.js la importa para registrar las asociaciones.
// Las asociaciones describen el esquema; cada módulo solo consulta y modifica las tablas de su historia.
import sequelize from '../config/database.js';
import Usuario from './usuario.js';
import Aviso from './aviso.js';
import AvisoFoto from './avisoFoto.js';
import Favorito from './favorito.js';
import Oferta from './oferta.js';
import OfertaHistorial from './ofertaHistorial.js';
import Acuerdo from './acuerdo.js';
import AcuerdoConfirmacion from './acuerdoConfirmacion.js';
import AcuerdoHistorial from './acuerdoHistorial.js';
import Calificacion from './calificacion.js';

// HU-1 ↔ HU-2
Usuario.hasMany(Aviso, { foreignKey: 'vendedorId', as: 'avisos' });
Aviso.belongsTo(Usuario, { foreignKey: 'vendedorId', as: 'vendedor' });

// HU-2
Aviso.hasMany(AvisoFoto, { foreignKey: 'avisoId', as: 'fotos', onDelete: 'CASCADE' });
AvisoFoto.belongsTo(Aviso, { foreignKey: 'avisoId', as: 'aviso' });

// HU-3
Usuario.hasMany(Favorito, { foreignKey: 'usuarioId', as: 'favoritos' });
Favorito.belongsTo(Usuario, { foreignKey: 'usuarioId', as: 'usuario' });
Aviso.hasMany(Favorito, { foreignKey: 'avisoId', as: 'favoritos', onDelete: 'CASCADE' });
Favorito.belongsTo(Aviso, { foreignKey: 'avisoId', as: 'aviso' });

// HU-4
Aviso.hasMany(Oferta, { foreignKey: 'avisoId', as: 'ofertas' });
Oferta.belongsTo(Aviso, { foreignKey: 'avisoId', as: 'avisoRef' });
Usuario.hasMany(Oferta, { foreignKey: 'compradorId', as: 'ofertasEnviadas' });
Usuario.hasMany(Oferta, { foreignKey: 'vendedorId', as: 'ofertasRecibidas' });
Oferta.belongsTo(Usuario, { foreignKey: 'compradorId', as: 'comprador' });
Oferta.belongsTo(Usuario, { foreignKey: 'vendedorId', as: 'vendedor' });
Oferta.hasMany(OfertaHistorial, { foreignKey: 'ofertaId', as: 'historial', onDelete: 'CASCADE' });
OfertaHistorial.belongsTo(Oferta, { foreignKey: 'ofertaId', as: 'oferta' });

// HU-5
Oferta.hasOne(Acuerdo, { foreignKey: 'ofertaId', as: 'acuerdoGenerado' });
Acuerdo.belongsTo(Oferta, { foreignKey: 'ofertaId', as: 'oferta' });
Oferta.belongsTo(Acuerdo, { foreignKey: 'acuerdoId', as: 'acuerdo', constraints: false });
Aviso.hasMany(Acuerdo, { foreignKey: 'avisoId', as: 'acuerdos' });
Acuerdo.belongsTo(Aviso, { foreignKey: 'avisoId', as: 'avisoRef' });
Acuerdo.belongsTo(Usuario, { foreignKey: 'vendedorId', as: 'vendedor' });
Acuerdo.belongsTo(Usuario, { foreignKey: 'compradorId', as: 'comprador' });
Acuerdo.hasMany(AcuerdoConfirmacion, { foreignKey: 'acuerdoId', as: 'confirmaciones', onDelete: 'CASCADE' });
AcuerdoConfirmacion.belongsTo(Acuerdo, { foreignKey: 'acuerdoId', as: 'acuerdo' });
Acuerdo.hasMany(AcuerdoHistorial, { foreignKey: 'acuerdoId', as: 'historial', onDelete: 'CASCADE' });
AcuerdoHistorial.belongsTo(Acuerdo, { foreignKey: 'acuerdoId', as: 'acuerdo' });

// HU-6
Acuerdo.hasMany(Calificacion, { foreignKey: 'acuerdoId', as: 'calificaciones' });
Calificacion.belongsTo(Acuerdo, { foreignKey: 'acuerdoId', as: 'acuerdo' });
Calificacion.belongsTo(Usuario, { foreignKey: 'autorId', as: 'autor' });
Calificacion.belongsTo(Usuario, { foreignKey: 'destinatarioId', as: 'destinatario' });
Usuario.hasMany(Calificacion, { foreignKey: 'destinatarioId', as: 'calificacionesRecibidas' });

export {
  sequelize, Usuario, Aviso, AvisoFoto, Favorito, Oferta, OfertaHistorial,
  Acuerdo, AcuerdoConfirmacion, AcuerdoHistorial, Calificacion
};
