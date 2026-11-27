import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildPatientQrUrl,
  classifyCameraError,
  extractQrTokenFromLocation,
  extractQrTokenFromScannedPayload,
  formatDateTimeBR,
  getCameraErrorMessage,
  isValidQrTokenFormat,
  stripQrTokenFromUrl,
} from './qr';

test('isValidQrTokenFormat aceita apenas tokens opacos base64url de comprimento seguro', () => {
  assert.equal(isValidQrTokenFormat('AbCdEfGhIjKlMnOpQrStUvWxYz012345'), true);
  assert.equal(isValidQrTokenFormat('a-_1234567890abcdefghijklmno'), true);
  assert.equal(isValidQrTokenFormat('curto'), false);
  assert.equal(isValidQrTokenFormat('656838'), false);
  assert.equal(isValidQrTokenFormat('pat-123456'), false);
  assert.equal(isValidQrTokenFormat('<script>alert(1)</script>123456'), false);
});

test('buildPatientQrUrl coloca somente o token opaco no fragmento #qr e bloqueia esquemas inseguros', () => {
  const token = 'XyZ9876543210_AbCdEfGhIjKlMnOpQr';
  const url = buildPatientQrUrl('https://coram.app/?foo=bar#old', token);
  assert.equal(url, `https://coram.app/#qr=${token}`);
  assert.equal(url.includes('foo=bar'), false);

  assert.throws(() => buildPatientQrUrl('javascript:alert(1)', token));
  assert.throws(() => buildPatientQrUrl('https://coram.app/', 'invalid'));
});

test('extractQrTokenFromLocation e stripQrTokenFromUrl extraem e limpam corretamente o token', () => {
  const token = 'AbCdEfGhIjKlMnOpQrStUvWxYz012345';
  assert.equal(extractQrTokenFromLocation('', `#qr=${token}`), token);
  assert.equal(extractQrTokenFromLocation(`?qr=${token}`, ''), token);
  assert.equal(extractQrTokenFromLocation('', ''), null);

  assert.equal(
    stripQrTokenFromUrl(`https://coram.app/#qr=${token}`),
    'https://coram.app/'
  );
  assert.equal(
    stripQrTokenFromUrl(`https://coram.app/?autostart=1&qr=${token}`),
    'https://coram.app/?autostart=1'
  );
});

test('extractQrTokenFromScannedPayload aceita somente URLs CORAM válidas com token opaco', () => {
  const token = 'AbCdEfGhIjKlMnOpQrStUvWxYz012345';

  assert.deepEqual(
    extractQrTokenFromScannedPayload(`https://coram.app/#qr=${token}`, 'https://coram.app'),
    { ok: true, token }
  );
  assert.deepEqual(
    extractQrTokenFromScannedPayload(`https://coram.app/?qr=${token}`, 'https://coram.app'),
    { ok: true, token }
  );

  // Cross-origin, unsafe schemes, plain IDs, 6-digit codes, and unrelated URLs are unrecognized
  assert.deepEqual(
    extractQrTokenFromScannedPayload(`https://evil.example/#qr=${token}`, 'https://coram.app'),
    { ok: false, reason: 'unrecognized' }
  );
  assert.deepEqual(
    extractQrTokenFromScannedPayload(`javascript:alert(1)#qr=${token}`, 'https://coram.app'),
    { ok: false, reason: 'unrecognized' }
  );
  assert.deepEqual(
    extractQrTokenFromScannedPayload('https://coram.app/sem-parametro', 'https://coram.app'),
    { ok: false, reason: 'unrecognized' }
  );
  assert.deepEqual(
    extractQrTokenFromScannedPayload('pat-12345', 'https://coram.app'),
    { ok: false, reason: 'unrecognized' }
  );
  assert.deepEqual(
    extractQrTokenFromScannedPayload('656838', 'https://coram.app'),
    { ok: false, reason: 'unrecognized' }
  );

  // Same-origin CORAM URL with malformed/short token is classified as invalid-token
  assert.deepEqual(
    extractQrTokenFromScannedPayload('https://coram.app/#qr=pat-123', 'https://coram.app'),
    { ok: false, reason: 'invalid-token', candidate: 'pat-123' }
  );
});

test('classifyCameraError e getCameraErrorMessage tratam todos os estados de câmera', () => {
  assert.equal(classifyCameraError({ name: 'NotAllowedError' }), 'permission-denied');
  assert.equal(classifyCameraError({ name: 'PermissionDeniedError' }), 'permission-denied');
  assert.equal(classifyCameraError({ name: 'NotFoundError' }), 'camera-unavailable');
  assert.equal(classifyCameraError({ name: 'NotReadableError' }), 'camera-unavailable');
  assert.equal(classifyCameraError({ name: 'SecurityError' }), 'unsupported');
  assert.equal(classifyCameraError(new Error('unexpected')), 'unknown');

  assert.match(getCameraErrorMessage('permission-denied'), /câmera negada/i);
  assert.match(getCameraErrorMessage('camera-unavailable'), /câmera disponível/i);
  assert.match(getCameraErrorMessage('unsupported'), /não oferece suporte/i);
  assert.match(getCameraErrorMessage('unknown'), /6 dígitos/i);
});

test('formatDateTimeBR formata timestamps ISO corretamente', () => {
  const formatted = formatDateTimeBR('2026-10-16T14:30:00.000Z');
  assert.match(formatted, /^\d{2}\/\d{2}\/2026 às \d{2}:\d{2}$/);
  assert.equal(formatDateTimeBR('invalido'), '');
});
