import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, User, LogOut, Check } from 'lucide-react';
import { AccessibilitySettings, Patient } from '../../types';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';

interface IdosoAccessibilityModalProps {
  patient: Patient;
  settings: AccessibilitySettings;
  onUpdateSettings: (settings: AccessibilitySettings) => void;
  onLogout: () => void;
  onClose: () => void;
}

const TEXT_SIZE_LABELS: Record<AccessibilitySettings['textSize'], string> = {
  padrao: 'Padrão',
  grande: 'Grande',
  'muito-grande': 'Muito grande',
};

const PREVIEW_TEXT_CLASSES: Record<AccessibilitySettings['textSize'], string> = {
  padrao: 'coram-preview-text-padrao',
  grande: 'coram-preview-text-grande',
  'muito-grande': 'coram-preview-text-muito-grande',
};

export const IdosoAccessibilityModal: React.FC<IdosoAccessibilityModalProps> = ({
  patient,
  settings,
  onUpdateSettings,
  onLogout,
  onClose,
}) => {
  const [draft, setDraft] = useState<AccessibilitySettings>(settings);

  useBodyScrollLock(true);

  useEffect(() => {
    setDraft(settings);
  }, [settings]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const hasPendingChanges =
    draft.textSize !== settings.textSize ||
    draft.highContrast !== settings.highContrast ||
    draft.showExplanations !== settings.showExplanations;

  const handleSizeChange = (size: 'padrao' | 'grande' | 'muito-grande') => {
    setDraft((prev) => ({ ...prev, textSize: size }));
  };

  const handleToggleContrast = () => {
    setDraft((prev) => ({ ...prev, highContrast: !prev.highContrast }));
  };

  const handleToggleExplanations = () => {
    setDraft((prev) => ({ ...prev, showExplanations: !prev.showExplanations }));
  };

  const handleConfirm = () => {
    onUpdateSettings(draft);
    onClose();
  };

  const savedContrastClass = settings.highContrast
    ? 'contrast-125 saturate-150 font-medium'
    : '';

  const modalContent = (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="idoso-accessibility-title"
      data-testid="idoso-accessibility-overlay"
      className="coram-modal-backdrop fixed inset-0 z-50 h-[100dvh] w-full overflow-hidden overscroll-none bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 select-none"
    >
      <div
        data-testid="idoso-accessibility-panel"
        className={`coram-modal-panel flex flex-col w-full max-w-md sm:max-w-lg max-h-[calc(100dvh-1.5rem)] sm:max-h-[calc(100dvh-2rem)] bg-white rounded-3xl shadow-2xl overflow-hidden ${savedContrastClass}`}
      >
        {/* Fixed Header */}
        <div className="shrink-0 flex items-center justify-between gap-2 px-5 py-3.5 border-b border-gray-100 bg-white">
          <button
            type="button"
            onClick={onClose}
            className="flex items-center gap-1.5 text-gray-700 font-bold text-sm hover:opacity-80 cursor-pointer shrink-0"
          >
            <ArrowLeft className="h-5 w-5 shrink-0" />
            <span>Voltar</span>
          </button>
          <h2
            id="idoso-accessibility-title"
            className="text-base font-black text-[#112A24] text-center"
          >
            Perfil e acessibilidade
          </h2>
          <div className="w-8 shrink-0" />
        </div>

        {/* Internally Scrollable Body */}
        <div
          data-testid="idoso-accessibility-body"
          className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-5 sm:p-6 space-y-5"
        >
          {/* User badge */}
          <div className="flex items-center gap-3">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#175246] text-white">
              <User className="h-7 w-7" />
            </div>
            <div className="min-w-0">
              <h3 className="text-xl font-black text-[#112A24] break-words">{patient.name}</h3>
              {hasPendingChanges ? (
                <span className="text-xs font-bold text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full inline-block mt-0.5">
                  Alterações pendentes — toque em Concluir
                </span>
              ) : (
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full inline-block mt-0.5">
                  ✓ Preferências salvas
                </span>
              )}
            </div>
          </div>

          {/* Text Size */}
          <div className="space-y-3">
            <div>
              <h4 className="text-base font-black text-[#112A24]">Tamanho do texto</h4>
              <p className="text-xs text-gray-500">
                Escolha o tamanho mais confortável para o seu perfil neste dispositivo.
              </p>
            </div>

            <div className="space-y-2">
              {(['padrao', 'grande', 'muito-grande'] as const).map((sizeId) => {
                const isSelected = draft.textSize === sizeId;
                return (
                  <button
                    key={sizeId}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleSizeChange(sizeId)}
                    className={`w-full p-3.5 rounded-2xl border-2 flex flex-wrap items-center justify-between gap-2 transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[#175246] bg-[#EAF3F0] font-black text-[#175246]'
                        : 'border-gray-200 text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <span className="text-sm">{TEXT_SIZE_LABELS[sizeId]}</span>
                    {isSelected && (
                      <span className="flex items-center gap-1 text-xs font-bold bg-[#175246] text-white px-2.5 py-0.5 rounded-full">
                        <Check className="h-3 w-3 shrink-0" /> selecionado
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Preview Box (local preview only — does not alter the app until Concluir) */}
            <div
              className={`rounded-2xl bg-gray-50 p-3.5 border transition-colors ${
                draft.highContrast
                  ? 'border-[#175246] contrast-125 saturate-150 font-medium'
                  : 'border-gray-200'
              }`}
            >
              <span className="text-[11px] font-bold text-gray-500 block mb-1">
                Prévia do texto ({TEXT_SIZE_LABELS[draft.textSize]}
                {draft.highContrast ? ' • Alto contraste' : ''}):
              </span>
              <p className={`text-[#112A24] font-black ${PREVIEW_TEXT_CLASSES[draft.textSize]}`}>
                Seu cuidado, no seu tempo.
              </p>
            </div>
          </div>

          {/* Contrast & Reading */}
          <div className="space-y-3 pt-2 border-t border-gray-100">
            <h4 className="text-base font-black text-[#112A24]">Contraste e leitura</h4>

            <div className="flex items-center justify-between gap-3 p-3.5 rounded-2xl border border-gray-200">
              <div className="min-w-0">
                <span className="text-sm font-bold text-[#112A24] block">Alto contraste</span>
                <span className="text-xs text-gray-500">
                  Deixa os textos e controles mais fáceis de distinguir.
                </span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={draft.highContrast}
                aria-label="Alto contraste"
                onClick={handleToggleContrast}
                className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  draft.highContrast ? 'bg-[#175246]' : 'bg-gray-300'
                }`}
              >
                <span
                  className={`inline-block h-6 w-6 transform rounded-full bg-white shadow transition duration-200 ease-in-out ${
                    draft.highContrast ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Usage Preferences */}
          <div className="space-y-3 pt-2 border-t border-gray-100">
            <h4 className="text-base font-black text-[#112A24]">Preferências de uso</h4>

            <div className="flex items-center justify-between gap-3 p-3.5 rounded-2xl border border-gray-200">
              <div className="min-w-0">
                <span className="text-sm font-bold text-[#112A24] block">Mostrar explicações</span>
                <span className="text-xs text-gray-500">
                  Mantém as instruções curtas visíveis nas telas.
                </span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={draft.showExplanations}
                aria-label="Mostrar explicações"
                onClick={handleToggleExplanations}
                className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  draft.showExplanations ? 'bg-[#175246]' : 'bg-gray-300'
                }`}
              >
                <span
                  className={`inline-block h-6 w-6 transform rounded-full bg-white shadow transition duration-200 ease-in-out ${
                    draft.showExplanations ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Fixed Accessible Actions Footer */}
        <div className="shrink-0 border-t border-gray-100 bg-white px-5 py-3.5 sm:px-6 sm:py-4 [@media(max-height:520px)]:py-2.5">
          <div className="flex flex-col gap-2 [@media(max-height:520px)]:flex-row-reverse [@media(max-height:520px)]:items-center">
            <button
              type="button"
              onClick={handleConfirm}
              className="w-full py-3.5 [@media(max-height:520px)]:py-2.5 rounded-2xl bg-[#175246] text-white font-black text-base [@media(max-height:520px)]:text-sm flex items-center justify-center gap-2 hover:bg-[#124238] active:scale-[0.98] transition-all shadow-md cursor-pointer"
            >
              <span>Concluir</span>
            </button>

            <button
              type="button"
              onClick={onLogout}
              className="w-full py-3 [@media(max-height:520px)]:py-2.5 rounded-2xl bg-red-50 text-red-700 font-bold text-sm [@media(max-height:520px)]:text-xs flex items-center justify-center gap-2 hover:bg-red-100 active:scale-95 transition-all cursor-pointer"
            >
              <LogOut className="h-4 w-4 shrink-0" />
              <span>Sair da conta (Trocar usuário)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined'
    ? createPortal(modalContent, document.body)
    : modalContent;
};
