'use strict';
// Carga de los datos semilla del CONTRATO (data/seed.json) en la base de datos.
// La usan el seeder de sequelize-cli y el botón «Restablecer datos de demostración» (POST /api/demo/restablecer).
// Fechas relativas: '@-3d' = hace 3 días · '@-3d14:20' = hace 3 días a las 14:20 · '@+1d:date' = mañana (AAAA-MM-DD).
const bcrypt = require('bcryptjs');
const semilla = require('./data/seed.json');

const RELATIVA = /^@([+-]\d+)d(?:(\d{2}):(\d{2}))?(:date)?$/;
const pad = n => String(n).padStart(2, '0');

// Las fechas se calculan en hora de Lima (UTC-5, sin horario de verano) aunque el servidor corra en UTC.
const OFFSET_LIMA = 5;

function hoyLima(ahora = new Date()) {
  const [y, m, d] = ahora.toLocaleDateString('en-CA', { timeZone: 'America/Lima' }).split('-').map(Number);
  return { y, m, d };
}

function resolver(valor, hoy) {
  if (typeof valor === 'string') {
    const m = valor.match(RELATIVA);
    if (!m) return valor;
    const dias = Number(m[1]);
    if (m[4]) {
      const f = new Date(Date.UTC(hoy.y, hoy.m - 1, hoy.d + dias));
      return `${f.getUTCFullYear()}-${pad(f.getUTCMonth() + 1)}-${pad(f.getUTCDate())}`;
    }
    return new Date(Date.UTC(hoy.y, hoy.m - 1, hoy.d + dias, Number(m[2] || 9) + OFFSET_LIMA, Number(m[3] || 0))).toISOString();
  }
  if (Array.isArray(valor)) return valor.map(v => resolver(v, hoy));
  if (valor && typeof valor === 'object') {
    return Object.fromEntries(Object.entries(valor).map(([k, v]) => [k, resolver(v, hoy)]));
  }
  return valor;
}

function datosSemilla(ahora = new Date()) {
  const { _leeme, ...datos } = semilla; // eslint-disable-line no-unused-vars
  return resolver(datos, hoyLima(ahora));
}

const json = v => (v === null || v === undefined ? null : JSON.stringify(v));

// Orden inverso de dependencias
const TABLAS = [
  'calificaciones', 'acuerdo_historial', 'acuerdo_confirmaciones', 'acuerdos',
  'oferta_historial', 'ofertas', 'favoritos', 'aviso_fotos', 'avisos', 'usuarios'
];

async function limpiar(queryInterface, transaction) {
  await queryInterface.sequelize.query(`TRUNCATE TABLE ${TABLAS.join(', ')} RESTART IDENTITY CASCADE`, { transaction });
}

