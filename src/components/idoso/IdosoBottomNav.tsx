import React from 'react';
import { Home, Pill, CalendarCheck, Users } from 'lucide-react';

export type IdosoTab = 'inicio' | 'remedios' | 'rotina' | 'cuidador';

interface IdosoBottomNavProps {
  activeTab: IdosoTab;
  onChangeTab: (tab: IdosoTab) => void;
  highContrast?: boolean;
}

export const IdosoBottomNav: React.FC<IdosoBottomNavProps> = ({
  activeTab,
  onChangeTab,
  highContrast = false,
}) => {
  const tabs = [
    { id: 'inicio', label: 'Início', icon: Home },
    { id: 'remedios', label: 'Remédios', icon: Pill },
    { id: 'rotina', label: 'Rotina', icon: CalendarCheck },
    { id: 'cuidador', label: 'Cuidador', icon: Users },
  ] as const;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-30 w-full lg:bottom-4 lg:px-6 lg:pointer-events-none">
      <nav
        className={`w-full bg-white/95 backdrop-blur-md border-t border-gray-200 rounded-none shadow-none px-2 sm:px-6 md:px-8 py-2 [@media(max-height:500px)]:py-1 pb-[max(0.5rem,env(safe-area-inset-bottom))] lg:pointer-events-auto lg:mx-auto lg:w-[90%] xl:w-[86%] 2xl:w-[82%] lg:max-w-[1440px] lg:rounded-2xl lg:border lg:border-gray-200/80 lg:shadow-md lg:px-6 lg:py-2 ${
          highContrast ? 'contrast-125 saturate-150 font-medium' : ''
        }`}
      >
        <div className="grid grid-cols-4 gap-1 sm:gap-2 md:gap-4 lg:gap-6 max-w-4xl mx-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                onClick={() => onChangeTab(tab.id)}
                className={`flex flex-col items-center justify-center min-w-0 py-1.5 [@media(max-height:500px)]:py-1 px-1 rounded-xl transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#175246] text-white font-bold shadow-xs'
                    : 'text-gray-600 hover:text-[#175246] hover:bg-gray-50'
                }`}
              >
                <Icon className={`h-6 w-6 shrink-0 ${isActive ? 'text-white' : 'text-gray-500'}`} />
                <span className="mt-1 max-w-full text-center text-xs leading-tight tracking-tight [overflow-wrap:anywhere]">
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
