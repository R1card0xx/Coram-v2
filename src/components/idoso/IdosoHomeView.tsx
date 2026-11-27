import React from 'react';
import { Smile, Clock, Phone, CheckCircle2 } from 'lucide-react';
import { Medication, Patient, DoseRecord } from '../../types';
import { useCurrentTime } from '../../hooks/useCurrentTime';
import { getGreetingForTime } from '../../utils/rules';
import { MedicationVisualTag } from '../common/MedicationVisualTag';

interface IdosoHomeViewProps {
  patient: Patient;
  medications: Medication[];
  records: DoseRecord[];
  onTriggerConfirmation: (med: Medication) => void;
  onCallCaregiver: () => void;
}

export const IdosoHomeView: React.FC<IdosoHomeViewProps> = ({
  patient,
  medications,
  records,
  onTriggerConfirmation,
  onCallCaregiver,
}) => {
  const confirmedMedIds = new Set(
    records.filter((r) => r.status === 'confirmed').map((r) => r.medicationId)
  );
  const confirmedCount = confirmedMedIds.size;

  // Find first unconfirmed active medication, or fallback to first medication
  const nextMed =
    medications.find((m) => m.active && !confirmedMedIds.has(m.id)) ||
    medications.find((m) => !confirmedMedIds.has(m.id)) ||
    medications[0] ||
    null;

  const now = useCurrentTime();
  const greeting = getGreetingForTime(now);
  const laterMeds = medications.filter((m) => m.id !== nextMed?.id);
  const caregiverFirstName = (patient.caregiverName || 'seu cuidador').split(' ')[0];

  return (
    <div className="w-full md:max-w-4xl lg:max-w-5xl xl:max-w-6xl mx-auto space-y-6 pb-24 lg:pb-32 pt-4 sm:pt-5 md:pt-6 px-4 sm:px-6 md:px-8 lg:px-10">
      {/* Salutation */}
      <div>
        <h1 className="text-3xl font-black text-[#112A24] tracking-tight leading-tight">
          {greeting}, <br />
          {patient.name}
        </h1>
        <p className="mt-1 text-sm font-semibold text-gray-500">
          {now.toLocaleDateString('pt-BR', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
          })}
        </p>
      </div>

      {/* Routine Status Card */}
      <div className="flex items-center gap-3.5 rounded-2xl bg-[#EAF3F0] p-4 border border-[#D1E9E6]">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#175246] text-white">
          <Smile className="h-6 w-6 text-emerald-200" />
        </div>
        <div>
          <h2 className="text-sm font-bold text-[#112A24]">
            Tudo certo por aqui hoje!
          </h2>
          <p className="text-xs text-gray-600 mt-0.5">
            {medications.length === 0
              ? 'Nenhum medicamento cadastrado pelo seu responsável ainda.'
              : confirmedCount > 0
              ? `${confirmedCount} de ${medications.length} remédios confirmados hoje.`
              : `Você tem ${medications.length} ${medications.length === 1 ? 'remédio' : 'remédios'} na sua rotina de hoje.`}
          </p>
        </div>
      </div>

      {/* Next Medication Section */}
      {nextMed ? (
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-600">
              Seu próximo medicamento
            </span>
            <span className="flex items-center gap-1 text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full">
              <Clock className="h-3 w-3" />
              {nextMed.scheduleTimes[0] || 'Hoje'}
            </span>
          </div>

          <div className="rounded-3xl border-2 border-blue-200 bg-white shadow-sm overflow-hidden">
            {/* Blue pill header */}
            <div className="flex flex-wrap items-center justify-between gap-2 bg-blue-50 px-5 py-3 border-b border-blue-100">
              <div className="flex items-center gap-1.5 text-blue-900 font-extrabold text-sm">
                <Clock className="h-4 w-4 text-blue-600 shrink-0" />
                <span>{nextMed.scheduleTimes[0] || '08:00'}</span>
              </div>
            </div>

            <div className="p-5">
              <h3 className="text-2xl font-black text-[#112A24] leading-tight break-words">
                {nextMed.name}
              </h3>
              <p className="text-sm font-semibold text-gray-600 mt-0.5">
                {nextMed.prescribedDose}
              </p>

              {/* Box Photo & Unified Visual Tag */}
              <div className="mt-4 rounded-2xl bg-gray-50 p-4 border border-gray-100 flex items-start sm:items-center gap-4">
                <img
                  src={nextMed.packagePhotoUrl}
                  alt={nextMed.name}
                  className="h-20 w-24 object-cover rounded-xl border border-gray-200 shadow-xs shrink-0"
                />
                <div className="space-y-1.5 min-w-0 flex-1">
                  <MedicationVisualTag
                    visualColor={nextMed.visualColor}
                    visualSymbol={nextMed.visualSymbol}
                    size="idoso"
                    testId="idoso-med-visual-tag"
                  />
                  <p className="text-xs font-bold text-gray-800 leading-snug break-words">
                    {nextMed.doseInstructions}
                  </p>
                  {nextMed.usageNote && (
                    <p className="text-xs text-gray-500 leading-snug break-words">
                      {nextMed.usageNote}
                    </p>
                  )}
                </div>
              </div>

              {/* Big Action Button */}
              <button
                onClick={() => onTriggerConfirmation(nextMed)}
                className="mt-5 w-full flex items-center justify-center gap-2.5 py-4 px-6 rounded-2xl bg-[#175246] text-white font-black text-lg hover:bg-[#124238] active:scale-[0.98] transition-all shadow-md cursor-pointer"
              >
                <CheckCircle2 className="h-6 w-6 text-emerald-300" />
                <span>Já tomei este remédio</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-3xl border border-dashed border-gray-300 bg-white p-6 text-center space-y-2">
          <p className="text-base font-black text-[#112A24]">Nenhum remédio programado</p>
          <p className="text-xs text-gray-500">
            Assim que seu responsável cadastrar seus medicamentos, eles aparecerão aqui com foto, cor e símbolo.
          </p>
        </div>
      )}

      {/* Mais tarde hoje */}
      {laterMeds.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-600">
              Mais tarde hoje
            </span>
            <span className="text-xs font-semibold text-gray-500">
              {laterMeds.length}{' '}
              {laterMeds.length === 1 ? 'horário restante' : 'horários restantes'}
            </span>
          </div>

          <div
            className={
              laterMeds.length > 2
                ? 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 md:gap-4'
                : laterMeds.length > 1
                ? 'grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4'
                : 'space-y-3'
            }
          >
            {laterMeds.map((med) => (
              <div
                key={med.id}
                onClick={() => onTriggerConfirmation(med)}
                className="flex items-center justify-between p-4 rounded-2xl bg-white border border-gray-200 shadow-xs hover:border-[#175246] transition-all cursor-pointer"
              >
                <div className="flex items-start sm:items-center gap-3.5 min-w-0 flex-1">
                  <img
                    src={med.packagePhotoUrl}
                    alt={med.name}
                    className="h-14 w-14 rounded-xl object-cover border border-gray-200 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-base font-black text-[#112A24]">
                        {med.scheduleTimes[0]}
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-gray-800 mt-0.5 break-words">
                      {med.name}
                    </h4>
                    <p className="text-xs text-gray-500 break-words">
                      {med.doseInstructions}
                    </p>
                    <div className="mt-1.5">
                      <MedicationVisualTag
                        visualColor={med.visualColor}
                        visualSymbol={med.visualSymbol}
                        size="idoso-sm"
                        testId="idoso-later-visual-tag"
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Caregiver call bar */}
      <div className="rounded-2xl bg-[#EAF3F0] p-4 border border-[#D1E9E6] space-y-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#175246] text-white">
            <Phone className="h-5 w-5 text-emerald-200" />
          </div>
          <div>
            <p className="text-xs text-gray-600 font-medium">Precisa de conversa ou dúvida?</p>
            <p className="text-sm font-black text-[#112A24]">
              {patient.caregiverName || 'Responsável'}
            </p>
          </div>
        </div>

        <button
          onClick={onCallCaregiver}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-[#175246] text-white font-bold text-sm hover:bg-[#124238] active:scale-[0.98] transition-all cursor-pointer"
        >
          <Phone className="h-4 w-4" />
          <span>Ligar para {caregiverFirstName}</span>
        </button>
      </div>
    </div>
  );
};