async function sembrar(queryInterface, transaction) {
  const d = datosSemilla();
  const opts = { transaction };

  // 01 · usuarios (contraseñas cifradas con bcrypt)
  await queryInterface.bulkInsert('usuarios', d.usuarios.map(u => ({
    id: u.id,
    nombres: u.nombres,
    apellidos: u.apellidos,
    correo: u.correo.toLowerCase(),
    password_hash: bcrypt.hashSync(u.password, 10),
    carrera: u.carrera,
    ciclo: u.ciclo,
    telefono: u.telefono || '',
    punto_encuentro_preferido: u.puntoEncuentroPreferido || 'Biblioteca',
    rol: u.rol,
    bloqueado: Boolean(u.bloqueado),
    verificado: Boolean(u.verificado),
    foto: u.foto || null,
    tiempo_respuesta: u.tiempoRespuesta || '—',
    reputacion_previa: json(u.reputacionPrevia || { total: 0, suma: 0, cerrados: 0, distribucion: [0, 0, 0, 0, 0] }),
    intentos_fallidos: 0,
    bloqueado_hasta: null,
    totp_activo: false, // nadie tiene verificación en dos pasos en la semilla
    totp_codigos_respaldo: json([]),
    creado_en: u.creadoEn
  })), opts);

  // 02 · avisos y fotografías
  await queryInterface.bulkInsert('avisos', d.avisos.map(a => ({
    id: a.id,
    vendedor_id: a.vendedorId,
    titulo: a.titulo,
    descripcion: a.descripcion || '',
    categoria: a.categoria || '',
    curso: a.curso || null,
    condicion: a.condicion || '',
    precio: a.precio ?? null,
    acepta_ofertas: Boolean(a.aceptaOfertas),
    minimo: a.minimo ?? null,
    estado: a.estado,
    creado_en: a.creadoEn,
    actualizado_en: a.actualizadoEn || a.publicadoEn || a.creadoEn,
    publicado_en: a.publicadoEn || null,
    vendido_en: a.vendidoEn || null
  })), opts);
  const fotos = d.avisos.flatMap(a => (a.fotos || []).map((url, orden) => ({ aviso_id: a.id, orden, url })));
  if (fotos.length) await queryInterface.bulkInsert('aviso_fotos', fotos, opts);

  // 03 · favoritos
  const favoritos = Object.entries(d.favoritos || {}).flatMap(([usuarioId, lista]) => lista.map(f => ({
    usuario_id: usuarioId,
    aviso_id: f.avisoId,
    guardado_en: f.guardadoEn,
    avisado_vendido: Boolean(f.avisadoVendido)
  })));
  if (favoritos.length) await queryInterface.bulkInsert('favoritos', favoritos, opts);

  // 04 · ofertas (acuerdo_id se completa después de crear los acuerdos) e historial
  await queryInterface.bulkInsert('ofertas', d.ofertas.map(o => ({
    id: o.id,
    aviso_id: o.avisoId,
    comprador_id: o.compradorId,
    vendedor_id: o.vendedorId,
    aviso_snapshot: json(o.aviso || { titulo: '', precio: null, minimo: null }),
    estado: o.estado,
    turno: o.turno || null,
    monto_comprador: o.montoComprador,
    monto_vendedor: o.montoVendedor ?? null,
    monto_final: o.montoFinal ?? null,
    acuerdo_id: null,
    creada_en: o.creadaEn,
    actualizada_en: o.actualizadaEn || o.creadaEn,
    vence_en: o.venceEn || null
  })), opts);
  const historialOfertas = d.ofertas.flatMap(o => (o.historial || []).map(h => ({
    oferta_id: o.id,
    autor_id: h.autorId || null,
    tipo: h.tipo,
    monto: h.monto ?? null,
    mensaje: h.mensaje || '',
    fecha: h.fecha
  })));
  if (historialOfertas.length) await queryInterface.bulkInsert('oferta_historial', historialOfertas, opts);

  // 05 · acuerdos, confirmaciones e historial
  await queryInterface.bulkInsert('acuerdos', d.acuerdos.map(a => ({
    id: a.id,
    oferta_id: a.ofertaId || null,
    aviso_id: a.avisoId || null,
    vendedor_id: a.vendedorId,
    comprador_id: a.compradorId,
    monto: a.monto,
    estado: a.estado,
    aviso_snapshot: json(a.aviso || {}),
    propuesta: json(a.propuesta),
    encuentro: json(a.encuentro),
    codigo_entrega: a.codigoEntrega || null,
    fue_acordado: Boolean(a.fueAcordado),
    cancelacion: json(a.cancelacion),
    creado_en: a.creadoEn,
    coordinar_antes_de: a.coordinarAntesDe || a.creadoEn,
    entregado_en: a.entregadoEn || null
  })), opts);
  for (const o of d.ofertas.filter(x => x.acuerdoId)) {
    await queryInterface.bulkUpdate('ofertas', { acuerdo_id: o.acuerdoId }, { id: o.id }, opts);
  }
  const confirmaciones = d.acuerdos.flatMap(a => ['vendedor', 'comprador']
    .filter(rol => a.confirmaciones && a.confirmaciones[rol])
    .map(rol => ({
      acuerdo_id: a.id,
      rol,
      usuario_id: rol === 'vendedor' ? a.vendedorId : a.compradorId,
      fecha: a.confirmaciones[rol]
    })));
  if (confirmaciones.length) await queryInterface.bulkInsert('acuerdo_confirmaciones', confirmaciones, opts);
  const historialAcuerdos = d.acuerdos.flatMap(a => (a.historial || []).map(h => ({
    acuerdo_id: a.id,
    tipo: h.tipo,
    texto: h.texto,
    autor_id: h.autorId || null,
    fecha: h.fecha
  })));
  if (historialAcuerdos.length) await queryInterface.bulkInsert('acuerdo_historial', historialAcuerdos, opts);

  // 06 · calificaciones
  if (d.calificaciones.length) {
    await queryInterface.bulkInsert('calificaciones', d.calificaciones.map(c => ({
      id: c.id,
      acuerdo_id: c.acuerdoId,
      autor_id: c.autorId,
      destinatario_id: c.destinatarioId,
      rol_destinatario: c.rolDestinatario,
      puntaje: c.puntaje,
      destacados: json(c.destacados || []),
      comentario: c.comentario || '',
      creada_en: c.creadaEn,
      editada_en: c.editadaEn || null,
      editable_hasta: c.editableHasta
    })), opts);
  }
}

module.exports = { datosSemilla, sembrar, limpiar };
