import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateAccessCode,
  generateAccessCode,
  classifyDayPeriod,
  getDayPeriodLabel,
  getGreetingForTime,
  classifyShift,
  calculateAdherencePercentage,
  filterMedicationsByShift,
  findNextMedication,
  sanitizeOptionalText,
  sanitizeBloodType,
  sanitizeIsoDate,
  formatDateBR,
  countPatientHealthFields,
  MEDICATION_STRIPE_OPTIONS,
  sanitizeMedicationStripe,
  getMedicationStripeLabel,
  isMedicationDeleted,
  isPatientDeleted,
  sanitizeTextSize,
  getTextSizeScale,
} from './rules';
import { Medication, DoseRecord } from '../types';

test('validateAccessCode verifies 6-digit codes correctly', () => {
  assert.equal(validateAccessCode('656838'), true);
  assert.equal(validateAccessCode('123456'), true);
  assert.equal(validateAccessCode(' 656838 '), true);
  assert.equal(validateAccessCode('12345'), false); // 5 digits
  assert.equal(validateAccessCode('1234567'), false); // 7 digits
  assert.equal(validateAccessCode(''), false);
  assert.equal(validateAccessCode('abc123'), false);
});

test('generateAccessCode produces a valid 6-digit string', () => {
  const code = generateAccessCode();
  assert.equal(code.length, 6);
  assert.equal(/^\d{6}$/.test(code), true);
  assert.equal(validateAccessCode(code), true);
});

test('classifyDayPeriod enforces exact 24h period boundaries (Madrugada, Manhã, Tarde, Noite)', () => {
  // Madrugada: 00:00 - 05:59
  assert.equal(classifyDayPeriod('00:00'), 'madrugada');
  assert.equal(classifyDayPeriod('03:30'), 'madrugada');
  assert.equal(classifyDayPeriod('05:59'), 'madrugada');
  assert.equal(getDayPeriodLabel('madrugada'), 'Madrugada');

  // Manhã: 06:00 - 11:59
  assert.equal(classifyDayPeriod('06:00'), 'manha');
  assert.equal(classifyDayPeriod('09:15'), 'manha');
  assert.equal(classifyDayPeriod('11:59'), 'manha');
  assert.equal(getDayPeriodLabel('manha'), 'Manhã');

  // Tarde: 12:00 - 18:00 (18:00 inclusive!)
  assert.equal(classifyDayPeriod('12:00'), 'tarde');
  assert.equal(classifyDayPeriod('14:30'), 'tarde');
  assert.equal(classifyDayPeriod('17:59'), 'tarde');
  assert.equal(classifyDayPeriod('18:00'), 'tarde');
  assert.equal(getDayPeriodLabel('tarde'), 'Tarde');

  // Noite: 18:01 - 23:59
  assert.equal(classifyDayPeriod('18:01'), 'noite');
  assert.equal(classifyDayPeriod('20:00'), 'noite');
  assert.equal(classifyDayPeriod('23:59'), 'noite');
  assert.equal(getDayPeriodLabel('noite'), 'Noite');
});

