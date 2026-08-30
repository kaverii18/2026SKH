import React from 'react';
import { useApp } from '../context/AppContext';
import {
  LayoutDashboard,
  QrCode,
  ThermometerSnowflake,
  Sparkles,
  Sun,
  ShieldCheck,
  BarChart3,
  PlusCircle
} from 'lucide-react';

export const Navigation: React.FC = () => {
  const { currentScreen, setCurrentScreen, t, role } = useApp();

  const navItems = [
    {
      id: 'dashboard',
      label: t('navDashboard'),
      icon: LayoutDashboard,
      roles: ['farmer', 'storage_manager', 'transporter', 'regulator', 'consumer']
    },
    {
      id: 'scanner',
      label: t('navScanQR'),
      icon: QrCode,
      highlight: true,
      roles: ['farmer', 'storage_manager', 'transporter', 'regulator', 'consumer']
    },
    {
      id: 'storage_monitor',
      label: t('navStorage'),
      icon: ThermometerSnowflake,
      roles: ['farmer', 'storage_manager', 'transporter', 'regulator']
    },
    {
      id: 'ai_spoilage',
      label: t('navAIAdvisor'),
      icon: Sparkles,
      roles: ['farmer', 'storage_manager', 'transporter', 'regulator']
    },
    {
      id: 'solar_power',
      label: t('navSolar'),
      icon: Sun,
      roles: ['farmer', 'storage_manager', 'transporter', 'regulator']
    },
    {
      id: 'verify',
      label: t('navVerify'),
      icon: ShieldCheck,
      roles: ['consumer', 'regulator', 'farmer', 'storage_manager', 'transporter']
    },
    {
      id: 'truth_guard',
      label: t('navTruthCheck') || 'Truth Guard',
      icon: ShieldCheck,
      roles: ['farmer', 'storage_manager', 'regulator', 'transporter', 'consumer']
    },
    {
      id: 'reports',
      label: t('navReports'),
      icon: BarChart3,
      roles: ['storage_manager', 'regulator', 'farmer']
    }
  ];

  const visibleItems = navItems.filter((item) => item.roles.includes(role));

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-xl border-t border-[#E8E6DA] text-[#7A786E] py-1.5 px-2 safe-area-bottom shadow-lg">
      <div className="max-w-md mx-auto flex items-center justify-around">
        {visibleItems.slice(0, 5).map((item) => {
          const Icon = item.icon;
          const isActive = currentScreen === item.id;

          if (item.highlight) {
            return (
              <button
                key={item.id}
                onClick={() => setCurrentScreen(item.id)}
                className="relative -top-4 flex flex-col items-center group focus:outline-none"
              >
                <div className={`w-13 h-13 rounded-full flex items-center justify-center shadow-xl border-4 border-[#FDFCF8] transition-transform group-hover:scale-105 ${
                  isActive
                    ? 'bg-[#2D5A27] text-white shadow-[#2D5A27]/30'
                    : 'bg-[#4A7C44] text-white shadow-[#4A7C44]/20'
                }`}>
                  <Icon className="w-6 h-6" />
                </div>
                <span className={`text-[10px] font-bold mt-0.5 uppercase tracking-wide ${
                  isActive ? 'text-[#2D5A27]' : 'text-[#7A786E]'
                }`}>
                  {item.label}
                </span>
              </button>
            );
          }

          return (
            <button
              key={item.id}
              onClick={() => setCurrentScreen(item.id)}
              className={`flex flex-col items-center py-1.5 px-2 rounded-xl transition ${
                isActive
                  ? 'text-[#2D5A27] font-bold'
                  : 'text-[#7A786E] hover:text-[#2D3129]'
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5px] text-[#4A7C44]' : 'stroke-2'}`} />
              <span className="text-[10px] mt-0.5 tracking-tight truncate max-w-[62px]">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
