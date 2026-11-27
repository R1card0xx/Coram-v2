import test from 'node:test';
import assert from 'node:assert/strict';
import { AVAILABLE_COLORS, AVAILABLE_SYMBOLS } from '../services/storage';
import {
  HIGH_CONTRAST_DARK_TEXT,
  HIGH_CONTRAST_LIGHT_TEXT,
  getAccessibleForegroundColor,
  getContrastRatio,
  getMedicationVisualAriaLabel,
  getRelativeLuminance,
  parseHexColor,
} from './visualTag';

test('parseHexColor parses 3-digit and 6-digit hex strings and rejects invalid values', () => {
  assert.deepEqual(parseHexColor('#2563EB'), { r: 37, g: 99, b: 235 });
  assert.deepEqual(parseHexColor('fff'), { r: 255, g: 255, b: 255 });
  assert.equal(parseHexColor('not-a-color'), null);
  assert.equal(parseHexColor('#12345'), null);
});

test('getRelativeLuminance and getContrastRatio follow WCAG 2.1 bounds', () => {
  assert.equal(getRelativeLuminance('#000000'), 0);
  assert.equal(getRelativeLuminance('#FFFFFF'), 1);
  assert.equal(Math.round(getContrastRatio('#000000', '#FFFFFF')), 21);
});

test('every CORAM medication color gets a high-contrast accessible foreground', () => {
  assert.ok(AVAILABLE_COLORS.length >= 6);

  for (const color of AVAILABLE_COLORS) {
    const fg = getAccessibleForegroundColor(color.hex);
    const ratio = getContrastRatio(color.hex, fg);
    assert.ok(
      fg === HIGH_CONTRAST_LIGHT_TEXT || fg === HIGH_CONTRAST_DARK_TEXT,
      `unexpected foreground ${fg} for ${color.name}`
    );
    // Bold/large tag text meets WCAG AA (3.0+) and maximizes contrast against CORAM palette
    assert.ok(
      ratio >= 4.0,
      `${color.name} (${color.hex}) with ${fg} has contrast ${ratio.toFixed(2)}:1 (expected >= 4.0:1)`
    );
  }
});

test('specific bright and dark CORAM colors select expected readable foregrounds', () => {
  assert.equal(getAccessibleForegroundColor('#2563EB'), HIGH_CONTRAST_LIGHT_TEXT); // Azul Anil
  assert.equal(getAccessibleForegroundColor('#8B5CF6'), HIGH_CONTRAST_LIGHT_TEXT); // Roxo
  assert.equal(getAccessibleForegroundColor('#F59E0B'), HIGH_CONTRAST_DARK_TEXT); // Amarelo Ouro
  assert.equal(getAccessibleForegroundColor('#10B981'), HIGH_CONTRAST_DARK_TEXT); // Verde Esmeralda
  assert.equal(getAccessibleForegroundColor('#D97706'), HIGH_CONTRAST_DARK_TEXT); // Âmbar
  assert.equal(getAccessibleForegroundColor('invalid'), HIGH_CONTRAST_LIGHT_TEXT);
});

test('getMedicationVisualAriaLabel includes symbol and color names for screen readers', () => {
  const label = getMedicationVisualAriaLabel(AVAILABLE_COLORS[1], AVAILABLE_SYMBOLS[1]);
  assert.equal(label, 'Identificação visual: símbolo Sol, cor Verde Esmeralda');
});
