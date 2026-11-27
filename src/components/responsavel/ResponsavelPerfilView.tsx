import React, { useState } from 'react';
import { ArrowLeft, User, LogOut, ChevronRight, Check } from 'lucide-react';
import { AccessibilitySettings } from '../../types';

interface ResponsavelPerfilViewProps {
  userName: string;
  userEmail?: string;
  accessibility: AccessibilitySettings;
  onUpdateAccessibility: (settings: AccessibilitySettings) => void;
  onLogout: () => void;
  onBack: () => void;
}

const TEXT_SIZE_OPTIONS: Array<{ id: AccessibilitySettings['textSize']; label: string }> = [
  { id: 'padrao', label: 'Padrão' },
  { id: 'grande', label: 'Grande' },
  { id: 'muito-grande', label: 'Muito grande' },
];

export const ResponsavelPerfilView: React.FC<ResponsavelPerfilViewProps> = ({
  userName,
  userEmail,
  accessibility,
  onUpdateAccessibility,
  onLogout,
  onBack,
}) => {
  const [modalContent, setModalContent] = useState<string | null>(null);

  const handleSelectTextSize = (textSize: AccessibilitySettings['textSize']) => {
    onUpdateAccessibility({
      ...accessibility,
      textSize,
    });
  };

  return (
    <div className="w-full max-w-3xl lg:max-w-4xl mx-auto space-y-6 pb-24 lg:pb-32 pt-5 md:pt-7 px-4 sm:px-6 md:px-8 lg:px-10">
      {/* Back button */}
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-[#112A24] text-sm font-semibold hover:opacity-80 cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4 shrink-0" />
        <span>Voltar</span>
      </button>

      {/* Header */}
      <div>
        <h1 className="text-3xl font-black text-[#112A24] tracking-tight">
          Perfil e configurações
        </h1>
      </div>

      {/* User profile banner */}
      <div className="flex items-center gap-3.5 p-4 rounded-3xl bg-white border border-gray-200 shadow-xs">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#112A24] text-white">
          <User className="h-7 w-7" />
        </div>
        <div className="min-w-0">
          <h2 className="text-xl font-black text-[#112A24] break-words">
            {userName}
          </h2>
          {userEmail && <p className="text-xs text-gray-500 break-all">{userEmail}</p>}
        </div>
      </div>

      {/* Section: Acessibilidade (Tamanho do texto global) */}
      <div className="space-y-2">
        <h3 className="text-xs font-black uppercase tracking-wider text-gray-500 pl-2">
          Acessibilidade
        </h3>

        <div className="rounded-2xl bg-white border border-gray-200 p-4 shadow-xs space-y-3">
          <div>
            <p className="text-sm font-bold text-[#112A24]">Tamanho do texto</p>
            <p className="text-xs text-gray-500 mt-0.5">
              Aplica-se ao seu perfil neste dispositivo.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {TEXT_SIZE_OPTIONS.map((opt) => {
              const isSelected = accessibility.textSize === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handleSelectTextSize(opt.id)}
                  className={`py-2.5 px-3 rounded-xl border-2 text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    isSelected
                      ? 'border-[#175246] bg-[#EAF3F0] text-[#175246]'
                      : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                  }`}
                >
                  {isSelected && <Check className="h-3.5 w-3.5 shrink-0" />}
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Section: Perfil */}
      <div className="space-y-2">
        <h3 className="text-xs font-black uppercase tracking-wider text-gray-500 pl-2">
          Perfil
        </h3>

        <div className="space-y-2">
          <button
            onClick={() => setModalContent('Editar dados pessoais')}
            className="w-full flex items-center justify-between gap-2 p-4 rounded-2xl bg-white border border-gray-200 hover:border-[#175246] transition-all cursor-pointer shadow-xs text-left"
          >
            <span className="text-sm font-bold text-[#112A24]">Editar dados pessoais</span>
            <ChevronRight className="h-4 w-4 text-gray-400 shrink-0" />
          </button>

          <button
            onClick={() => setModalContent('Alterar senha')}
            className="w-full flex items-center justify-between gap-2 p-4 rounded-2xl bg-white border border-gray-200 hover:border-[#175246] transition-all cursor-pointer shadow-xs text-left"
          >
            <span className="text-sm font-bold text-[#112A24]">Alterar senha</span>
            <ChevronRight className="h-4 w-4 text-gray-400 shrink-0" />
          </button>

          <button
            onClick={() => setModalContent('Gerenciar notificações')}
            className="w-full flex items-center justify-between gap-2 p-4 rounded-2xl bg-white border border-gray-200 hover:border-[#175246] transition-all cursor-pointer shadow-xs text-left"
          >
            <span className="text-sm font-bold text-[#112A24]">Gerenciar notificações</span>
            <ChevronRight className="h-4 w-4 text-gray-400 shrink-0" />
          </button>
        </div>
      </div>

      {/* Section: Outros */}
      <div className="space-y-2 pt-2">
        <h3 className="text-xs font-black uppercase tracking-wider text-gray-500 pl-2">
          Outros
        </h3>

        <div className="space-y-2">
          <button
            onClick={() => setModalContent('Ajuda e suporte')}
            className="w-full flex items-center justify-between p-4 rounded-2xl bg-white border border-gray-200 hover:border-[#175246] transition-all cursor-pointer shadow-xs"
          >
            <span className="text-sm font-bold text-[#112A24]">Ajuda e suporte</span>
            <ChevronRight className="h-4 w-4 text-gray-400" />
          </button>

          <button
            onClick={() => setModalContent('Política de privacidade')}
            className="w-full flex items-center justify-between p-4 rounded-2xl bg-white border border-gray-200 hover:border-[#175246] transition-all cursor-pointer shadow-xs"
          >
            <span className="text-sm font-bold text-[#112A24]">Política de privacidade</span>
            <ChevronRight className="h-4 w-4 text-gray-400" />
          </button>

          <button
            onClick={() => setModalContent('Termos de uso')}
            className="w-full flex items-center justify-between p-4 rounded-2xl bg-white border border-gray-200 hover:border-[#175246] transition-all cursor-pointer shadow-xs"
          >
            <span className="text-sm font-bold text-[#112A24]">Termos de uso</span>
            <ChevronRight className="h-4 w-4 text-gray-400" />
          </button>

          {/* Sair da conta (Explicit Logout) */}
          <button
            onClick={onLogout}
            className="w-full flex items-center justify-between p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 hover:bg-red-100 transition-all cursor-pointer shadow-xs mt-4"
          >
            <div className="flex items-center gap-2 font-bold text-sm">
              <LogOut className="h-4 w-4" />
              <span>Sair da conta</span>
            </div>
            <span className="text-xs font-semibold">Encerrar sessão</span>
          </button>
        </div>
      </div>

      {/* Info modal for generic terms/support */}
      {modalContent && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-start sm:items-center justify-center p-3 select-none">
          <div className="my-auto w-full max-w-md max-h-[92vh] overflow-y-auto bg-white rounded-3xl shadow-2xl p-6 space-y-4">
            <h2 className="text-lg font-black text-[#112A24]">{modalContent}</h2>
            <p className="text-xs text-gray-600 leading-relaxed">
              O CORAM foi desenvolvido para oferecer suporte e organização na rotina de cuidados de saúde. As informações cadastradas permanecem seguras e protegidas neste dispositivo.
            </p>
            <button
              onClick={() => setModalContent(null)}
              className="w-full py-3 rounded-xl bg-[#175246] text-white font-bold text-xs"
            >
              Fechar
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
