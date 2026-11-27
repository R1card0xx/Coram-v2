import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BRAZILIAN_UFS,
  filterBrazilianUfs,
  findBrazilianUfByCode,
  normalizeUfSearchText,
  resolveBrazilianUfCode,
} from './uf';

test('BRAZILIAN_UFS contains all 27 unique Brazilian federative units', () => {
  assert.equal(BRAZILIAN_UFS.length, 27);
  const codes = new Set(BRAZILIAN_UFS.map((uf) => uf.code));
  assert.equal(codes.size, 27);
  assert.equal(Boolean(findBrazilianUfByCode('DF')), true);
  assert.equal(Boolean(findBrazilianUfByCode('SP')), true);
  assert.equal(Boolean(findBrazilianUfByCode('TO')), true);
  assert.equal(Boolean(findBrazilianUfByCode('AC')), true);
});

test('filterBrazilianUfs returns all 27 UFs on empty or whitespace query', () => {
  assert.equal(filterBrazilianUfs('').length, 27);
  assert.equal(filterBrazilianUfs('   ').length, 27);
});

test('filterBrazilianUfs filters by sigla and prioritizes exact sigla match', () => {
  const spResults = filterBrazilianUfs('sp');
  assert.equal(spResults[0]?.code, 'SP');

  const mResults = filterBrazilianUfs('m');
  const codes = mResults.map((u) => u.code);
  assert.equal(codes.includes('MG'), true);
  assert.equal(codes.includes('MA'), true);
  assert.equal(codes.includes('MT'), true);
  assert.equal(codes.includes('MS'), true);
});

test('filterBrazilianUfs filters by state name ignoring accents and case', () => {
  assert.equal(normalizeUfSearchText('  São Paulo  '), 'sao paulo');

  const saoPaulo = filterBrazilianUfs('sao paulo');
  assert.deepEqual(
    saoPaulo.map((u) => u.code),
    ['SP']
  );

  const parResults = filterBrazilianUfs('par');
  assert.deepEqual(
    parResults.map((u) => u.code),
    ['PA', 'PB', 'PR']
  );

  const ceara = filterBrazilianUfs('ceara');
  assert.deepEqual(
    ceara.map((u) => u.code),
    ['CE']
  );

  const espirito = filterBrazilianUfs('espirito');
  assert.deepEqual(
    espirito.map((u) => u.code),
    ['ES']
  );

  const distrito = filterBrazilianUfs('federal');
  assert.deepEqual(
    distrito.map((u) => u.code),
    ['DF']
  );
});

test('filterBrazilianUfs returns empty list for unmatched query', () => {
  assert.deepEqual(filterBrazilianUfs('xyz123'), []);
});

test('resolveBrazilianUfCode resolves exact sigla or state name to uppercase 2-letter code', () => {
  assert.equal(resolveBrazilianUfCode('rj'), 'RJ');
  assert.equal(resolveBrazilianUfCode('Parana'), 'PR');
  assert.equal(resolveBrazilianUfCode('Maranhão'), 'MA');
  assert.equal(resolveBrazilianUfCode(''), '');
});
