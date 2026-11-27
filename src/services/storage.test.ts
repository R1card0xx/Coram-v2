import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AVAILABLE_COLORS,
  AVAILABLE_SYMBOLS,
  SAMPLE_MEDICINE_IMAGES,
  StorageLike,
  UnauthorizedAccessError,
  createStorageService,
  getAccessContextFromSession,
} from './storage';

function createMockStorage(): StorageLike & { raw: Map<string, string> } {
  const raw = new Map<string, string>();
  return {
    raw,
    getItem: (key) => (raw.has(key) ? raw.get(key)! : null),
    setItem: (key, value) => {
      raw.set(key, value);
    },
    removeItem: (key) => {
      raw.delete(key);
    },
  };
}

test('Novo usuário responsável inicia com ambiente limpo e senha não salva em texto plano', async () => {
  const backing = createMockStorage();
  const svc = createStorageService(backing);

  const reg = await svc.registerResponsible({
    role: 'responsavel',
    name: 'Carla Mendes',
    email: 'Carla@Exemplo.com',
    password: 'MinhaSenhaSegura123',
    relationship: 'Filha',
  });

  assert.equal(reg.ok, true);
  if (!reg.ok) return;

  assert.equal(reg.session.role, 'responsavel');
  assert.equal(reg.session.userEmail, 'carla@exemplo.com');
  assert.ok(reg.session.userId);

  // Password must never appear in plaintext anywhere in persisted storage
  const serializedAll = Array.from(backing.raw.values()).join('\n');
  assert.equal(serializedAll.includes('MinhaSenhaSegura123'), false);

  const ctx = getAccessContextFromSession(reg.session)!;
  assert.deepEqual(svc.getPatients(ctx), []);
  assert.equal(svc.getActivePatient(ctx), null);

  // Duplicate email (case-insensitive) must be rejected
  const dup = await svc.registerResponsible({
    role: 'profissional',
    name: 'Outra Conta',
    email: 'carla@exemplo.com',
    password: 'OutraSenha123',
  });
  assert.equal(dup.ok, false);
});

test('Login do responsável valida credenciais e rejeita senha incorreta ou conta inexistente', async () => {
  const backing = createMockStorage();
  const svc = createStorageService(backing);

  const unknown = await svc.loginResponsible('naoexiste@exemplo.com', '123456');
  assert.equal(unknown.ok, false);

  await svc.registerResponsible({
    role: 'profissional',
    name: 'Enf. João Silva',
    email: 'joao@clinica.com',
    password: 'SenhaForte99',
  });

  svc.clearSession();
  assert.equal(svc.restoreSession(), null);

  const wrongPass = await svc.loginResponsible('joao@clinica.com', 'SenhaErrada');
  assert.equal(wrongPass.ok, false);

  const valid = await svc.loginResponsible('JOAO@clinica.com', 'SenhaForte99');
  assert.equal(valid.ok, true);
  if (!valid.ok) return;
  assert.equal(valid.session.userName, 'Enf. João Silva');
});

test('Persistência completa sobrevive a logout e reinicialização da aplicação sem perder dados', async () => {
  const backing = createMockStorage();
  const svc1 = createStorageService(backing);

  const reg = await svc1.registerResponsible({
    role: 'responsavel',
    name: 'Ana Paula',
    email: 'ana@familia.com',
    password: 'Password123',
  });
  assert.equal(reg.ok, true);
  if (!reg.ok) return;

  const ctx = getAccessContextFromSession(reg.session)!;
  const patient = svc1.savePatient(ctx, {
    name: 'Senhor José',
    age: 82,
    consentGiven: true,
    caregiverName: 'Ana Paula',
  });
  assert.match(patient.accessCode, /^\d{6}$/);

  const med = svc1.saveMedication(ctx, {
    patientId: patient.id,
    name: 'Enalapril 10mg',
    category: 'Rotina pessoal',
    visualColor: AVAILABLE_COLORS[0],
    visualSymbol: AVAILABLE_SYMBOLS[0],
    packagePhotoUrl: SAMPLE_MEDICINE_IMAGES.losartana,
    prescribedDose: '10 mg',
    doseInstructions: '1 comprimido com água',
    prescribedFrequency: '1 vez ao dia',
    scheduleTimes: ['08:00'],
    active: true,
    shift: 'manha',
  });

  const app = svc1.saveAppointment(ctx, {
    patientId: patient.id,
    title: 'Consulta Cardiologia',
    day: 24,
    month: 'OUT',
    dateFormatted: 'Outubro · 15:00',
    fullDate: '2026-10-24',
    location: 'Hospital Central',
  });

  const presc = svc1.savePrescription(ctx, {
    patientId: patient.id,
    title: 'Receita Cardiologia',
    medicationName: 'Enalapril 10mg',
    doctorName: 'Dra. Helena',
    date: '16/10/2026',
    hasDocument: false,
  });

  svc1.saveAlarmPreferences(ctx, patient.id, {
    soundEnabled: true,
    vibrationEnabled: false,
    voiceEnabled: true,
  });

  // Simulate app reload (new service instance over same localStorage)
  const svcReloaded = createStorageService(backing);
  const restored = svcReloaded.restoreSession();
  assert.ok(restored);
  assert.equal(restored?.userId, reg.session.userId);

  const reloadedCtx = getAccessContextFromSession(restored)!;
  assert.equal(svcReloaded.getPatients(reloadedCtx).length, 1);
  assert.equal(svcReloaded.getMedications(reloadedCtx, patient.id)[0].id, med.id);
  assert.equal(svcReloaded.getAppointments(reloadedCtx, patient.id)[0].id, app.id);
  assert.equal(svcReloaded.getPrescriptions(reloadedCtx, patient.id)[0].id, presc.id);
  assert.equal(svcReloaded.getAlarmPreferences(reloadedCtx, patient.id).vibrationEnabled, false);

  // Logout must clear ONLY session, preserving all user data
  svcReloaded.clearSession();
  assert.equal(svcReloaded.restoreSession(), null);

  const relogin = await svcReloaded.loginResponsible('ana@familia.com', 'Password123');
  assert.equal(relogin.ok, true);
  if (!relogin.ok) return;
  const reloginCtx = getAccessContextFromSession(relogin.session)!;
  assert.equal(svcReloaded.getPatients(reloginCtx).length, 1);
  assert.equal(svcReloaded.getMedications(reloginCtx, patient.id).length, 1);
});

