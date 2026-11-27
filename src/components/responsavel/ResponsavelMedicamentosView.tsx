import React, { useState } from 'react';
import { ArrowLeft, Plus, ChevronRight, Pill, CheckCircle2, Clock, Trash2 } from 'lucide-react';
import { Medication, Patient, DoseRecord } from '../../types';
import { MedicationStripeBadge } from './MedicationStripeBadge';
import { MedicationDeleteModal } from './MedicationDeleteModal';
import { MedicationVisualTag } from '../common/MedicationVisualTag';

interface ResponsavelMedicamentosViewProps {
  patient: Patient | null;
  medications: Medication[];
  records: DoseRecord[];
  statusMessage?: string | null;
  onOpenDetalhe: (med: Medication) => void;
  onDeleteMedication: (med: Medication) => void;
  onOpenAdd: () => void;
  onOpenPacientes: () => void;
  onOpenReceituario: () => void;
  onOpenHistorico: () => void;
  onBack: () => void;
}

export const ResponsavelMedicamentosView: React.FC<ResponsavelMedicamentosViewProps> = ({
  patient,
  medications,
  records,
  statusMessage,
  onOpenDetalhe,
  onDeleteMedication,
  onOpenAdd,
  onOpenPacientes,
  onOpenReceituario,
  onOpenHistorico,
  onBack,
}) => {
  const [medPendingDelete, setMedPendingDelete] = useState<Medication | null>(null);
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
          <h1 className="text-xl font-black text-[#112A24]">
            Nenhuma pessoa selecionada
          </h1>
          <p className="text-xs text-gray-500 leading-relaxed">
            Cadastre primeiro uma pessoa acompanhada para organizar seus medicamentos e lembretes.
          </p>
          <button
            onClick={onOpenPacientes}
            className="w-full py-3.5 rounded-2xl bg-[#175246] text-white font-black text-sm hover:bg-[#124238] cursor-pointer"
          >
            Cadastrar pessoa acompanhada
          </button>
        </div>
      </div>
    );
  }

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
          Medicamentos de {patient.name}
        </h1>
        <p className="text-xs text-gray-500 font-semibold mt-1">
          {patient.name} • Organização da rotina medicamentosa
        </p>
      </div>

      {/* Categorias de organização info */}
      <div className="rounded-2xl bg-[#EAF3F0] p-3 border border-[#D1E9E6]">
        <h3 className="text-xs font-black text-[#175246]">
          Categorias de organização
        </h3>
        <p className="text-xs text-gray-600 mt-0.5">
          As categorias não alteram sua receita.
        </p>
      </div>

      {statusMessage && (
        <div
          role="status"
          className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3 text-xs font-bold text-emerald-800 flex items-center gap-2"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* Medications list */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-5">
        {medications.length === 0 && (
          <div className="md:col-span-2 rounded-3xl border border-dashed border-gray-300 bg-white p-5 text-center text-xs text-gray-500">
            Nenhum medicamento cadastrado para {patient.name} ainda.
          </div>
        )}

        {medications.map((med) => {
          const record = records.find((r) => r.medicationId === med.id && r.status === 'confirmed');
          const isConfirmed = Boolean(record);

          return (
            <div
              key={med.id}
              className="rounded-3xl border border-gray-200 bg-white p-4 shadow-xs space-y-3 hover:border-[#175246] transition-all"
            >
              <div className="flex items-start gap-3">
                <img
                  src={med.packagePhotoUrl}
                  alt={med.name}
                  className="h-16 w-16 rounded-2xl object-cover border border-gray-200 shrink-0"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-1.5 text-xs text-gray-500">
                    <Pill className="h-3.5 w-3.5" />
                    <span>{med.category}</span>
                  </div>
                  <h3 className="text-base font-black text-[#112A24] mt-0.5">
                    {med.name}
                  </h3>
                  <div className="mt-1.5">
                    <MedicationVisualTag
                      visualColor={med.visualColor}
                      visualSymbol={med.visualSymbol}
                      size="compact"
                      testId="resp-meds-visual-tag"
                    />
                  </div>
                  <div className="mt-1.5">
                    <MedicationStripeBadge stripe={med.stripeClassification} />
                  </div>
                </div>
              </div>

              {/* Status row */}
              <div className="text-xs text-gray-600">
                {isConfirmed && record?.confirmedAt ? (
                  <span className="flex items-center gap-1.5 font-bold text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Confirmado às {record.confirmedAt}
                  </span>
                ) : (
                  <span className="flex items-center gap-1.5 text-gray-500 font-medium">
                    <Clock className="h-3.5 w-3.5" />
                    Próximo lembrete: hoje, {med.scheduleTimes[0] || '--:--'}
                  </span>
                )}
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onOpenDetalhe(med)}
                  className="flex-1 py-2.5 rounded-xl border border-[#175246] text-xs font-black text-[#175246] hover:bg-[#EAF3F0] transition-all cursor-pointer"
                >
                  Ver medicamento
                </button>
                <button
                  type="button"
                  onClick={() => setMedPendingDelete(med)}
                  aria-label={`Excluir ${med.name}`}
                  className="px-3 py-2.5 rounded-xl border border-red-200 text-xs font-bold text-red-700 hover:bg-red-50 transition-all flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Excluir</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Medication Button */}
      <button
        onClick={onOpenAdd}
        className="w-full md:w-auto md:min-w-[260px] md:px-8 py-4 rounded-2xl bg-[#175246] text-white font-black text-sm flex items-center justify-center gap-2 hover:bg-[#124238] active:scale-[0.98] transition-all shadow-md cursor-pointer"
      >
        <Plus className="h-4 w-4" />
        <span>Adicionar medicamento</span>
      </button>

      {/* Related links */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4 pt-2">
        <button
          onClick={onOpenReceituario}
          className="w-full flex items-center justify-between p-4 rounded-2xl bg-white border border-gray-200 hover:border-[#175246] text-left transition-all cursor-pointer shadow-xs"
        >
          <div>
            <span className="block text-sm font-black text-[#112A24]">
              Receituário
            </span>
            <span className="text-xs text-gray-500">
              Organize suas referências de receita
            </span>
          </div>
          <ChevronRight className="h-4 w-4 text-gray-400" />
        </button>

        <button
          onClick={onOpenHistorico}
          className="w-full flex items-center justify-between p-4 rounded-2xl bg-white border border-gray-200 hover:border-[#175246] text-left transition-all cursor-pointer shadow-xs"
        >
          <div>
            <span className="block text-sm font-black text-[#112A24]">
              Histórico de registros
            </span>
            <span className="text-xs text-gray-500">
              Veja o que foi ou não registrado
            </span>
          </div>
          <ChevronRight className="h-4 w-4 text-gray-400" />
        </button>
      </div>

      {medPendingDelete && (
        <MedicationDeleteModal
          medication={medPendingDelete}
          onCancel={() => setMedPendingDelete(null)}
          onConfirm={() => {
            const target = medPendingDelete;
            setMedPendingDelete(null);
            onDeleteMedication(target);
          }}
        />
      )}
    </div>
  );
};
