import React from 'react';
import { Users, User } from 'lucide-react';

interface WelcomeViewProps {
  onSelectRole: (role: 'responsavel' | 'idoso') => void;
}

export const WelcomeView: React.FC<WelcomeViewProps> = ({ onSelectRole }) => {
  return (
    <div className="relative min-h-screen w-full flex flex-col justify-between sm:justify-center bg-white overflow-x-hidden select-none">
      {/* Decorative circles (existing elements, proportionally adapted to viewport edges) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -top-24 -right-24 h-64 w-64 sm:h-72 sm:w-72 sm:-top-28 sm:-right-28 md:h-96 md:w-96 md:-top-36 md:-right-36 lg:h-[440px] lg:w-[440px] lg:-top-44 lg:-right-44 xl:h-[500px] xl:w-[500px] xl:-top-52 xl:-right-52 [@media(max-height:520px)]:h-48 [@media(max-height:520px)]:w-48 [@media(max-height:520px)]:-top-20 [@media(max-height:520px)]:-right-20 rounded-full border-[10px] md:border-[12px] lg:border-[14px] border-[#185346]" />
        <div className="absolute -bottom-24 -left-24 h-56 w-56 sm:h-64 sm:w-64 sm:-bottom-28 sm:-left-28 md:h-80 md:w-80 md:-bottom-32 md:-left-32 lg:h-[380px] lg:w-[380px] lg:-bottom-40 lg:-left-40 xl:h-[440px] xl:w-[440px] xl:-bottom-48 xl:-left-48 [@media(max-height:520px)]:h-44 [@media(max-height:520px)]:w-44 [@media(max-height:520px)]:-bottom-20 [@media(max-height:520px)]:-left-20 rounded-full border-[10px] md:border-[12px] lg:border-[14px] border-[#185346]" />
      </div>

      {/* Main Content */}
      <div className="relative z-10 w-full max-w-md sm:max-w-lg md:max-w-xl mx-auto px-6 py-8 sm:py-12 pt-16 sm:pt-12 [@media(max-height:520px)]:py-4">
        {/* Logo */}
        <div className="flex items-center gap-1.5 mb-8 sm:mb-10 [@media(max-height:520px)]:mb-3">
          <img
            src="/assets/aistudio/App-logo_83c67dbf.svg"
            alt="Coram+"
            className="h-10 [@media(max-height:520px)]:h-8 object-contain"
          />
        </div>

        {/* Title */}
        <h1 className="text-3xl sm:text-4xl [@media(max-height:520px)]:text-2xl font-extrabold tracking-tight text-[#112A24] leading-tight">
          Bem-vindo ao <br className="[@media(max-height:520px)]:hidden" />
          <span className="text-[#176B63]">Coram!</span>
        </h1>

        <p className="mt-3 [@media(max-height:520px)]:mt-1.5 text-base [@media(max-height:520px)]:text-sm text-gray-700 font-normal leading-relaxed">
          Cuidado, autonomia e segurança na sua rotina.
        </p>

        {/* Mode Selector Section */}
        <div className="mt-10 sm:mt-12 [@media(max-height:520px)]:mt-4">
          <h2 className="text-center text-lg [@media(max-height:520px)]:text-base font-bold text-[#185346] mb-6 [@media(max-height:520px)]:mb-3">
            Como deseja acessar?
          </h2>

          <div className="space-y-4">
            {/* Card 1: Profissional ou responsável */}
            <button
              onClick={() => onSelectRole('responsavel')}
              className="w-full text-left p-5 rounded-2xl bg-[#175246] text-white shadow-sm hover:bg-[#124238] active:scale-[0.98] transition-all flex items-start gap-4 cursor-pointer"
            >
              <div className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/20">
                <Users className="h-6 w-6 text-white" />
              </div>
              <div>
                <span className="block text-lg font-bold leading-tight">
                  Sou profissional ou responsável
                </span>
                <span className="mt-1 block text-xs text-white/85 leading-normal">
                  Gerencie medicamentos, horários e acompanhe os cuidados.
                </span>
              </div>
            </button>

            {/* Card 2: Paciente (Idoso) */}
            <button
              onClick={() => onSelectRole('idoso')}
              className="w-full text-left p-5 rounded-2xl bg-white border-2 border-[#175246] text-[#112A24] shadow-sm hover:bg-[#EAF3F0] active:scale-[0.98] transition-all flex items-start gap-4 cursor-pointer"
            >
              <div className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#175246]/10">
                <User className="h-6 w-6 text-[#175246]" />
              </div>
              <div>
                <span className="block text-lg font-bold text-[#175246] leading-tight">
                  Sou paciente
                </span>
                <span className="mt-1 block text-xs text-gray-600 leading-normal">
                  Consulte seus medicamentos, receba lembretes e acompanhe sua rotina.
                </span>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
