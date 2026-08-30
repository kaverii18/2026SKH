import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { UserRole, Language } from '../types';
import {
  ShieldCheck,
  Sun,
  Globe,
  Bell,
  Wifi,
  WifiOff,
  User,
  ChevronDown,
  Sparkles,
  Smartphone,
  Maximize2,
  Database,
  ShieldAlert
} from 'lucide-react';

export const Header: React.FC = () => {
  const {
    role,
    setRole,
    language,
    setLanguage,
    t,
    unreadAlertsCount,
    setCurrentScreen,
    currentScreen,
    isOffline,
    setIsOffline,
    pendingOfflineRecords,
    syncPendingRecords,
    isPhoneFrameView,
    setIsPhoneFrameView,
    setIsDisasterRecoveryOpen,
    dataIntegrityStatus
  } = useApp();

  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const [showLangMenu, setShowLangMenu] = useState(false);

  const roles: { id: UserRole; nameKey: string; badgeColor: string; icon: string }[] = [
    { id: 'storage_manager', nameKey: 'roleStorageManager', badgeColor: 'bg-[#ECFDF5] text-[#2D5A27] border-[#A7F3D0]', icon: '❄️' },
    { id: 'farmer', nameKey: 'roleFarmer', badgeColor: 'bg-[#FFF9F0] text-[#B07A2A] border-[#F5E6D3]', icon: '🌾' },
    { id: 'transporter', nameKey: 'roleTransporter', badgeColor: 'bg-[#F2F1E9] text-[#2D5A27] border-[#E8E6DA]', icon: '🚚' },
    { id: 'regulator', nameKey: 'roleRegulator', badgeColor: 'bg-[#FAF5FF] text-[#6B21A8] border-[#E9D5FF]', icon: '🛡️' },
    { id: 'consumer', nameKey: 'roleConsumer', badgeColor: 'bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]', icon: '🛒' },
  ];

  const currentRoleObj = roles.find((r) => r.id === role) || roles[0];

  const languages: { id: Language; label: string; flag: string }[] = [
    { id: 'en', label: 'English', flag: '🇬🇧' },
    { id: 'hi', label: 'हिन्दी', flag: '🇮🇳' },
    { id: 'mr', label: 'मराठी', flag: '🚩' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-[#E8E6DA] text-[#2D3129] px-3 sm:px-6 py-3 transition-all shadow-xs">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
        {/* Brand Logo */}
        <button
          onClick={() => setCurrentScreen('dashboard')}
          className="flex items-center gap-3 text-left group focus:outline-none"
        >
          <div className="w-10 h-10 bg-[#4A7C44] rounded-xl flex items-center justify-center text-white text-base font-bold shadow-sm group-hover:bg-[#2D5A27] transition-colors">
            🌱
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-lg sm:text-xl tracking-tight text-[#2D5A27] group-hover:text-[#4A7C44] transition-colors">
                Farm2<span className="text-[#4A7C44]">Fresh</span>
              </span>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#F2F1E9] text-[#4A7C44] border border-[#E8E6DA]">
                AI Cold-Chain
              </span>
            </div>
            <p className="text-[11px] text-[#7A786E] font-medium hidden sm:block">
              {t('tagline')}
            </p>
          </div>
        </button>

        {/* Right Action Icons & Menus */}
        <div className="flex items-center gap-1.5 sm:gap-3">
          {/* View Mode Toggle (Mobile Simulator vs Wide) */}
          <button
            onClick={() => setIsPhoneFrameView((prev) => !prev)}
            title={isPhoneFrameView ? 'Switch to Full Screen View' : 'Switch to Mobile Simulator View'}
            className="hidden md:flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-xl bg-[#F2F1E9] hover:bg-[#E8E6DA] text-[#2D3129] border border-[#E8E6DA] transition"
          >
            {isPhoneFrameView ? (
              <>
                <Maximize2 className="w-3.5 h-3.5 text-[#4A7C44]" />
                <span>Full View</span>
              </>
            ) : (
              <>
                <Smartphone className="w-3.5 h-3.5 text-[#4A7C44]" />
                <span>Mobile Frame</span>
              </>
            )}
          </button>

          {/* Offline / Online Status Indicator */}
          <button
            onClick={() => {
              if (isOffline && pendingOfflineRecords.length > 0) {
                syncPendingRecords();
              } else {
                setIsOffline(!isOffline);
              }
            }}
            title={
              isOffline
                ? `Offline Mode (${pendingOfflineRecords.length} pending records) - Click to Sync Online`
                : 'Connected to Cloud Ledger - Click to simulate Offline Mode'
            }
            className={`flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full border transition ${
              isOffline
                ? 'bg-[#FFF9F0] text-[#D97706] border-[#F5E6D3]'
                : 'bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]'
            }`}
          >
            {isOffline ? (
              <>
                <WifiOff className="w-3.5 h-3.5 text-[#D97706]" />
                <span className="hidden xs:inline text-[11px]">🟠 Offline</span>
                {pendingOfflineRecords.length > 0 && (
                  <span className="px-1.5 py-0.2 text-[10px] bg-[#D97706] text-white font-bold rounded-full">
                    {pendingOfflineRecords.length}
                  </span>
                )}
              </>
            ) : (
              <>
                <span className="w-2 h-2 rounded-full bg-[#059669] animate-pulse" />
                <span className="hidden xs:inline text-[11px] font-bold text-[#059669]">🟢 Online</span>
              </>
            )}
          </button>

          {/* Language Selector */}
          <div className="relative">
            <button
              onClick={() => {
                setShowLangMenu(!showLangMenu);
                setShowRoleMenu(false);
              }}
              className="flex items-center gap-1 text-xs font-bold px-2.5 py-1.5 rounded-xl bg-[#F2F1E9] hover:bg-[#E8E6DA] text-[#2D3129] border border-[#E8E6DA] transition"
            >
              <Globe className="w-3.5 h-3.5 text-[#4A7C44]" />
              <span>{language.toUpperCase()}</span>
              <ChevronDown className="w-3 h-3 text-[#7A786E]" />
            </button>

            {showLangMenu && (
              <div className="absolute right-0 mt-2 w-36 bg-white rounded-2xl shadow-xl border border-[#E8E6DA] py-1.5 z-50 animate-in fade-in zoom-in-95 duration-100">
                <div className="px-3 py-1 text-[10px] font-bold text-[#7A786E] uppercase tracking-wider">
                  Language / भाषा
                </div>
                {languages.map((l) => (
                  <button
                    key={l.id}
                    onClick={() => {
                      setLanguage(l.id);
                      setShowLangMenu(false);
                    }}
                    className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-[#F2F1E9] transition ${
                      language === l.id ? 'text-[#2D5A27] font-bold bg-[#ECFDF5]' : 'text-[#2D3129]'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span>{l.flag}</span>
                      <span>{l.label}</span>
                    </span>
                    {language === l.id && <span className="text-[#4A7C44] text-xs">✓</span>}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Role Switcher */}
          <div className="relative">
            <button
              onClick={() => {
                setShowRoleMenu(!showRoleMenu);
                setShowLangMenu(false);
              }}
              className={`flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl border transition ${currentRoleObj.badgeColor}`}
            >
              <span>{currentRoleObj.icon}</span>
              <span className="hidden sm:inline">{t(currentRoleObj.nameKey)}</span>
              <ChevronDown className="w-3 h-3 opacity-70" />
            </button>

            {showRoleMenu && (
              <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-[#E8E6DA] py-1.5 z-50 animate-in fade-in zoom-in-95 duration-100">
                <div className="px-3 py-1.5 text-[10px] font-bold text-[#7A786E] uppercase tracking-wider border-b border-[#E8E6DA]">
                  {t('roleSelectTitle')}
                </div>
                {roles.map((r) => (
                  <button
                    key={r.id}
                    onClick={() => {
                      setRole(r.id);
                      setShowRoleMenu(false);
                    }}
                    className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-[#F2F1E9] transition ${
                      role === r.id ? 'text-[#2D5A27] font-bold bg-[#ECFDF5]' : 'text-[#2D3129]'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-sm">{r.icon}</span>
                      <span>{t(r.nameKey)}</span>
                    </div>
                    {role === r.id && <span className="text-[#4A7C44] text-xs">✓</span>}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* SatyaTrace Truth Guard Navigation */}
          <button
            onClick={() => setCurrentScreen('truth_guard')}
            className={`flex items-center gap-1 text-xs font-bold px-2.5 py-1.5 rounded-xl border transition ${
              currentScreen === 'truth_guard'
                ? 'bg-[#2D5A27] text-white border-[#2D5A27] shadow-xs'
                : 'bg-[#F2F1E9] hover:bg-[#E8E6DA] text-[#2D3129] border-[#E8E6DA]'
            }`}
            title="SatyaTrace Truth & Fact-Check Guard"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-[#4A7C44]" />
            <span className="hidden lg:inline">Truth Guard</span>
          </button>

          {/* Disaster Recovery Console */}
          <button
            onClick={() => setIsDisasterRecoveryOpen(true)}
            className={`flex items-center gap-1 text-xs font-bold px-2.5 py-1.5 rounded-xl border transition ${
              dataIntegrityStatus.isCorrupted
                ? 'bg-[#FEF2F2] text-[#DC2626] border-[#FECACA] animate-pulse'
                : 'bg-[#F2F1E9] hover:bg-[#E8E6DA] text-[#2D3129] border-[#E8E6DA]'
            }`}
            title="Zero-Loss Disaster Recovery & Data Integrity Console"
          >
            <Database className="w-3.5 h-3.5 text-[#4A7C44]" />
            <span className="hidden lg:inline">Data Integrity</span>
          </button>

          {/* Alerts Bell */}
          <button
            onClick={() => setCurrentScreen('alerts')}
            className="relative p-2 rounded-xl bg-[#F2F1E9] hover:bg-[#E8E6DA] text-[#2D3129] border border-[#E8E6DA] transition"
            title="View Alerts & Notifications"
          >
            <Bell className="w-4 h-4 text-[#7A786E]" />
            {unreadAlertsCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#DC2626] text-white font-bold text-[10px] rounded-full flex items-center justify-center animate-bounce">
                {unreadAlertsCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