test('getGreetingForTime returns exact greetings at every boundary and never Boa madrugada', () => {
  const makeLocalDate = (h: number, m: number) => new Date(2026, 9, 16, h, m, 0);

  // Critical transitions: 05:59 -> 06:00, 11:59 -> 12:00, 18:00 -> 18:01
  assert.equal(getGreetingForTime(makeLocalDate(0, 0)), 'Boa noite');
  assert.equal(getGreetingForTime(makeLocalDate(3, 15)), 'Boa noite');
  assert.equal(getGreetingForTime(makeLocalDate(5, 59)), 'Boa noite');
  assert.equal(getGreetingForTime(makeLocalDate(6, 0)), 'Bom dia');
  assert.equal(getGreetingForTime(makeLocalDate(11, 59)), 'Bom dia');
  assert.equal(getGreetingForTime(makeLocalDate(12, 0)), 'Boa tarde');
  assert.equal(getGreetingForTime(makeLocalDate(18, 0)), 'Boa tarde');
  assert.equal(getGreetingForTime(makeLocalDate(18, 1)), 'Boa noite');
  assert.equal(getGreetingForTime(makeLocalDate(23, 59)), 'Boa noite');

  // Also test string inputs
  assert.equal(getGreetingForTime('05:59'), 'Boa noite');
  assert.equal(getGreetingForTime('06:00'), 'Bom dia');
  assert.equal(getGreetingForTime('11:59'), 'Bom dia');
  assert.equal(getGreetingForTime('12:00'), 'Boa tarde');
  assert.equal(getGreetingForTime('18:00'), 'Boa tarde');
  assert.equal(getGreetingForTime('18:01'), 'Boa noite');

  // Guarantee "Boa madrugada" is never produced across all 1440 minutes of the day
  for (let h = 0; h < 24; h++) {
    for (let m = 0; m < 60; m++) {
      const greeting = getGreetingForTime(makeLocalDate(h, m));
      assert.notEqual(greeting as string, 'Boa madrugada');
      assert.ok(['Bom dia', 'Boa tarde', 'Boa noite'].includes(greeting));
    }
  }
});

test('classifyShift accurately handles boundaries across the day', () => {
  assert.equal(classifyShift('00:00'), 'noite');
  assert.equal(classifyShift('05:59'), 'noite');
  assert.equal(classifyShift('06:00'), 'manha');
  assert.equal(classifyShift('07:00'), 'manha');
  assert.equal(classifyShift('10:00'), 'manha');
  assert.equal(classifyShift('11:59'), 'manha');
  assert.equal(classifyShift('12:00'), 'tarde');
  assert.equal(classifyShift('14:30'), 'tarde');
  assert.equal(classifyShift('17:59'), 'tarde');
  assert.equal(classifyShift('18:00'), 'tarde');
  assert.equal(classifyShift('18:01'), 'noite');
  assert.equal(classifyShift('20:00'), 'noite');
  assert.equal(classifyShift('23:59'), 'noite');
});

test('filterMedicationsByShift classifies from actual scheduleTimes (18:00 Tarde, 18:01 Noite)', () => {
  const dummyColor = { id: 'blue', name: 'Azul', hex: '#2563EB', bgClass: 'bg-blue-500', borderClass: 'border-blue-500', textClass: 'text-blue-600' };
  const dummySymbol = { id: 'star', name: 'Estrela', symbol: '★', label: 'Estrela' };
  const baseMed = {
    patientId: 'p1',
    category: 'Rotina pessoal' as const,
    visualColor: dummyColor,
    visualSymbol: dummySymbol,
    packagePhotoUrl: '',
    prescribedDose: '1 comp',
    doseInstructions: '1 comp',
    prescribedFrequency: '1x dia',
    active: true,
  };

  const meds: Medication[] = [
    { ...baseMed, id: 'm-madrugada', name: 'Med 05:59', scheduleTimes: ['05:59'], shift: 'manha' }, // stale shift on legacy data
    { ...baseMed, id: 'm-manha', name: 'Med 06:00', scheduleTimes: ['06:00'], shift: 'manha' },
    { ...baseMed, id: 'm-tarde-limite', name: 'Med 18:00', scheduleTimes: ['18:00'], shift: 'noite' }, // stale shift on legacy data
    { ...baseMed, id: 'm-noite-inicio', name: 'Med 18:01', scheduleTimes: ['18:01'], shift: 'noite' },
  ];

  assert.deepEqual(filterMedicationsByShift(meds, 'manha').map((m) => m.id), ['m-manha']);
  assert.deepEqual(filterMedicationsByShift(meds, 'tarde').map((m) => m.id), ['m-tarde-limite']);
  assert.deepEqual(filterMedicationsByShift(meds, 'noite').map((m) => m.id), ['m-madrugada', 'm-noite-inicio']);
  assert.equal(filterMedicationsByShift(meds, 'todos').length, 4);
});

