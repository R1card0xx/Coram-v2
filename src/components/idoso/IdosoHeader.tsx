import React from 'react';
import { User, AlertTriangle } from 'lucide-react';

interface IdosoHeaderProps {
  onOpenSOS: () => void;
  onOpenAccessibility: () => void;
  highContrast?: boolean;
}

export const IdosoHeader: React.FC<IdosoHeaderProps> = ({
  onOpenSOS,
  onOpenAccessibility,
  highContrast = false,
}) => {
  return (
    <div className="sticky top-0 z-30 w-full lg:px-6 lg:pt-3 lg:pointer-events-none">
      <header
        className={`w-full bg-white/95 backdrop-blur-md border-b border-gray-200/80 px-4 sm:px-6 md:px-8 py-3 flex flex-wrap items-center justify-between gap-2 lg:pointer-events-auto lg:mx-auto lg:w-[90%] xl:w-[86%] 2xl:w-[82%] lg:max-w-[1440px] lg:rounded-2xl lg:border lg:border-gray-200/80 lg:shadow-sm lg:px-6 ${
          highContrast ? 'contrast-125 saturate-150 font-medium' : ''
        }`}
      >
        {/* Brand logo */}
        <div className="flex items-center gap-1 shrink-0">
          <img
            src="/assets/aistudio/App-logo_83c67dbf.svg"
            alt="Coram+"
            className="h-8 object-contain"
          />
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          {/* SOS Alert Badge */}
          <button
            onClick={onOpenSOS}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-100 text-red-600 font-extrabold text-xs tracking-wider border border-red-200 hover:bg-red-200 active:scale-95 transition-all cursor-pointer"
          >
            <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-red-600" />
            <span className="leading-tight">SOS Ajuda</span>
          </button>

          {/* User Profile / Accessibility Icon */}
          <button
            onClick={onOpenAccessibility}
            aria-label="Abrir perfil e configurações de acessibilidade"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#175246] text-white hover:bg-[#124238] active:scale-95 transition-all shadow-xs cursor-pointer"
          >
            <User className="h-5 w-5" />
          </button>
        </div>
      </header>
    </div>
  );
};
