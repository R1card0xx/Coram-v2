import { BloodType, DoseRecord, Medication, MedicationStripe, Patient } from '../types';

export const VALID_BLOOD_TYPES: readonly BloodType[] = [
  'A+',
  'A-',
  'B+',
  'B-',
  'AB+',
  'AB-',
  'O+',
  'O-',
] as const;

export const MEDICATION_STRIPE_OPTIONS: readonly {
  id: MedicationStripe;
  label: string;
  shortLabel: string;
  description: string;
}[] = [
  {
    id: 'sem-tarja',
    label: 'Sem classificação de tarja',
    shortLabel: 'Sem tarja',
    description: 'Medicamento sem tarja ou não classificado.',
  },
  {
    id: 'tarja-vermelha',
    label: 'Tarja vermelha',
    shortLabel: 'Tarja vermelha',
    description: 'Informação de referência conforme embalagem.',
  },
  {
    id: 'tarja-preta',
    label: 'Tarja preta',
    shortLabel: 'Tarja preta',
    description: 'Informação de referência conforme embalagem.',
  },
] as const;

/**
 * Sanitizes medication stripe classification (only sem-tarja, tarja-vermelha, or tarja-preta)
 */
export function sanitizeMedicationStripe(value?: string): MedicationStripe {
  if (value === 'tarja-preta' || value === 'tarja-vermelha' || value === 'sem-tarja') {
    return value;
  }
  return 'sem-tarja';
}

/**
 * Returns the human-readable Portuguese label for a medication stripe classification
 */
export function getMedicationStripeLabel(value?: MedicationStripe): string {
  const normalized = sanitizeMedicationStripe(value);
  const found = MEDICATION_STRIPE_OPTIONS.find((opt) => opt.id === normalized);
  return found ? found.label : 'Sem classificação de tarja';
}

/**
 * Checks whether a medication has been logically deleted from active routines
 */
export function isMedicationDeleted(med: Pick<Medication, 'deletedAt'>): boolean {
  return typeof med.deletedAt === 'string' && med.deletedAt.trim().length > 0;
}

/**
 * Checks whether a patient has been logically deleted from active monitoring
 */
export function isPatientDeleted(patient: Pick<Patient, 'deletedAt'>): boolean {
  return typeof patient.deletedAt === 'string' && patient.deletedAt.trim().length > 0;
}

/**
 * Validates a 6-digit patient access code
 */
export function validateAccessCode(code: string): boolean {
  if (!code) return false;
  const clean = code.trim().replace(/\D/g, '');
  return clean.length === 6;
}

/**
 * Generates a random 6-digit access code
 */
export function generateAccessCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * Sanitizes an optional free-text field (trims and converts empty string to undefined)
 */
export function sanitizeOptionalText(value?: string): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

/**
 * Validates and normalizes an optional blood type value
 */
export function sanitizeBloodType(value?: string): BloodType | undefined {
  if (typeof value !== 'string') return undefined;
  const normalized = value.trim().toUpperCase();
  if ((VALID_BLOOD_TYPES as readonly string[]).includes(normalized)) {
    return normalized as BloodType;
  }
  return undefined;
}

/**
 * Validates an optional ISO calendar date (YYYY-MM-DD)
 */
export function sanitizeIsoDate(value?: string): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (!match) return undefined;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return undefined;
  }

  return trimmed;
}

/**
 * Formats a valid ISO date string (YYYY-MM-DD) as DD/MM/YYYY without timezone drift
 */
export function formatDateBR(isoDate?: string): string {
  const valid = sanitizeIsoDate(isoDate);
  if (!valid) return '';
  const [year, month, day] = valid.split('-');
  return `${day}/${month}/${year}`;
}

/**
 * Counts how many optional health fields are populated on a patient record
 */
export function countPatientHealthFields(
  patient: Pick<
    Patient,
    'healthConditions' | 'bloodType' | 'allergies' | 'lastAppointmentDate' | 'additionalInfo'
  >
): number {
  let count = 0;
  if (sanitizeOptionalText(patient.healthConditions)) count += 1;
  if (sanitizeBloodType(patient.bloodType)) count += 1;
  if (sanitizeOptionalText(patient.allergies)) count += 1;
  if (sanitizeIsoDate(patient.lastAppointmentDate)) count += 1;
  if (sanitizeOptionalText(patient.additionalInfo)) count += 1;
  return count;
}

export type DayPeriod = 'madrugada' | 'manha' | 'tarde' | 'noite';
export type GreetingText = 'Bom dia' | 'Boa tarde' | 'Boa noite';

/**
 * Parses a 24-hour time string ("HH:mm") into minutes since midnight (0..1439).
 * Returns null if invalid.
 */
export function parseTimeToMinutes(timeStr: string): number | null {
  if (typeof timeStr !== 'string') return null;
  const match = /^(\d{1,2}):(\d{2})$/.exec(timeStr.trim());
  if (!match) return null;
  const hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);
  if (
    !Number.isFinite(hours) ||
    !Number.isFinite(minutes) ||
    hours < 0 ||
    hours > 23 ||
    minutes < 0 ||
    minutes > 59
  ) {
    return null;
  }
  return hours * 60 + minutes;
}

