/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { SplashScreen } from './components/common/SplashScreen';
import { WelcomeView } from './components/auth/WelcomeView';
import { IdosoLoginView } from './components/auth/IdosoLoginView';
import { ResponsavelLoginView } from './components/auth/ResponsavelLoginView';
import { ResponsavelRegisterView } from './components/auth/ResponsavelRegisterView';

// Idoso views
import { IdosoHeader } from './components/idoso/IdosoHeader';
import { IdosoBottomNav, IdosoTab } from './components/idoso/IdosoBottomNav';
import { IdosoHomeView } from './components/idoso/IdosoHomeView';
import { IdosoRemediosView } from './components/idoso/IdosoRemediosView';
import { IdosoRotinaView } from './components/idoso/IdosoRotinaView';
import { IdosoCuidadorView } from './components/idoso/IdosoCuidadorView';
import { IdosoConfirmModal } from './components/idoso/IdosoConfirmModal';
import { IdosoSuccessModal } from './components/idoso/IdosoSuccessModal';
import { IdosoAccessibilityModal } from './components/idoso/IdosoAccessibilityModal';
import { IdosoSOSModal } from './components/idoso/IdosoSOSModal';

// Responsável views
import { ResponsavelHeader } from './components/responsavel/ResponsavelHeader';
import { ResponsavelBottomNav, ResponsavelTab } from './components/responsavel/ResponsavelBottomNav';
import { ResponsavelDashboardView } from './components/responsavel/ResponsavelDashboardView';
import { ResponsavelPacientesView } from './components/responsavel/ResponsavelPacientesView';
import { ResponsavelMedicamentosView } from './components/responsavel/ResponsavelMedicamentosView';
import { ResponsavelMedicamentoDetalhe } from './components/responsavel/ResponsavelMedicamentoDetalhe';
import { ResponsavelMedicamentoForm } from './components/responsavel/ResponsavelMedicamentoForm';
import { ResponsavelFrequenciaHorarios } from './components/responsavel/ResponsavelFrequenciaHorarios';
import { ResponsavelAlarmesView } from './components/responsavel/ResponsavelAlarmesView';
import { ResponsavelReceituarioView } from './components/responsavel/ResponsavelReceituarioView';
import { ResponsavelAgendaView } from './components/responsavel/ResponsavelAgendaView';
import { ResponsavelHistoricoView } from './components/responsavel/ResponsavelHistoricoView';
import { ResponsavelPerfilView } from './components/responsavel/ResponsavelPerfilView';

import {
  getAccessContextFromSession,
  storageService,
} from './services/storage';
import {
  AccessibilitySettings,
  AlarmPreferences,
  Appointment,
  AuthSession,
  DoseRecord,
  GeneratedQrTokenResult,
  Medication,
  Patient,
  PatientSaveInput,
  PrescriptionRef,
  QrTokenStatus,
} from './types';
import { extractQrTokenFromLocation, stripQrTokenFromUrl } from './utils/qr';
import { classifyShift } from './utils/rules';

type AuthStep =
  | 'splash'
  | 'welcome'
  | 'idoso-login'
  | 'responsavel-login'
  | 'responsavel-register'
  | 'authenticated';

type ResponsavelSubView =
  | 'dashboard'
  | 'pacientes'
  | 'medicamentos'
  | 'medicamento-detalhe'
  | 'medicamento-form'
  | 'frequencia-horarios'
  | 'alarmes'
  | 'receituario'
  | 'agenda'
  | 'historico'
  | 'perfil';

const DEFAULT_ALARM_PREFS: AlarmPreferences = {
  soundEnabled: true,
  vibrationEnabled: true,
  voiceEnabled: true,
};

const DEFAULT_ACCESSIBILITY: AccessibilitySettings = {
  textSize: 'padrao',
  highContrast: false,
  showExplanations: true,
};

