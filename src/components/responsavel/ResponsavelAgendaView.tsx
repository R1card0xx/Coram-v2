import React, { useState } from 'react';
import { ArrowLeft, Plus, ChevronLeft, ChevronRight, MapPin, Clock } from 'lucide-react';
import { Appointment, Patient } from '../../types';

interface ResponsavelAgendaViewProps {
  patient: Patient | null;
  appointments: Appointment[];
  onAddAppointment: (app: Omit<Appointment, 'id'>) => void;
  onOpenPacientes: () => void;
  onBack: () => void;
}

export const ResponsavelAgendaView: React.FC<ResponsavelAgendaViewProps> = ({
  patient,
  appointments,
  onAddAppointment,
  onOpenPacientes,
  onBack,
}) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [title, setTitle] = useState('');
  const [day, setDay] = useState('22');
  const [time, setTime] = useState('14:00');
  const [location, setLocation] = useState('');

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
            Cadastre primeiro uma pessoa acompanhada para agendar consultas, exames e visitas.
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

  const handleCreateAppointment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const numericDay = Math.min(31, Math.max(1, parseInt(day, 10) || 20));
    onAddAppointment({
      patientId: patient.id,
      title: title.trim(),
      day: numericDay,
      month: 'OUT',
      dateFormatted: `Outubro · ${time}`,
      fullDate: `2026-10-${String(numericDay).padStart(2, '0')}`,
      location: location.trim() || 'Local a definir',
    });

    setTitle('');
    setLocation('');
    setShowAddModal(false);
  };

  const daysInMonth = Array.from({ length: 31 }, (_, i) => i + 1);
  const offsetDays = 4;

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
          Sua agenda
        </h1>
        <p className="text-xs text-gray-500 font-semibold mt-1">
          Compromissos de {patient.name} • Outubro de 2026
        </p>
      </div>

      {/* Add Button */}
      <button
        onClick={() => setShowAddModal(true)}
        className="w-full md:w-auto md:min-w-[240px] md:px-8 py-3.5 rounded-2xl bg-[#175246] text-white font-black text-xs flex items-center justify-center gap-2 hover:bg-[#124238] active:scale-[0.98] transition-all shadow-sm cursor-pointer"
      >
        <Plus className="h-4 w-4" />
        <span>Adicionar compromisso</span>
      </button>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 lg:gap-6 items-start">
      {/* Monthly Interactive Calendar */}
      <div className="rounded-3xl border border-gray-200 bg-white p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <button type="button" className="p-1 hover:bg-gray-100 rounded-lg text-gray-500">
            <ChevronLeft className="h-5 w-5" />
          </button>
          <span className="text-base font-black text-[#112A24]">Outubro de 2026</span>
          <button type="button" className="p-1 hover:bg-gray-100 rounded-lg text-gray-500">
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center text-xs font-bold text-gray-500">
          <span>Dom</span>
          <span>Seg</span>
          <span>Ter</span>
          <span>Qua</span>
          <span>Qui</span>
          <span>Sex</span>
          <span>Sáb</span>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold">
          {Array.from({ length: offsetDays }).map((_, i) => (
            <div key={`offset-${i}`} className="min-h-10 py-1" />
          ))}

          {daysInMonth.map((d) => {
            const isToday = d === 16;
            const hasAppointment = appointments.some((a) => a.day === d);

            return (
              <div
                key={d}
                className="min-h-10 py-1 flex flex-col items-center justify-center relative rounded-xl"
              >
                {isToday && (
                  <span className="absolute inset-0 rounded-xl border-2 border-[#175246]" />
                )}
                {hasAppointment && (
                  <span className="absolute inset-0 rounded-xl bg-emerald-100/70 border border-emerald-300" />
                )}
                <span
                  className={`relative z-10 leading-none ${
                    hasAppointment
                      ? 'font-black text-[#175246]'
                      : isToday
                      ? 'font-black text-[#112A24]'
                      : 'text-gray-700'
                  }`}
                >
                  {d}
                </span>
                {hasAppointment && <span className="h-1 w-1 bg-[#175246] rounded-full mt-0.5" />}
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 pt-3 border-t border-gray-100 text-[11px] font-bold text-gray-600">
          <div className="flex items-center gap-1.5">
            <span className="h-3 w-3 shrink-0 rounded-md bg-emerald-100 border border-emerald-300" />
            <span>Compromisso</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-3 w-3 shrink-0 rounded-md border-2 border-[#175246]" />
            <span>Hoje, dia 16</span>
          </div>
        </div>
      </div>

      {/* Compromissos do mês List */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2 text-xs font-bold text-gray-500">
          <span>Compromissos do mês</span>
          <span className="flex min-h-6 min-w-6 px-1.5 items-center justify-center rounded-full bg-[#EAF3F0] text-[#175246] font-black">
            {appointments.length}
          </span>
        </div>

        {appointments.length === 0 && (
          <div className="rounded-3xl border border-dashed border-gray-300 bg-white p-5 text-center text-xs text-gray-500">
            Nenhum compromisso cadastrado para {patient.name} ainda.
          </div>
        )}

        {appointments.map((app) => (
          <div
            key={app.id}
            className="rounded-3xl border border-gray-200 bg-white p-5 shadow-xs space-y-3"
          >
            <div className="flex items-start gap-4">
              <div className="flex flex-col items-center justify-center min-h-14 min-w-14 px-2 py-1.5 rounded-2xl bg-emerald-50 border border-emerald-200 shrink-0">
                <span className="text-xl font-black text-[#175246] leading-none">
                  {app.day}
                </span>
                <span className="text-[10px] font-bold text-emerald-800 uppercase mt-0.5 leading-none">
                  {app.month}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-base font-black text-[#112A24] break-words">{app.title}</h4>
                <div className="flex items-center gap-1 text-xs text-gray-500 mt-1">
                  <Clock className="h-3.5 w-3.5 shrink-0 text-gray-400" />
                  <span className="break-words">{app.dateFormatted}</span>
                </div>
                <div className="flex items-center gap-1 text-xs text-gray-400 mt-0.5">
                  <MapPin className="h-3.5 w-3.5 shrink-0" />
                  <span className="break-words">{app.location}</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => setSelectedAppointment(app)}
              className="w-full py-2.5 rounded-xl border border-[#175246] text-xs font-black text-[#175246] hover:bg-[#EAF3F0] transition-all cursor-pointer"
            >
              Ver compromisso
            </button>
          </div>
        ))}
      </div>
      </div>

      {/* Appointment Detail Modal */}
      {selectedAppointment && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-start sm:items-center justify-center p-3 select-none">
          <div className="my-auto w-full max-w-md max-h-[92vh] overflow-y-auto bg-white rounded-3xl shadow-2xl p-6 space-y-4">
            <h2 className="text-lg font-black text-[#112A24]">{selectedAppointment.title}</h2>
            <div className="space-y-2 text-xs text-gray-600">
              <p>
                <strong>Data e horário:</strong> Dia {selectedAppointment.day} •{' '}
                {selectedAppointment.dateFormatted}
              </p>
              <p>
                <strong>Local:</strong> {selectedAppointment.location}
              </p>
            </div>
            <button
              onClick={() => setSelectedAppointment(null)}
              className="w-full py-3 text-xs font-bold bg-[#175246] text-white rounded-xl cursor-pointer"
            >
              Fechar
            </button>
          </div>
        </div>
      )}

      {/* Add Appointment Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-start sm:items-center justify-center p-3 select-none">
          <div className="my-auto w-full max-w-md max-h-[92vh] overflow-y-auto bg-white rounded-3xl shadow-2xl p-6 space-y-4">
            <h2 className="text-xl font-black text-[#112A24]">Adicionar compromisso</h2>
            <form onSubmit={handleCreateAppointment} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Título do compromisso
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ex: Consulta com Cardiologista"
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-300 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Dia (Outubro)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={31}
                    value={day}
                    onChange={(e) => setDay(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Horário</label>
                  <input
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-300 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Local</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Ex: Clínica Central"
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-300 text-sm"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-3 text-xs font-bold border rounded-xl cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 text-xs font-bold bg-[#175246] text-white rounded-xl cursor-pointer"
                >
                  Salvar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
