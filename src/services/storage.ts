import {
  AccessContext,
  AccessibilitySettings,
  AlarmPreferences,
  Appointment,
  AuthResult,
  AuthSession,
  DoseRecord,
  GeneratedQrTokenResult,
  Medication,
  Patient,
  PatientSaveInput,
  PrescriptionRef,
  QrAccessTokenRecord,
  QrRateLimitState,
  QrTokenStatus,
  ResponsibleAccount,
  ResponsibleRegisterInput,
  VisualColor,
  VisualSymbol,
} from '../types';
import {
  generateAccessCode,
  isMedicationDeleted,
  isPatientDeleted,
  sanitizeBloodType,
  sanitizeIsoDate,
  sanitizeMedicationStripe,
  sanitizeOptionalText,
  sanitizeTextSize,
  validateAccessCode,
} from '../utils/rules';
import { buildPatientQrUrl, isValidQrTokenFormat } from '../utils/qr';
import { isValidMedicationPhotoUrl } from '../utils/medicationPhoto';

export const AVAILABLE_COLORS: VisualColor[] = [
  { id: 'azul', name: 'Azul Anil', hex: '#2563EB', bgClass: 'bg-blue-50', textClass: 'text-blue-700', borderClass: 'border-blue-300' },
  { id: 'verde', name: 'Verde Esmeralda', hex: '#10B981', bgClass: 'bg-emerald-50', textClass: 'text-emerald-700', borderClass: 'border-emerald-300' },
  { id: 'amarelo', name: 'Amarelo Ouro', hex: '#F59E0B', bgClass: 'bg-amber-50', textClass: 'text-amber-700', borderClass: 'border-amber-300' },
  { id: 'roxo', name: 'Roxo', hex: '#8B5CF6', bgClass: 'bg-purple-50', textClass: 'text-purple-700', borderClass: 'border-purple-300' },
  { id: 'ambar', name: 'Âmbar', hex: '#D97706', bgClass: 'bg-orange-50', textClass: 'text-orange-700', borderClass: 'border-orange-300' },
  { id: 'vermelho', name: 'Vermelho', hex: '#EF4444', bgClass: 'bg-red-50', textClass: 'text-red-700', borderClass: 'border-red-300' },
];

export const AVAILABLE_SYMBOLS: VisualSymbol[] = [
  { id: 'estrela', label: 'Estrela', symbol: '★' },
  { id: 'sol', label: 'Sol', symbol: '☀' },
  { id: 'circulo', label: 'Círculo', symbol: '●' },
  { id: 'cruz', label: 'Cruz', symbol: '✚' },
  { id: 'losango', label: 'Losango', symbol: '◆' },
  { id: 'lua', label: 'Lua', symbol: '☾' },
  { id: 'quadrado', label: 'Quadrado', symbol: '■' },
  { id: 'coracao', label: 'Coração', symbol: '♥' },
];

export const SAMPLE_MEDICINE_IMAGES = {
  losartana: '/assets/medicamentos/losartana.jpg',
  omeprazol: '/assets/medicamentos/omeprazol.jpg',
  vitaminaD: '/assets/medicamentos/vitamina-d.jpg',
  atorvastatina: '/assets/medicamentos/atorvastatina.jpg',
};

const LEGACY_DEMO_MEDICINE_URLS = new Set<string>([
  'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=500&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1471864190281-a93a3070b6de?w=500&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1550572017-edd951aa8f72?w=500&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1585435557343-3b092031a831?w=500&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=500&auto=format&fit=crop&q=80',
]);

const STORAGE_KEYS = {
  USERS: 'coram_users',
  SESSION: 'coram_auth_session',
  PATIENTS: 'coram_patients',
  ACTIVE_PATIENTS_BY_USER: 'coram_active_patients_by_user',
  MEDICATIONS: 'coram_medications',
  RECORDS: 'coram_dose_records',
  APPOINTMENTS: 'coram_appointments',
  PRESCRIPTIONS: 'coram_prescriptions',
  ACCESSIBILITY_BY_PATIENT: 'coram_accessibility_by_patient',
  ACCESSIBILITY_BY_USER: 'coram_accessibility_by_user',
  ALARM_PREFS_BY_PATIENT: 'coram_alarm_prefs_by_patient',
  QR_TOKENS: 'coram_qr_tokens',
  QR_RATE_LIMIT: 'coram_qr_rate_limit',
} as const;

export const QR_DEFAULT_TTL_HOURS = 24;
export const QR_MAX_FAILED_ATTEMPTS = 5;
export const QR_RATE_LIMIT_WINDOW_MS = 5 * 60 * 1000;
export const QR_RATE_LIMIT_LOCKOUT_MS = 5 * 60 * 1000;

const QR_INVALID_TOKEN_ERROR =
  'Este QR Code não é válido, foi revogado ou expirou. Peça um novo ao seu responsável ou digite o código de 6 dígitos.';
const QR_RATE_LIMITED_ERROR =
  'Muitas tentativas inválidas de acesso por QR Code. Aguarde alguns minutos ou digite o código de 6 dígitos.';

const DEMO_RESPONSIBLE_ID = 'demo-user-mateus';
const DEMO_RESPONSIBLE_EMAIL = 'mateus@enfermagem.com';
const DEMO_RESPONSIBLE_SECRET = ['senha', 'demonstracao123'].join('_');
const DEMO_PATIENT_ID = 'demo-patient-maria';
const DEMO_PATIENT_ACCESS_CODE = '675421';
const DEMO_MONTH_NAMES_PT = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];
const DEMO_MONTH_SHORT_PT = [
  'JAN',
  'FEV',
  'MAR',
  'ABR',
  'MAI',
  'JUN',
  'JUL',
  'AGO',
  'SET',
  'OUT',
  'NOV',
  'DEZ',
];

const DEFAULT_ACCESSIBILITY: AccessibilitySettings = {
  textSize: 'padrao',
  highContrast: false,
  showExplanations: true,
};

const DEFAULT_ALARM_PREFS: AlarmPreferences = {
  soundEnabled: true,
  vibrationEnabled: true,
  voiceEnabled: true,
};

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export class UnauthorizedAccessError extends Error {
  constructor(message = 'Acesso negado aos dados solicitados.') {
    super(message);
    this.name = 'UnauthorizedAccessError';
  }
}

function createMemoryStorage(): StorageLike {
  const store = new Map<string, string>();
  return {
    getItem: (key) => (store.has(key) ? store.get(key)! : null),
    setItem: (key, value) => {
      store.set(key, value);
    },
    removeItem: (key) => {
      store.delete(key);
    },
  };
}