/**
 * Classifies a local Date or 24-hour time string ("HH:mm") into the exact CORAM day period:
 * - Madrugada: 00:00 to 05:59 (0..359 min)
 * - Manhã:     06:00 to 11:59 (360..719 min)
 * - Tarde:     12:00 to 18:00 (720..1080 min)
 * - Noite:     18:01 to 23:59 (1081..1439 min)
 */
export function classifyDayPeriod(timeOrDate: Date | string): DayPeriod {
  let totalMinutes: number | null = null;

  if (timeOrDate instanceof Date) {
    if (!Number.isNaN(timeOrDate.getTime())) {
      totalMinutes = timeOrDate.getHours() * 60 + timeOrDate.getMinutes();
    }
  } else if (typeof timeOrDate === 'string') {
    totalMinutes = parseTimeToMinutes(timeOrDate);
  }

  if (totalMinutes === null) {
    return 'manha';
  }

  if (totalMinutes < 6 * 60) {
    return 'madrugada';
  }
  if (totalMinutes < 12 * 60) {
    return 'manha';
  }
  if (totalMinutes <= 18 * 60) {
    return 'tarde';
  }
  return 'noite';
}

/**
 * Returns the Portuguese display label for a day period.
 */
export function getDayPeriodLabel(period: DayPeriod): string {
  switch (period) {
    case 'madrugada':
      return 'Madrugada';
    case 'manha':
      return 'Manhã';
    case 'tarde':
      return 'Tarde';
    case 'noite':
      return 'Noite';
  }
}

/**
 * Returns the exact Portuguese greeting for a local Date or 24-hour time string:
 * - "Bom dia":   06:00 to 11:59
 * - "Boa tarde": 12:00 to 18:00
 * - "Boa noite": 18:01 to 05:59 (covers noite and madrugada; never uses "Boa madrugada")
 */
export function getGreetingForTime(timeOrDate: Date | string = new Date()): GreetingText {
  const period = classifyDayPeriod(timeOrDate);
  if (period === 'manha') return 'Bom dia';
  if (period === 'tarde') return 'Boa tarde';
  return 'Boa noite';
}

/**
 * Classifies a time string (e.g. "08:00", "18:00", "18:01") into the 3 medication shifts:
 * - manha: 06:00 to 11:59
 * - tarde: 12:00 to 18:00
 * - noite: 18:01 to 05:59 (noite + madrugada)
 */
export function classifyShift(timeStr: string): 'manha' | 'tarde' | 'noite' {
  if (!timeStr) return 'manha';
  const period = classifyDayPeriod(timeStr);
  if (period === 'manha') return 'manha';
  if (period === 'tarde') return 'tarde';
  return 'noite';
}

/**
 * Filters medications by day shift, prioritizing actual scheduled times so
 * boundaries (e.g. 18:00 -> tarde, 18:01 -> noite, 05:59 -> noite) stay consistent.
 */
export function filterMedicationsByShift(
  medications: Medication[],
  shift: 'todos' | 'manha' | 'tarde' | 'noite'
): Medication[] {
  if (shift === 'todos') return medications;
  return medications.filter((m) => {
    if (m.scheduleTimes && m.scheduleTimes.length > 0) {
      return m.scheduleTimes.some((t) => classifyShift(t) === shift);
    }
    return m.shift === shift;
  });
}

/**
 * Computes adherence rate (percentage of confirmed doses)
 */
export function calculateAdherencePercentage(records: DoseRecord[]): number {
  if (!records || records.length === 0) return 0;
  const confirmed = records.filter((r) => r.status === 'confirmed').length;
  return Math.round((confirmed / records.length) * 100);
}

/**
 * Finds the upcoming medication from the list
 */
export function findNextMedication(
  medications: Medication[],
  currentTimeStr: string = '09:40'
): Medication | null {
  if (!medications || medications.length === 0) return null;

  const currentMinutes = timeToMinutes(currentTimeStr);

  // Look for first active, non-deleted med with a schedule time >= current time
  const activeMeds = medications.filter((m) => m.active && !isMedicationDeleted(m));
  let bestMed: Medication | null = null;
  let bestDiff = Infinity;

  for (const med of activeMeds) {
    for (const time of med.scheduleTimes) {
      const minutes = timeToMinutes(time);
      const diff = minutes - currentMinutes;
      if (diff >= 0 && diff < bestDiff) {
        bestDiff = diff;
        bestMed = med;
      }
    }
  }

  // If no future time today, wrap around to first active medication
  return bestMed || activeMeds[0] || null;
}

export function timeToMinutes(timeStr: string): number {
  const [h, m] = timeStr.split(':').map((v) => parseInt(v, 10) || 0);
  return h * 60 + m;
}

export function minutesDiff(time1: string, time2: string): number {
  return Math.abs(timeToMinutes(time1) - timeToMinutes(time2));
}

export type TextSizeOption = 'padrao' | 'grande' | 'muito-grande';

/**
 * Validates and normalizes persisted text size preferences, defaulting to 'padrao'.
 */
export function sanitizeTextSize(value: unknown): TextSizeOption {
  if (value === 'grande' || value === 'muito-grande' || value === 'padrao') {
    return value;
  }
  return 'padrao';
}

/**
 * Returns the numeric global text scale multiplier matching src/index.css.
 */
export function getTextSizeScale(size: TextSizeOption): number {
  if (size === 'muito-grande') return 1.32;
  if (size === 'grande') return 1.15;
  return 1;
}