test('Isolamento estrito entre responsáveis: Usuário B não lê nem altera dados do Usuário A', async () => {
  const backing = createMockStorage();
  const svc = createStorageService(backing);

  // User A registers and creates full dataset
  const regA = await svc.registerResponsible({
    role: 'responsavel',
    name: 'Responsável A',
    email: 'resp.a@coram.test',
    password: 'PasswordA1',
  });
  assert.equal(regA.ok, true);
  if (!regA.ok) return;
  const ctxA = getAccessContextFromSession(regA.session)!;

  const patA = svc.savePatient(ctxA, {
    name: 'Paciente A',
    age: 78,
    consentGiven: true,
    caregiverName: 'Responsável A',
  });

  const medA = svc.saveMedication(ctxA, {
    patientId: patA.id,
    name: 'Metformina 500mg',
    category: 'Rotina pessoal',
    visualColor: AVAILABLE_COLORS[1],
    visualSymbol: AVAILABLE_SYMBOLS[1],
    packagePhotoUrl: SAMPLE_MEDICINE_IMAGES.omeprazol,
    prescribedDose: '500 mg',
    doseInstructions: '1 comprimido após o almoço',
    prescribedFrequency: '1x ao dia',
    scheduleTimes: ['13:00'],
    active: true,
    shift: 'tarde',
  });

  const recA = svc.confirmDose(ctxA, medA.id, patA.id);
  svc.saveAppointment(ctxA, {
    patientId: patA.id,
    title: 'Exame de sangue',
    day: 21,
    month: 'OUT',
    dateFormatted: 'Outubro · 08:00',
    fullDate: '2026-10-21',
    location: 'Lab A',
  });
  svc.savePrescription(ctxA, {
    patientId: patA.id,
    title: 'Receita A',
    hasDocument: false,
  });

  // User A logs out; User B registers
  svc.clearSession();
  const regB = await svc.registerResponsible({
    role: 'responsavel',
    name: 'Responsável B',
    email: 'resp.b@coram.test',
    password: 'PasswordB1',
  });
  assert.equal(regB.ok, true);
  if (!regB.ok) return;
  const ctxB = getAccessContextFromSession(regB.session)!;

  // User B starts completely empty
  assert.deepEqual(svc.getPatients(ctxB), []);
  assert.equal(svc.getActivePatient(ctxB), null);

  // Direct cross-tenant reads & writes by User B against User A's records MUST throw UnauthorizedAccessError
  assert.throws(() => svc.setActivePatient(ctxB, patA.id), UnauthorizedAccessError);
  assert.throws(() => svc.getMedications(ctxB, patA.id), UnauthorizedAccessError);
  assert.throws(() => svc.getRecords(ctxB, patA.id), UnauthorizedAccessError);
  assert.throws(() => svc.getAppointments(ctxB, patA.id), UnauthorizedAccessError);
  assert.throws(() => svc.getPrescriptions(ctxB, patA.id), UnauthorizedAccessError);
  assert.throws(() => svc.getAlarmPreferences(ctxB, patA.id), UnauthorizedAccessError);
  assert.throws(() => svc.deleteMedication(ctxB, medA.id), UnauthorizedAccessError);
  assert.throws(() => svc.toggleMedicationActive(ctxB, medA.id), UnauthorizedAccessError);
  assert.throws(() => svc.toggleDoseRecordStatus(ctxB, recA.id), UnauthorizedAccessError);
  assert.throws(
    () =>
      svc.saveMedication(ctxB, {
        ...medA,
        name: 'Alterado indevidamente',
      }),
    UnauthorizedAccessError
  );
  assert.throws(
    () =>
      svc.savePatient(ctxB, {
        id: patA.id,
        name: 'Sequestro de paciente',
        consentGiven: true,
        caregiverName: 'Invasor',
      }),
    UnauthorizedAccessError
  );
  assert.throws(
    () =>
      svc.saveAppointment(ctxB, {
        patientId: patA.id,
        title: 'Invasão',
        day: 10,
        month: 'OUT',
        dateFormatted: 'Outubro · 10:00',
        fullDate: '2026-10-10',
        location: 'X',
      }),
    UnauthorizedAccessError
  );
});

test('Acesso do Idoso por código de 6 dígitos fica restrito ao próprio paciente e sem permissões de responsável', async () => {
  const backing = createMockStorage();
  const svc = createStorageService(backing);

  const reg = await svc.registerResponsible({
    role: 'responsavel',
    name: 'Cuidadora Beatriz',
    email: 'beatriz@coram.test',
    password: 'Password123',
  });
  assert.equal(reg.ok, true);
  if (!reg.ok) return;
  const ctxResp = getAccessContextFromSession(reg.session)!;

  const pat1 = svc.savePatient(ctxResp, {
    name: 'Dona Lúcia',
    age: 80,
    consentGiven: true,
    caregiverName: 'Beatriz',
  });
  const pat2 = svc.savePatient(ctxResp, {
    name: 'Sr. Antônio',
    age: 84,
    consentGiven: true,
    caregiverName: 'Beatriz',
  });
  assert.notEqual(pat1.accessCode, pat2.accessCode);

  const med1 = svc.saveMedication(ctxResp, {
    patientId: pat1.id,
    name: 'Losartana 50mg',
    category: 'Rotina pessoal',
    visualColor: AVAILABLE_COLORS[0],
    visualSymbol: AVAILABLE_SYMBOLS[3],
    packagePhotoUrl: SAMPLE_MEDICINE_IMAGES.losartana,
    prescribedDose: '50 mg',
    doseInstructions: '1 comprimido com água',
    prescribedFrequency: '1x ao dia',
    scheduleTimes: ['09:00'],
    active: true,
    shift: 'manha',
  });

  svc.clearSession();

  // Invalid code rejected
  const invalid = svc.loginIdosoByCode('000000');
  assert.equal(invalid.ok, false);

  // Valid code logs in strictly to pat1
  const login1 = svc.loginIdosoByCode(pat1.accessCode);
  assert.equal(login1.ok, true);
  if (!login1.ok) return;

  const ctxIdoso = getAccessContextFromSession(login1.session)!;
  assert.equal(svc.getPatients(ctxIdoso).length, 1);
  assert.equal(svc.getActivePatient(ctxIdoso)?.id, pat1.id);
  assert.equal(svc.getMedications(ctxIdoso, pat1.id).length, 1);

  // Idoso can confirm own dose
  const rec = svc.confirmDose(ctxIdoso, med1.id, pat1.id);
  assert.equal(rec.status, 'confirmed');

  // Idoso CANNOT read pat2 or perform responsible mutations
  assert.throws(() => svc.getMedications(ctxIdoso, pat2.id), UnauthorizedAccessError);
  assert.throws(() => svc.deleteMedication(ctxIdoso, med1.id), UnauthorizedAccessError);
  assert.throws(
    () =>
      svc.savePatient(ctxIdoso, {
        name: 'Tentativa',
        consentGiven: true,
        caregiverName: 'X',
      }),
    UnauthorizedAccessError
  );

  // Reload restores idoso session automatically
  const svcReload = createStorageService(backing);
  const restored = svcReload.restoreSession();
  assert.equal(restored?.role, 'idoso');
  assert.equal(restored?.patientId, pat1.id);
});

test('Registros legados órfãos sem responsibleId são ignorados e sessão corrompida é limpa com segurança', async () => {
  const backing = createMockStorage();
  // Inject legacy orphan demo patient (without responsibleId) and invalid session
  backing.setItem(
    'coram_patients',
    JSON.stringify([
      {
        id: 'pat-maria-01',
        name: 'Maria',
        age: 79,
        accessCode: '656838',
        consentGiven: true,
        caregiverName: 'Cláudia',
      },
    ])
  );
  backing.setItem(
    'coram_auth_session',
    JSON.stringify({ role: 'responsavel', userId: 'user-inexistente' })
  );

  const svc = createStorageService(backing);
  // Stale session referencing nonexistent user is cleared
  assert.equal(svc.restoreSession(), null);
  // Legacy orphan code 656838 cannot be used to log in
  assert.equal(svc.loginIdosoByCode('656838').ok, false);

  // Newly registered user must not inherit legacy orphan patient
  const reg = await svc.registerResponsible({
    role: 'responsavel',
    name: 'Novo Usuário',
    email: 'novo@coram.test',
    password: 'Password123',
  });
  assert.equal(reg.ok, true);
  if (!reg.ok) return;
  const ctx = getAccessContextFromSession(reg.session)!;
  assert.deepEqual(svc.getPatients(ctx), []);
});

