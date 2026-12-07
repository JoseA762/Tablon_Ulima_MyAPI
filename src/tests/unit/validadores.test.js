// Pruebas de las validaciones del servidor (se ejecutan con: npm test). No requieren base de datos.
import test from 'node:test';
import assert from 'node:assert/strict';
import { validarRegistro, validarPerfil, validarCambioPassword } from '../../validators/cuenta.validators.js';
import { validarAviso, validarCuerpoAviso, validarFotos } from '../../validators/publicaciones.validators.js';
import { validarNuevaOferta } from '../../validators/ofertas.validators.js';
import { validarPropuesta, validarCancelacion } from '../../validators/acuerdos.validators.js';
import { validarCalificacion } from '../../validators/reputacion.validators.js';
import { isoDia, sumarDias } from '../../utils/formato.js';

const avisoValido = {
  titulo: 'Cálculo de una variable — Stewart, 8.ª ed.',
  descripcion: 'Usado un ciclo, tapa firme y sin hojas sueltas.',
  categoria: 'Libros de texto', condicion: 'Muy buen estado',
  precio: 95, aceptaOfertas: true, minimo: 70, fotos: ['img:aviso1']
};

test('HU-1 · registro: correo institucional, contraseña segura, carrera y ciclo', () => {
  assert.deepEqual(validarRegistro({ nombres: 'Rosa María', apellidos: 'Quispe Ríos', correo: '20201234@aloe.ulima.edu.pe', password: 'Rosa1234', carrera: 'Administración', ciclo: 'Cuarto' }), {});
  const e = validarRegistro({ nombres: 'R0sa', apellidos: '', correo: 'rosa@gmail.com', password: 'corta', carrera: 'X', ciclo: 'Y' });
  assert.deepEqual(Object.keys(e).sort(), ['apellidos', 'carrera', 'ciclo', 'correo', 'nombres', 'password']);
});

test('HU-1 · perfil: no permite cambiar correo ni rol; teléfono de 9 dígitos', () => {
  assert.ok(validarPerfil({ rol: 'ADMINISTRADOR' }).rol);
  assert.ok(validarPerfil({ correo: 'x@aloe.ulima.edu.pe' }).correo);
  assert.ok(validarPerfil({ telefono: '12345' }).telefono);
  assert.deepEqual(validarPerfil({ telefono: '987 654 321', puntoEncuentroPreferido: 'Biblioteca' }), {});
  assert.ok(validarCambioPassword({ actual: 'x', nueva: 'sinmayus1' }).nueva);
});

test('HU-2 · aviso: reglas para publicar', () => {
  assert.deepEqual(validarAviso(avisoValido), {});
  assert.ok(validarAviso({ ...avisoValido, titulo: 'Corto' }).titulo);
  assert.ok(validarAviso({ ...avisoValido, minimo: 120 }).minimo, 'el mínimo no puede superar el precio');
  assert.ok(validarAviso({ ...avisoValido, precio: 6000 }).precio);
  assert.ok(validarAviso({ ...avisoValido, fotos: [] }).fotos);
  assert.ok(validarFotos(Array(7).fill('img:aviso1')));
  assert.ok(validarFotos(['https://sitio.com/foto.gif']));
  assert.ok(validarCuerpoAviso({ estado: 'vendido' }).estado, 'un aviso nuevo no nace vendido');
});

test('HU-4 · oferta: monto positivo y mensaje acotado', () => {
  assert.deepEqual(validarNuevaOferta({ avisoId: 'AV-001', monto: 80 }), {});
  assert.ok(validarNuevaOferta({ avisoId: 'AV-001', monto: -5 }).monto);
  assert.ok(validarNuevaOferta({ avisoId: 'AV-001', monto: 80, mensaje: 'x'.repeat(301) }).mensaje);
});

test('HU-5 · propuesta: punto del campus, fecha desde hoy y franja válida', () => {
  const manana = isoDia(sumarDias(new Date(), 1));
  assert.deepEqual(validarPropuesta({ lugar: 'Biblioteca', fecha: manana, franja: '10:00 – 12:00' }), {});
  const e = validarPropuesta({ lugar: 'Mi casa', fecha: '2020-01-01', franja: '23:00' });
  assert.deepEqual(Object.keys(e).sort(), ['fecha', 'franja', 'lugar']);
  assert.ok(validarCancelacion({ motivo: 'Porque sí' }).motivo);
});

test('HU-6 · calificación: puntaje 1-5, máximo 300 caracteres y sin teléfonos ni correos', () => {
  assert.deepEqual(validarCalificacion({ puntaje: 5, comentario: 'Todo bien', destacados: ['Puntualidad'] }), {});
  assert.ok(validarCalificacion({ puntaje: 0 }).puntaje);
  assert.ok(validarCalificacion({ puntaje: 4, comentario: 'Escríbeme al 987654321' }).comentario);
  assert.ok(validarCalificacion({ puntaje: 4, comentario: 'rosa@gmail.com' }).comentario);
  assert.ok(validarCalificacion({ puntaje: 4, comentario: 'x'.repeat(301) }).comentario);
  assert.ok(validarCalificacion({ puntaje: 4, destacados: ['Inventado'] }).destacados);
});
