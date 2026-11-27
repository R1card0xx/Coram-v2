import React from 'react';
import { User } from 'lucide-react';

interface ResponsavelHeaderProps {
  onOpenProfile: () => void;
}

export const ResponsavelHeader: React.FC<ResponsavelHeaderProps> = ({ onOpenProfile }) => {
  return (
    <div className="sticky top-0 z-30 w-full lg:px-6 lg:pt-3 lg:pointer-events-none">
      <header className="w-full bg-white/95 backdrop-blur-md border-b border-gray-200/80 px-4 sm:px-6 md:px-8 py-3 flex items-center justify-between lg:pointer-events-auto lg:mx-auto lg:w-[90%] xl:w-[86%] 2xl:w-[82%] lg:max-w-[1440px] lg:rounded-2xl lg:border lg:border-gray-200/80 lg:shadow-sm lg:px-6">
        <div className="flex items-center gap-1">
          <img
            src="/assets/aistudio/App-logo_83c67dbf.svg"
            alt="Coram+"
            className="h-8 object-contain"
          />
        </div>

        <button
          onClick={onOpenProfile}
          aria-label="Abrir perfil do responsável"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-[#112A24] text-white hover:bg-[#185346] active:scale-95 transition-all shadow-xs cursor-pointer"
        >
          <User className="h-5 w-5" />
        </button>
      </header>
    </div>
  );
};