test('Cadastro, consulta, edição, limpeza e persistência dos dados opcionais de saúde do paciente', async () => {
  const backing = createMockStorage();
  const svc = createStorageService(backing);

  const regA = await svc.registerResponsible({
    role: 'profissional',
    name: 'Dra. Marina',
    email: 'marina@clinica.test',
    password: 'Password123',
  });
  assert.equal(regA.ok, true);
  if (!regA.ok) return;
  const ctxA = getAccessContextFromSession(regA.session)!;

  // 1. Paciente cadastrado sem campos opcionais (devem permanecer undefined)
  const patMinimal = svc.savePatient(ctxA, {
    name: 'Dona Tereza',
    consentGiven: true,
    caregiverName: 'Dra. Marina',
  });
  assert.equal(patMinimal.healthConditions, undefined);
  assert.equal(patMinimal.bloodType, undefined);
  assert.equal(patMinimal.allergies, undefined);
  assert.equal(patMinimal.lastAppointmentDate, undefined);
  assert.equal(patMinimal.additionalInfo, undefined);

  // 2. Paciente cadastrado com todos os 5 campos opcionais de saúde
  const patComplete = svc.savePatient(ctxA, {
    name: 'Sr. Oswaldo',
    age: 81,
    consentGiven: true,
    caregiverName: 'Dra. Marina',
    healthConditions: '  Hipertensão arterial e diabetes tipo 2  ',
    bloodType: 'O+',
    allergies: 'Dipirona e penicilina',
    lastAppointmentDate: '2026-10-10',
    additionalInfo: 'Prefere consultas pela manhã',
  });
  assert.equal(patComplete.healthConditions, 'Hipertensão arterial e diabetes tipo 2');
  assert.equal(patComplete.bloodType, 'O+');
  assert.equal(patComplete.allergies, 'Dipirona e penicilina');
  assert.equal(patComplete.lastAppointmentDate, '2026-10-10');
  assert.equal(patComplete.additionalInfo, 'Prefere consultas pela manhã');

  // 3. Recarregamento preserva os dados vinculados ao paciente correto sem misturar
  const svcReloaded = createStorageService(backing);
  const reloadedPatients = svcReloaded.getPatients(ctxA);
  const reloadedMinimal = reloadedPatients.find((p) => p.id === patMinimal.id)!;
  const reloadedComplete = reloadedPatients.find((p) => p.id === patComplete.id)!;
  assert.equal(reloadedMinimal.healthConditions, undefined);
  assert.equal(reloadedMinimal.bloodType, undefined);
  assert.equal(reloadedComplete.bloodType, 'O+');
  assert.equal(reloadedComplete.allergies, 'Dipirona e penicilina');

  // 4. Edição posterior atualiza campos, limpa campos opcionais e preserva accessCode
  const edited = svcReloaded.savePatient(ctxA, {
    id: patComplete.id,
    name: 'Sr. Oswaldo Pereira',
    age: 82,
    consentGiven: patComplete.consentGiven,
    caregiverName: patComplete.caregiverName,
    healthConditions: 'Hipertensão controlada',
    bloodType: 'A-',
    allergies: 'Dipirona',
    lastAppointmentDate: '2026-10-15',
    additionalInfo: undefined,
  });
  assert.equal(edited.accessCode, patComplete.accessCode);
  assert.equal(edited.name, 'Sr. Oswaldo Pereira');
  assert.equal(edited.bloodType, 'A-');
  assert.equal(edited.allergies, 'Dipirona');
  assert.equal(edited.lastAppointmentDate, '2026-10-15');
  assert.equal(edited.additionalInfo, undefined);

  // Paciente mínimo continua intacto e sem dados do outro paciente
  const stillMinimal = svcReloaded.getPatients(ctxA).find((p) => p.id === patMinimal.id)!;
  assert.equal(stillMinimal.bloodType, undefined);
  assert.equal(stillMinimal.healthConditions, undefined);

  // 5. Isolamento: outro responsável e sessão de idoso não podem editar os dados de saúde
  svcReloaded.clearSession();
  const regB = await svcReloaded.registerResponsible({
    role: 'responsavel',
    name: 'Outro Responsável',
    email: 'outro@clinica.test',
    password: 'Password123',
  });
  assert.equal(regB.ok, true);
  if (!regB.ok) return;
  const ctxB = getAccessContextFromSession(regB.session)!;

  assert.deepEqual(svcReloaded.getPatients(ctxB), []);
  assert.throws(
    () =>
      svcReloaded.savePatient(ctxB, {
        id: patComplete.id,
        name: 'Tentativa indevida',
        consentGiven: true,
        caregiverName: 'Outro',
        allergies: 'Alteração não autorizada',
      }),
    UnauthorizedAccessError
  );

  svcReloaded.clearSession();
  const idosoLogin = svcReloaded.loginIdosoByCode(patComplete.accessCode);
  assert.equal(idosoLogin.ok, true);
  if (!idosoLogin.ok) return;
  const ctxIdoso = getAccessContextFromSession(idosoLogin.session)!;
  assert.throws(
    () =>
      svcReloaded.savePatient(ctxIdoso, {
        id: patComplete.id,
        name: 'Sr. Oswaldo Pereira',
        consentGiven: true,
        caregiverName: 'Dra. Marina',
        allergies: 'Editado pelo idoso',
      }),
    UnauthorizedAccessError
  );
});

test('QR Code usa token opaco com hash, sem dados sensíveis no link, suporta validação, rotação, revogação, expiração e limitação de tentativas', async () => {
  const backing = createMockStorage();
  const svc = createStorageService(backing);

  const regA = await svc.registerResponsible({
    role: 'responsavel',
    name: 'Responsável A',
    email: 'qr.a@coram.test',
    password: 'Password123',
  });
  assert.equal(regA.ok, true);
  if (!regA.ok) return;
  const ctxA = getAccessContextFromSession(regA.session)!;

  const pat = svc.savePatient(ctxA, {
    name: 'Dona Helena',
    age: 80,
    consentGiven: true,
    caregiverName: 'Responsável A',
    healthConditions: 'Hipertensão',
    allergies: 'Dipirona',
    bloodType: 'O+',
  });

  const t0 = Date.UTC(2026, 9, 16, 10, 0, 0);
  const qr1 = await svc.generatePatientQrToken(ctxA, pat.id, 'https://coram.app/', 24, t0);

  // Token opaco e URL sem dados pessoais, sem ID do paciente, sem saúde e sem código de 6 dígitos
  assert.ok(qr1.rawToken.length >= 32);
  assert.equal(qr1.qrUrl, `https://coram.app/#qr=${qr1.rawToken}`);
  assert.equal(qr1.qrUrl.includes(pat.id), false);
  assert.equal(qr1.qrUrl.includes(pat.name), false);
  assert.equal(qr1.qrUrl.includes(pat.accessCode), false);
  assert.equal(qr1.qrUrl.includes('Dipirona'), false);
  assert.equal(qr1.qrUrl.includes('Hipertensão'), false);

  // Token bruto NUNCA é armazenado em texto claro no localStorage
  const serializedStorage = Array.from(backing.raw.values()).join('\n');
  assert.equal(serializedStorage.includes(qr1.rawToken), false);

  // Status ativo visível para o responsável dono
  const status1 = svc.getActivePatientQrStatus(ctxA, pat.id, t0 + 1000);
  assert.equal(status1.active, true);
  assert.equal(status1.tokenId, qr1.record.id);

  // Isolamento: outro responsável não gera, consulta ou revoga QR de pat
  svc.clearSession();
  const regB = await svc.registerResponsible({
    role: 'responsavel',
    name: 'Responsável B',
    email: 'qr.b@coram.test',
    password: 'Password123',
  });
  assert.equal(regB.ok, true);
  if (!regB.ok) return;
  const ctxB = getAccessContextFromSession(regB.session)!;

  await assert.rejects(
    () => svc.generatePatientQrToken(ctxB, pat.id, 'https://coram.app/', 24, t0 + 2000),
    UnauthorizedAccessError
  );
  assert.throws(() => svc.getActivePatientQrStatus(ctxB, pat.id, t0 + 2000), UnauthorizedAccessError);
  assert.throws(() => svc.revokePatientQrTokens(ctxB, pat.id, t0 + 2000), UnauthorizedAccessError);

  // Acesso do idoso por QR Code válido sem digitar código de 6 dígitos
  svc.clearSession();
  const qrLogin = await svc.loginIdosoByQrToken(qr1.rawToken, t0 + 60_000);
  assert.equal(qrLogin.ok, true);
  if (!qrLogin.ok) return;
  assert.equal(qrLogin.session.role, 'idoso');
  assert.equal(qrLogin.session.patientId, pat.id);

  // Sessão de idoso não pode gerar nem revogar QR Code
  const ctxIdoso = getAccessContextFromSession(qrLogin.session)!;
  await assert.rejects(
    () => svc.generatePatientQrToken(ctxIdoso, pat.id, 'https://coram.app/', 24, t0 + 70_000),
    UnauthorizedAccessError
  );
  assert.throws(() => svc.revokePatientQrTokens(ctxIdoso, pat.id, t0 + 70_000), UnauthorizedAccessError);

  // Rotação: gerar novo QR revoga o anterior automaticamente
  const qr2 = await svc.generatePatientQrToken(ctxA, pat.id, 'https://coram.app/', 1, t0 + 120_000);
  assert.notEqual(qr2.rawToken, qr1.rawToken);
  const oldQrResult = await svc.loginIdosoByQrToken(qr1.rawToken, t0 + 130_000);
  assert.equal(oldQrResult.ok, false);

  // Expiração: após 1h, qr2 expira
  const expiredResult = await svc.loginIdosoByQrToken(
    qr2.rawToken,
    t0 + 120_000 + 60 * 60 * 1000 + 1000
  );
  assert.equal(expiredResult.ok, false);

  // Revogação explícita pelo responsável invalida QR imediatamente, preservando o código de 6 dígitos
  const qr3 = await svc.generatePatientQrToken(ctxA, pat.id, 'https://coram.app/', 24, t0 + 200_000);
  const revokedCount = svc.revokePatientQrTokens(ctxA, pat.id, t0 + 210_000);
  assert.equal(revokedCount, 1);
  assert.equal(svc.getActivePatientQrStatus(ctxA, pat.id, t0 + 215_000).active, false);

  const revokedResult = await svc.loginIdosoByQrToken(qr3.rawToken, t0 + 220_000);
  assert.equal(revokedResult.ok, false);

  // Código de 6 dígitos continua funcionando normalmente após revogação do QR
  const codeLogin = svc.loginIdosoByCode(pat.accessCode);
  assert.equal(codeLogin.ok, true);

  // Limitação de tentativas: 5 falhas consecutivas ativam bloqueio temporário
  const qr4 = await svc.generatePatientQrToken(ctxA, pat.id, 'https://coram.app/', 24, t0 + 500_000);
  const baseAttemptTime = t0 + 1_000_000;
  for (let i = 0; i < 5; i++) {
    const res = await svc.loginIdosoByQrToken(
      `TokenInvalidoTeste_${String(i).padStart(12, '0')}XYZ`,
      baseAttemptTime + i * 1000
    );
    assert.equal(res.ok, false);
  }
  const lockedRes = await svc.loginIdosoByQrToken(qr4.rawToken, baseAttemptTime + 10_000);
  assert.equal(lockedRes.ok, false);
  if (!lockedRes.ok) {
    assert.match(lockedRes.error, /Muitas tentativas/i);
  }

  // Após expirar janela de bloqueio (5 min), token válido volta a autenticar
  const unlockedRes = await svc.loginIdosoByQrToken(qr4.rawToken, baseAttemptTime + 6 * 60 * 1000);
  assert.equal(unlockedRes.ok, true);
});