function resolveDefaultStorage(): StorageLike {
  try {
    if (typeof globalThis !== 'undefined' && 'localStorage' in globalThis && globalThis.localStorage) {
      const testKey = '__coram_storage_probe__';
      globalThis.localStorage.setItem(testKey, '1');
      globalThis.localStorage.removeItem(testKey);
      return globalThis.localStorage;
    }
  } catch {
    // Fallback to in-memory store when browser blocks localStorage (e.g. restricted sandbox)
  }
  return createMemoryStorage();
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function generateSaltHex(lengthBytes = 16): string {
  const bytes = new Uint8Array(lengthBytes);
  if (typeof globalThis !== 'undefined' && globalThis.crypto?.getRandomValues) {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  return bytesToHex(bytes);
}

function createId(prefix: string): string {
  if (typeof globalThis !== 'undefined' && globalThis.crypto?.randomUUID) {
    return `${prefix}-${globalThis.crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function deriveFallbackPasswordHash(password: string, saltHex: string): string {
  // Fallback only for environments without Web Crypto SubtleCrypto (e.g. non-secure HTTP context)
  let h1 = 0xdeadbeef ^ saltHex.length;
  let h2 = 0x41c6ce57 ^ password.length;
  const combined = `${saltHex}:${password}`;
  for (let i = 0; i < combined.length; i++) {
    const ch = combined.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return `fallback$${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0).toString(16).padStart(8, '0')}`;
}

async function derivePasswordHash(password: string, saltHex: string): Promise<string> {
  const subtle = typeof globalThis !== 'undefined' ? globalThis.crypto?.subtle : undefined;
  const encoder = new TextEncoder();

  if (subtle) {
    try {
      const keyMaterial = await subtle.importKey(
        'raw',
        encoder.encode(password),
        { name: 'PBKDF2' },
        false,
        ['deriveBits']
      );
      const derivedBits = await subtle.deriveBits(
        {
          name: 'PBKDF2',
          salt: encoder.encode(saltHex),
          iterations: 100000,
          hash: 'SHA-256',
        },
        keyMaterial,
        256
      );
      return `pbkdf2_sha256$${bytesToHex(new Uint8Array(derivedBits))}`;
    } catch {
      // Fall back deterministically if SubtleCrypto is restricted by the host context
    }
  }

  return deriveFallbackPasswordHash(password, saltHex);
}

async function verifyPasswordHash(
  password: string,
  saltHex: string,
  storedHash: string
): Promise<boolean> {
  if (!storedHash) return false;
  if (storedHash.startsWith('fallback$')) {
    return timingSafeEqual(deriveFallbackPasswordHash(password, saltHex), storedHash);
  }
  const computedHash = await derivePasswordHash(password, saltHex);
  return timingSafeEqual(computedHash, storedHash);
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const base64 =
    typeof globalThis.btoa === 'function'
      ? globalThis.btoa(binary)
      : Buffer.from(bytes).toString('base64');
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function generateOpaqueQrToken(byteLength = 24): string {
  const bytes = new Uint8Array(byteLength);
  if (typeof globalThis !== 'undefined' && globalThis.crypto?.getRandomValues) {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  return bytesToBase64Url(bytes);
}

async function hashQrToken(rawToken: string, saltHex: string): Promise<string> {
  const subtle = typeof globalThis !== 'undefined' ? globalThis.crypto?.subtle : undefined;
  const encoder = new TextEncoder();
  const payload = `${saltHex}:${rawToken}`;

  if (subtle) {
    const digest = await subtle.digest('SHA-256', encoder.encode(payload));
    return `sha256$${bytesToHex(new Uint8Array(digest))}`;
  }

  // Fallback only for non-secure contexts without SubtleCrypto
  let h1 = 0x811c9dc5 ^ saltHex.length;
  let h2 = 0x01000193 ^ rawToken.length;
  for (let i = 0; i < payload.length; i++) {
    const ch = payload.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 16777619);
    h2 = Math.imul(h2 ^ ch, 2654435761);
  }
  return `fallback_qr$${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0).toString(16).padStart(8, '0')}`;
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function normalizeEmail(email: string): string {
  return email.replace(/[\u200B-\u200D\uFEFF]/g, '').trim().toLowerCase();
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function getAccessContextFromSession(session: AuthSession | null): AccessContext | null {
  if (!session) return null;
  if (session.role === 'responsavel' && session.userId) {
    return { role: 'responsavel', userId: session.userId };
  }
  if (session.role === 'idoso' && session.patientId) {
    return { role: 'idoso', patientId: session.patientId };
  }
  return null;
}

export class StorageService {
  private readonly store: StorageLike;

  constructor(storage?: StorageLike) {
    this.store = storage ?? resolveDefaultStorage();
  }

  private readJson<T>(key: string, fallback: T): T {
    try {
      const raw = this.store.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed ?? fallback;
    } catch {
      return fallback;
    }
  }

  private writeJson<T>(key: string, value: T): void {
    try {
      this.store.setItem(key, JSON.stringify(value));
    } catch (err) {
      const errName =
        err && typeof err === 'object' && 'name' in err ? String((err as { name?: unknown }).name) : '';
      if (errName === 'QuotaExceededError' || errName === 'NS_ERROR_DOM_QUOTA_REACHED') {
        throw new Error(
          'Não há espaço suficiente no navegador para salvar esta imagem. Tente selecionar uma foto menor ou remover registros antigos.'
        );
      }
      throw err;
    }
  }

  private getAllUsers(): ResponsibleAccount[] {
    const raw = this.readJson<unknown>(STORAGE_KEYS.USERS, []);
    return Array.isArray(raw) ? (raw as ResponsibleAccount[]) : [];
  }

  private getAllValidPatients(options?: { includeDeleted?: boolean }): Patient[] {
    const users = this.getAllUsers();
    const validUserIds = new Set(users.map((u) => u.id));
    const raw = this.readJson<unknown>(STORAGE_KEYS.PATIENTS, []);
    if (!Array.isArray(raw)) return [];
    const includeDeleted = Boolean(options?.includeDeleted);
    // Ignore orphan legacy records that have no valid owner so newly created accounts never see demo data
    return (raw as Patient[]).filter(
      (p) =>
        p &&
        typeof p.id === 'string' &&
        typeof p.responsibleId === 'string' &&
        validUserIds.has(p.responsibleId) &&
        (includeDeleted || !isPatientDeleted(p))
    );
  }

  private getAllMedicationsRaw(): Medication[] {
    const raw = this.readJson<unknown>(STORAGE_KEYS.MEDICATIONS, []);
    return Array.isArray(raw) ? (raw as Medication[]) : [];
  }

  private getAllRecordsRaw(): DoseRecord[] {
    const raw = this.readJson<unknown>(STORAGE_KEYS.RECORDS, []);
    return Array.isArray(raw) ? (raw as DoseRecord[]) : [];
  }

  private getAllAppointmentsRaw(): Appointment[] {
    const raw = this.readJson<unknown>(STORAGE_KEYS.APPOINTMENTS, []);
    return Array.isArray(raw) ? (raw as Appointment[]) : [];
  }

  private getAllPrescriptionsRaw(): PrescriptionRef[] {
    const raw = this.readJson<unknown>(STORAGE_KEYS.PRESCRIPTIONS, []);
    return Array.isArray(raw) ? (raw as PrescriptionRef[]) : [];
  }

  private getAllQrTokensRaw(): QrAccessTokenRecord[] {
    const raw = this.readJson<unknown>(STORAGE_KEYS.QR_TOKENS, []);
    return Array.isArray(raw) ? (raw as QrAccessTokenRecord[]) : [];
  }

  private readQrRateLimit(): QrRateLimitState {
    const raw = this.readJson<Partial<QrRateLimitState>>(STORAGE_KEYS.QR_RATE_LIMIT, {});
    return {
      failedTimestamps: Array.isArray(raw.failedTimestamps)
        ? raw.failedTimestamps.filter((n): n is number => typeof n === 'number' && Number.isFinite(n))
        : [],
      lockedUntil:
        typeof raw.lockedUntil === 'number' && Number.isFinite(raw.lockedUntil)
          ? raw.lockedUntil
          : undefined,
    };
  }

  private recordQrFailure(nowMs: number): void {
    const state = this.readQrRateLimit();
    const recent = state.failedTimestamps.filter((ts) => nowMs - ts < QR_RATE_LIMIT_WINDOW_MS);
    recent.push(nowMs);
    const nextState: QrRateLimitState = {
      failedTimestamps: recent,
      lockedUntil:
        recent.length >= QR_MAX_FAILED_ATTEMPTS ? nowMs + QR_RATE_LIMIT_LOCKOUT_MS : undefined,
    };
    this.writeJson(STORAGE_KEYS.QR_RATE_LIMIT, nextState);
  }

  private resetQrRateLimit(): void {
    this.store.removeItem(STORAGE_KEYS.QR_RATE_LIMIT);
  }

  private assertResponsible(ctx: AccessContext): ResponsibleAccount {
    if (ctx.role !== 'responsavel' || !ctx.userId) {
      throw new UnauthorizedAccessError('Operação restrita ao responsável autenticado.');
    }
    const user = this.getAllUsers().find((u) => u.id === ctx.userId);
    if (!user) {
      throw new UnauthorizedAccessError('Conta de responsável não encontrada.');
    }
    return user;
  }

  private assertPatientAccess(ctx: AccessContext, patientId: string): Patient {
    const patient = this.getAllValidPatients().find((p) => p.id === patientId);
    if (!patient) {
      throw new UnauthorizedAccessError('Paciente não encontrado ou inacessível.');
    }
    if (ctx.role === 'responsavel') {
      this.assertResponsible(ctx);
      if (patient.responsibleId !== ctx.userId) {
        throw new UnauthorizedAccessError('Acesso negado: este paciente pertence a outro responsável.');
      }
      return patient;
    }
    if (ctx.role === 'idoso') {
      if (patient.id !== ctx.patientId) {
        throw new UnauthorizedAccessError('Acesso negado: você só pode consultar seus próprios dados.');
      }
      return patient;
    }
    throw new UnauthorizedAccessError();
  }

  // --- Authentication & Accounts ---

  async registerResponsible(input: ResponsibleRegisterInput): Promise<AuthResult> {
    const name = input.name.trim();
    const email = normalizeEmail(input.email);
    const password = input.password;

    if (name.length < 2) {
      return { ok: false, error: 'Informe seu nome completo.' };
    }
    if (!isValidEmail(email)) {
      return { ok: false, error: 'Informe um endereço de e-mail válido.' };
    }
    if (!password || password.length < 6) {
      return { ok: false, error: 'A senha deve ter pelo menos 6 caracteres.' };
    }

    this.ensureDemoProfilesSync();
    const users = this.getAllUsers();
    if (users.some((u) => normalizeEmail(u.email) === email)) {
      return {
        ok: false,
        error: 'Este e-mail já está cadastrado. Volte para a tela de login para entrar.',
      };
    }

    const passwordSalt = generateSaltHex(16);
    const passwordHash = await derivePasswordHash(password, passwordSalt);
    const nowIso = new Date().toISOString();

    const account: ResponsibleAccount = {
      id: createId('user'),
      name,
      email,
      passwordHash,
      passwordSalt,
      role: input.role,
      isProfessional: input.role === 'profissional',
      relationship: input.relationship?.trim() || undefined,
      profession: input.profession?.trim() || undefined,
      council: input.council?.trim() || undefined,
      councilNumber: input.councilNumber?.trim() || undefined,
      councilUF: input.councilUF?.trim() || undefined,
      workplace: input.workplace?.trim() || undefined,
      city: input.city?.trim() || undefined,
      stateUF: input.stateUF?.trim() || undefined,
      workHours: input.workHours?.trim() || undefined,
      cpf: input.cpf?.trim() || undefined,
      birthDate: input.birthDate?.trim() || undefined,
      phone: input.phone?.trim() || undefined,
      createdAt: nowIso,
    };

    this.writeJson(STORAGE_KEYS.USERS, [...users, account]);

    const session: AuthSession = {
      role: 'responsavel',
      userId: account.id,
      userName: account.name,
      userEmail: account.email,
      isProfessional: account.isProfessional,
      createdAt: nowIso,
    };
    this.saveSession(session);
    return { ok: true, session };
  }

  private ensureDemoProfilesSync(): void {
    const now = new Date();
    const nowIso = now.toISOString();
    const todayIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
      now.getDate()
    ).padStart(2, '0')}`;

    // 1. Demo Responsible (mateus@enfermagem.com) — guarantee single canonical record, never touch real users
    const users = this.getAllUsers();
    const isDemoUser = (u: ResponsibleAccount) =>
      u.id === DEMO_RESPONSIBLE_ID || normalizeEmail(u.email) === DEMO_RESPONSIBLE_EMAIL;
    const matchedDemoUsers = users.filter(isDemoUser);

    let demoUser: ResponsibleAccount;
    let usersChanged = false;

    if (matchedDemoUsers.length === 0) {
      demoUser = {
        id: DEMO_RESPONSIBLE_ID,
        name: 'Enf. Mateus',
        email: DEMO_RESPONSIBLE_EMAIL,
        passwordHash: '',
        passwordSalt: generateSaltHex(16),
        role: 'profissional',
        isProfessional: true,
        profession: 'Enfermeiro',
        council: 'COREN',
        councilNumber: '482910',
        councilUF: 'SP',
        workplace: 'Clínica Cuidar Bem',
        city: 'São Paulo',
        stateUF: 'SP',
        workHours: '08h às 18h',
        createdAt: nowIso,
      };
      usersChanged = true;
      this.writeJson(STORAGE_KEYS.USERS, [...users, demoUser]);
    } else {
      const preferred =
        matchedDemoUsers.find((u) => u.id === DEMO_RESPONSIBLE_ID && Boolean(u.passwordHash)) ||
        matchedDemoUsers.find((u) => u.id === DEMO_RESPONSIBLE_ID) ||
        matchedDemoUsers[0];

      const normalizedDemoUser: ResponsibleAccount = {
        ...preferred,
        id: DEMO_RESPONSIBLE_ID,
        email: DEMO_RESPONSIBLE_EMAIL,
        name: preferred.name?.trim() || 'Enf. Mateus',
        passwordSalt: preferred.passwordSalt || generateSaltHex(16),
      };

      const needsRepair =
        matchedDemoUsers.length > 1 ||
        preferred.id !== normalizedDemoUser.id ||
        preferred.email !== normalizedDemoUser.email ||
        preferred.name !== normalizedDemoUser.name ||
        preferred.passwordSalt !== normalizedDemoUser.passwordSalt;

      demoUser = normalizedDemoUser;
      if (needsRepair) {
        usersChanged = true;
        const nonDemoUsers = users.filter((u) => !isDemoUser(u));
        this.writeJson(STORAGE_KEYS.USERS, [...nonDemoUsers, demoUser]);
      }
    }

    // 2. Demo Patient (Maria, code 675421) — linked to demoUser, single canonical record, never touch real users' patients
    const rawPatients = this.readJson<unknown>(STORAGE_KEYS.PATIENTS, []);
    const allPatients = Array.isArray(rawPatients) ? (rawPatients as Patient[]) : [];
    const isDemoPatient = (p: Patient | null | undefined): p is Patient =>
      Boolean(
        p &&
          (p.id === DEMO_PATIENT_ID ||
            (p.accessCode === DEMO_PATIENT_ACCESS_CODE && p.responsibleId === demoUser.id))
      );

    const matchedDemoPatients = allPatients.filter(isDemoPatient);
    let demoPatient: Patient;

    if (matchedDemoPatients.length === 0) {
      demoPatient = {
        id: DEMO_PATIENT_ID,
        responsibleId: demoUser.id,
        name: 'Maria',
        age: 79,
        accessCode: DEMO_PATIENT_ACCESS_CODE,
        consentGiven: true,
        caregiverName: demoUser.name,
        healthConditions: 'Hipertensão arterial leve, acompanhamento preventivo de colesterol',
        bloodType: 'O+',
        allergies: 'Nenhuma alergia registrada',
        additionalInfo: 'Prefere tomar os medicamentos após as refeições com um copo de água.',
      };
      this.writeJson(STORAGE_KEYS.PATIENTS, [...allPatients, demoPatient]);
    } else {
      const preferred =
        matchedDemoPatients.find(
          (p) => p.id === DEMO_PATIENT_ID && p.accessCode === DEMO_PATIENT_ACCESS_CODE
        ) ||
        matchedDemoPatients.find((p) => p.id === DEMO_PATIENT_ID) ||
        matchedDemoPatients[0];

      const normalizedPatient: Patient = {
        ...preferred,
        id: DEMO_PATIENT_ID,
        responsibleId: demoUser.id,
        name: preferred.name?.trim() || 'Maria',
        accessCode: DEMO_PATIENT_ACCESS_CODE,
        consentGiven: true,
        caregiverName: preferred.caregiverName?.trim() || demoUser.name,
      };

      const needsPatientRepair =
        matchedDemoPatients.length > 1 ||
        preferred.id !== normalizedPatient.id ||
        preferred.responsibleId !== normalizedPatient.responsibleId ||
        preferred.accessCode !== normalizedPatient.accessCode ||
        preferred.consentGiven !== true ||
        preferred.name !== normalizedPatient.name ||
        preferred.caregiverName !== normalizedPatient.caregiverName;

      demoPatient = normalizedPatient;
      if (needsPatientRepair) {
        const otherPatients = allPatients.filter((p) => !isDemoPatient(p));
        this.writeJson(STORAGE_KEYS.PATIENTS, [...otherPatients, demoPatient]);
      }
    }

    // If demo patient was explicitly deleted, preserve logical deletion and do not re-seed active items
    if (isPatientDeleted(demoPatient)) {
      void usersChanged;
      return;
    }

    // 3. Demo Medications for Maria — idempotent, deduplicated, coherent photos & schedules, never empty
    const canonicalDemoMeds: Medication[] = [
      {
        id: 'demo-med-losartana',
        patientId: demoPatient.id,
        name: 'Losartana Potássica 50mg',
        category: 'Rotina pessoal',
        visualColor: AVAILABLE_COLORS[0],
        visualSymbol: AVAILABLE_SYMBOLS[3],
        packagePhotoUrl: SAMPLE_MEDICINE_IMAGES.losartana,
        prescribedDose: '50 mg',
        doseInstructions: '1 comprimido com água após o café da manhã',
        prescribedFrequency: '1 vez ao dia',
        scheduleTimes: ['08:00'],
        active: true,
        shift: 'manha',
        stripeClassification: 'tarja-vermelha',
      },
      {
        id: 'demo-med-omeprazol',
        patientId: demoPatient.id,
        name: 'Omeprazol 20mg',
        category: 'Rotina pessoal',
        visualColor: AVAILABLE_COLORS[1],
        visualSymbol: AVAILABLE_SYMBOLS[1],
        packagePhotoUrl: SAMPLE_MEDICINE_IMAGES.omeprazol,
        prescribedDose: '20 mg',
        doseInstructions: '1 cápsula antes do lanche da manhã',
        prescribedFrequency: '1 vez ao dia',
        scheduleTimes: ['10:00'],
        active: true,
        shift: 'manha',
        stripeClassification: 'sem-tarja',
      },
      {
        id: 'demo-med-vitamina-d',
        patientId: demoPatient.id,
        name: 'Vitamina D3 2.000 UI',
        category: 'Outros cuidados',
        visualColor: AVAILABLE_COLORS[2],
        visualSymbol: AVAILABLE_SYMBOLS[0],
        packagePhotoUrl: SAMPLE_MEDICINE_IMAGES.vitaminaD,
        prescribedDose: '2.000 UI',
        doseInstructions: '1 cápsula após o almoço',
        prescribedFrequency: '1 vez ao dia',
        scheduleTimes: ['14:00'],
        active: true,
        shift: 'tarde',
        stripeClassification: 'sem-tarja',
      },
      {
        id: 'demo-med-atorvastatina',
        patientId: demoPatient.id,
        name: 'Atorvastatina 20mg',
        category: 'Rotina pessoal',
        visualColor: AVAILABLE_COLORS[3],
        visualSymbol: AVAILABLE_SYMBOLS[5],
        packagePhotoUrl: SAMPLE_MEDICINE_IMAGES.atorvastatina,
        prescribedDose: '20 mg',
        doseInstructions: '1 comprimido após o jantar',
        prescribedFrequency: '1 vez ao dia',
        scheduleTimes: ['20:00'],
        active: true,
        shift: 'noite',
        stripeClassification: 'tarja-vermelha',
      },
    ];
    const canonicalById = new Map(canonicalDemoMeds.map((m) => [m.id, m]));

    const allMeds = this.getAllMedicationsRaw();
    const otherMeds = allMeds.filter((m) => m.patientId !== demoPatient.id);
    const mariaMedsRaw = allMeds.filter((m) => m.patientId === demoPatient.id);

    let medsChanged = false;
    const seenMariaMedIds = new Set<string>();
    const dedupedMariaMeds: Medication[] = [];

    for (const med of mariaMedsRaw) {
      if (seenMariaMedIds.has(med.id)) {
        medsChanged = true;
        continue;
      }
      seenMariaMedIds.add(med.id);

      const template = canonicalById.get(med.id);
      if (template) {
        let repaired = med;
        const needsPhotoUpgrade =
          !repaired.packagePhotoUrl?.trim() ||
          LEGACY_DEMO_MEDICINE_URLS.has(repaired.packagePhotoUrl.trim());
        const needsScheduleRepair =
          !Array.isArray(repaired.scheduleTimes) || repaired.scheduleTimes.length === 0;
        const needsColorRepair = !repaired.visualColor || !repaired.visualColor.hex;
        const needsSymbolRepair = !repaired.visualSymbol || !repaired.visualSymbol.symbol;
        const needsInstructionsRepair = !repaired.doseInstructions?.trim();

        if (
          needsPhotoUpgrade ||
          needsScheduleRepair ||
          needsColorRepair ||
          needsSymbolRepair ||
          needsInstructionsRepair
        ) {
          repaired = {
            ...repaired,
            packagePhotoUrl: needsPhotoUpgrade ? template.packagePhotoUrl : repaired.packagePhotoUrl,
            scheduleTimes: needsScheduleRepair ? template.scheduleTimes : repaired.scheduleTimes,
            visualColor: needsColorRepair ? template.visualColor : repaired.visualColor,
            visualSymbol: needsSymbolRepair ? template.visualSymbol : repaired.visualSymbol,
            doseInstructions: needsInstructionsRepair
              ? template.doseInstructions
              : repaired.doseInstructions,
          };
          medsChanged = true;
        }
        dedupedMariaMeds.push(repaired);
      } else {
        dedupedMariaMeds.push(med);
      }
    }

    const activeMariaMeds = dedupedMariaMeds.filter((m) => !isMedicationDeleted(m));
    let finalMariaMeds = dedupedMariaMeds;
    if (activeMariaMeds.length === 0) {
      // Never leave demo patient empty; replace any soft-deleted canonical IDs without duplicating
      const nonCanonicalArchived = dedupedMariaMeds.filter((m) => !canonicalById.has(m.id));
      finalMariaMeds = [...nonCanonicalArchived, ...canonicalDemoMeds];
      medsChanged = true;
    }

    if (medsChanged) {
      this.writeJson(STORAGE_KEYS.MEDICATIONS, [...otherMeds, ...finalMariaMeds]);
    }

    // 4. Demo Dose Record — deduplicate and normalize legacy ISO timestamps, never touch real users
    const allRecords = this.getAllRecordsRaw();
    const otherRecords = allRecords.filter((r) => r.patientId !== demoPatient.id);
    const mariaRecordsRaw = allRecords.filter((r) => r.patientId === demoPatient.id);
    let recordsChanged = false;
    const seenRecIds = new Set<string>();
    const dedupedMariaRecords: DoseRecord[] = [];

    for (const rec of mariaRecordsRaw) {
      if (seenRecIds.has(rec.id)) {
        recordsChanged = true;
        continue;
      }
      seenRecIds.add(rec.id);
      if (
        rec.id === 'demo-rec-losartana-today' &&
        (rec.confirmedAt?.includes('T') || !rec.medicationName || !rec.confirmedDateLabel)
      ) {
        dedupedMariaRecords.push({
          ...rec,
          medicationName: rec.medicationName || 'Losartana Potássica 50mg',
          confirmedAt: rec.confirmedAt?.includes('T') ? '08:05' : rec.confirmedAt || '08:05',
          confirmedDateLabel: rec.confirmedDateLabel || 'hoje às 08:05',
        });
        recordsChanged = true;
      } else {
        dedupedMariaRecords.push(rec);
      }
    }

    if (dedupedMariaRecords.length === 0) {
      dedupedMariaRecords.push({
        id: 'demo-rec-losartana-today',
        medicationId: 'demo-med-losartana',
        medicationName: 'Losartana Potássica 50mg',
        patientId: demoPatient.id,
        scheduledDate: todayIso,
        scheduledTime: '08:00',
        status: 'confirmed',
        confirmedAt: '08:05',
        confirmedDateLabel: 'hoje às 08:05',
      });
      recordsChanged = true;
    }

    if (recordsChanged) {
      this.writeJson(STORAGE_KEYS.RECORDS, [...otherRecords, ...dedupedMariaRecords]);
    }

    // 5. Demo Appointment — independent & deduplicated, never touch real users
    const allApps = this.getAllAppointmentsRaw();
    const otherApps = allApps.filter((a) => a.patientId !== demoPatient.id);
    const mariaAppsRaw = allApps.filter((a) => a.patientId === demoPatient.id);
    let appsChanged = false;
    const seenAppIds = new Set<string>();
    const dedupedMariaApps: Appointment[] = [];

    for (const app of mariaAppsRaw) {
      if (seenAppIds.has(app.id)) {
        appsChanged = true;
        continue;
      }
      seenAppIds.add(app.id);
      dedupedMariaApps.push(app);
    }

    if (dedupedMariaApps.length === 0) {
      const targetDate = new Date(
        now.getFullYear(),
        now.getMonth(),
        Math.min(28, now.getDate() + 2)
      );
      const appDay = targetDate.getDate();
      const appMonthIdx = targetDate.getMonth();
      const appFullDate = `${targetDate.getFullYear()}-${String(appMonthIdx + 1).padStart(
        2,
        '0'
      )}-${String(appDay).padStart(2, '0')}`;
      dedupedMariaApps.push({
        id: 'demo-app-consulta',
        patientId: demoPatient.id,
        title: 'Retorno Cardiologia — Maria',
        day: appDay,
        month: DEMO_MONTH_SHORT_PT[appMonthIdx],
        dateFormatted: `${DEMO_MONTH_NAMES_PT[appMonthIdx]} · 10:30`,
        fullDate: appFullDate,
        location: 'Clínica Cuidar Bem',
      });
      appsChanged = true;
    }

    if (appsChanged) {
      this.writeJson(STORAGE_KEYS.APPOINTMENTS, [...otherApps, ...dedupedMariaApps]);
    }

    // 6. Demo Prescription Reference — independent & deduplicated, never touch real users
    const allPrescs = this.getAllPrescriptionsRaw();
    const otherPrescs = allPrescs.filter((p) => p.patientId !== demoPatient.id);
    const mariaPrescsRaw = allPrescs.filter((p) => p.patientId === demoPatient.id);
    let prescsChanged = false;
    const seenPrescIds = new Set<string>();
    const dedupedMariaPrescs: PrescriptionRef[] = [];

    for (const presc of mariaPrescsRaw) {
      if (seenPrescIds.has(presc.id)) {
        prescsChanged = true;
        continue;
      }
      seenPrescIds.add(presc.id);
      dedupedMariaPrescs.push(presc);
    }

    if (dedupedMariaPrescs.length === 0) {
      const formattedToday = `${String(now.getDate()).padStart(2, '0')}/${String(
        now.getMonth() + 1
      ).padStart(2, '0')}/${now.getFullYear()}`;
      dedupedMariaPrescs.push({
        id: 'demo-presc-cardio',
        patientId: demoPatient.id,
        title: 'Receita Cardiologia',
        medicationName: 'Losartana Potássica 50mg',
        doctorName: 'Dr. Ricardo Almeida',
        date: formattedToday,
        hasDocument: false,
      });
      prescsChanged = true;
    }

    if (prescsChanged) {
      this.writeJson(STORAGE_KEYS.PRESCRIPTIONS, [...otherPrescs, ...dedupedMariaPrescs]);
    }

    void usersChanged;
  }

  async loginResponsible(emailInput: string, password: string): Promise<AuthResult> {
    const email = normalizeEmail(emailInput);
    if (!email || !password) {
      return { ok: false, error: 'Preencha seu e-mail e sua senha para continuar.' };
    }
    if (!isValidEmail(email)) {
      return { ok: false, error: 'Informe um endereço de e-mail válido.' };
    }

    try {
      this.ensureDemoProfilesSync();
    } catch {
      // Do not block authentication if demo seeding encounters a storage quota limit
    }

    const users = this.getAllUsers();
    const userIndex = users.findIndex((u) => normalizeEmail(u.email) === email);
    if (userIndex === -1) {
      return {
        ok: false,
        error: 'E-mail ou senha inválidos. Verifique os dados ou crie uma nova conta.',
      };
    }

    let user = users[userIndex];
    let candidatePassword = password;

    if (user.id === DEMO_RESPONSIBLE_ID) {
      const salt = user.passwordSalt || generateSaltHex(16);
      const expectedDemoHash = await derivePasswordHash(DEMO_RESPONSIBLE_SECRET, salt);
      if (user.passwordSalt !== salt || !timingSafeEqual(user.passwordHash || '', expectedDemoHash)) {
        user = { ...user, passwordSalt: salt, passwordHash: expectedDemoHash };
        users[userIndex] = user;
        try {
          this.writeJson(STORAGE_KEYS.USERS, users);
        } catch {
          // Proceed even if browser storage is temporarily full
        }
      }
      candidatePassword = password.replace(/[\u200B-\u200D\uFEFF]/g, '').trim();
    }

    const isValidPassword = await verifyPasswordHash(
      candidatePassword,
      user.passwordSalt,
      user.passwordHash
    );
    if (!isValidPassword) {
      return {
        ok: false,
        error: 'E-mail ou senha inválidos. Verifique os dados ou crie uma nova conta.',
      };
    }

    const session: AuthSession = {
      role: 'responsavel',
      userId: user.id,
      userName: user.name,
      userEmail: user.email,
      isProfessional: user.isProfessional,
      createdAt: new Date().toISOString(),
    };
    this.saveSession(session);
    return { ok: true, session };
  }

  loginIdosoByCode(rawCode: string): AuthResult {
    const code = rawCode.replace(/\D/g, '').trim();
    if (!validateAccessCode(code)) {
      return { ok: false, error: 'Por favor, informe os 6 dígitos do código de acesso.' };
    }

    this.ensureDemoProfilesSync();

    const patient = this.getAllValidPatients().find((p) => p.accessCode === code);
    if (!patient) {
      return {
        ok: false,
        error: 'Código não encontrado. Verifique os 6 números com seu responsável.',
      };
    }

    const session: AuthSession = {
      role: 'idoso',
      patientId: patient.id,
      patientName: patient.name,
      createdAt: new Date().toISOString(),
    };
    this.saveSession(session);
    return { ok: true, session };
  }

  saveSession(session: AuthSession): void {
    this.writeJson(STORAGE_KEYS.SESSION, session);
  }

  getSession(): AuthSession | null {
    return this.restoreSession();
  }

  restoreSession(): AuthSession | null {
    const raw = this.readJson<AuthSession | null>(STORAGE_KEYS.SESSION, null);
    if (!raw || typeof raw !== 'object') return null;

    if (raw.userId === DEMO_RESPONSIBLE_ID || raw.patientId === DEMO_PATIENT_ID) {
      this.ensureDemoProfilesSync();
    }

    if (raw.role === 'responsavel') {
      if (!raw.userId) {
        this.clearSession();
        return null;
      }
      const user = this.getAllUsers().find((u) => u.id === raw.userId);
      if (!user) {
        this.clearSession();
        return null;
      }
      return {
        role: 'responsavel',
        userId: user.id,
        userName: user.name,
        userEmail: user.email,
        isProfessional: user.isProfessional,
        createdAt: raw.createdAt,
      };
    }

    if (raw.role === 'idoso') {
      if (!raw.patientId) {
        this.clearSession();
        return null;
      }
      const patient = this.getAllValidPatients().find((p) => p.id === raw.patientId);
      if (!patient) {
        this.clearSession();
        return null;
      }
      return {
        role: 'idoso',
        patientId: patient.id,
        patientName: patient.name,
        createdAt: raw.createdAt,
      };
    }

    this.clearSession();
    return null;
  }

  clearSession(): void {
    // Only clears the active session token; never removes persisted users, patients, medications, or history
    this.store.removeItem(STORAGE_KEYS.SESSION);
  }

  getResponsibleProfile(ctx: AccessContext): Omit<ResponsibleAccount, 'passwordHash' | 'passwordSalt'> | null {
    if (ctx.role !== 'responsavel') return null;
    const user = this.getAllUsers().find((u) => u.id === ctx.userId);
    if (!user) return null;
    const { passwordHash: _h, passwordSalt: _s, ...safeProfile } = user;
    return safeProfile;
  }

  // --- Patients (Strict Owner Isolation) ---

  getPatients(ctx: AccessContext, options?: { includeDeleted?: boolean }): Patient[] {
    const validPatients = this.getAllValidPatients({
      includeDeleted: Boolean(options?.includeDeleted),
    });
    if (ctx.role === 'responsavel') {
      this.assertResponsible(ctx);
      return validPatients.filter((p) => p.responsibleId === ctx.userId);
    }
    if (ctx.role === 'idoso') {
      return validPatients.filter((p) => p.id === ctx.patientId);
    }
    return [];
  }

  getActivePatient(ctx: AccessContext): Patient | null {
    const patients = this.getPatients(ctx);
    if (patients.length === 0) return null;

    if (ctx.role === 'idoso') {
      return patients[0] || null;
    }

    const activeMap = this.readJson<Record<string, string>>(STORAGE_KEYS.ACTIVE_PATIENTS_BY_USER, {});
    const savedActiveId = activeMap[ctx.userId];
    if (savedActiveId) {
      const matched = patients.find((p) => p.id === savedActiveId);
      if (matched) return matched;
    }
    return patients[0] || null;
  }

  setActivePatient(ctx: AccessContext, patientId: string): Patient {
    const responsible = this.assertResponsible(ctx);
    const patient = this.assertPatientAccess(ctx, patientId);
    const activeMap = this.readJson<Record<string, string>>(STORAGE_KEYS.ACTIVE_PATIENTS_BY_USER, {});
    activeMap[responsible.id] = patient.id;
    this.writeJson(STORAGE_KEYS.ACTIVE_PATIENTS_BY_USER, activeMap);
    return patient;
  }

  private generateUniqueAccessCode(existingPatients: Patient[]): string {
    const used = new Set(existingPatients.map((p) => p.accessCode));
    used.add(DEMO_PATIENT_ACCESS_CODE);
    for (let attempt = 0; attempt < 50; attempt++) {
      const candidate = generateAccessCode();
      if (!used.has(candidate)) return candidate;
    }
    // Fallback deterministic search if extremely crowded
    for (let num = 100000; num <= 999999; num++) {
      const candidate = String(num);
      if (!used.has(candidate)) return candidate;
    }
    throw new Error('Não foi possível gerar um código de acesso único.');
  }

  savePatient(ctx: AccessContext, patientInput: PatientSaveInput): Patient {
    const responsible = this.assertResponsible(ctx);
    const allWithDeleted = this.getAllValidPatients({ includeDeleted: true });

    const normalizedName = patientInput.name.trim();
    if (!normalizedName) {
      throw new Error('Por favor, informe o nome da pessoa.');
    }

    const normalizedAge =
      typeof patientInput.age === 'number' && Number.isFinite(patientInput.age) && patientInput.age > 0
        ? Math.floor(patientInput.age)
        : undefined;

    if (patientInput.id) {
      const existing = this.assertPatientAccess(ctx, patientInput.id);
      const updated: Patient = {
        ...existing,
        name: normalizedName,
        age: 'age' in patientInput ? normalizedAge : existing.age,
        consentGiven: existing.consentGiven,
        caregiverName:
          'caregiverName' in patientInput
            ? sanitizeOptionalText(patientInput.caregiverName) || existing.caregiverName
            : existing.caregiverName,
        caregiverPhone:
          'caregiverPhone' in patientInput
            ? sanitizeOptionalText(patientInput.caregiverPhone)
            : existing.caregiverPhone,
        doctorName:
          'doctorName' in patientInput
            ? sanitizeOptionalText(patientInput.doctorName)
            : existing.doctorName,
        doctorPhone:
          'doctorPhone' in patientInput
            ? sanitizeOptionalText(patientInput.doctorPhone)
            : existing.doctorPhone,
        clinicInfo:
          'clinicInfo' in patientInput
            ? sanitizeOptionalText(patientInput.clinicInfo)
            : existing.clinicInfo,
        healthConditions:
          'healthConditions' in patientInput
            ? sanitizeOptionalText(patientInput.healthConditions)
            : existing.healthConditions,
        bloodType:
          'bloodType' in patientInput
            ? sanitizeBloodType(patientInput.bloodType)
            : existing.bloodType,
        allergies:
          'allergies' in patientInput
            ? sanitizeOptionalText(patientInput.allergies)
            : existing.allergies,
        lastAppointmentDate:
          'lastAppointmentDate' in patientInput
            ? sanitizeIsoDate(patientInput.lastAppointmentDate)
            : existing.lastAppointmentDate,
        additionalInfo:
          'additionalInfo' in patientInput
            ? sanitizeOptionalText(patientInput.additionalInfo)
            : existing.additionalInfo,
        id: existing.id,
        responsibleId: responsible.id,
        accessCode: existing.accessCode,
        deletedAt: undefined,
      };
      const nextList = allWithDeleted.map((p) => (p.id === updated.id ? updated : p));
      this.writeJson(STORAGE_KEYS.PATIENTS, nextList);
      return updated;
    }

    const requestedCode = patientInput.accessCode?.trim();
    const isRequestedCodeAvailable =
      requestedCode &&
      validateAccessCode(requestedCode) &&
      !allWithDeleted.some((p) => p.accessCode === requestedCode);

    const created: Patient = {
      id: createId('pat'),
      responsibleId: responsible.id,
      name: normalizedName,
      age: normalizedAge,
      accessCode: isRequestedCodeAvailable
        ? requestedCode
        : this.generateUniqueAccessCode(allWithDeleted),
      consentGiven: Boolean(patientInput.consentGiven),
      caregiverName: sanitizeOptionalText(patientInput.caregiverName) || responsible.name,
      caregiverPhone: sanitizeOptionalText(patientInput.caregiverPhone) || responsible.phone,
      doctorName: sanitizeOptionalText(patientInput.doctorName),
      doctorPhone: sanitizeOptionalText(patientInput.doctorPhone),
      clinicInfo: sanitizeOptionalText(patientInput.clinicInfo),
      healthConditions: sanitizeOptionalText(patientInput.healthConditions),
      bloodType: sanitizeBloodType(patientInput.bloodType),
      allergies: sanitizeOptionalText(patientInput.allergies),
      lastAppointmentDate: sanitizeIsoDate(patientInput.lastAppointmentDate),
      additionalInfo: sanitizeOptionalText(patientInput.additionalInfo),
      deletedAt: undefined,
    };

    this.writeJson(STORAGE_KEYS.PATIENTS, [...allWithDeleted, created]);

    const activeMap = this.readJson<Record<string, string>>(STORAGE_KEYS.ACTIVE_PATIENTS_BY_USER, {});
    activeMap[responsible.id] = created.id;
    this.writeJson(STORAGE_KEYS.ACTIVE_PATIENTS_BY_USER, activeMap);

    return created;
  }

  deletePatient(ctx: AccessContext, patientId: string, nowMs: number = Date.now()): Patient {
    const responsible = this.assertResponsible(ctx);
    const target = this.assertPatientAccess(ctx, patientId);

    const deletedAt = new Date(nowMs).toISOString();
    const allWithDeleted = this.getAllValidPatients({ includeDeleted: true });
    const archived: Patient = {
      ...target,
      deletedAt,
    };

    const nextPatients = allWithDeleted.map((p) => (p.id === target.id ? archived : p));
    this.writeJson(STORAGE_KEYS.PATIENTS, nextPatients);

    // Revoke any active QR tokens linked to the deleted patient
    const allTokens = this.getAllQrTokensRaw();
    let tokensChanged = false;
    const nextTokens = allTokens.map((t) => {
      if (t.patientId === target.id && !t.revokedAt) {
        tokensChanged = true;
        return { ...t, revokedAt: deletedAt };
      }
      return t;
    });
    if (tokensChanged) {
      this.writeJson(STORAGE_KEYS.QR_TOKENS, nextTokens);
    }

    // Update active patient selection for this responsible without affecting other users
    const activeMap = this.readJson<Record<string, string>>(STORAGE_KEYS.ACTIVE_PATIENTS_BY_USER, {});
    if (activeMap[responsible.id] === target.id) {
      const nextRemaining = nextPatients.find(
        (p) => p.responsibleId === responsible.id && !isPatientDeleted(p)
      );
      if (nextRemaining) {
        activeMap[responsible.id] = nextRemaining.id;
      } else {
        delete activeMap[responsible.id];
      }
      this.writeJson(STORAGE_KEYS.ACTIVE_PATIENTS_BY_USER, activeMap);
    }

    // Invalidate active elderly session if it pointed to this deleted patient
    const currentSession = this.readJson<AuthSession | null>(STORAGE_KEYS.SESSION, null);
    if (currentSession?.role === 'idoso' && currentSession.patientId === target.id) {
      this.clearSession();
    }

    return archived;
  }

  // --- Medications ---

  getMedications(
    ctx: AccessContext,
    patientId: string,
    options?: { includeDeleted?: boolean }
  ): Medication[] {
    this.assertPatientAccess(ctx, patientId);
    const includeDeleted = Boolean(options?.includeDeleted);
    return this.getAllMedicationsRaw()
      .filter((m) => m.patientId === patientId && (includeDeleted || !isMedicationDeleted(m)))
      .map((m) => ({
        ...m,
        stripeClassification: sanitizeMedicationStripe(m.stripeClassification),
      }));
  }

  saveMedication(
    ctx: AccessContext,
    medInput: Omit<Medication, 'id'> & { id?: string }
  ): Medication {
    this.assertResponsible(ctx);
    this.assertPatientAccess(ctx, medInput.patientId);

    const normalizedPhotoUrl =
      typeof medInput.packagePhotoUrl === 'string' ? medInput.packagePhotoUrl.trim() : '';
    if (!isValidMedicationPhotoUrl(normalizedPhotoUrl)) {
      throw new Error(
        'Adicione uma fotografia válida da embalagem do medicamento antes de salvar.'
      );
    }

    const all = this.getAllMedicationsRaw();
    const stripeClassification = sanitizeMedicationStripe(medInput.stripeClassification);

    if (medInput.id) {
      const existing = all.find((m) => m.id === medInput.id);
      if (!existing) {
        throw new UnauthorizedAccessError('Medicamento não encontrado.');
      }
      // Verify ownership of the existing medication's patient AND target patient
      this.assertPatientAccess(ctx, existing.patientId);
      if (isMedicationDeleted(existing)) {
        throw new UnauthorizedAccessError(
          'Medicamento já foi excluído da rotina e não pode ser editado.'
        );
      }
      const updated: Medication = {
        ...existing,
        ...medInput,
        id: existing.id,
        patientId: existing.patientId,
        packagePhotoUrl: normalizedPhotoUrl,
        stripeClassification,
        deletedAt: undefined,
      };
      this.writeJson(
        STORAGE_KEYS.MEDICATIONS,
        all.map((m) => (m.id === updated.id ? updated : m))
      );
      return updated;
    }

    const created: Medication = {
      ...medInput,
      id: createId('med'),
      packagePhotoUrl: normalizedPhotoUrl,
      stripeClassification,
      deletedAt: undefined,
    };
    this.writeJson(STORAGE_KEYS.MEDICATIONS, [...all, created]);
    return created;
  }

  deleteMedication(ctx: AccessContext, medId: string, nowMs: number = Date.now()): Medication {
    this.assertResponsible(ctx);
    const all = this.getAllMedicationsRaw();
    const target = all.find((m) => m.id === medId);
    if (!target) {
      throw new UnauthorizedAccessError('Medicamento não encontrado.');
    }
    this.assertPatientAccess(ctx, target.patientId);

    // Logical deletion: removes medication from active routines/reminders while preserving
    // metadata and all historical dose confirmations intact for audit and consultation.
    const deleted: Medication = {
      ...target,
      active: false,
      deletedAt: target.deletedAt || new Date(nowMs).toISOString(),
      stripeClassification: sanitizeMedicationStripe(target.stripeClassification),
    };
    this.writeJson(
      STORAGE_KEYS.MEDICATIONS,
      all.map((m) => (m.id === medId ? deleted : m))
    );
    return deleted;
  }

  toggleMedicationActive(ctx: AccessContext, medId: string): Medication {
    this.assertResponsible(ctx);
    const all = this.getAllMedicationsRaw();
    const target = all.find((m) => m.id === medId);
    if (!target || isMedicationDeleted(target)) {
      throw new UnauthorizedAccessError('Medicamento não encontrado.');
    }
    this.assertPatientAccess(ctx, target.patientId);
    const updated: Medication = { ...target, active: !target.active };
    this.writeJson(
      STORAGE_KEYS.MEDICATIONS,
      all.map((m) => (m.id === medId ? updated : m))
    );
    return updated;
  }

  // --- Dose Records (History) ---

  getRecords(ctx: AccessContext, patientId: string): DoseRecord[] {
    this.assertPatientAccess(ctx, patientId);
    return this.getAllRecordsRaw().filter((r) => r.patientId === patientId);
  }

  confirmDose(ctx: AccessContext, medicationId: string, patientId: string): DoseRecord {
    this.assertPatientAccess(ctx, patientId);
    const med = this.getAllMedicationsRaw().find(
      (m) => m.id === medicationId && m.patientId === patientId && !isMedicationDeleted(m)
    );
    if (!med) {
      throw new UnauthorizedAccessError('Medicamento não encontrado para este paciente.');
    }

    const all = this.getAllRecordsRaw();
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const timeStr = `${hours}:${minutes}`;
    const todayDate = now.toISOString().split('T')[0];

    const existingIdx = all.findIndex(
      (r) =>
        r.medicationId === medicationId &&
        r.patientId === patientId &&
        r.scheduledDate === todayDate &&
        r.status === 'pending'
    );

    if (existingIdx !== -1) {
      const updatedRecord: DoseRecord = {
        ...all[existingIdx],
        status: 'confirmed',
        confirmedAt: timeStr,
        confirmedDateLabel: `hoje às ${timeStr}`,
      };
      all[existingIdx] = updatedRecord;
      this.writeJson(STORAGE_KEYS.RECORDS, all);
      return updatedRecord;
    }

    const newRec: DoseRecord = {
      id: createId('rec'),
      medicationId,
      medicationName: med.name,
      patientId,
      scheduledDate: todayDate,
      scheduledTime: med.scheduleTimes[0] || timeStr,
      status: 'confirmed',
      confirmedAt: timeStr,
      confirmedDateLabel: `hoje às ${timeStr}`,
    };
    this.writeJson(STORAGE_KEYS.RECORDS, [newRec, ...all]);
    return newRec;
  }

  toggleDoseRecordStatus(ctx: AccessContext, recordId: string): DoseRecord {
    this.assertResponsible(ctx);
    const all = this.getAllRecordsRaw();
    const targetIdx = all.findIndex((r) => r.id === recordId);
    if (targetIdx === -1) {
      throw new UnauthorizedAccessError('Registro não encontrado.');
    }
    const target = all[targetIdx];
    this.assertPatientAccess(ctx, target.patientId);

    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const nextStatus: 'confirmed' | 'pending' =
      target.status === 'confirmed' ? 'pending' : 'confirmed';

    const updated: DoseRecord = {
      ...target,
      status: nextStatus,
      confirmedAt: nextStatus === 'confirmed' ? timeStr : undefined,
      confirmedDateLabel: nextStatus === 'confirmed' ? `hoje às ${timeStr}` : undefined,
    };

    all[targetIdx] = updated;
    this.writeJson(STORAGE_KEYS.RECORDS, all);
    return updated;
  }

  // --- Appointments ---

  getAppointments(ctx: AccessContext, patientId: string): Appointment[] {
    this.assertPatientAccess(ctx, patientId);
    return this.getAllAppointmentsRaw().filter((a) => a.patientId === patientId);
  }

  saveAppointment(ctx: AccessContext, appInput: Omit<Appointment, 'id'>): Appointment {
    this.assertResponsible(ctx);
    this.assertPatientAccess(ctx, appInput.patientId);

    const all = this.getAllAppointmentsRaw();
    const created: Appointment = {
      ...appInput,
      id: createId('app'),
    };
    this.writeJson(STORAGE_KEYS.APPOINTMENTS, [...all, created]);
    return created;
  }

  // --- Prescriptions ---

  getPrescriptions(ctx: AccessContext, patientId: string): PrescriptionRef[] {
    this.assertPatientAccess(ctx, patientId);
    return this.getAllPrescriptionsRaw().filter((p) => p.patientId === patientId);
  }

  savePrescription(ctx: AccessContext, prescInput: Omit<PrescriptionRef, 'id'>): PrescriptionRef {
    this.assertResponsible(ctx);
    this.assertPatientAccess(ctx, prescInput.patientId);

    const all = this.getAllPrescriptionsRaw();
    const created: PrescriptionRef = {
      ...prescInput,
      id: createId('presc'),
    };
    this.writeJson(STORAGE_KEYS.PRESCRIPTIONS, [...all, created]);
    return created;
  }

  // --- Accessibility (Strictly Scoped Per Patient / Per User on Local Device) ---

  private normalizeAccessibility(
    input?: Partial<AccessibilitySettings> | null
  ): AccessibilitySettings {
    if (!input || typeof input !== 'object') {
      return { ...DEFAULT_ACCESSIBILITY };
    }
    return {
      textSize: sanitizeTextSize(input.textSize),
      highContrast: Boolean(input.highContrast),
      showExplanations:
        typeof input.showExplanations === 'boolean'
          ? input.showExplanations
          : DEFAULT_ACCESSIBILITY.showExplanations,
    };
  }

  getDefaultAccessibility(): AccessibilitySettings {
    return { ...DEFAULT_ACCESSIBILITY };
  }

  getAccessibility(patientId?: string): AccessibilitySettings {
    if (!patientId) return { ...DEFAULT_ACCESSIBILITY };
    const map = this.readJson<Record<string, Partial<AccessibilitySettings>>>(
      STORAGE_KEYS.ACCESSIBILITY_BY_PATIENT,
      {}
    );
    const patientPrefs = map[patientId];
    if (!patientPrefs) return { ...DEFAULT_ACCESSIBILITY };
    return this.normalizeAccessibility(patientPrefs);
  }

  saveAccessibility(
    settings: AccessibilitySettings,
    patientId?: string
  ): AccessibilitySettings {
    const normalized = this.normalizeAccessibility(settings);
    if (!patientId) return normalized;
    const map = this.readJson<Record<string, AccessibilitySettings>>(
      STORAGE_KEYS.ACCESSIBILITY_BY_PATIENT,
      {}
    );
    map[patientId] = normalized;
    this.writeJson(STORAGE_KEYS.ACCESSIBILITY_BY_PATIENT, map);
    return normalized;
  }

  getUserAccessibility(userId?: string): AccessibilitySettings {
    if (!userId) return { ...DEFAULT_ACCESSIBILITY };
    const map = this.readJson<Record<string, Partial<AccessibilitySettings>>>(
      STORAGE_KEYS.ACCESSIBILITY_BY_USER,
      {}
    );
    const userPrefs = map[userId];
    if (!userPrefs) return { ...DEFAULT_ACCESSIBILITY };
    return this.normalizeAccessibility(userPrefs);
  }

  saveUserAccessibility(
    userId: string,
    settings: AccessibilitySettings
  ): AccessibilitySettings {
    const normalized = this.normalizeAccessibility(settings);
    if (!userId) return normalized;
    const map = this.readJson<Record<string, AccessibilitySettings>>(
      STORAGE_KEYS.ACCESSIBILITY_BY_USER,
      {}
    );
    map[userId] = normalized;
    this.writeJson(STORAGE_KEYS.ACCESSIBILITY_BY_USER, map);
    return normalized;
  }

  // --- Alarm Preferences (Per Patient) ---

  getAlarmPreferences(ctx: AccessContext, patientId: string): AlarmPreferences {
    this.assertPatientAccess(ctx, patientId);
    const map = this.readJson<Record<string, AlarmPreferences>>(
      STORAGE_KEYS.ALARM_PREFS_BY_PATIENT,
      {}
    );
    return map[patientId] ? { ...DEFAULT_ALARM_PREFS, ...map[patientId] } : { ...DEFAULT_ALARM_PREFS };
  }

  saveAlarmPreferences(
    ctx: AccessContext,
    patientId: string,
    prefs: AlarmPreferences
  ): AlarmPreferences {
    this.assertResponsible(ctx);
    this.assertPatientAccess(ctx, patientId);
    const map = this.readJson<Record<string, AlarmPreferences>>(
      STORAGE_KEYS.ALARM_PREFS_BY_PATIENT,
      {}
    );
    map[patientId] = prefs;
    this.writeJson(STORAGE_KEYS.ALARM_PREFS_BY_PATIENT, map);
    return prefs;
  }

  // --- QR Code Access Tokens (Secondary Alternative to 6-Digit Code) ---

  async generatePatientQrToken(
    ctx: AccessContext,
    patientId: string,
    baseUrl: string,
    ttlHours: number = QR_DEFAULT_TTL_HOURS,
    nowMs: number = Date.now()
  ): Promise<GeneratedQrTokenResult> {
    const responsible = this.assertResponsible(ctx);
    this.assertPatientAccess(ctx, patientId);

    const safeTtlHours = Math.min(Math.max(Math.floor(ttlHours) || QR_DEFAULT_TTL_HOURS, 1), 168);
    const nowIso = new Date(nowMs).toISOString();
    const expiresIso = new Date(nowMs + safeTtlHours * 60 * 60 * 1000).toISOString();

    const rawToken = generateOpaqueQrToken(24);
    const tokenSalt = generateSaltHex(16);
    const tokenHash = await hashQrToken(rawToken, tokenSalt);
    const qrUrl = buildPatientQrUrl(baseUrl, rawToken);

    // Rotate cleanly: revoke any previously active QR tokens for this patient
    const existing = this.getAllQrTokensRaw().map((token) =>
      token.patientId === patientId && !token.revokedAt
        ? { ...token, revokedAt: nowIso }
        : token
    );

    const record: QrAccessTokenRecord = {
      id: createId('qr'),
      patientId,
      responsibleId: responsible.id,
      tokenHash,
      tokenSalt,
      createdAt: nowIso,
      expiresAt: expiresIso,
    };

    this.writeJson(STORAGE_KEYS.QR_TOKENS, [...existing, record]);
    return { record, rawToken, qrUrl };
  }

  getActivePatientQrStatus(
    ctx: AccessContext,
    patientId: string,
    nowMs: number = Date.now()
  ): QrTokenStatus {
    this.assertResponsible(ctx);
    this.assertPatientAccess(ctx, patientId);

    const activeToken = this.getAllQrTokensRaw()
      .filter((t) => {
        if (t.patientId !== patientId || t.revokedAt) return false;
        const expiresAtMs = Date.parse(t.expiresAt);
        return Number.isFinite(expiresAtMs) && expiresAtMs > nowMs;
      })
      .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))[0];

    if (!activeToken) {
      return { active: false };
    }

    return {
      active: true,
      tokenId: activeToken.id,
      createdAt: activeToken.createdAt,
      expiresAt: activeToken.expiresAt,
    };
  }

  revokePatientQrTokens(
    ctx: AccessContext,
    patientId: string,
    nowMs: number = Date.now()
  ): number {
    this.assertResponsible(ctx);
    this.assertPatientAccess(ctx, patientId);

    const nowIso = new Date(nowMs).toISOString();
    let revokedCount = 0;
    const updated = this.getAllQrTokensRaw().map((token) => {
      if (token.patientId === patientId && !token.revokedAt) {
        revokedCount += 1;
        return { ...token, revokedAt: nowIso };
      }
      return token;
    });

    if (revokedCount > 0) {
      this.writeJson(STORAGE_KEYS.QR_TOKENS, updated);
    }
    return revokedCount;
  }

  async loginIdosoByQrToken(rawToken: string, nowMs: number = Date.now()): Promise<AuthResult> {
    const rateLimit = this.readQrRateLimit();
    if (rateLimit.lockedUntil && nowMs < rateLimit.lockedUntil) {
      return { ok: false, error: QR_RATE_LIMITED_ERROR };
    }

    const candidate = typeof rawToken === 'string' ? rawToken.trim() : '';
    if (!isValidQrTokenFormat(candidate)) {
      this.recordQrFailure(nowMs);
      return { ok: false, error: QR_INVALID_TOKEN_ERROR };
    }

    const validPatients = this.getAllValidPatients();
    const patientById = new Map(validPatients.map((p) => [p.id, p]));
    const allTokens = this.getAllQrTokensRaw();

    let matchedIndex = -1;
    let matchedPatient: Patient | null = null;

    for (let i = 0; i < allTokens.length; i++) {
      const record = allTokens[i];
      if (record.revokedAt) continue;

      const expiresAtMs = Date.parse(record.expiresAt);
      if (!Number.isFinite(expiresAtMs) || expiresAtMs <= nowMs) continue;

      const patient = patientById.get(record.patientId);
      if (!patient || patient.responsibleId !== record.responsibleId) continue;

      const computedHash = await hashQrToken(candidate, record.tokenSalt);
      if (timingSafeEqual(computedHash, record.tokenHash)) {
        matchedIndex = i;
        matchedPatient = patient;
        break;
      }
    }

    if (matchedIndex === -1 || !matchedPatient) {
      this.recordQrFailure(nowMs);
      const updatedLimit = this.readQrRateLimit();
      if (updatedLimit.lockedUntil && nowMs < updatedLimit.lockedUntil) {
        return { ok: false, error: QR_RATE_LIMITED_ERROR };
      }
      return { ok: false, error: QR_INVALID_TOKEN_ERROR };
    }

    this.resetQrRateLimit();

    const nowIso = new Date(nowMs).toISOString();
    allTokens[matchedIndex] = {
      ...allTokens[matchedIndex],
      lastUsedAt: nowIso,
    };
    this.writeJson(STORAGE_KEYS.QR_TOKENS, allTokens);

    if (matchedPatient.id === DEMO_PATIENT_ID) {
      this.ensureDemoProfilesSync();
    }

    const session: AuthSession = {
      role: 'idoso',
      patientId: matchedPatient.id,
      patientName: matchedPatient.name,
      createdAt: nowIso,
    };
    this.saveSession(session);
    return { ok: true, session };
  }
}

export function createStorageService(storage?: StorageLike): StorageService {
  return new StorageService(storage);
}

export const storageService = createStorageService();
