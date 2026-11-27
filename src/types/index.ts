export type UserRole = 'idoso' | 'responsavel';

export type AccessContext =
  | { role: 'responsavel'; userId: string }
  | { role: 'idoso'; patientId: string };

export interface AuthSession {
  role: UserRole;
  userId?: string;
  patientId?: string;
  patientName?: string;
  userName?: string;
  userEmail?: string;
  isProfessional?: boolean;
  createdAt?: string;
}

export type AuthResult =
  | { ok: true; session: AuthSession }
  | { ok: false; error: string };

export interface ResponsibleAccount {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  passwordSalt: string;
  role: 'responsavel' | 'profissional';
  isProfessional: boolean;
  relationship?: string;
  profession?: string;
  council?: string;
  councilNumber?: string;
  councilUF?: string;
  workplace?: string;
  city?: string;
  stateUF?: string;
  workHours?: string;
  cpf?: string;
  birthDate?: string;
  phone?: string;
  createdAt: string;
}

export interface ResponsibleRegisterInput {
  name: string;
  email: string;
  password: string;
  role: 'responsavel' | 'profissional';
  relationship?: string;
  profession?: string;
  council?: string;
  councilNumber?: string;
  councilUF?: string;
  workplace?: string;
  city?: string;
  stateUF?: string;
  workHours?: string;
  cpf?: string;
  birthDate?: string;
  phone?: string;
}

export interface VisualColor {
  id: string;
  name: string;
  hex: string;
  bgClass: string;
  textClass: string;
  borderClass: string;
}

export interface VisualSymbol {
  id: string;
  label: string;
  symbol: string;
}

export type BloodType = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';

export interface Patient {
  id: string;
  responsibleId: string;
  name: string;
  age?: number;
  accessCode: string; // 6 digits
  consentGiven: boolean;
  caregiverName: string;
  caregiverPhone?: string;
  doctorName?: string;
  doctorPhone?: string;
  clinicInfo?: string;
  healthConditions?: string;
  bloodType?: BloodType;
  allergies?: string;
  lastAppointmentDate?: string; // YYYY-MM-DD
  additionalInfo?: string;
  deletedAt?: string;
}

export type PatientSaveInput = Omit<Patient, 'id' | 'responsibleId' | 'accessCode'> & {
  id?: string;
  accessCode?: string;
};

export type MedicationStripe = 'sem-tarja' | 'tarja-vermelha' | 'tarja-preta';

export interface Medication {
  id: string;
  patientId: string;
  name: string;
  category: 'Rotina pessoal' | 'Outros cuidados';
  visualColor: VisualColor;
  visualSymbol: VisualSymbol;
  packagePhotoUrl: string;
  prescribedDose: string; // e.g., "50 mg"
  doseInstructions: string; // e.g., "1 comprimido inteiro com água"
  usageNote?: string; // e.g., "Uso contínuo após o café."
  purposeDescription?: string; // e.g., "Para o coração e manter a pressão controlada..."
  prescribedFrequency: string; // e.g., "Conforme sua receita"
  prescriptionNotes?: string;
  scheduleTimes: string[]; // e.g., ["08:00", "10:00"]
  active: boolean;
  shift: 'manha' | 'tarde' | 'noite';
  stripeClassification?: MedicationStripe;
  deletedAt?: string;
}

export interface DoseRecord {
  id: string;
  medicationId: string;
  medicationName: string;
  patientId: string;
  scheduledDate: string; // YYYY-MM-DD
  scheduledTime: string; // HH:mm
  status: 'confirmed' | 'pending';
  confirmedAt?: string; // e.g., "08:05"
  confirmedDateLabel?: string; // e.g., "hoje às 10:02"
}

export interface Appointment {
  id: string;
  patientId: string;
  title: string;
  day: number;
  month: string; // e.g., "OUT"
  dateFormatted: string; // e.g., "Outubro · 14:00"
  fullDate: string; // YYYY-MM-DD
  location: string;
}

export interface PrescriptionRef {
  id: string;
  patientId: string;
  title: string;
  medicationId?: string;
  medicationName?: string;
  doctorName?: string;
  date?: string;
  notes?: string;
  hasDocument: boolean;
}

export interface AccessibilitySettings {
  textSize: 'padrao' | 'grande' | 'muito-grande';
  highContrast: boolean;
  showExplanations: boolean;
}

export interface AlarmPreferences {
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  voiceEnabled: boolean;
}

export interface QrAccessTokenRecord {
  id: string;
  patientId: string;
  responsibleId: string;
  tokenHash: string;
  tokenSalt: string;
  createdAt: string;
  expiresAt: string;
  revokedAt?: string;
  lastUsedAt?: string;
}

export interface QrTokenStatus {
  active: boolean;
  tokenId?: string;
  createdAt?: string;
  expiresAt?: string;
}

export interface GeneratedQrTokenResult {
  record: QrAccessTokenRecord;
  rawToken: string;
  qrUrl: string;
}

export interface QrRateLimitState {
  failedTimestamps: number[];
  lockedUntil?: number;
}