test('Classificação de tarja persiste no cadastro/edição e exclusão lógica remove da rotina preservando o histórico', async () => {
  const backing = createMockStorage();
  const svc = createStorageService(backing);

  const regA = await svc.registerResponsible({
    role: 'profissional',
    name: 'Dr. Ricardo',
    email: 'ricardo@coram.test',
    password: 'Password123',
  });
  assert.equal(regA.ok, true);
  if (!regA.ok) return;
  const ctxA = getAccessContextFromSession(regA.session)!;

  const pat = svc.savePatient(ctxA, {
    name: 'Dona Clarice',
    age: 77,
    consentGiven: true,
    caregiverName: 'Dr. Ricardo',
  });

  // 1. Criar medicamentos com diferentes classificações de tarja (incluindo padrão sem-tarja)
  const medPreta = svc.saveMedication(ctxA, {
    patientId: pat.id,
    name: 'Clonazepam 2mg',
    category: 'Rotina pessoal',
    visualColor: AVAILABLE_COLORS[0],
    visualSymbol: AVAILABLE_SYMBOLS[0],
    packagePhotoUrl: SAMPLE_MEDICINE_IMAGES.losartana,
    prescribedDose: '2 mg',
    doseInstructions: '1 comprimido à noite',
    prescribedFrequency: '1x ao dia',
    scheduleTimes: ['21:00'],
    active: true,
    shift: 'noite',
    stripeClassification: 'tarja-preta',
  });

  const medVermelha = svc.saveMedication(ctxA, {
    patientId: pat.id,
    name: 'Losartana 50mg',
    category: 'Rotina pessoal',
    visualColor: AVAILABLE_COLORS[1],
    visualSymbol: AVAILABLE_SYMBOLS[1],
    packagePhotoUrl: SAMPLE_MEDICINE_IMAGES.omeprazol,
    prescribedDose: '50 mg',
    doseInstructions: '1 comprimido pela manhã',
    prescribedFrequency: '1x ao dia',
    scheduleTimes: ['08:00'],
    active: true,
    shift: 'manha',
    stripeClassification: 'tarja-vermelha',
  });

  const medSemTarja = svc.saveMedication(ctxA, {
    patientId: pat.id,
    name: 'Vitamina D3',
    category: 'Outros cuidados',
    visualColor: AVAILABLE_COLORS[2],
    visualSymbol: AVAILABLE_SYMBOLS[2],
    packagePhotoUrl: SAMPLE_MEDICINE_IMAGES.vitaminaD,
    prescribedDose: '2000 UI',
    doseInstructions: '1 cápsula após almoço',
    prescribedFrequency: '1x ao dia',
    scheduleTimes: ['13:00'],
    active: true,
    shift: 'tarde',
  });

  assert.equal(medPreta.stripeClassification, 'tarja-preta');
  assert.equal(medVermelha.stripeClassification, 'tarja-vermelha');
  assert.equal(medSemTarja.stripeClassification, 'sem-tarja');

  // 2. Edição atualiza tarja sem interferir nos horários nem no status ativo
  const editedVermelha = svc.saveMedication(ctxA, {
    ...medVermelha,
    stripeClassification: 'sem-tarja',
  });
  assert.equal(editedVermelha.stripeClassification, 'sem-tarja');
  assert.deepEqual(editedVermelha.scheduleTimes, ['08:00']);
  assert.equal(editedVermelha.active, true);

  // 3. Idoso confirma dose do Clonazepam antes da exclusão
  const idosoLogin = svc.loginIdosoByCode(pat.accessCode);
  assert.equal(idosoLogin.ok, true);
  if (!idosoLogin.ok) return;
  const ctxIdoso = getAccessContextFromSession(idosoLogin.session)!;

  const confirmedRec = svc.confirmDose(ctxIdoso, medPreta.id, pat.id);
  assert.equal(confirmedRec.status, 'confirmed');
  assert.equal(confirmedRec.medicationId, medPreta.id);
  assert.equal(confirmedRec.medicationName, 'Clonazepam 2mg');

  // Idoso NÃO pode excluir medicamento
  assert.throws(() => svc.deleteMedication(ctxIdoso, medPreta.id), UnauthorizedAccessError);

  // 4. Outro responsável NÃO pode excluir medicamento
  const regB = await svc.registerResponsible({
    role: 'responsavel',
    name: 'Outro Usuário',
    email: 'outro.med@coram.test',
    password: 'Password123',
  });
  assert.equal(regB.ok, true);
  if (!regB.ok) return;
  const ctxB = getAccessContextFromSession(regB.session)!;
  assert.throws(() => svc.deleteMedication(ctxB, medPreta.id), UnauthorizedAccessError);

  // 5. Responsável dono realiza exclusão lógica do Clonazepam
  const deleted = svc.deleteMedication(ctxA, medPreta.id, Date.UTC(2026, 9, 16, 15, 30, 0));
  assert.equal(deleted.active, false);
  assert.equal(deleted.deletedAt, '2026-10-16T15:30:00.000Z');
  assert.equal(deleted.stripeClassification, 'tarja-preta');

  // Excluído desaparece imediatamente das listas ativas (responsável e idoso)
  const activeForResp = svc.getMedications(ctxA, pat.id);
  assert.equal(activeForResp.length, 2);
  assert.equal(activeForResp.some((m) => m.id === medPreta.id), false);

  const activeForIdoso = svc.getMedications(ctxIdoso, pat.id);
  assert.equal(activeForIdoso.length, 2);
  assert.equal(activeForIdoso.some((m) => m.id === medPreta.id), false);

  // Não permite confirmar novas doses, alternar ativo ou editar medicamento excluído
  assert.throws(() => svc.confirmDose(ctxIdoso, medPreta.id, pat.id), UnauthorizedAccessError);
  assert.throws(() => svc.toggleMedicationActive(ctxA, medPreta.id), UnauthorizedAccessError);
  assert.throws(
    () => svc.saveMedication(ctxA, { ...medPreta, name: 'Tentativa pós-exclusão' }),
    UnauthorizedAccessError
  );

  // 6. Após recarregar (nova instância), histórico e metadados históricos continuam 100% preservados
  const svcReloaded = createStorageService(backing);
  assert.equal(svcReloaded.getMedications(ctxA, pat.id).length, 2);

  const allWithDeleted = svcReloaded.getMedications(ctxA, pat.id, { includeDeleted: true });
  assert.equal(allWithDeleted.length, 3);
  const archived = allWithDeleted.find((m) => m.id === medPreta.id)!;
  assert.equal(archived.name, 'Clonazepam 2mg');
  assert.equal(archived.stripeClassification, 'tarja-preta');
  assert.equal(archived.active, false);
  assert.ok(archived.deletedAt);

  const historyRecords = svcReloaded.getRecords(ctxA, pat.id);
  assert.equal(historyRecords.length, 1);
  assert.equal(historyRecords[0].id, confirmedRec.id);
  assert.equal(historyRecords[0].medicationName, 'Clonazepam 2mg');
  assert.equal(historyRecords[0].status, 'confirmed');

  // Histórico preservado continua podendo ser revisado/corrigido pelo responsável
  const toggled = svcReloaded.toggleDoseRecordStatus(ctxA, confirmedRec.id);
  assert.equal(toggled.status, 'pending');
});

