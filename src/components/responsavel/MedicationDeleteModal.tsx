import React from 'react';
import { AlertTriangle, History, Trash2, X } from 'lucide-react';
import { Medication } from '../../types';

interface MedicationDeleteModalProps {
  medication: Medication;
  onConfirm: () => void;
  onCancel: () => void;
}

export const MedicationDeleteModal: React.FC<MedicationDeleteModalProps> = ({
  medication,
  onConfirm,
  onCancel,
}) => {
  return (
    <div
      className="coram-modal-backdrop fixed inset-0 z-50 overflow-y-auto flex items-start sm:items-center justify-center bg-black/50 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-medication-title"
    >
      <div className="coram-modal-panel my-auto w-full max-w-sm max-h-[92vh] overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl border border-gray-200 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-red-50 text-red-700 border border-red-100">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="delete-medication-title"
                className="text-base font-black text-[#112A24] leading-tight"
              >
                Excluir medicamento?
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">
                Confirme esta ação antes de continuar.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            aria-label="Fechar confirmação de exclusão"
            className="p-1.5 rounded-xl text-gray-400 hover:bg-gray-100 hover:text-gray-700 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="rounded-2xl bg-gray-50 border border-gray-200 p-3.5 space-y-1">
          <p className="text-sm font-black text-[#112A24]">{medication.name}</p>
          <p className="text-xs text-gray-600 leading-relaxed">
            Este medicamento será removido da rotina ativa e não aparecerá mais nos lembretes do paciente.
          </p>
        </div>

        <div className="rounded-2xl bg-[#EAF3F0] border border-[#D1E9E6] p-3 flex items-start gap-2.5">
          <History className="h-4 w-4 text-[#175246] shrink-0 mt-0.5" />
          <p className="text-xs text-[#112A24] leading-relaxed">
            <strong>Histórico preservado:</strong> todas as confirmações e registros anteriores deste medicamento continuarão disponíveis no histórico para consulta.
          </p>
        </div>

        <div className="space-y-2 pt-1">
          <button
            type="button"
            onClick={onConfirm}
            className="w-full py-3.5 rounded-2xl bg-red-600 text-white font-black text-sm flex items-center justify-center gap-2 hover:bg-red-700 active:scale-[0.98] transition-all cursor-pointer"
          >
            <Trash2 className="h-4 w-4" />
            <span>Confirmar exclusão</span>
          </button>

          <button
            type="button"
            onClick={onCancel}
            className="w-full py-3 rounded-2xl border border-gray-300 text-gray-700 font-bold text-sm hover:bg-gray-50 active:scale-[0.98] transition-all cursor-pointer"
          >
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
};
