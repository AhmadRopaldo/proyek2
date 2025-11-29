import React from 'react';
import { ViewState } from '../types';
import { LayoutDashboard, Activity, PlusCircle, Bot, BarChart2 } from 'lucide-react';

interface NavigationProps {
  currentView: ViewState;
  onNavigate: (view: ViewState) => void;
}

export const Navigation: React.FC<NavigationProps> = ({ currentView, onNavigate }) => {
  const navItems = [
    { view: ViewState.DASHBOARD, icon: LayoutDashboard, label: 'Home' },
    { view: ViewState.SENSORS, icon: Activity, label: 'Sensor' },
    { view: ViewState.INPUT, icon: PlusCircle, label: 'Input', highlight: true },
    { view: ViewState.AI_ADVISOR, icon: Bot, label: 'SoAiI' },
    { view: ViewState.ANALYTICS, icon: BarChart2, label: 'Dampak' },
  ];

  return (
    <div className="fixed bottom-0 left-0 w-full bg-white border-t border-stone-200 pb-safe px-6 py-3 shadow-lg z-50">
      <div className="flex justify-between items-center max-w-md mx-auto">
        {navItems.map((item) => {
          const isActive = currentView === item.view;
          const Icon = item.icon;
          
          if (item.highlight) {
            return (
              <button
                key={item.view}
                onClick={() => onNavigate(item.view)}
                className={`relative -top-5 bg-emerald-600 text-white p-4 rounded-full shadow-lg hover:bg-emerald-700 transition-all transform active:scale-95 ${isActive ? 'ring-4 ring-emerald-100' : ''}`}
              >
                <Icon size={24} />
              </button>
            );
          }

          return (
            <button
              key={item.view}
              onClick={() => onNavigate(item.view)}
              className={`flex flex-col items-center space-y-1 ${isActive ? 'text-emerald-600' : 'text-stone-400 hover:text-stone-600'}`}
            >
              <Icon size={22} strokeWidth={isActive ? 2.5 : 2} />
              <span className="text-[10px] font-medium">{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};