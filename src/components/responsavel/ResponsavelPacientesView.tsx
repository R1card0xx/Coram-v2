import React, { useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  Copy,
  CheckCheck,
  Edit2,
  HeartPulse,
  QrCode,
  Trash2,
  X,
} from 'lucide-react';
import {
  GeneratedQrTokenResult,
  Patient,
  PatientSaveInput,
  QrTokenStatus,
} from '../../types';
import { countPatientHealthFields, formatDateBR } from '../../utils/rules';
import {
  EMPTY_PATIENT_HEALTH_VALUES,
  PatientHealthFields,
  PatientHealthFormValues,
} from './PatientHealthFields';
import { PatientDeleteModal } from './PatientDeleteModal';
import { PatientQrModal } from './PatientQrModal';

interface ResponsavelPacientesViewProps {
  patients: Patient[];
  activePatient: Patient | null;
  caregiverDefaultName: string;
  onSelectPatient: (patient: Patient) => void;
  onSavePatient: (patient: PatientSaveInput) => void;
  onDeletePatient: (patient: Patient) => void;
  onGeneratePatientQr: (
    patientId: string,
    ttlHours: number
  ) => Promise<GeneratedQrTokenResult | null>;
  onRevokePatientQr: (patientId: string) => void;
  getPatientQrStatus: (patientId: string) => QrTokenStatus;
  onOpenMedicamentos: () => void;
  onOpenHistorico: () => void;
  onBack: () => void;
}

