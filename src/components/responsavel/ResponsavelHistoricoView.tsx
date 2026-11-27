import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, Clock, Edit2 } from 'lucide-react';
import { DoseRecord, Medication, Patient } from '../../types';
import { isMedicationDeleted } from '../../utils/rules';
import { MedicationStripeBadge } from './MedicationStripeBadge';
import { MedicationVisualTag } from '../common/MedicationVisualTag';

interface ResponsavelHistoricoViewProps {
  patient: Patient | null;
  records: DoseRecord[];
  medications: Medication[];
  onToggleStatus: (recordId: string) => void;
  onOpenPacientes: () => void;
  onBack: () => void;
}

export const ResponsavelHistoricoView: React.FC<ResponsavelHistoricoViewProps> = ({
  patient,
  records,
  medications,
  onToggleStatus,
  onOpenPacientes,
  onBack,
}) => {
  const [filter, setFilter] = useState<'todos' | 'por-medicamento'>('todos');
  const [selectedMedId, setSelectedMedId] = useState<string>('todos');
  const [correctionNotice, setCorrectionNotice] = useState<string | null>(null);

  if (!patient) {
    return (
      <div className="w-full md:max-w-5xl lg:max-w-6xl xl:max-w-7xl mx-auto space-y-6 pb-24 lg:pb-32 pt-5 md:pt-7 px-4 sm:px-6 md:px-8 lg:px-10">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-[#112A24] text-sm font-semibold hover:opacity-80 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Voltar</span>
        </button>

        <div className="rounded-3xl border border-dashed border-gray-300 bg-white p-6 text-center space-y-3">
          <h1 className="text-xl font-black text-[#112A24]">Nenhuma pessoa selecionada</h1>
          <p className="text-xs text-gray-500">
            Cadastre primeiro uma pessoa acompanhada para consultar seu histórico de confirmações.
          </p>
          <button
            onClick={onOpenPacientes}
            className="w-full py-3.5 rounded-2xl bg-[#175246] text-white font-black text-sm cursor-pointer"
          >
            Cadastrar pessoa acompanhada
          </button>
        </div>
      </div>
    );
  }

  const todayIso = new Date().toISOString().split('T')[0];
  const filteredRecords = records.filter(
    (r) => selectedMedId === 'todos' || r.medicationId === selectedMedId
  );
  const todayRecords = filteredRecords.filter((r) => r.scheduledDate === todayIso);
  const previousRecords = filteredRecords.filter((r) => r.scheduledDate !== todayIso);

  const getMedInfo = (medId: string): Medication | undefined => {
    return medications.find((m) => m.id === medId);
  };

  // Show active medications plus any deleted medications that still have historical records
  const recordedMedIds = new Set(records.map((r) => r.medicationId));
  const filterableMedications = medications.filter(
    (m) => !isMedicationDeleted(m) || recordedMedIds.has(m.id)
  );

  const handleToggle = (id: string, name: string) => {
    onToggleStatus(id);
    setCorrectionNotice(`Status de registro atualizado para ${name}.`);
    setTimeout(() => setCorrectionNotice(null), 3000);
  };

  const renderRecordCard = (rec: DoseRecord) => {
    const med = getMedInfo(rec.medicationId);
    const isConfirmed = rec.status === 'confirmed';
    const isDeleted = med ? isMedicationDeleted(med) : false;
    const displayName = rec.medicationName || med?.name || 'Medicamento';

    return (
      <div
        key={rec.id}
        className="rounded-3xl border border-gray-200 bg-white p-5 shadow-xs space-y-3"
      >
        <div className="flex items-center gap-3">
          {med ? (
            <img
              src={med.packagePhotoUrl}
              alt={med.name}
              className="h-12 w-12 rounded-xl object-cover border border-gray-200 shrink-0"
            />
          ) : (
            <div className="h-12 w-12 rounded-xl bg-gray-100 border border-gray-200 flex items-center justify-center text-sm font-black text-[#175246] shrink-0">
              {displayName.charAt(0).toUpperCase()}
            </div>
          )}
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm font-black text-[#112A24]">{displayName}</h3>
              {isDeleted && (
                <span className="px-2 py-0.5 rounded-md bg-gray-100 border border-gray-200 text-[10px] font-bold text-gray-600">
                  Removido da rotina
                </span>
              )}
            </div>
            {med && (
              <div className="flex items-center gap-2 flex-wrap mt-1">
                <MedicationVisualTag
                  visualColor={med.visualColor}
                  visualSymbol={med.visualSymbol}
                  size="compact"
                  testId="resp-historico-visual-tag"
                />
                <MedicationStripeBadge stripe={med.stripeClassification} />
              </div>
            )}
          </div>
        </div>

        <div className="pt-2 border-t border-gray-100 flex items-center justify-between">
          <span className="text-xs font-bold text-[#112A24]">
            {rec.scheduledTime} • {displayName}
          </span>
          <span className="text-[11px] text-gray-400">{rec.scheduledDate}</span>
        </div>

        {isConfirmed ? (
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200 w-fit">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <span>Confirmado às {rec.confirmedAt || '--:--'}</span>
            </div>
            <p className="text-[11px] text-gray-400">
              Registro salvo. É possível corrigir se necessário.
            </p>
          </div>
        ) : (
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-bold text-gray-600 bg-gray-50 px-3 py-1.5 rounded-xl border border-gray-200 w-fit">
              <Clock className="h-4 w-4 text-gray-400" />
              <span>Sem confirmação</span>
            </div>
            <p className="text-[11px] text-gray-400">
              Sem confirmação não significa que o medicamento não foi tomado.
            </p>
          </div>
        )}

        <button
          onClick={() => handleToggle(rec.id, displayName)}
          className="text-xs font-bold text-[#175246] hover:underline flex items-center gap-1 cursor-pointer pt-1"
        >
          <Edit2 className="h-3 w-3" />
          <span>
            {isConfirmed ? 'Desmarcar ou alterar registro' : 'Marcar como tomado manualmente'}
          </span>
        </button>
      </div>
    );
  };

  return (
    <div className="w-full md:max-w-5xl lg:max-w-6xl xl:max-w-7xl mx-auto space-y-6 pb-24 lg:pb-32 pt-5 md:pt-7 px-4 sm:px-6 md:px-8 lg:px-10">
      {/* Back button */}
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-[#112A24] text-sm font-semibold hover:opacity-80 cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Voltar</span>
      </button>

      {/* Header */}
      <div>
        <h1 className="text-3xl font-black text-[#112A24] tracking-tight">
          Histórico de registros
        </h1>
        <p className="text-xs text-gray-500 font-normal mt-1.5 leading-relaxed">
          Consulte os registros de {patient.name}. A pessoa e o responsável autorizado podem revisar o histórico.
        </p>
      </div>

      {correctionNotice && (
        <div className="p-3 bg-emerald-50 text-emerald-800 text-xs font-bold rounded-xl border border-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4" />
          <span>{correctionNotice}</span>
        </div>
      )}

      {/* Filter Tabs: Todos / Por medicamento */}
      <div className="grid grid-cols-2 p-1 bg-gray-100 rounded-2xl">
        <button
          onClick={() => {
            setFilter('todos');
            setSelectedMedId('todos');
          }}
          className={`py-2 text-xs font-black rounded-xl transition-all cursor-pointer ${
            filter === 'todos'
              ? 'bg-white text-[#175246] shadow-xs'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          Todos
        </button>
        <button
          onClick={() => setFilter('por-medicamento')}
          className={`py-2 text-xs font-black rounded-xl transition-all cursor-pointer ${
            filter === 'por-medicamento'
              ? 'bg-white text-[#175246] shadow-xs'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          Por medicamento
        </button>
      </div>

      {/* Sub-selector if "Por medicamento" is active */}
      {filter === 'por-medicamento' && (
        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          <button
            onClick={() => setSelectedMedId('todos')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer ${
              selectedMedId === 'todos' ? 'bg-[#175246] text-white' : 'bg-white border text-gray-700'
            }`}
          >
            Todos
          </button>
          {filterableMedications.map((m) => (
            <button
              key={m.id}
              onClick={() => setSelectedMedId(m.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer ${
                selectedMedId === m.id ? 'bg-[#175246] text-white' : 'bg-white border text-gray-700'
              }`}
            >
              {m.name.split(' ')[0]}
              {isMedicationDeleted(m) ? ' (removido)' : ''}
            </button>
          ))}
        </div>
      )}

      {filteredRecords.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-gray-300 bg-white p-6 text-center space-y-2">
          <p className="text-sm font-black text-[#112A24]">Nenhum registro encontrado</p>
          <p className="text-xs text-gray-500">
            Quando {patient.name} confirmar um medicamento no aplicativo, o registro com horário aparecerá aqui automaticamente.
          </p>
        </div>
      ) : (
        <>
          {todayRecords.length > 0 && (
            <div className="space-y-3">
              <div>
                <h2 className="text-sm font-black text-[#112A24]">Hoje</h2>
                <p className="text-[11px] text-gray-500 mt-0.5">
                  Sem confirmação não significa que o medicamento não foi tomado.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">{todayRecords.map(renderRecordCard)}</div>
            </div>
          )}

          {previousRecords.length > 0 && (
            <div className="space-y-3 pt-2">
              <h2 className="text-sm font-black text-[#112A24]">Dias anteriores</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">{previousRecords.map(renderRecordCard)}</div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