export default function App() {
  const urlParams =
    typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
  const isAutoStart = urlParams?.get('autostart') === '1';

  const [pendingQrToken, setPendingQrToken] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    const token = extractQrTokenFromLocation(window.location.search, window.location.hash);
    if (token !== null) {
      const cleaned = stripQrTokenFromUrl(window.location.href);
      window.history.replaceState({}, document.title, cleaned);
    }
    return token;
  });
  const [isValidatingQr, setIsValidatingQr] = useState<boolean>(() => pendingQrToken !== null);
  const [qrAuthError, setQrAuthError] = useState<string | null>(null);

  const [session, setSession] = useState<AuthSession | null>(() => {
    if (pendingQrToken !== null) return null;
    return storageService.restoreSession();
  });
  const [authStep, setAuthStep] = useState<AuthStep>(() => {
    if (pendingQrToken !== null) return 'idoso-login';
    if (!isAutoStart) return 'splash';
    return storageService.restoreSession() ? 'authenticated' : 'welcome';
  });

  // Scoped data states (always derived strictly from active authenticated AccessContext)
  const [patients, setPatients] = useState<Patient[]>([]);
  const [activePatient, setActivePatient] = useState<Patient | null>(null);
  const [medications, setMedications] = useState<Medication[]>([]);
  const [allMedications, setAllMedications] = useState<Medication[]>([]);
  const [records, setRecords] = useState<DoseRecord[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [prescriptions, setPrescriptions] = useState<PrescriptionRef[]>([]);
  const [accessibility, setAccessibility] = useState<AccessibilitySettings>(() => {
    if (authStep !== 'authenticated' || !session) {
      return { ...DEFAULT_ACCESSIBILITY };
    }
    if (session.role === 'idoso' && session.patientId) {
      return storageService.getAccessibility(session.patientId);
    }
    if (session.role === 'responsavel' && session.userId) {
      return storageService.getUserAccessibility(session.userId);
    }
    return { ...DEFAULT_ACCESSIBILITY };
  });
  const [alarmPrefs, setAlarmPrefs] = useState<AlarmPreferences>(DEFAULT_ALARM_PREFS);
  const [toastNotice, setToastNotice] = useState<string | null>(null);
  const [responsavelNotice, setResponsavelNotice] = useState<string | null>(null);

  // Idoso navigation & modal states
  const [idosoTab, setIdosoTab] = useState<IdosoTab>('inicio');
  const [confirmingMed, setConfirmingMed] = useState<Medication | null>(null);
  const [confirmedRecord, setConfirmedRecord] = useState<DoseRecord | null>(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showAccessibilityModal, setShowAccessibilityModal] = useState(false);
  const [showSOSModal, setShowSOSModal] = useState(false);

  // Responsável navigation & modal states
  const [responsavelTab, setResponsavelTab] = useState<ResponsavelTab>('inicio');
  const [responsavelView, setResponsavelView] = useState<ResponsavelSubView>('dashboard');
  const [selectedMed, setSelectedMed] = useState<Medication | null>(null);
  const [editingMed, setEditingMed] = useState<Medication | null>(null);

  const clearScopedState = useCallback(() => {
    setPatients([]);
    setActivePatient(null);
    setMedications([]);
    setAllMedications([]);
    setRecords([]);
    setAppointments([]);
    setPrescriptions([]);
    setAccessibility({ ...DEFAULT_ACCESSIBILITY });
    setAlarmPrefs(DEFAULT_ALARM_PREFS);
    setResponsavelNotice(null);
    setSelectedMed(null);
    setEditingMed(null);
    setConfirmingMed(null);
    setConfirmedRecord(null);
    setShowSuccessModal(false);
    setShowAccessibilityModal(false);
    setShowSOSModal(false);
  }, []);

  const syncPatientDetails = useCallback(
    (currentSession: AuthSession | null, targetPatient: Patient | null) => {
      const ctx = getAccessContextFromSession(currentSession);
      if (!ctx || !targetPatient) {
        setMedications([]);
        setAllMedications([]);
        setRecords([]);
        setAppointments([]);
        setPrescriptions([]);
        setAlarmPrefs(DEFAULT_ALARM_PREFS);
        if (currentSession?.role === 'idoso') {
          setAccessibility({ ...DEFAULT_ACCESSIBILITY });
        }
        return;
      }

      try {
        setMedications(storageService.getMedications(ctx, targetPatient.id));
        setAllMedications(
          storageService.getMedications(ctx, targetPatient.id, { includeDeleted: true })
        );
        setRecords(storageService.getRecords(ctx, targetPatient.id));
        setAppointments(storageService.getAppointments(ctx, targetPatient.id));
        setPrescriptions(storageService.getPrescriptions(ctx, targetPatient.id));
        setAlarmPrefs(storageService.getAlarmPreferences(ctx, targetPatient.id));
        if (currentSession?.role === 'idoso') {
          setAccessibility(storageService.getAccessibility(targetPatient.id));
        }
      } catch {
        setMedications([]);
        setAllMedications([]);
        setRecords([]);
        setAppointments([]);
        setPrescriptions([]);
        setAlarmPrefs(DEFAULT_ALARM_PREFS);
        if (currentSession?.role === 'idoso') {
          setAccessibility({ ...DEFAULT_ACCESSIBILITY });
        }
      }
    },
    []
  );

  const loadScopedDataForSession = useCallback(
    (currentSession: AuthSession | null) => {
      const ctx = getAccessContextFromSession(currentSession);
      if (!ctx) {
        clearScopedState();
        return;
      }

      try {
        const scopedPatients = storageService.getPatients(ctx);
        const scopedActive = storageService.getActivePatient(ctx);
        setPatients(scopedPatients);
        setActivePatient(scopedActive);
        if (currentSession?.role === 'responsavel') {
          setAccessibility(storageService.getUserAccessibility(currentSession.userId));
        }
        syncPatientDetails(currentSession, scopedActive);
      } catch {
        clearScopedState();
      }
    },
    [clearScopedState, syncPatientDetails]
  );

  // Listen for QR tokens opened via hash navigation while app is already mounted
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleHashChange = () => {
      const token = extractQrTokenFromLocation(window.location.search, window.location.hash);
      if (token !== null) {
        const cleaned = stripQrTokenFromUrl(window.location.href);
        window.history.replaceState({}, document.title, cleaned);
        setSession(null);
        clearScopedState();
        setQrAuthError(null);
        setIsValidatingQr(true);
        setAuthStep('idoso-login');
        setPendingQrToken(token);
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [clearScopedState]);

  // Validate pending QR token BEFORE releasing any patient information
  useEffect(() => {
    if (pendingQrToken === null) return;
    let cancelled = false;
    const tokenToValidate = pendingQrToken;

    setIsValidatingQr(true);
    setQrAuthError(null);
    setAuthStep('idoso-login');
    clearScopedState();

    storageService.loginIdosoByQrToken(tokenToValidate).then((result) => {
      if (cancelled) return;
      setPendingQrToken(null);
      setIsValidatingQr(false);
      if (result.ok) {
        setQrAuthError(null);
        setSession(result.session);
        setIdosoTab('inicio');
        setAuthStep('authenticated');
      } else {
        setSession(null);
        setQrAuthError(result.error);
        setAuthStep('idoso-login');
      }
    });

    return () => {
      cancelled = true;
    };
  }, [pendingQrToken, clearScopedState]);

  // Sync scoped data whenever authenticated session changes
  useEffect(() => {
    if (authStep === 'authenticated' && session) {
      loadScopedDataForSession(session);
    }
  }, [authStep, session, loadScopedDataForSession]);

  const effectiveAccessibility =
    authStep === 'authenticated' && session ? accessibility : DEFAULT_ACCESSIBILITY;

  // Apply active profile's text size preference to the document root; always revert to default when logged out
  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.dataset.coramTextSize = effectiveAccessibility.textSize;
  }, [effectiveAccessibility.textSize]);

  // Handle Splash Screen completion
  const handleSplashComplete = () => {
    if (pendingQrToken !== null) {
      setAuthStep('idoso-login');
      return;
    }
    const restored = storageService.restoreSession();
    if (restored) {
      setSession(restored);
      setAuthStep('authenticated');
    } else {
      setSession(null);
      clearScopedState();
      setAuthStep('welcome');
    }
  };

  // Auth Handlers
  const handleSelectRole = (role: 'responsavel' | 'idoso') => {
    if (role === 'idoso') {
      setAuthStep('idoso-login');
    } else {
      setAuthStep('responsavel-login');
    }
  };

  const handleIdosoLoginSuccess = (newSession: AuthSession) => {
    setSession(newSession);
    setIdosoTab('inicio');
    setAuthStep('authenticated');
  };

  const handleResponsavelLoginSuccess = (newSession: AuthSession) => {
    setSession(newSession);
    setResponsavelTab('inicio');
    setResponsavelView('dashboard');
    setAuthStep('authenticated');
  };

  const handleLogout = () => {
    // Clears ONLY the active session; preserves all persisted accounts and records
    storageService.clearSession();
    setSession(null);
    clearScopedState();
    setAuthStep('welcome');
    setResponsavelTab('inicio');
    setResponsavelView('dashboard');
    setIdosoTab('inicio');
  };

  // Idoso Dose Confirmation
  const handleTriggerConfirmation = (med: Medication) => {
    setConfirmingMed(med);
  };

  const handleConfirmDose = () => {
    const ctx = getAccessContextFromSession(session);
    if (!ctx || !confirmingMed || !activePatient) return;

    const record = storageService.confirmDose(ctx, confirmingMed.id, activePatient.id);
    setRecords(storageService.getRecords(ctx, activePatient.id));
    setConfirmedRecord(record);
    setConfirmingMed(null);
    setShowSuccessModal(true);
  };

  const handleSnoozeDose = () => {
    setConfirmingMed(null);
    setToastNotice('Lembrete adiado em 10 minutos.');
    setTimeout(() => setToastNotice(null), 3500);
  };

  // Responsável Patient and Medication Actions
  const handleSelectAccompaniedPatient = (patient: Patient) => {
    const ctx = getAccessContextFromSession(session);
    if (!ctx) return;

    const selected = storageService.setActivePatient(ctx, patient.id);
    setActivePatient(selected);
    syncPatientDetails(session, selected);
    setResponsavelView('dashboard');
  };

  const handleSaveAccompaniedPatient = (patientData: PatientSaveInput) => {
    const ctx = getAccessContextFromSession(session);
    if (!ctx) return;

    const isEditing = Boolean(patientData.id);
    const saved = storageService.savePatient(ctx, patientData);
    setPatients(storageService.getPatients(ctx));
    if (!isEditing) {
      setActivePatient(saved);
      syncPatientDetails(session, saved);
    } else if (activePatient?.id === saved.id) {
      setActivePatient(saved);
    }
  };

  const handleDeleteAccompaniedPatient = (patient: Patient) => {
    const ctx = getAccessContextFromSession(session);
    if (!ctx) return;

    storageService.deletePatient(ctx, patient.id);
    const nextPatients = storageService.getPatients(ctx);
    const nextActive = storageService.getActivePatient(ctx);
    setPatients(nextPatients);
    setActivePatient(nextActive);
    syncPatientDetails(session, nextActive);
    if (selectedMed?.patientId === patient.id) {
      setSelectedMed(null);
    }
    if (editingMed?.patientId === patient.id) {
      setEditingMed(null);
    }
  };

  const handleGeneratePatientQr = async (
    patientId: string,
    ttlHours: number
  ): Promise<GeneratedQrTokenResult | null> => {
    const ctx = getAccessContextFromSession(session);
    if (!ctx || typeof window === 'undefined') return null;

    const baseUrl = `${window.location.origin}${window.location.pathname}`;
    return storageService.generatePatientQrToken(ctx, patientId, baseUrl, ttlHours);
  };

  const handleRevokePatientQr = (patientId: string) => {
    const ctx = getAccessContextFromSession(session);
    if (!ctx) return;
    storageService.revokePatientQrTokens(ctx, patientId);
  };

  const handleGetPatientQrStatus = (patientId: string): QrTokenStatus => {
    const ctx = getAccessContextFromSession(session);
    if (!ctx) return { active: false };
    try {
      return storageService.getActivePatientQrStatus(ctx, patientId);
    } catch {
      return { active: false };
    }
  };

  const handleSaveMedication = (
    medData: Omit<Medication, 'id'> & { id?: string }
  ): { ok: true } | { ok: false; error: string } => {
    const ctx = getAccessContextFromSession(session);
    if (!ctx || !activePatient) {
      return { ok: false, error: 'Selecione um paciente ativo antes de salvar.' };
    }

    try {
      const saved = storageService.saveMedication(ctx, {
        ...medData,
        patientId: activePatient.id,
      });
      setMedications(storageService.getMedications(ctx, activePatient.id));
      setAllMedications(
        storageService.getMedications(ctx, activePatient.id, { includeDeleted: true })
      );
      if (selectedMed && selectedMed.id === saved.id) {
        setSelectedMed(saved);
      }
      setEditingMed(null);
      setResponsavelView('medicamentos');
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        error:
          err instanceof Error && err.message
            ? err.message
            : 'Não foi possível salvar o medicamento. Verifique os dados e tente novamente.',
      };
    }
  };

  const handleDeleteMedication = (med: Medication) => {
    const ctx = getAccessContextFromSession(session);
    if (!ctx || !activePatient) return;

    storageService.deleteMedication(ctx, med.id);
    setMedications(storageService.getMedications(ctx, activePatient.id));
    setAllMedications(
      storageService.getMedications(ctx, activePatient.id, { includeDeleted: true })
    );
    if (selectedMed?.id === med.id) {
      setSelectedMed(null);
    }
    if (editingMed?.id === med.id) {
      setEditingMed(null);
    }
    setResponsavelView('medicamentos');
    setResponsavelNotice(
      `"${med.name}" foi excluído da rotina. O histórico de registros foi preservado.`
    );
    setTimeout(() => setResponsavelNotice(null), 5000);
  };

  const handleSaveScheduleTimes = (times: string[]) => {
    const ctx = getAccessContextFromSession(session);
    if (!ctx || !activePatient || !selectedMed) return;

    const updated = storageService.saveMedication(ctx, {
      ...selectedMed,
      scheduleTimes: times,
      shift: classifyShift(times[0] || '08:00'),
    });
    setSelectedMed(updated);
    setMedications(storageService.getMedications(ctx, activePatient.id));
    setAllMedications(
      storageService.getMedications(ctx, activePatient.id, { includeDeleted: true })
    );
  };

  const handleToggleMedicationActive = (medId: string) => {
    const ctx = getAccessContextFromSession(session);
    if (!ctx || !activePatient) return;

    storageService.toggleMedicationActive(ctx, medId);
    setMedications(storageService.getMedications(ctx, activePatient.id));
    setAllMedications(
      storageService.getMedications(ctx, activePatient.id, { includeDeleted: true })
    );
  };

  const handleUpdateAlarmPrefs = (nextPrefs: AlarmPreferences) => {
    const ctx = getAccessContextFromSession(session);
    if (!ctx || !activePatient) return;

    const saved = storageService.saveAlarmPreferences(ctx, activePatient.id, nextPrefs);
    setAlarmPrefs(saved);
  };

  const handleToggleHistoryRecord = (recordId: string) => {
    const ctx = getAccessContextFromSession(session);
    if (!ctx || !activePatient) return;

    storageService.toggleDoseRecordStatus(ctx, recordId);
    setRecords(storageService.getRecords(ctx, activePatient.id));
  };

  const handleAddAppointment = (appData: Omit<Appointment, 'id'>) => {
    const ctx = getAccessContextFromSession(session);
    if (!ctx || !activePatient) return;

    storageService.saveAppointment(ctx, {
      ...appData,
      patientId: activePatient.id,
    });
    setAppointments(storageService.getAppointments(ctx, activePatient.id));
  };

  const handleSavePrescription = (prescData: Omit<PrescriptionRef, 'id'>) => {
    const ctx = getAccessContextFromSession(session);
    if (!ctx || !activePatient) return;

    storageService.savePrescription(ctx, {
      ...prescData,
      patientId: activePatient.id,
    });
    setPrescriptions(storageService.getPrescriptions(ctx, activePatient.id));
  };

  // Responsável Tab switching
  const handleResponsavelTabChange = (tab: ResponsavelTab) => {
    setResponsavelTab(tab);
    if (tab === 'inicio') setResponsavelView('dashboard');
    if (tab === 'medicamentos') setResponsavelView('medicamentos');
    if (tab === 'agenda') setResponsavelView('agenda');
    if (tab === 'perfil') setResponsavelView('perfil');
  };

  const handleUpdateAccessibility = useCallback(
    (nextSettings: AccessibilitySettings) => {
      if (session?.role === 'idoso' && activePatient) {
        const saved = storageService.saveAccessibility(nextSettings, activePatient.id);
        setAccessibility(saved);
        return;
      }
      if (session?.role === 'responsavel' && session.userId) {
        const saved = storageService.saveUserAccessibility(session.userId, nextSettings);
        setAccessibility(saved);
      }
    },
    [session?.role, session?.userId, activePatient]
  );

  const contrastClass = effectiveAccessibility.highContrast
    ? 'contrast-125 saturate-150 font-medium'
    : '';

  const confirmedMedicationForModal =
    medications.find((m) => m.id === confirmedRecord?.medicationId) || medications[0] || null;

  return (
    <div className="min-h-screen bg-[#F8FAF9] text-[#112A24]">
      {/* 1. Splash Screen */}
      {authStep === 'splash' && <SplashScreen onComplete={handleSplashComplete} />}

      {/* 2. Welcome Mode Selection */}
      {authStep === 'welcome' && (
        <div key="auth-welcome" className="coram-view-enter">
          <WelcomeView onSelectRole={handleSelectRole} />
        </div>
      )}

      {/* 3. Idoso 6-Digit Code Login (and QR Code token validation fallback) */}
      {authStep === 'idoso-login' && (
        <div key="auth-idoso-login" className="coram-view-enter">
          <IdosoLoginView
            onBack={() => {
              setQrAuthError(null);
              setAuthStep('welcome');
            }}
            onSuccess={handleIdosoLoginSuccess}
            isValidatingQr={isValidatingQr}
            qrError={qrAuthError}
            onClearQrError={() => setQrAuthError(null)}
          />
        </div>
      )}

      {/* 4. Responsavel Login */}
      {authStep === 'responsavel-login' && (
        <div key="auth-responsavel-login" className="coram-view-enter">
          <ResponsavelLoginView
            onBack={() => setAuthStep('welcome')}
            onSuccess={handleResponsavelLoginSuccess}
            onGoToRegister={() => setAuthStep('responsavel-register')}
          />
        </div>
      )}

      {/* 5. Responsavel Register Wizard */}
      {authStep === 'responsavel-register' && (
        <div key="auth-responsavel-register" className="coram-view-enter">
          <ResponsavelRegisterView
            onBack={() => setAuthStep('responsavel-login')}
            onSuccess={handleResponsavelLoginSuccess}
          />
        </div>
      )}

      {/* 6. Authenticated: IDOSO Interface */}
      {authStep === 'authenticated' && session?.role === 'idoso' && activePatient && (
        <div className="min-h-screen w-full relative flex flex-col justify-between overflow-x-clip">
          <IdosoHeader
            onOpenSOS={() => setShowSOSModal(true)}
            onOpenAccessibility={() => setShowAccessibilityModal(true)}
            highContrast={effectiveAccessibility.highContrast}
          />

          {toastNotice && (
            <div className={`mx-auto w-full max-w-3xl px-4 sm:px-6 lg:px-8 mt-3 ${contrastClass}`}>
              <div className="p-3 rounded-2xl bg-[#EAF3F0] border border-[#175246]/30 text-xs font-bold text-[#175246] text-center">
                {toastNotice}
              </div>
            </div>
          )}

          <main className={`flex-1 pb-6 ${contrastClass}`}>
            <div key={idosoTab} className="coram-view-enter">
              {idosoTab === 'inicio' && (
                <IdosoHomeView
                  patient={activePatient}
                  medications={medications}
                  records={records}
                  onTriggerConfirmation={handleTriggerConfirmation}
                  onCallCaregiver={() => setIdosoTab('cuidador')}
                />
              )}

              {idosoTab === 'remedios' && (
                <IdosoRemediosView
                  medications={medications}
                  onOpenCuidador={() => setIdosoTab('cuidador')}
                />
              )}

              {idosoTab === 'rotina' && (
                <IdosoRotinaView
                  patient={activePatient}
                  medications={medications}
                  records={records}
                  onTriggerConfirmation={handleTriggerConfirmation}
                  onCallCaregiver={() => setIdosoTab('cuidador')}
                />
              )}

              {idosoTab === 'cuidador' && (
                <IdosoCuidadorView
                  patient={activePatient}
                  onOpenSOSModal={() => setShowSOSModal(true)}
                />
              )}
            </div>
          </main>

          <IdosoBottomNav
            activeTab={idosoTab}
            onChangeTab={setIdosoTab}
            highContrast={effectiveAccessibility.highContrast}
          />

          {/* Idoso Active Reminder Confirmation Modal */}
          {confirmingMed && (
            <IdosoConfirmModal
              medication={confirmingMed}
              patient={activePatient}
              highContrast={effectiveAccessibility.highContrast}
              onConfirm={handleConfirmDose}
              onSnooze={handleSnoozeDose}
              onClose={() => setConfirmingMed(null)}
            />
          )}

          {/* Idoso Success Confirmation Celebration Modal */}
          {showSuccessModal &&
            confirmingMed === null &&
            confirmedMedicationForModal &&
            confirmedRecord && (
              <IdosoSuccessModal
                medication={confirmedMedicationForModal}
                patient={activePatient}
                record={confirmedRecord}
                medications={medications}
                records={records}
                highContrast={effectiveAccessibility.highContrast}
                onClose={() => setShowSuccessModal(false)}
                onViewDetails={() => {
                  setShowSuccessModal(false);
                  setIdosoTab('remedios');
                }}
              />
            )}

          {/* Idoso Accessibility & Profile Modal */}
          {showAccessibilityModal && (
            <IdosoAccessibilityModal
              patient={activePatient}
              settings={accessibility}
              onUpdateSettings={handleUpdateAccessibility}
              onLogout={handleLogout}
              onClose={() => setShowAccessibilityModal(false)}
            />
          )}

          {/* Idoso SOS Immediate Emergency Modal */}
          {showSOSModal && (
            <IdosoSOSModal
              patient={activePatient}
              highContrast={effectiveAccessibility.highContrast}
              onClose={() => setShowSOSModal(false)}
            />
          )}
        </div>
      )}

      {/* 7. Authenticated: RESPONSÁVEL / PROFISSIONAL Interface */}
      {authStep === 'authenticated' && session?.role === 'responsavel' && (
        <div className="min-h-screen w-full relative flex flex-col justify-between overflow-x-clip">
          {responsavelView === 'dashboard' && (
            <ResponsavelHeader onOpenProfile={() => setResponsavelView('perfil')} />
          )}

          <main className="flex-1">
            <div key={responsavelView} className="coram-view-enter">
            {responsavelView === 'dashboard' && (
              <ResponsavelDashboardView
                userName={session.userName || 'Responsável'}
                patientsCount={patients.length}
                activePatient={activePatient}
                medications={medications}
                records={records}
                appointments={appointments}
                onToggleMedicationActive={handleToggleMedicationActive}
                onOpenPacientes={() => setResponsavelView('pacientes')}
                onOpenMedicamentos={() => setResponsavelView('medicamentos')}
                onOpenAddMedicamento={() => {
                  setEditingMed(null);
                  setResponsavelView('medicamento-form');
                }}
                onOpenAgenda={() => setResponsavelView('agenda')}
                onOpenHistorico={() => setResponsavelView('historico')}
                onOpenAlarmes={() => setResponsavelView('alarmes')}
                onEditMedication={(med) => {
                  setEditingMed(med);
                  setResponsavelView('medicamento-form');
                }}
              />
            )}

            {responsavelView === 'pacientes' && (
              <ResponsavelPacientesView
                patients={patients}
                activePatient={activePatient}
                caregiverDefaultName={session.userName || 'Responsável'}
                onSelectPatient={handleSelectAccompaniedPatient}
                onSavePatient={handleSaveAccompaniedPatient}
                onDeletePatient={handleDeleteAccompaniedPatient}
                onGeneratePatientQr={handleGeneratePatientQr}
                onRevokePatientQr={handleRevokePatientQr}
                getPatientQrStatus={handleGetPatientQrStatus}
                onOpenMedicamentos={() => setResponsavelView('medicamentos')}
                onOpenHistorico={() => setResponsavelView('historico')}
                onBack={() => setResponsavelView('dashboard')}
              />
            )}

            {responsavelView === 'medicamentos' && (
              <ResponsavelMedicamentosView
                patient={activePatient}
                medications={medications}
                records={records}
                statusMessage={responsavelNotice}
                onOpenDetalhe={(med) => {
                  setSelectedMed(med);
                  setResponsavelView('medicamento-detalhe');
                }}
                onDeleteMedication={handleDeleteMedication}
                onOpenAdd={() => {
                  setEditingMed(null);
                  setResponsavelView('medicamento-form');
                }}
                onOpenPacientes={() => setResponsavelView('pacientes')}
                onOpenReceituario={() => setResponsavelView('receituario')}
                onOpenHistorico={() => setResponsavelView('historico')}
                onBack={() => setResponsavelView('dashboard')}
              />
            )}

            {responsavelView === 'medicamento-detalhe' && selectedMed && (
              <ResponsavelMedicamentoDetalhe
                medication={selectedMed}
                record={records.find((r) => r.medicationId === selectedMed.id && r.status === 'confirmed')}
                onEdit={() => {
                  setEditingMed(selectedMed);
                  setResponsavelView('medicamento-form');
                }}
                onDelete={handleDeleteMedication}
                onOpenFrequencia={() => setResponsavelView('frequencia-horarios')}
                onOpenReceita={() => setResponsavelView('receituario')}
                onOpenHistorico={() => setResponsavelView('historico')}
                onBack={() => setResponsavelView('medicamentos')}
              />
            )}

            {responsavelView === 'medicamento-form' && activePatient && (
              <ResponsavelMedicamentoForm
                initialMedication={editingMed}
                patient={activePatient}
                userName={session.userName || 'Responsável'}
                onSave={handleSaveMedication}
                onCancel={() => setResponsavelView('medicamentos')}
              />
            )}

            {responsavelView === 'frequencia-horarios' && selectedMed && (
              <ResponsavelFrequenciaHorarios
                medication={selectedMed}
                onSaveSchedule={handleSaveScheduleTimes}
                onBack={() => setResponsavelView('medicamento-detalhe')}
              />
            )}

            {responsavelView === 'alarmes' && (
              <ResponsavelAlarmesView
                patient={activePatient}
                medications={medications}
                records={records}
                alarmPrefs={alarmPrefs}
                onToggleMedicationActive={handleToggleMedicationActive}
                onUpdateAlarmPrefs={handleUpdateAlarmPrefs}
                onEditMedication={(med) => {
                  setEditingMed(med);
                  setResponsavelView('medicamento-form');
                }}
                onOpenPacientes={() => setResponsavelView('pacientes')}
                onBack={() => setResponsavelView('dashboard')}
              />
            )}

            {responsavelView === 'receituario' && (
              <ResponsavelReceituarioView
                patient={activePatient}
                prescriptions={prescriptions}
                onSavePrescription={handleSavePrescription}
                onOpenPacientes={() => setResponsavelView('pacientes')}
                onBack={() => setResponsavelView('medicamentos')}
              />
            )}

            {responsavelView === 'agenda' && (
              <ResponsavelAgendaView
                patient={activePatient}
                appointments={appointments}
                onAddAppointment={handleAddAppointment}
                onOpenPacientes={() => setResponsavelView('pacientes')}
                onBack={() => setResponsavelView('dashboard')}
              />
            )}

            {responsavelView === 'historico' && (
              <ResponsavelHistoricoView
                patient={activePatient}
                records={records}
                medications={allMedications}
                onToggleStatus={handleToggleHistoryRecord}
                onOpenPacientes={() => setResponsavelView('pacientes')}
                onBack={() => setResponsavelView('dashboard')}
              />
            )}

            {responsavelView === 'perfil' && (
              <ResponsavelPerfilView
                userName={session.userName || 'Responsável'}
                userEmail={session.userEmail}
                accessibility={accessibility}
                onUpdateAccessibility={handleUpdateAccessibility}
                onLogout={handleLogout}
                onBack={() => setResponsavelView('dashboard')}
              />
            )}
            </div>
          </main>

          <ResponsavelBottomNav
            activeTab={responsavelTab}
            onChangeTab={handleResponsavelTabChange}
          />
        </div>
      )}
    </div>
  );
}