test('Preferências de acessibilidade são isoladas por paciente no dispositivo, preservadas após logout e nunca herdadas por outro paciente', async () => {
  const backing = createMockStorage();
  const svc = createStorageService(backing);

  // Padrão do aplicativo sem paciente selecionado
  assert.deepEqual(svc.getDefaultAccessibility(), {
    textSize: 'padrao',
    highContrast: false,
    showExplanations: true,
  });
  assert.deepEqual(svc.getAccessibility(), {
    textSize: 'padrao',
    highContrast: false,
    showExplanations: true,
  });

  const reg = await svc.registerResponsible({
    role: 'responsavel',
    name: 'Cuidadora Sofia',
    email: 'sofia@coram.test',
    password: 'Password123',
  });
  assert.equal(reg.ok, true);
  if (!reg.ok) return;
  const ctxResp = getAccessContextFromSession(reg.session)!;

  const patA = svc.savePatient(ctxResp, {
    name: 'Dona Ester',
    age: 79,
    consentGiven: true,
    caregiverName: 'Sofia',
  });
  const patB = svc.savePatient(ctxResp, {
    name: 'Seu Antônio',
    age: 82,
    consentGiven: true,
    caregiverName: 'Sofia',
  });

  // Responsável ajusta sua própria preferência de texto -> não altera nenhum paciente
  svc.saveUserAccessibility(reg.session.userId!, {
    textSize: 'grande',
    highContrast: false,
    showExplanations: true,
  });
  assert.equal(svc.getUserAccessibility(reg.session.userId!).textSize, 'grande');
  assert.equal(svc.getAccessibility(patA.id).textSize, 'padrao');
  assert.equal(svc.getAccessibility(patA.id).highContrast, false);
  assert.equal(svc.getAccessibility(patB.id).textSize, 'padrao');
  assert.equal(svc.getAccessibility(patB.id).highContrast, false);

  // Paciente A conclui e salva fonte Muito grande + Alto contraste
  svc.clearSession();
  const loginA = svc.loginIdosoByCode(patA.accessCode);
  assert.equal(loginA.ok, true);
  svc.saveAccessibility(
    {
      textSize: 'muito-grande',
      highContrast: true,
      showExplanations: false,
    },
    patA.id
  );

  // Nenhum armazenamento global compartilhado deve ser criado
  assert.equal(backing.getItem('coram_global_accessibility'), null);

  // Logout do Paciente A: sessão encerrada, mas preferências salvas permanecem no dispositivo
  svc.clearSession();
  assert.equal(svc.restoreSession(), null);
  assert.deepEqual(svc.getAccessibility(undefined), {
    textSize: 'padrao',
    highContrast: false,
    showExplanations: true,
  });

  // Outro paciente (Paciente B) no mesmo dispositivo NÃO herda as configurações de A
  const svcReload1 = createStorageService(backing);
  const loginB = svcReload1.loginIdosoByCode(patB.accessCode);
  assert.equal(loginB.ok, true);
  assert.deepEqual(svcReload1.getAccessibility(patB.id), {
    textSize: 'padrao',
    highContrast: false,
    showExplanations: true,
  });

  // Paciente B salva configurações próprias -> não altera as de Paciente A
  svcReload1.saveAccessibility(
    {
      textSize: 'grande',
      highContrast: false,
      showExplanations: true,
    },
    patB.id
  );
  svcReload1.clearSession();

  // Paciente A retorna no mesmo dispositivo -> recupera exatamente suas preferências salvas
  const svcReload2 = createStorageService(backing);
  const reloginA = svcReload2.loginIdosoByCode(patA.accessCode);
  assert.equal(reloginA.ok, true);
  assert.deepEqual(svcReload2.getAccessibility(patA.id), {
    textSize: 'muito-grande',
    highContrast: true,
    showExplanations: false,
  });

  // Paciente B e Responsável também mantêm suas próprias preferências isoladas
  assert.deepEqual(svcReload2.getAccessibility(patB.id), {
    textSize: 'grande',
    highContrast: false,
    showExplanations: true,
  });
  assert.equal(svcReload2.getUserAccessibility(reg.session.userId!).textSize, 'grande');
  assert.equal(svcReload2.getUserAccessibility(reg.session.userId!).highContrast, false);
});

test('Perfis demonstrativos (mateus@enfermagem.com e Maria 675421) funcionam sem cadastro prévio e sem vazar para usuários reais', async () => {
  const backing = createMockStorage();
  const svc = createStorageService(backing);

  // 1. Senha incorreta no perfil demonstrativo deve ser rejeitada
  const wrongDemo = await svc.loginResponsible('mateus@enfermagem.com', 'senha_errada');
  assert.equal(wrongDemo.ok, false);

  // 2. Login demonstrativo do responsável funciona sem cadastro prévio
  const demoResp = await svc.loginResponsible('MATEUS@enfermagem.com', 'senha_demonstracao123');
  assert.equal(demoResp.ok, true);
  if (!demoResp.ok) return;
  assert.equal(demoResp.session.role, 'responsavel');
  assert.equal(demoResp.session.userEmail, 'mateus@enfermagem.com');

  // Senha demonstrativa nunca aparece em texto plano no armazenamento
  const rawSerialized = Array.from(backing.raw.values()).join('\n');
  assert.equal(rawSerialized.includes('senha_demonstracao123'), false);

  const ctxResp = getAccessContextFromSession(demoResp.session)!;
  const demoPatients = svc.getPatients(ctxResp);
  assert.equal(demoPatients.length, 1);
  assert.equal(demoPatients[0].name, 'Maria');
  assert.equal(demoPatients[0].accessCode, '675421');
  assert.ok(svc.getMedications(ctxResp, demoPatients[0].id).length >= 4);

  // Sessão demonstrativa do responsável persiste após recarregar
  const svcReload1 = createStorageService(backing);
  const restoredResp = svcReload1.restoreSession();
  assert.equal(restoredResp?.role, 'responsavel');
  assert.equal(restoredResp?.userEmail, 'mateus@enfermagem.com');

  // Logout limpa apenas a sessão
  svcReload1.clearSession();
  assert.equal(svcReload1.restoreSession(), null);

  // 3. Acesso demonstrativo do idoso (675421) funciona diretamente em armazenamento limpo
  const freshBacking = createMockStorage();
  const freshSvc = createStorageService(freshBacking);
  const demoIdoso = freshSvc.loginIdosoByCode('675421');
  assert.equal(demoIdoso.ok, true);
  if (!demoIdoso.ok) return;
  assert.equal(demoIdoso.session.role, 'idoso');
  assert.equal(demoIdoso.session.patientName, 'Maria');

  const ctxIdoso = getAccessContextFromSession(demoIdoso.session)!;
  const idosoPatient = freshSvc.getActivePatient(ctxIdoso);
  assert.equal(idosoPatient?.name, 'Maria');
  assert.ok(freshSvc.getMedications(ctxIdoso, idosoPatient!.id).length >= 4);

  // Sessão demonstrativa do idoso persiste após recarregar
  const freshReload = createStorageService(freshBacking);
  const restoredIdoso = freshReload.restoreSession();
  assert.equal(restoredIdoso?.role, 'idoso');
  assert.equal(restoredIdoso?.patientName, 'Maria');

  // 4. Usuário real cadastrado não herda Maria nem vê dados demonstrativos
  freshReload.clearSession();
  const realReg = await freshReload.registerResponsible({
    role: 'responsavel',
    name: 'Usuário Real',
    email: 'real@exemplo.com',
    password: 'RealPassword123',
  });
  assert.equal(realReg.ok, true);
  if (!realReg.ok) return;
  const ctxReal = getAccessContextFromSession(realReg.session)!;
  assert.deepEqual(freshReload.getPatients(ctxReal), []);
});