test('calculateAdherencePercentage calculates ratio of confirmed records', () => {
  const records: DoseRecord[] = [
    { id: '1', medicationId: 'm1', patientId: 'p1', medicationName: 'Med A', scheduledTime: '08:00', scheduledDate: '2026-10-16', status: 'confirmed' },
    { id: '2', medicationId: 'm2', patientId: 'p1', medicationName: 'Med B', scheduledTime: '10:00', scheduledDate: '2026-10-16', status: 'confirmed' },
    { id: '3', medicationId: 'm3', patientId: 'p1', medicationName: 'Med C', scheduledTime: '14:00', scheduledDate: '2026-10-16', status: 'pending' },
    { id: '4', medicationId: 'm4', patientId: 'p1', medicationName: 'Med D', scheduledTime: '20:00', scheduledDate: '2026-10-16', status: 'pending' },
  ];
  assert.equal(calculateAdherencePercentage(records), 50); // 2 out of 4 = 50%

  const allConfirmed: DoseRecord[] = [
    { id: '1', medicationId: 'm1', patientId: 'p1', medicationName: 'Med A', scheduledTime: '08:00', scheduledDate: '2026-10-16', status: 'confirmed' },
    { id: '2', medicationId: 'm2', patientId: 'p1', medicationName: 'Med B', scheduledTime: '10:00', scheduledDate: '2026-10-16', status: 'confirmed' },
  ];
  assert.equal(calculateAdherencePercentage(allConfirmed), 100);
});

test('findNextMedication identifies the closest upcoming medication', () => {
  const dummyColor = { id: 'blue', name: 'Azul', hex: '#2563EB', bgClass: 'bg-blue-500', borderClass: 'border-blue-500', textClass: 'text-blue-600' };
  const dummySymbol = { id: 'star', name: 'Estrela', symbol: '★', label: 'Estrela' };

  const meds: Medication[] = [
    {
      id: 'm1',
      patientId: 'p1',
      name: 'Omeprazol',
      category: 'Rotina pessoal',
      visualColor: dummyColor,
      visualSymbol: dummySymbol,
      packagePhotoUrl: '',
      prescribedDose: '20mg',
      doseInstructions: '1 cápsula',
      prescribedFrequency: '1x dia',
      scheduleTimes: ['07:00'],
      active: true,
      shift: 'manha'
    },
    {
      id: 'm2',
      patientId: 'p1',
      name: 'Losartana',
      category: 'Rotina pessoal',
      visualColor: dummyColor,
      visualSymbol: dummySymbol,
      packagePhotoUrl: '',
      prescribedDose: '50mg',
      doseInstructions: '1 comprimido',
      prescribedFrequency: '1x dia',
      scheduleTimes: ['10:00'],
      active: true,
      shift: 'manha'
    },
    {
      id: 'm3',
      patientId: 'p1',
      name: 'Vitamina D3',
      category: 'Outros cuidados',
      visualColor: dummyColor,
      visualSymbol: dummySymbol,
      packagePhotoUrl: '',
      prescribedDose: '2000 UI',
      doseInstructions: '1 cápsula',
      prescribedFrequency: '1x dia',
      scheduleTimes: ['14:00'],
      active: true,
      shift: 'tarde'
    }
  ];

  // At 09:40, next med should be Losartana at 10:00
  const next = findNextMedication(meds, '09:40');
  assert.equal(next?.name, 'Losartana');

  // At 11:00, next med should be Vitamina D3 at 14:00
  const nextLater = findNextMedication(meds, '11:00');
  assert.equal(nextLater?.name, 'Vitamina D3');
});

