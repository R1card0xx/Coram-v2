import React from 'react';
import {
  Bell,
  CheckCircle2,
  Calendar,
  UserPlus,
  History,
  PlusCircle,
  Clock,
  Edit2,
} from 'lucide-react';
import { Patient, Medication, Appointment, DoseRecord } from '../../types';
import { useCurrentTime } from '../../hooks/useCurrentTime';
import { getGreetingForTime } from '../../utils/rules';
import { MedicationVisualTag } from '../common/MedicationVisualTag';

interface ResponsavelDashboardViewProps {
  userName: string;
  patientsCount: number;
  activePatient: Patient | null;
  medications: Medication[];
  records: DoseRecord[];
  appointments: Appointment[];
  onToggleMedicationActive: (medId: string) => void;
  onOpenPacientes: () => void;
  onOpenMedicamentos: () => void;
  onOpenAddMedicamento: () => void;
  onOpenAgenda: () => void;
  onOpenHistorico: () => void;
  onOpenAlarmes: () => void;
  onEditMedication: (med: Medication) => void;
}

export const ResponsavelDashboardView: React.FC<ResponsavelDashboardViewProps> = ({
  userName,
  patientsCount,
  activePatient,
  medications,
  records,
  appointments,
  onToggleMedicationActive,
  onOpenPacientes,
  onOpenMedicamentos,
  onOpenAddMedicamento,
  onOpenAgenda,
  onOpenHistorico,
  onOpenAlarmes,
  onEditMedication,
}) => {
  const now = useCurrentTime();
  const greeting = getGreetingForTime(now);
  const focusMed = medications[0] || null;
  const focusRecord = focusMed
    ? records.find((r) => r.medicationId === focusMed.id && r.status === 'confirmed')
    : undefined;

  return (
    <div className="w-full md:max-w-5xl lg:max-w-6xl xl:max-w-7xl mx-auto space-y-6 pb-24 lg:pb-32 pt-4 sm:pt-5 md:pt-6 px-4 sm:px-6 md:px-8 lg:px-10">
      {/* Top Row: Own full-width greeting band on mobile/tablet/medium-wide; balanced 2-col on wide desktop (xl+) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 xl:gap-6 xl:items-end">
        {/* Greeting */}
        <div className="xl:col-span-6 min-w-0">
          <h1 className="text-3xl font-black text-[#112A24] tracking-tight leading-tight break-words">
            {greeting}, <br />
            {userName} :)
          </h1>
        </div>

        {/* Pessoas Cadastradas Bar */}
        <div className="xl:col-span-6 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-sm font-bold text-[#112A24]">
              Pessoas Cadastradas
            </span>
            <span className="flex min-h-6 min-w-6 px-1.5 items-center justify-center rounded-full bg-[#EAF3F0] text-xs font-black text-[#175246]">
              {patientsCount}
            </span>
          </div>

          {activePatient ? (
            <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-white border border-gray-200 shadow-xs">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#EAF3F0] text-lg font-black text-[#175246]">
                  {activePatient.name.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <h2 className="text-base font-black text-[#112A24] break-words">
                    {activePatient.name}
                  </h2>
                  <p className="text-xs text-gray-500 break-words">
                    {activePatient.age ? `${activePatient.age} anos • ` : ''}salvo • cód: {activePatient.accessCode}
                  </p>
                </div>
              </div>

              <button
                onClick={onOpenPacientes}
                className="px-3.5 py-1.5 shrink-0 rounded-xl border border-gray-300 text-xs font-bold text-[#175246] hover:bg-[#EAF3F0] active:scale-95 transition-all cursor-pointer"
              >
                trocar
              </button>
            </div>
          ) : (
            <div className="rounded-2xl bg-white border border-dashed border-gray-300 p-5 text-center space-y-3">
              <p className="text-sm font-bold text-[#112A24]">
                Nenhuma pessoa cadastrada ainda
              </p>
              <p className="text-xs text-gray-500 leading-relaxed">
                Cadastre a primeira pessoa acompanhada para gerar o código de acesso e organizar medicamentos e lembretes.
              </p>
              <button
                onClick={onOpenPacientes}
                className="w-full py-3 rounded-xl bg-[#175246] text-white text-xs font-black hover:bg-[#124238] active:scale-[0.98] transition-all cursor-pointer"
              >
                Adicionar primeira pessoa
              </button>
            </div>
          )}
        </div>
      </div>

      <div
        className={`grid grid-cols-1 ${
          activePatient ? 'md:grid-cols-2' : ''
        } gap-5 lg:gap-6 items-start`}
      >
      {/* Active Reminder Card */}
      {activePatient && focusMed ? (
        <div className="rounded-3xl border border-gray-200 bg-white p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bell className="h-5 w-5 text-gray-500" />
              <span className="text-2xl font-black text-[#112A24]">
                {focusMed.scheduleTimes[0] || '08:00'}
              </span>
            </div>

            {/* Toggle switch */}
            <button
              onClick={() => onToggleMedicationActive(focusMed.id)}
              aria-label="Alternar lembrete"
              className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                focusMed.active ? 'bg-[#175246]' : 'bg-gray-300'
              }`}
            >
              <span
                className={`inline-block h-6 w-6 transform rounded-full bg-white shadow transition duration-200 ease-in-out ${
                  focusMed.active ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="text-xs text-gray-500 -mt-2">
            <span>{focusMed.name}</span> •{' '}
            <span className={focusMed.active ? 'font-semibold text-emerald-700' : 'text-gray-400'}>
              {focusMed.active ? 'Ativado' : 'Desativado'}
            </span>
          </div>

          <div className="flex items-center gap-3.5 p-3 rounded-2xl bg-gray-50 border border-gray-100">
            <img
              src={focusMed.packagePhotoUrl}
              alt={focusMed.name}
              className="h-16 w-16 shrink-0 rounded-xl object-cover border border-gray-200"
            />
            <div className="min-w-0">
              <h3 className="text-sm font-black text-[#112A24] break-words">
                {focusMed.name}
              </h3>
              <p className="text-xs text-gray-500">{focusMed.category}</p>
              <div className="mt-1.5">
                <MedicationVisualTag
                  visualColor={focusMed.visualColor}
                  visualSymbol={focusMed.visualSymbol}
                  size="compact"
                  testId="resp-dashboard-visual-tag"
                />
              </div>
            </div>
          </div>

          {focusRecord ? (
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-800 bg-emerald-50 p-2.5 rounded-xl border border-emerald-100">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <span>Confirmado às {focusRecord.confirmedAt}</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-xs font-bold text-gray-600 bg-gray-50 p-2.5 rounded-xl border border-gray-200">
              <Clock className="h-4 w-4 text-gray-500" />
              <span>Aguardando confirmação</span>
            </div>
          )}

          <button
            onClick={() => onEditMedication(focusMed)}
            className="w-full py-3 rounded-xl border border-gray-300 text-xs font-black text-[#175246] flex items-center justify-center gap-2 hover:bg-gray-50 active:scale-98 transition-all cursor-pointer"
          >
            <Edit2 className="h-3.5 w-3.5" />
            <span>Editar</span>
          </button>
        </div>
      ) : activePatient ? (
        <div className="rounded-3xl border border-gray-200 bg-white p-5 shadow-xs space-y-3 text-center">
          <p className="text-sm font-black text-[#112A24]">
            Nenhum medicamento cadastrado para {activePatient.name}
          </p>
          <p className="text-xs text-gray-500">
            Adicione um medicamento para configurar lembretes visuais e sonoros.
          </p>
          <button
            onClick={onOpenAddMedicamento}
            className="w-full py-3 rounded-xl border border-[#175246] text-xs font-black text-[#175246] hover:bg-[#EAF3F0] transition-all cursor-pointer"
          >
            Adicionar medicamento
          </button>
        </div>
      ) : null}

      {/* Compromissos do mês */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="text-sm font-bold text-[#112A24]">
            Compromissos do mês
          </span>
          <span className="flex min-h-6 min-w-6 px-1.5 items-center justify-center rounded-full bg-[#EAF3F0] text-xs font-black text-[#175246]">
            {appointments.length}
          </span>
        </div>

        <div className="rounded-3xl border border-gray-200 bg-white p-4 shadow-xs space-y-4">
          {appointments.length > 0 ? (
            appointments.slice(0, 2).map((app) => (
              <div
                key={app.id}
                className="flex items-start gap-4 pb-3 border-b border-gray-100 last:border-0 last:pb-0"
              >
                <div className="flex flex-col items-center justify-center min-h-12 min-w-12 px-1.5 py-1 rounded-xl bg-gray-50 border border-gray-200 shrink-0">
                  <span className="text-base font-black text-[#112A24] leading-none">
                    {app.day}
                  </span>
                  <span className="text-[10px] font-bold text-gray-500 uppercase mt-0.5 leading-none">
                    {app.month}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-black text-[#112A24] break-words">
                    {app.title}
                  </h4>
                  <p className="text-xs text-gray-500 break-words">{app.dateFormatted}</p>
                  <p className="text-xs text-gray-400 mt-0.5 break-words">{app.location}</p>
                </div>
              </div>
            ))
          ) : (
            <p className="text-xs text-gray-500 text-center py-2">
              Nenhum compromisso agendado ainda.
            </p>
          )}

          <button
            onClick={onOpenAgenda}
            className="w-full pt-2 flex items-center justify-center gap-1.5 text-xs font-black text-[#175246] hover:underline cursor-pointer border-t border-gray-100"
          >
            <Calendar className="h-4 w-4" />
            <span>Ver agenda →</span>
          </button>
        </div>
      </div>
      </div>

      {/* Ações rápidas (4 grid cards) */}
      <div>
        <h3 className="text-sm font-bold text-[#112A24] mb-3">
          Ações rápidas
        </h3>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
          <button
            onClick={onOpenPacientes}
            className="h-full p-4 rounded-2xl bg-white border border-gray-200 text-left hover:border-[#175246] active:scale-98 transition-all cursor-pointer shadow-xs flex flex-col justify-between"
          >
            <UserPlus className="h-5 w-5 text-[#175246] mb-2 shrink-0" />
            <span className="block text-xs font-black text-[#112A24] leading-snug">
              Adicionar novo <br /> paciente
            </span>
          </button>

          <button
            onClick={onOpenHistorico}
            className="h-full p-4 rounded-2xl bg-white border border-gray-200 text-left hover:border-[#175246] active:scale-98 transition-all cursor-pointer shadow-xs flex flex-col justify-between"
          >
            <History className="h-5 w-5 text-[#175246] mb-2 shrink-0" />
            <span className="block text-xs font-black text-[#112A24] leading-snug">
              Verificar histórico <br /> dos pacientes
            </span>
          </button>

          <button
            onClick={activePatient ? onOpenAddMedicamento : onOpenPacientes}
            className="h-full p-4 rounded-2xl bg-white border border-gray-200 text-left hover:border-[#175246] active:scale-98 transition-all cursor-pointer shadow-xs flex flex-col justify-between"
          >
            <PlusCircle className="h-5 w-5 text-[#175246] mb-2 shrink-0" />
            <span className="block text-xs font-black text-[#112A24] leading-snug">
              Adicionar novo <br /> medicamento
            </span>
          </button>

          <button
            onClick={activePatient ? onOpenAlarmes : onOpenPacientes}
            className="h-full p-4 rounded-2xl bg-white border border-gray-200 text-left hover:border-[#175246] active:scale-98 transition-all cursor-pointer shadow-xs flex flex-col justify-between"
          >
            <Clock className="h-5 w-5 text-[#175246] mb-2 shrink-0" />
            <span className="block text-xs font-black text-[#112A24] leading-snug">
              Adicionar <br /> lembrete
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