test('Integridade dos perfis demonstrativos: sem duplicação após múltiplas reinicializações, reparo de estado legado e preservação total de usuários reais', async () => {
  const backing = createMockStorage();
  const svc1 = createStorageService(backing);

  // 1. Cria um usuário real com paciente e medicamento editado ANTES de acessar qualquer perfil demonstrativo
  const realReg = await svc1.registerResponsible({
    role: 'responsavel',
    name: 'Dra. Beatriz Real',
    email: 'beatriz.real@coram.test',
    password: 'RealPassword123',
  });
  assert.equal(realReg.ok, true);
  if (!realReg.ok) return;
  const ctxReal = getAccessContextFromSession(realReg.session)!;

  const realPatient = svc1.savePatient(ctxReal, {
    name: 'Seu Joaquim Real',
    age: 84,
    consentGiven: true,
    caregiverName: 'Dra. Beatriz Real',
    healthConditions: 'Diabetes tipo 2',
  });
  assert.notEqual(realPatient.accessCode, '675421');

  const realMed = svc1.saveMedication(ctxReal, {
    patientId: realPatient.id,
    name: 'Metformina 850mg',
    category: 'Rotina pessoal',
    visualColor: AVAILABLE_COLORS[0],
    visualSymbol: AVAILABLE_SYMBOLS[0],
    packagePhotoUrl: SAMPLE_MEDICINE_IMAGES.losartana,
    prescribedDose: '850 mg',
    doseInstructions: '1 comprimido após o almoço',
    prescribedFrequency: '1 vez ao dia',
    scheduleTimes: ['12:30'],
    active: true,
    shift: 'tarde',
    stripeClassification: 'tarja-vermelha',
  });
  svc1.saveMedication(ctxReal, {
    ...realMed,
    doseInstructions: '1 comprimido com água após o almoço (editado)',
  });
  svc1.clearSession();

  // 2. Alterna múltiplos logins/recarregamentos entre responsável demonstrativo e idoso demonstrativo
  for (let i = 0; i < 4; i++) {
    const svcLoop = createStorageService(backing);
    const respLogin = await svcLoop.loginResponsible('mateus@enfermagem.com', 'senha_demonstracao123');
    assert.equal(respLogin.ok, true);
    if (!respLogin.ok) return;
    assert.equal(svcLoop.restoreSession()?.userEmail, 'mateus@enfermagem.com');
    svcLoop.clearSession();

    const idosoLogin = svcLoop.loginIdosoByCode('675421');
    assert.equal(idosoLogin.ok, true);
    if (!idosoLogin.ok) return;
    assert.equal(svcLoop.restoreSession()?.patientName, 'Maria');
    svcLoop.clearSession();
  }

  // 3. Verifica integridade exata dos dados demonstrativos sem nenhuma duplicação
  const svcCheck = createStorageService(backing);
  const respCheck = await svcCheck.loginResponsible('mateus@enfermagem.com', 'senha_demonstracao123');
  assert.equal(respCheck.ok, true);
  if (!respCheck.ok) return;
  const ctxDemoResp = getAccessContextFromSession(respCheck.session)!;

  const demoPatients = svcCheck.getPatients(ctxDemoResp);
  assert.equal(demoPatients.length, 1);
  assert.equal(demoPatients[0].name, 'Maria');
  assert.equal(demoPatients[0].accessCode, '675421');
  assert.equal(demoPatients[0].responsibleId, respCheck.session.userId);

  const demoMeds = svcCheck.getMedications(ctxDemoResp, demoPatients[0].id);
  assert.equal(demoMeds.length, 4);
  for (const med of demoMeds) {
    assert.ok(med.name.trim().length > 0);
    assert.ok(med.packagePhotoUrl.startsWith('/assets/medicamentos/'));
    assert.ok(med.visualColor?.hex);
    assert.ok(med.visualSymbol?.symbol);
    assert.ok(med.scheduleTimes.length > 0);
    assert.ok(med.doseInstructions.trim().length > 0);
    assert.equal(med.active, true);
  }
  assert.equal(svcCheck.getRecords(ctxDemoResp, demoPatients[0].id).length, 1);
  assert.equal(svcCheck.getAppointments(ctxDemoResp, demoPatients[0].id).length, 1);
  assert.equal(svcCheck.getPrescriptions(ctxDemoResp, demoPatients[0].id).length, 1);

  // 4. Simula armazenamento corrompido/legado (duplicatas demo + URL Unsplash quebrada + ISO em confirmedAt)
  const rawUsers = JSON.parse(backing.getItem('coram_users') || '[]');
  backing.setItem('coram_users', JSON.stringify([...rawUsers, rawUsers[rawUsers.length - 1]]));

  const rawPatients = JSON.parse(backing.getItem('coram_patients') || '[]');
  const mariaRaw = rawPatients.find((p: { id: string }) => p.id === 'demo-patient-maria');
  backing.setItem('coram_patients', JSON.stringify([...rawPatients, { ...mariaRaw }]));

  const rawMeds = JSON.parse(backing.getItem('coram_medications') || '[]');
  const legacyMeds = rawMeds.map((m: { id: string; packagePhotoUrl: string }) =>
    m.id === 'demo-med-vitamina-d'
      ? {
          ...m,
          packagePhotoUrl:
            'https://images.unsplash.com/photo-1550572017-edd951aa8f72?w=500&auto=format&fit=crop&q=80',
        }
      : m
  );
  const dupVitD = legacyMeds.find((m: { id: string }) => m.id === 'demo-med-vitamina-d');
  backing.setItem('coram_medications', JSON.stringify([...legacyMeds, { ...dupVitD }]));

  const rawRecs = JSON.parse(backing.getItem('coram_dose_records') || '[]');
  const legacyRecs = rawRecs.map((r: { id: string }) =>
    r.id === 'demo-rec-losartana-today'
      ? { ...r, confirmedAt: '2026-11-27T08:05:00.000Z', medicationName: '' }
      : r
  );
  backing.setItem('coram_dose_records', JSON.stringify([...legacyRecs, { ...legacyRecs[0] }]));

  // 5. Recarrega: auto-reparo limpa duplicatas demo, corrige foto e histórico, e mantém usuário real intacto
  const svcHealed = createStorageService(backing);
  const restored = svcHealed.restoreSession();
  assert.equal(restored?.role, 'responsavel');
  assert.equal(restored?.userEmail, 'mateus@enfermagem.com');

  const healedPatients = svcHealed.getPatients(ctxDemoResp);
  assert.equal(healedPatients.length, 1);
  assert.equal(healedPatients[0].accessCode, '675421');

  const healedMeds = svcHealed.getMedications(ctxDemoResp, healedPatients[0].id);
  assert.equal(healedMeds.length, 4);
  const healedVitD = healedMeds.find((m) => m.id === 'demo-med-vitamina-d')!;
  assert.equal(healedVitD.packagePhotoUrl, '/assets/medicamentos/vitamina-d.jpg');

  const healedRecs = svcHealed.getRecords(ctxDemoResp, healedPatients[0].id);
  assert.equal(healedRecs.length, 1);
  assert.equal(healedRecs[0].confirmedAt, '08:05');
  assert.equal(healedRecs[0].medicationName, 'Losartana Potássica 50mg');

  // 6. Confirma que os dados do usuário real permanecem 100% intactos e isolados
  svcHealed.clearSession();
  const realLogin = await svcHealed.loginResponsible('beatriz.real@coram.test', 'RealPassword123');
  assert.equal(realLogin.ok, true);
  if (!realLogin.ok) return;
  const ctxRealCheck = getAccessContextFromSession(realLogin.session)!;
  const realPatientsAfter = svcHealed.getPatients(ctxRealCheck);
  assert.equal(realPatientsAfter.length, 1);
  assert.equal(realPatientsAfter[0].id, realPatient.id);
  assert.equal(realPatientsAfter[0].name, 'Seu Joaquim Real');
  const realMedsAfter = svcHealed.getMedications(ctxRealCheck, realPatient.id);
  assert.equal(realMedsAfter.length, 1);
  assert.equal(realMedsAfter[0].name, 'Metformina 850mg');
  assert.equal(
    realMedsAfter[0].doseInstructions,
    '1 comprimido com água após o almoço (editado)'
  );
});

