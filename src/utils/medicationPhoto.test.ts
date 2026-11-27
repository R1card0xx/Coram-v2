import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MAX_MEDICATION_PHOTO_DIMENSION,
  MAX_MEDICATION_PHOTO_FILE_BYTES,
  computeScaledDimensions,
  getMedicationPhotoCameraErrorMessage,
  isValidMedicationPhotoUrl,
  validateImageFileMeta,
} from './medicationPhoto';

test('isValidMedicationPhotoUrl rejeita valores vazios ou esquemas inseguros e aceita fotos válidas', () => {
  assert.equal(isValidMedicationPhotoUrl(''), false);
  assert.equal(isValidMedicationPhotoUrl('   '), false);
  assert.equal(isValidMedicationPhotoUrl(null), false);
  assert.equal(isValidMedicationPhotoUrl(undefined), false);
  assert.equal(isValidMedicationPhotoUrl('javascript:alert(1)'), false);
  assert.equal(isValidMedicationPhotoUrl('data:text/html;base64,PHNjcmlwdD4='), false);
  assert.equal(isValidMedicationPhotoUrl('data:image/svg+xml;base64,PHN2Zz4='), false);

  assert.equal(
    isValidMedicationPhotoUrl('data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2w=='),
    true
  );
  assert.equal(
    isValidMedicationPhotoUrl('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAAB'),
    true
  );
  assert.equal(isValidMedicationPhotoUrl('/assets/medicamentos/losartana.jpg'), true);
  assert.equal(isValidMedicationPhotoUrl('https://exemplo.com/caixa.jpg'), true);
});

test('validateImageFileMeta valida tipo de imagem, arquivo vazio e limite de tamanho', () => {
  assert.equal(validateImageFileMeta({ type: 'image/jpeg', size: 1024, name: 'caixa.jpg' }).ok, true);
  assert.equal(validateImageFileMeta({ type: 'image/png', size: 2048, name: 'frasco.png' }).ok, true);
  assert.equal(validateImageFileMeta({ type: 'image/webp', size: 500, name: 'foto.webp' }).ok, true);
  assert.equal(validateImageFileMeta({ type: '', size: 1024, name: 'foto.JPG' }).ok, true);

  const nonImage = validateImageFileMeta({ type: 'application/pdf', size: 1024, name: 'receita.pdf' });
  assert.equal(nonImage.ok, false);

  const svgRejected = validateImageFileMeta({ type: 'image/svg+xml', size: 200, name: 'vetor.svg' });
  assert.equal(svgRejected.ok, false);

  const emptyFile = validateImageFileMeta({ type: 'image/jpeg', size: 0, name: 'vazio.jpg' });
  assert.equal(emptyFile.ok, false);

  const tooBig = validateImageFileMeta({
    type: 'image/jpeg',
    size: MAX_MEDICATION_PHOTO_FILE_BYTES + 1,
    name: 'enorme.jpg',
  });
  assert.equal(tooBig.ok, false);
});

test('computeScaledDimensions reduz proporcionalmente sem ampliar imagens pequenas', () => {
  assert.deepEqual(computeScaledDimensions(400, 300), { width: 400, height: 300 });
  assert.deepEqual(computeScaledDimensions(1600, 1200, MAX_MEDICATION_PHOTO_DIMENSION), {
    width: 800,
    height: 600,
  });
  assert.deepEqual(computeScaledDimensions(900, 1800, 800), {
    width: 400,
    height: 800,
  });
});

test('getMedicationPhotoCameraErrorMessage orienta uso da galeria/arquivos em todos os erros de câmera', () => {
  for (const kind of ['permission-denied', 'camera-unavailable', 'unsupported', 'unknown'] as const) {
    const msg = getMedicationPhotoCameraErrorMessage(kind);
    assert.ok(msg.length > 20);
    assert.match(msg, /galeria/i);
  }
});