export const ResponsavelPacientesView: React.FC<ResponsavelPacientesViewProps> = ({
  patients,
  activePatient,
  caregiverDefaultName,
  onSelectPatient,
  onSavePatient,
  onDeletePatient,
  onGeneratePatientQr,
  onRevokePatientQr,
  getPatientQrStatus,
  onOpenMedicamentos,
  onOpenHistorico,
  onBack,
}) => {
  // Create form state (strictly empty by default — never auto-filled)
  const [newName, setNewName] = useState('');
  const [newAge, setNewAge] = useState('');
  const [newHealth, setNewHealth] = useState<PatientHealthFormValues>({
    ...EMPTY_PATIENT_HEALTH_VALUES,
  });
  const [showCreateHealthFields, setShowCreateHealthFields] = useState(false);
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedbackNotice, setFeedbackNotice] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Per-patient health record viewer state
  const [expandedHealthPatientId, setExpandedHealthPatientId] = useState<string | null>(null);

  // Edit / QR / Delete patient modal state
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null);
  const [qrModalPatient, setQrModalPatient] = useState<Patient | null>(null);
  const [patientPendingDelete, setPatientPendingDelete] = useState<Patient | null>(null);
  const [editName, setEditName] = useState('');
  const [editAge, setEditAge] = useState('');
  const [editHealth, setEditHealth] = useState<PatientHealthFormValues>({
    ...EMPTY_PATIENT_HEALTH_VALUES,
  });
  const [editError, setEditError] = useState<string | null>(null);

  const showTransientNotice = (msg: string) => {
    setFeedbackNotice(msg);
    setTimeout(() => setFeedbackNotice((prev) => (prev === msg ? null : prev)), 3500);
  };

  const resetCreateForm = () => {
    setNewName('');
    setNewAge('');
    setNewHealth({ ...EMPTY_PATIENT_HEALTH_VALUES });
    setShowCreateHealthFields(false);
    setConsent(false);
    setError(null);
  };

  const handleCreateHealthChange = <K extends keyof PatientHealthFormValues>(
    field: K,
    value: PatientHealthFormValues[K]
  ) => {
    setNewHealth((prev) => ({ ...prev, [field]: value }));
  };

  const handleEditHealthChange = <K extends keyof PatientHealthFormValues>(
    field: K,
    value: PatientHealthFormValues[K]
  ) => {
    setEditHealth((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) {
      setError('Por favor, informe o nome da pessoa.');
      return;
    }
    if (!consent) {
      setError('É obrigatório que a pessoa tenha autorizado o acompanhamento.');
      return;
    }

    const parsedAge = parseInt(newAge, 10);
    onSavePatient({
      name: newName.trim(),
      age: Number.isFinite(parsedAge) && parsedAge > 0 ? parsedAge : undefined,
      consentGiven: true,
      caregiverName: caregiverDefaultName || 'Responsável Autorizado',
      healthConditions: newHealth.healthConditions || undefined,
      bloodType: newHealth.bloodType || undefined,
      allergies: newHealth.allergies || undefined,
      lastAppointmentDate: newHealth.lastAppointmentDate || undefined,
      additionalInfo: newHealth.additionalInfo || undefined,
    });

    resetCreateForm();
    showTransientNotice('Pessoa cadastrada com sucesso.');
  };

  const handleOpenEdit = (patient: Patient) => {
    setEditingPatient(patient);
    setEditName(patient.name);
    setEditAge(patient.age ? String(patient.age) : '');
    setEditHealth({
      healthConditions: patient.healthConditions || '',
      bloodType: patient.bloodType || '',
      allergies: patient.allergies || '',
      lastAppointmentDate: patient.lastAppointmentDate || '',
      additionalInfo: patient.additionalInfo || '',
    });
    setEditError(null);
  };

  const handleCloseEdit = () => {
    setEditingPatient(null);
    setEditError(null);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPatient) return;

    if (!editName.trim()) {
      setEditError('Por favor, informe o nome da pessoa.');
      return;
    }

    const parsedAge = parseInt(editAge, 10);
    onSavePatient({
      id: editingPatient.id,
      name: editName.trim(),
      age: Number.isFinite(parsedAge) && parsedAge > 0 ? parsedAge : undefined,
      consentGiven: editingPatient.consentGiven,
      caregiverName: editingPatient.caregiverName,
      healthConditions: editHealth.healthConditions || undefined,
      bloodType: editHealth.bloodType || undefined,
      allergies: editHealth.allergies || undefined,
      lastAppointmentDate: editHealth.lastAppointmentDate || undefined,
      additionalInfo: editHealth.additionalInfo || undefined,
    });

    const updatedId = editingPatient.id;
    setEditingPatient(null);
    setEditError(null);
    setExpandedHealthPatientId(updatedId);
    showTransientNotice('Dados do paciente atualizados com sucesso.');
  };

  const handleConfirmDeletePatient = () => {
    if (!patientPendingDelete) return;
    const target = patientPendingDelete;
    setPatientPendingDelete(null);
    if (editingPatient?.id === target.id) {
      setEditingPatient(null);
      setEditError(null);
    }
    if (qrModalPatient?.id === target.id) {
      setQrModalPatient(null);
    }
    if (expandedHealthPatientId === target.id) {
      setExpandedHealthPatientId(null);
    }
    onDeletePatient(target);
    showTransientNotice(
      `"${target.name}" foi excluído da lista de acompanhamento. Código de acesso e QR Codes vinculados foram desativados.`
    );
  };

  const handleCopy = (code: string) => {
    navigator.clipboard?.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2500);
  };

  const filledCreateHealthCount = countPatientHealthFields({
    healthConditions: newHealth.healthConditions || undefined,
    bloodType: newHealth.bloodType || undefined,
    allergies: newHealth.allergies || undefined,
    lastAppointmentDate: newHealth.lastAppointmentDate || undefined,
    additionalInfo: newHealth.additionalInfo || undefined,
  });

  return (
    <div className="w-full md:max-w-5xl lg:max-w-6xl xl:max-w-7xl mx-auto space-y-6 pb-24 lg:pb-32 pt-5 md:pt-7 px-4 sm:px-6 md:px-8 lg:px-10">
      {/* Top back navigation */}
      <button
        type="button"
        onClick={onBack}
        className="flex items-center gap-2 text-[#112A24] text-sm font-semibold hover:opacity-80 cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Voltar</span>
      </button>

      {/* Header */}
      <div>
        <h1 className="text-3xl font-black text-[#112A24] tracking-tight">
          Pessoas acompanhadas
        </h1>
        <p className="text-xs font-black text-emerald-800 uppercase tracking-wide mt-1">
          Área do responsável
        </p>
        <p className="text-xs text-gray-500 font-normal">
          Profissional ou responsável autorizado
        </p>
      </div>

      {feedbackNotice && (
        <div
          role="status"
          className="flex items-center gap-2 p-3 rounded-2xl bg-[#EAF3F0] border border-[#175246]/30 text-xs font-bold text-[#175246]"
        >
          <Check className="h-4 w-4 shrink-0" />
          <span>{feedbackNotice}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Pessoas salvas Section */}
      <div className="lg:col-span-7 space-y-3">
        <h2 className="text-sm font-bold text-[#112A24]">Pessoas salvas</h2>

        <div className={patients.length > 1 ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-4 items-start' : 'grid grid-cols-1 gap-4 items-start'}>
        {patients.length === 0 && (
          <div className="md:col-span-2 rounded-3xl border border-dashed border-gray-300 bg-white p-5 text-center text-xs text-gray-500">
            Nenhuma pessoa cadastrada nesta conta. Use o formulário abaixo para adicionar a primeira pessoa acompanhada.
          </div>
        )}

        {patients.map((patient) => {
          const isSelected = activePatient?.id === patient.id;
          const isHealthExpanded = expandedHealthPatientId === patient.id;
          const healthFieldsCount = countPatientHealthFields(patient);

          return (
            <div
              key={patient.id}
              className={`rounded-3xl border bg-white p-5 shadow-xs space-y-4 transition-all ${
                isSelected ? 'border-[#175246] ring-1 ring-[#175246]/20' : 'border-gray-200'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#EAF3F0] text-xl font-black text-[#175246]">
                    {patient.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-[#112A24]">
                      {patient.name}
                    </h3>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {patient.age ? `${patient.age} anos • ` : ''}código: <strong>{patient.accessCode}</strong>
                    </p>
                  </div>
                </div>

                {isSelected && <Check className="h-5 w-5 text-[#175246]" />}
              </div>

              {/* Code copy badge & secondary QR Code action */}
              <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-gray-50 border border-gray-100 text-xs">
                <span className="text-gray-600">
                  Código de acesso do idoso: <strong>{patient.accessCode}</strong>
                </span>
                <div className="flex items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleCopy(patient.accessCode)}
                    className="flex items-center gap-1 font-bold text-[#175246] hover:underline cursor-pointer"
                  >
                    {copiedCode === patient.accessCode ? (
                      <>
                        <CheckCheck className="h-3.5 w-3.5 text-emerald-600" />
                        <span>Copiado!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copiar</span>
                      </>
                    )}
                  </button>

                  <span className="text-gray-300" aria-hidden="true">|</span>

                  <button
                    type="button"
                    aria-label={`QR Code de ${patient.name}`}
                    onClick={() => setQrModalPatient(patient)}
                    className="flex items-center gap-1 font-bold text-[#175246] hover:underline cursor-pointer"
                  >
                    <QrCode className="h-3.5 w-3.5" />
                    <span>QR Code</span>
                  </button>
                </div>
              </div>

              {/* Health record, edit & delete actions */}
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  aria-expanded={isHealthExpanded}
                  aria-label={`Ficha de saúde de ${patient.name}`}
                  onClick={() =>
                    setExpandedHealthPatientId(isHealthExpanded ? null : patient.id)
                  }
                  className="flex-1 min-w-[140px] flex items-center justify-between px-3 py-2.5 rounded-xl border border-gray-200 bg-[#F8FAF9] hover:border-[#175246] text-xs font-bold text-[#112A24] transition-all cursor-pointer"
                >
                  <span className="flex items-center gap-1.5">
                    <HeartPulse className="h-3.5 w-3.5 text-[#175246]" />
                    <span>
                      Ficha de saúde
                      {healthFieldsCount > 0 ? ` (${healthFieldsCount})` : ''}
                    </span>
                  </span>
                  {isHealthExpanded ? (
                    <ChevronUp className="h-3.5 w-3.5 text-gray-500" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5 text-gray-500" />
                  )}
                </button>

                <button
                  type="button"
                  aria-label={`Editar dados de ${patient.name}`}
                  onClick={() => handleOpenEdit(patient)}
                  className="flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-gray-200 hover:border-[#175246] hover:bg-[#EAF3F0]/50 text-xs font-bold text-[#175246] transition-all cursor-pointer"
                >
                  <Edit2 className="h-3.5 w-3.5" />
                  <span>Editar dados</span>
                </button>

                <button
                  type="button"
                  aria-label={`Excluir paciente ${patient.name}`}
                  onClick={() => setPatientPendingDelete(patient)}
                  className="flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-red-200 hover:border-red-400 hover:bg-red-50 text-xs font-bold text-red-700 transition-all cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Excluir</span>
                </button>
              </div>

              {/* Collapsible health record consultation panel */}
              {isHealthExpanded && (
                <div className="rounded-2xl border border-gray-200 bg-[#F8FAF9] p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-[#185346] uppercase tracking-wide">
                      Dados de saúde
                    </span>
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(patient)}
                      className="text-xs font-bold text-[#175246] hover:underline cursor-pointer"
                    >
                      Editar
                    </button>
                  </div>

                  {healthFieldsCount === 0 ? (
                    <div className="space-y-2">
                      <p className="text-xs text-gray-500">
                        Nenhuma informação de saúde registrada para {patient.name} ainda.
                      </p>
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(patient)}
                        className="w-full py-2 rounded-xl border border-[#175246] text-xs font-bold text-[#175246] hover:bg-[#EAF3F0] transition-all cursor-pointer"
                      >
                        Preencher informações de saúde
                      </button>
                    </div>
                  ) : (
                    <dl className="space-y-2.5 text-xs">
                      <div className="flex items-start justify-between gap-3">
                        <dt className="font-semibold text-gray-500 shrink-0">Tipo sanguíneo</dt>
                        <dd className="font-bold text-[#112A24] text-right">
                          {patient.bloodType ? (
                            <span className="inline-block px-2 py-0.5 rounded-lg bg-[#EAF3F0] text-[#175246] font-black">
                              {patient.bloodType}
                            </span>
                          ) : (
                            <span className="text-gray-400 font-normal">Não informado</span>
                          )}
                        </dd>
                      </div>

                      <div className="flex items-start justify-between gap-3">
                        <dt className="font-semibold text-gray-500 shrink-0">Data da última consulta</dt>
                        <dd className="font-bold text-[#112A24] text-right">
                          {patient.lastAppointmentDate ? (
                            formatDateBR(patient.lastAppointmentDate)
                          ) : (
                            <span className="text-gray-400 font-normal">Não informada</span>
                          )}
                        </dd>
                      </div>

                      <div className="pt-1 border-t border-gray-200/70">
                        <dt className="font-semibold text-gray-500 mb-0.5">
                          Doenças e condições de saúde
                        </dt>
                        <dd className="text-[#112A24] whitespace-pre-wrap leading-relaxed">
                          {patient.healthConditions || (
                            <span className="text-gray-400">Não informado</span>
                          )}
                        </dd>
                      </div>

                      <div className="pt-1 border-t border-gray-200/70">
                        <dt className="font-semibold text-gray-500 mb-0.5">Alergias</dt>
                        <dd className="text-[#112A24] whitespace-pre-wrap leading-relaxed">
                          {patient.allergies || (
                            <span className="text-gray-400">Não informado</span>
                          )}
                        </dd>
                      </div>

                      <div className="pt-1 border-t border-gray-200/70">
                        <dt className="font-semibold text-gray-500 mb-0.5">
                          Informações adicionais
                        </dt>
                        <dd className="text-[#112A24] whitespace-pre-wrap leading-relaxed">
                          {patient.additionalInfo || (
                            <span className="text-gray-400">Não informado</span>
                          )}
                        </dd>
                      </div>
                    </dl>
                  )}
                </div>
              )}

              {isSelected && (
                <div className="space-y-2 pt-1">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#175246]">
                    <Check className="h-4 w-4" />
                    <span>{patient.name} selecionada</span>
                  </div>

                  {/* Gerenciar medicamentos */}
                  <button
                    type="button"
                    onClick={onOpenMedicamentos}
                    className="w-full flex items-center justify-between p-3.5 rounded-2xl border border-gray-200 hover:border-[#175246] text-left transition-all cursor-pointer"
                  >
                    <div>
                      <span className="block text-sm font-black text-[#112A24]">
                        Gerenciar medicamentos
                      </span>
                      <span className="text-xs text-gray-500">
                        Cadastrar, ver detalhes e horários
                      </span>
                    </div>
                    <ChevronRight className="h-4 w-4 text-gray-400" />
                  </button>

                  {/* Histórico de confirmações */}
                  <button
                    type="button"
                    onClick={onOpenHistorico}
                    className="w-full flex items-center justify-between p-3.5 rounded-2xl border border-gray-200 hover:border-[#175246] text-left transition-all cursor-pointer"
                  >
                    <div>
                      <span className="block text-sm font-black text-[#112A24]">
                        Histórico de confirmações
                      </span>
                      <span className="text-xs text-gray-500">
                        Consultar os registros de {patient.name}
                      </span>
                    </div>
                    <ChevronRight className="h-4 w-4 text-gray-400" />
                  </button>
                </div>
              )}

              {!isSelected && (
                <button
                  type="button"
                  onClick={() => onSelectPatient(patient)}
                  className="w-full py-2.5 rounded-xl border border-[#175246] text-xs font-black text-[#175246] hover:bg-[#EAF3F0] transition-all cursor-pointer"
                >
                  Selecionar esta pessoa
                </button>
              )}
            </div>
          );
        })}
        </div>
      </div>

      {/* Adicionar nova pessoa Section */}
      <div className="lg:col-span-5 rounded-3xl border border-gray-200 bg-white p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#112A24]">
            Adicionar nova pessoa
          </h2>
          <span className="text-[11px] font-bold text-gray-500 bg-gray-100 px-2.5 py-0.5 rounded-full">
            Rascunho • não salvo
          </span>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label
              htmlFor="create-patient-name"
              className="block text-xs font-semibold text-[#185346] mb-1.5"
            >
              Nome para identificar
            </label>
            <input
              id="create-patient-name"
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Digite o nome da pessoa"
              className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 text-sm focus:border-[#175246] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="create-patient-age"
              className="block text-xs font-semibold text-[#185346] mb-1.5"
            >
              Idade (opcional)
            </label>
            <input
              id="create-patient-age"
              type="number"
              min={1}
              max={130}
              value={newAge}
              onChange={(e) => setNewAge(e.target.value)}
              placeholder="Ex: 80"
              className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 text-sm focus:border-[#175246] focus:outline-none"
            />
          </div>

          {/* Collapsible Optional Health Info Section */}
          <div className="rounded-2xl border border-gray-200 bg-[#F8FAF9] overflow-hidden">
            <button
              type="button"
              aria-expanded={showCreateHealthFields}
              onClick={() => setShowCreateHealthFields((prev) => !prev)}
              className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-[#EAF3F0]/50 transition-colors cursor-pointer"
            >
              <div>
                <span className="block text-xs font-bold text-[#185346]">
                  Informações de saúde (opcional)
                </span>
                <span className="block text-[11px] text-gray-500 mt-0.5">
                  {filledCreateHealthCount > 0
                    ? `${filledCreateHealthCount} campo(s) preenchido(s)`
                    : 'Doenças, tipo sanguíneo, alergias, última consulta'}
                </span>
              </div>
              {showCreateHealthFields ? (
                <ChevronUp className="h-4 w-4 text-[#175246] shrink-0" />
              ) : (
                <ChevronDown className="h-4 w-4 text-[#175246] shrink-0" />
              )}
            </button>

            {showCreateHealthFields && (
              <div className="px-4 pb-4 pt-2 border-t border-gray-200/80">
                <PatientHealthFields
                  idPrefix="create"
                  values={newHealth}
                  onChange={handleCreateHealthChange}
                />
              </div>
            )}
          </div>

          {/* Consent Checkbox */}
          <div className="space-y-1.5 pt-1">
            <span className="block text-xs font-semibold text-[#185346]">
              Autorização para acompanhar
            </span>
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded text-[#175246] focus:ring-[#175246] border-gray-300"
              />
              <span className="text-xs text-gray-800 font-medium leading-snug">
                A pessoa autorizou meu acompanhamento.
              </span>
            </label>
            <p className="text-[11px] text-gray-500 italic pl-6">
              É necessário consentimento ou autorização. Acompanhe somente quem autorizou.
            </p>
          </div>

          {error && (
            <div className="flex items-center gap-2 p-3 bg-red-50 text-red-700 rounded-xl text-xs border border-red-200">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={resetCreateForm}
              className="flex-1 py-3.5 rounded-xl border border-gray-300 text-xs font-bold text-gray-700 hover:bg-gray-50 active:scale-95 transition-all cursor-pointer"
            >
              Cancelar
            </button>

            <button
              type="submit"
              className="flex-1 py-3.5 rounded-xl bg-[#175246] text-white text-xs font-black hover:bg-[#124238] active:scale-95 transition-all cursor-pointer shadow-sm"
            >
              Salvar pessoa
            </button>
          </div>
        </form>
      </div>
      </div>

      {/* Edit Patient Modal */}
      {editingPatient && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-patient-modal-title"
          className="fixed inset-0 z-50 overflow-y-auto flex items-start sm:items-center justify-center bg-black/50 p-3 sm:p-4"
        >
          <div className="my-auto w-full max-w-md sm:max-w-lg max-h-[92vh] overflow-y-auto rounded-3xl bg-white p-5 shadow-xl space-y-4">
            <div className="flex items-start justify-between gap-3 border-b border-gray-100 pb-3">
              <div>
                <h2
                  id="edit-patient-modal-title"
                  className="text-lg font-black text-[#112A24]"
                >
                  Editar dados do paciente
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  Código de acesso preservado: <strong>{editingPatient.accessCode}</strong>
                </p>
              </div>
              <button
                type="button"
                aria-label="Fechar edição"
                onClick={handleCloseEdit}
                className="p-1.5 rounded-xl text-gray-500 hover:bg-gray-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div>
                <label
                  htmlFor="edit-patient-name"
                  className="block text-xs font-semibold text-[#185346] mb-1.5"
                >
                  Nome para identificar
                </label>
                <input
                  id="edit-patient-name"
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  placeholder="Digite o nome da pessoa"
                  className="w-full px-4 py-2.5 rounded-xl border-2 border-gray-200 text-sm focus:border-[#175246] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="edit-patient-age"
                  className="block text-xs font-semibold text-[#185346] mb-1.5"
                >
                  Idade (opcional)
                </label>
                <input
                  id="edit-patient-age"
                  type="number"
                  min={1}
                  max={130}
                  value={editAge}
                  onChange={(e) => setEditAge(e.target.value)}
                  placeholder="Ex: 80"
                  className="w-full px-4 py-2.5 rounded-xl border-2 border-gray-200 text-sm focus:border-[#175246] focus:outline-none"
                />
              </div>

              <div className="rounded-2xl border border-gray-200 bg-[#F8FAF9] p-4 space-y-3">
                <span className="block text-xs font-black text-[#185346] uppercase tracking-wide">
                  Informações de saúde (opcional)
                </span>
                <PatientHealthFields
                  idPrefix="edit"
                  values={editHealth}
                  onChange={handleEditHealthChange}
                />
              </div>

              {editError && (
                <div className="flex items-center gap-2 p-3 bg-red-50 text-red-700 rounded-xl text-xs border border-red-200">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{editError}</span>
                </div>
              )}

              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleCloseEdit}
                  className="flex-1 py-3 rounded-xl border border-gray-300 text-xs font-bold text-gray-700 hover:bg-gray-50 active:scale-95 transition-all cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 rounded-xl bg-[#175246] text-white text-xs font-black hover:bg-[#124238] active:scale-95 transition-all cursor-pointer shadow-sm"
                >
                  Salvar alterações
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Secondary QR Code Access Modal */}
      {qrModalPatient && (
        <PatientQrModal
          patient={qrModalPatient}
          initialStatus={getPatientQrStatus(qrModalPatient.id)}
          onGenerateQr={onGeneratePatientQr}
          onRevokeQr={onRevokePatientQr}
          onClose={() => setQrModalPatient(null)}
        />
      )}

      {/* Patient Deletion Confirmation Modal */}
      {patientPendingDelete && (
        <PatientDeleteModal
          patient={patientPendingDelete}
          onConfirm={handleConfirmDeletePatient}
          onCancel={() => setPatientPendingDelete(null)}
        />
      )}
    </div>
  );
};