test('Exclusão lógica de paciente remove da listagem, desativa código e QR Code, preserva histórico, persiste após recarregamento e não afeta perfis demonstrativos', async () => {
  const backing = createMockStorage();
  const svc = createStorageService(backing);

  // 1. Responsável real cadastra 2 pacientes com medicamento, registro confirmado e QR Code ativo
  const regA = await svc.registerResponsible({
    role: 'responsavel',
    name: 'Responsável Exclusão',
    email: 'exclusao.a@coram.test',
    password: 'Password123',
  });
  assert.equal(regA.ok, true);
  if (!regA.ok) return;
  const ctxA = getAccessContextFromSession(regA.session)!;

  const patA = svc.savePatient(ctxA, {
    name: 'Dona Clara',
    age: 80,
    consentGiven: true,
    caregiverName: 'Responsável Exclusão',
    healthConditions: 'Hipertensão',
  });
  const patB = svc.savePatient(ctxA, {
    name: 'Seu Pedro',
    age: 76,
    consentGiven: true,
    caregiverName: 'Responsável Exclusão',
  });

  // Define patA como paciente ativo
  svc.setActivePatient(ctxA, patA.id);
  assert.equal(svc.getActivePatient(ctxA)?.id, patA.id);

  const medA = svc.saveMedication(ctxA, {
    patientId: patA.id,
    name: 'Losartana 50mg',
    category: 'Rotina pessoal',
    visualColor: AVAILABLE_COLORS[0],
    visualSymbol: AVAILABLE_SYMBOLS[0],
    packagePhotoUrl: SAMPLE_MEDICINE_IMAGES.losartana,
    prescribedDose: '50 mg',
    doseInstructions: '1 comprimido pela manhã',
    prescribedFrequency: '1x ao dia',
    scheduleTimes: ['08:00'],
    active: true,
    shift: 'manha',
  });
  const recA = svc.confirmDose(ctxA, medA.id, patA.id);
  assert.equal(recA.status, 'confirmed');

  const t0 = Date.UTC(2026, 10, 27, 10, 0, 0);
  const qrA = await svc.generatePatientQrToken(ctxA, patA.id, 'https://coram.app/', 24, t0);
  assert.equal(svc.getActivePatientQrStatus(ctxA, patA.id, t0 + 1000).active, true);

  // 2. Controle de acesso: outro responsável e o próprio idoso NÃO podem excluir patA
  svc.clearSession();
  const regB = await svc.registerResponsible({
    role: 'responsavel',
    name: 'Outro Responsável',
    email: 'exclusao.b@coram.test',
    password: 'Password123',
  });
  assert.equal(regB.ok, true);
  if (!regB.ok) return;
  const ctxB = getAccessContextFromSession(regB.session)!;
  assert.throws(() => svc.deletePatient(ctxB, patA.id, t0 + 2000), UnauthorizedAccessError);

  svc.clearSession();
  const idosoSessionA = svc.loginIdosoByCode(patA.accessCode);
  assert.equal(idosoSessionA.ok, true);
  if (!idosoSessionA.ok) return;
  const ctxIdosoA = getAccessContextFromSession(idosoSessionA.session)!;
  assert.throws(() => svc.deletePatient(ctxIdosoA, patA.id, t0 + 3000), UnauthorizedAccessError);

  // 3. Responsável dono exclui patA (enquanto sessão do idoso de patA estava armazenada)
  const deletedA = svc.deletePatient(ctxA, patA.id, t0 + 5000);
  assert.equal(deletedA.id, patA.id);
  assert.equal(deletedA.deletedAt, new Date(t0 + 5000).toISOString());

  // Sessão ativa do idoso excluído deve ser invalidada imediatamente
  assert.equal(svc.restoreSession(), null);

  // Listagem normal não exibe mais patA; paciente ativo passa para patB
  const remainingPatients = svc.getPatients(ctxA);
  assert.equal(remainingPatients.length, 1);
  assert.equal(remainingPatients[0].id, patB.id);
  assert.equal(svc.getActivePatient(ctxA)?.id, patB.id);

  // Código de acesso de 6 dígitos de patA é rejeitado
  const codeLoginAfter = svc.loginIdosoByCode(patA.accessCode);
  assert.equal(codeLoginAfter.ok, false);

  // QR Code vinculado a patA é imediatamente invalidado e marcado como revogado
  const qrLoginAfter = await svc.loginIdosoByQrToken(qrA.rawToken, t0 + 6000);
  assert.equal(qrLoginAfter.ok, false);
  const rawQrTokens = JSON.parse(backing.getItem('coram_qr_tokens') || '[]') as Array<{
    patientId: string;
    revokedAt?: string;
  }>;
  const patAToken = rawQrTokens.find((t) => t.patientId === patA.id);
  assert.ok(patAToken?.revokedAt);

  // Acesso normal ao perfil excluído é bloqueado
  assert.throws(() => svc.setActivePatient(ctxA, patA.id), UnauthorizedAccessError);
  assert.throws(() => svc.getMedications(ctxA, patA.id), UnauthorizedAccessError);

  // 4. Histórico e paciente arquivado permanecem preservados para integridade
  const allIncludingDeleted = svc.getPatients(ctxA, { includeDeleted: true });
  assert.equal(allIncludingDeleted.length, 2);
  const archivedA = allIncludingDeleted.find((p) => p.id === patA.id);
  assert.ok(archivedA?.deletedAt);

  const rawRecords = JSON.parse(backing.getItem('coram_dose_records') || '[]') as Array<{
    id: string;
    patientId: string;
    status: string;
  }>;
  assert.equal(rawRecords.some((r) => r.id === recA.id && r.patientId === patA.id), true);

  // 5. Após recarregar (nova instância), exclusão persiste, patB continua ativo e perfis demo seguem intactos
  const svcReloaded = createStorageService(backing);
  assert.equal(svcReloaded.getPatients(ctxA).length, 1);
  assert.equal(svcReloaded.getPatients(ctxA)[0].id, patB.id);
  assert.equal(svcReloaded.loginIdosoByCode(patA.accessCode).ok, false);
  assert.equal((await svcReloaded.loginIdosoByQrToken(qrA.rawToken, t0 + 7000)).ok, false);

  // Excluir último paciente ativo deixa getActivePatient === null
  svcReloaded.deletePatient(ctxA, patB.id, t0 + 8000);
  assert.deepEqual(svcReloaded.getPatients(ctxA), []);
  assert.equal(svcReloaded.getActivePatient(ctxA), null);

  // Perfis demonstrativos permanecem 100% íntegros após exclusão de pacientes reais
  const demoResp = await svcReloaded.loginResponsible('mateus@enfermagem.com', 'senha_demonstracao123');
  assert.equal(demoResp.ok, true);
  if (!demoResp.ok) return;
  const ctxDemo = getAccessContextFromSession(demoResp.session)!;
  const demoPatients = svcReloaded.getPatients(ctxDemo);
  assert.equal(demoPatients.length, 1);
  assert.equal(demoPatients[0].name, 'Maria');
  assert.equal(demoPatients[0].accessCode, '675421');
  assert.equal(svcReloaded.getMedications(ctxDemo, demoPatients[0].id).length, 4);

  svcReloaded.clearSession();
  const demoIdoso = svcReloaded.loginIdosoByCode('675421');
  assert.equal(demoIdoso.ok, true);
});

