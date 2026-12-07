// Pruebas de la verificación en dos pasos (TOTP) y sus validaciones. No requieren base de datos.
import test from 'node:test';
import assert from 'node:assert/strict';
import { authenticator } from 'otplib';
import {
  cifrar, descifrar, generarCodigoRespaldo, generarSecreto, qrDataUrl, urlOtpauth, verificarCodigo
} from '../../utils/totp.js';
import { validarActivacion2fa, validarDesactivar2fa, validarLogin2fa } from '../../validators/cuenta.validators.js';

test('2FA · cifrar y descifrar el secreto (iv:tag:cipher) con ida y vuelta', () => {
  const secreto = generarSecreto();
  const c = cifrar(secreto);
  assert.equal(c.split(':').length, 3);
  assert.ok(!c.includes(secreto));
  assert.equal(descifrar(c), secreto);
  assert.notEqual(cifrar(secreto), c); // iv aleatorio
  assert.throws(() => descifrar(c.slice(0, -4) + 'AAAA'));
});

test('2FA · acepta el código vigente y rechaza uno inválido', () => {
  const secreto = generarSecreto();
  assert.equal(verificarCodigo(secreto, authenticator.generate(secreto)), true);
  assert.equal(verificarCodigo(secreto, '000000') && verificarCodigo(secreto, '000001'), false);
  assert.equal(verificarCodigo(secreto, 'abcdef'), false);
  assert.equal(verificarCodigo(secreto, ''), false);
});

test('2FA · URL otpauth, QR y códigos de respaldo', async () => {
  const url = urlOtpauth('20204455@aloe.ulima.edu.pe', 'JBSWY3DPEHPK3PXP');
  assert.match(url, /^otpauth:\/\/totp\//);
  assert.ok(decodeURIComponent(url).includes('Tablón ULima'));
  assert.match(await qrDataUrl(url), /^data:image\/png;base64,/);
  assert.match(generarCodigoRespaldo(), /^[A-Z0-9]{4}-[A-Z0-9]{4}$/);
});

test('2FA · validadores: código de 6 dígitos o de respaldo; desafío requerido', () => {
  assert.deepEqual(validarActivacion2fa({ codigo: '123456' }), {});
  assert.ok(validarActivacion2fa({ codigo: 'ABCD-1234' }).codigo); // al activar solo TOTP
  assert.ok(validarActivacion2fa({}).codigo);
  assert.deepEqual(validarLogin2fa({ desafio: 'x.y.z', codigo: '123456' }), {});
  assert.deepEqual(validarLogin2fa({ desafio: 'x.y.z', codigo: 'ABCD-1234' }), {});
  assert.ok(validarLogin2fa({ codigo: '123456' }).desafio);
  assert.ok(validarLogin2fa({ desafio: 'x', codigo: '12345' }).codigo);
  assert.ok(validarLogin2fa({ desafio: 'x', codigo: 'ABCD1234' }).codigo);
  assert.deepEqual(validarDesactivar2fa({ password: 'Diego1234', codigo: '123456' }), {});
  assert.deepEqual(Object.keys(validarDesactivar2fa({})).sort(), ['codigo', 'password']);
});