test('sanitização e formatação dos campos opcionais de saúde do paciente', () => {
  assert.equal(sanitizeOptionalText('  Hipertensão  '), 'Hipertensão');
  assert.equal(sanitizeOptionalText('   '), undefined);
  assert.equal(sanitizeOptionalText(undefined), undefined);

  assert.equal(sanitizeBloodType('o+'), 'O+');
  assert.equal(sanitizeBloodType('AB-'), 'AB-');
  assert.equal(sanitizeBloodType('X+'), undefined);
  assert.equal(sanitizeBloodType(''), undefined);

  assert.equal(sanitizeIsoDate('2026-10-10'), '2026-10-10');
  assert.equal(sanitizeIsoDate('2026-02-31'), undefined);
  assert.equal(sanitizeIsoDate('10/10/2026'), undefined);
  assert.equal(formatDateBR('2026-10-10'), '10/10/2026');
  assert.equal(formatDateBR('invalid'), '');

  assert.equal(countPatientHealthFields({}), 0);
  assert.equal(
    countPatientHealthFields({
      healthConditions: 'Hipertensão',
      bloodType: 'A+',
      allergies: 'Dipirona',
      lastAppointmentDate: '2026-09-18',
      additionalInfo: 'Usa bengala',
    }),
    5
  );
});

test('classificação de tarja aceita apenas sem-tarja, tarja-vermelha e tarja-preta (sem tarja amarela)', () => {
  const allowedIds = MEDICATION_STRIPE_OPTIONS.map((o) => o.id);
  assert.deepEqual(allowedIds, ['sem-tarja', 'tarja-vermelha', 'tarja-preta']);
  assert.equal(
    MEDICATION_STRIPE_OPTIONS.some((o) => /amarel/i.test(o.label) || /amarel/i.test(o.id)),
    false
  );

  assert.equal(sanitizeMedicationStripe('tarja-preta'), 'tarja-preta');
  assert.equal(sanitizeMedicationStripe('tarja-vermelha'), 'tarja-vermelha');
  assert.equal(sanitizeMedicationStripe('sem-tarja'), 'sem-tarja');
  assert.equal(sanitizeMedicationStripe('tarja-amarela'), 'sem-tarja');
  assert.equal(sanitizeMedicationStripe(undefined), 'sem-tarja');

  assert.equal(getMedicationStripeLabel('tarja-preta'), 'Tarja preta');
  assert.equal(getMedicationStripeLabel('tarja-vermelha'), 'Tarja vermelha');
  assert.equal(getMedicationStripeLabel('sem-tarja'), 'Sem classificação de tarja');
  assert.equal(getMedicationStripeLabel(undefined), 'Sem classificação de tarja');

  assert.equal(isMedicationDeleted({}), false);
  assert.equal(isMedicationDeleted({ deletedAt: '' }), false);
  assert.equal(isMedicationDeleted({ deletedAt: '2026-10-16T10:00:00.000Z' }), true);
});

test('sanitizeTextSize e getTextSizeScale validam opções globais e garantem escala crescente', () => {
  assert.equal(sanitizeTextSize('padrao'), 'padrao');
  assert.equal(sanitizeTextSize('grande'), 'grande');
  assert.equal(sanitizeTextSize('muito-grande'), 'muito-grande');
  assert.equal(sanitizeTextSize('invalido'), 'padrao');
  assert.equal(sanitizeTextSize(undefined), 'padrao');

  const sPadrao = getTextSizeScale('padrao');
  const sGrande = getTextSizeScale('grande');
  const sMuitoGrande = getTextSizeScale('muito-grande');
  assert.equal(sPadrao, 1);
  assert.ok(sGrande > sPadrao);
  assert.ok(sMuitoGrande > sGrande);
});

test('isPatientDeleted identifica pacientes ativos vs excluídos logicamente', () => {
  assert.equal(isPatientDeleted({}), false);
  assert.equal(isPatientDeleted({ deletedAt: '' }), false);
  assert.equal(isPatientDeleted({ deletedAt: '   ' }), false);
  assert.equal(isPatientDeleted({ deletedAt: '2026-11-27T10:00:00.000Z' }), true);
});