test('Fotografia obrigatória no cadastro e edição de medicamentos reais, com substituição e preservação nos perfis demonstrativos', async () => {
  const backing = createMockStorage();
  const svc = createStorageService(backing);

  const reg = await svc.registerResponsible({
    role: 'responsavel',
    name: 'Cuidadora Foto',
    email: 'foto.med@coram.test',
    password: 'Password123',
  });
  assert.equal(reg.ok, true);
  if (!reg.ok) return;
  const ctx = getAccessContextFromSession(reg.session)!;

  const pat = svc.savePatient(ctx, {
    name: 'Dona Helena',
    age: 82,
    consentGiven: true,
    caregiverName: 'Cuidadora Foto',
  });

  const baseMedInput = {
    patientId: pat.id,
    name: 'Captopril 25mg',
    category: 'Rotina pessoal' as const,
    visualColor: AVAILABLE_COLORS[0],
    visualSymbol: AVAILABLE_SYMBOLS[0],
    prescribedDose: '25 mg',
    doseInstructions: '1 comprimido com água',
    prescribedFrequency: '1 vez ao dia',
    scheduleTimes: ['09:00'],
    active: true,
    shift: 'manha' as const,
  };

  // 1. Impede cadastro sem foto ou com valor inválido
  assert.throws(
    () => svc.saveMedication(ctx, { ...baseMedInput, packagePhotoUrl: '' }),
    /fotografia válida/i
  );
  assert.throws(
    () => svc.saveMedication(ctx, { ...baseMedInput, packagePhotoUrl: '   ' }),
    /fotografia válida/i
  );
  assert.throws(
    () => svc.saveMedication(ctx, { ...baseMedInput, packagePhotoUrl: 'javascript:alert(1)' }),
    /fotografia válida/i
  );
  assert.equal(svc.getMedications(ctx, pat.id).length, 0);

  // 2. Permite cadastrar com foto válida (data URL gerada por galeria/câmera) e persiste
  const photo1 = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2w==';
  const photo2 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

  const created = svc.saveMedication(ctx, { ...baseMedInput, packagePhotoUrl: photo1 });
  assert.equal(created.packagePhotoUrl, photo1);
  assert.equal(svc.getMedications(ctx, pat.id).length, 1);

  // 3. Edição preserva foto existente e bloqueia tentativa de remover foto
  assert.throws(
    () => svc.saveMedication(ctx, { ...created, packagePhotoUrl: '' }),
    /fotografia válida/i
  );
  const editedKeepPhoto = svc.saveMedication(ctx, {
    ...created,
    prescribedDose: '50 mg',
  });
  assert.equal(editedKeepPhoto.packagePhotoUrl, photo1);
  assert.equal(editedKeepPhoto.prescribedDose, '50 mg');

  // 4. Edição permite substituir foto e persiste após recarregamento
  const editedNewPhoto = svc.saveMedication(ctx, {
    ...editedKeepPhoto,
    packagePhotoUrl: photo2,
  });
  assert.equal(editedNewPhoto.packagePhotoUrl, photo2);

  const svcReloaded = createStorageService(backing);
  const persistedMeds = svcReloaded.getMedications(ctx, pat.id);
  assert.equal(persistedMeds.length, 1);
  assert.equal(persistedMeds[0].packagePhotoUrl, photo2);
  assert.equal(persistedMeds[0].prescribedDose, '50 mg');

  // 5. Perfis demonstrativos: medicamentos preexistentes preservam imagem ilustrativa ao editar
  //    sem exigir nova captura, e também permitem substituição persistida
  svcReloaded.clearSession();
  const demoLogin = await svcReloaded.loginResponsible(
    'mateus@enfermagem.com',
    'senha_demonstracao123'
  );
  assert.equal(demoLogin.ok, true);
  if (!demoLogin.ok) return;
  const ctxDemo = getAccessContextFromSession(demoLogin.session)!;
  const maria = svcReloaded.getPatients(ctxDemo)[0];
  const mariaMeds = svcReloaded.getMedications(ctxDemo, maria.id);
  const losartana = mariaMeds.find((m) => m.id === 'demo-med-losartana')!;
  const omeprazol = mariaMeds.find((m) => m.id === 'demo-med-omeprazol')!;

  // Editar Losartana sem recapturar foto mantém imagem ilustrativa
  const losartanaEdited = svcReloaded.saveMedication(ctxDemo, {
    ...losartana,
    prescriptionNotes: 'Tomar após café',
  });
  assert.equal(losartanaEdited.packagePhotoUrl, SAMPLE_MEDICINE_IMAGES.losartana);

  // Substituir foto de Omeprazol no perfil demonstrativo persiste após recarregamento
  const omeprazolReplaced = svcReloaded.saveMedication(ctxDemo, {
    ...omeprazol,
    packagePhotoUrl: photo2,
  });
  assert.equal(omeprazolReplaced.packagePhotoUrl, photo2);

  const svcDemoReload = createStorageService(backing);
  const mariaMedsAfter = svcDemoReload.getMedications(ctxDemo, maria.id);
  assert.equal(
    mariaMedsAfter.find((m) => m.id === 'demo-med-losartana')?.packagePhotoUrl,
    SAMPLE_MEDICINE_IMAGES.losartana
  );
  assert.equal(
    mariaMedsAfter.find((m) => m.id === 'demo-med-omeprazol')?.packagePhotoUrl,
    photo2
  );
});

test('Login demonstrativo do responsável recupera hash legado/corrompido sem afetar usuários reais nem acesso do idoso', async () => {
  const backing = createMockStorage();

  // Simula estado legado no navegador onde mateus@enfermagem.com possui hash antigo/inválido
  // ao lado de uma conta real previamente cadastrada
  const svcSeed = createStorageService(backing);
  const realReg = await svcSeed.registerResponsible({
    name: 'Dra. Helena Real',
    email: 'helena.real@coram.test',
    password: 'RealPassword987',
    role: 'profissional',
  });
  assert.equal(realReg.ok, true);
  svcSeed.clearSession();

  const existingUsers = JSON.parse(backing.getItem('coram_users') || '[]');
  const corruptedUsers = existingUsers.map((u: { id: string; passwordHash: string }) =>
    u.id === 'demo-user-mateus'
      ? { ...u, passwordHash: 'pbkdf2_sha256$stale_or_corrupted_legacy_hash_0000' }
      : u
  );
  backing.setItem('coram_users', JSON.stringify(corruptedUsers));

  const svc = createStorageService(backing);

  // 1. E-mail inválido e senha errada continuam sendo rejeitados
  const invalidEmail = await svc.loginResponsible('mateus-sem-arroba', 'senha_demonstracao123');
  assert.equal(invalidEmail.ok, false);

  const wrongPassword = await svc.loginResponsible('mateus@enfermagem.com', 'senha_incorreta');
  assert.equal(wrongPassword.ok, false);

  const almostRightPassword = await svc.loginResponsible(
    'mateus@enfermagem.com',
    'senha_demonstracao1234'
  );
  assert.equal(almostRightPassword.ok, false);

  // 2. Credenciais demonstrativas válidas autorreparam o hash e concluem o login
  const demoOk = await svc.loginResponsible(' mateus@enfermagem.com ', ' senha_demonstracao123 ');
  assert.equal(demoOk.ok, true);
  if (!demoOk.ok) return;
  assert.equal(demoOk.session.userEmail, 'mateus@enfermagem.com');
  assert.equal(demoOk.session.role, 'responsavel');

  // Nenhuma senha em texto puro é persistida no storage
  assert.equal((backing.getItem('coram_users') || '').includes('senha_demonstracao123'), false);

  // 3. Conta real permanece íntegra com sua senha original
  svc.clearSession();
  const realWrong = await svc.loginResponsible('helena.real@coram.test', 'senha_demonstracao123');
  assert.equal(realWrong.ok, false);

  const realOk = await svc.loginResponsible('helena.real@coram.test', 'RealPassword987');
  assert.equal(realOk.ok, true);

  // 4. Acesso demonstrativo do idoso por código 675421 segue funcionando normalmente
  svc.clearSession();
  const idosoOk = svc.loginIdosoByCode('675421');
  assert.equal(idosoOk.ok, true);
  if (idosoOk.ok) {
    assert.equal(idosoOk.session.patientName, 'Maria');
  }
});







