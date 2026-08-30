import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ProduceBatch } from '../../types';
import { BatchSafetyMonitorCard } from '../batches/BatchSafetyMonitorCard';
import { DataIntegrityStatusCard } from '../disaster/DataIntegrityStatusCard';
import {
  ShieldCheck,
  AlertTriangle,
  AlertOctagon,
  Thermometer,
  Droplets,
  Sun,
  Battery,
  Sparkles,
  QrCode,
  PlusCircle,
  ArrowRight,
  TrendingUp,
  MapPin,
  Clock,
  ChevronRight,
  Search,
  ExternalLink,
  Zap,
  CheckCircle2,
  Sliders,
  Settings2,
  Activity,
  Shield,
  Fingerprint,
  Database
} from 'lucide-react';

export const DashboardScreen: React.FC = () => {
  const {
    batches,
    storageUnits,
    selectedBatch,
    setSelectedBatch,
    setCurrentScreen,
    alerts,
    t,
    role,
    selectBatchByCode,
    openSimulatorForBatch,
    openHandoverForBatch,
    setIsConfigManagerOpen,
    setIsDisasterRecoveryOpen,
    dataIntegrityStatus
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'SAFE' | 'WARNING' | 'CRITICAL'>('ALL');
  const [monitoredBatchCode, setMonitoredBatchCode] = useState<string>(
    selectedBatch?.batchCode || 'FD1026'
  );

  const activeMonitoredBatch =
    batches.find((b) => b.batchCode === monitoredBatchCode) ||
    selectedBatch ||
    batches[0];

  // Stats calculation
  const totalBatches = batches.length;
  const safeBatches = batches.filter((b) => b.status === 'SAFE').length;
  const warningBatches = batches.filter((b) => b.status === 'WARNING').length;
  const criticalBatches = batches.filter((b) => b.status === 'CRITICAL').length;

  // Active Storage Unit metrics
  const activeUnit = storageUnits[0];

  // Spotlight Batch (defaults to #FD1024 or first batch)
  const spotlightBatch: ProduceBatch =
    batches.find((b) => b.batchCode === 'FD1024') || batches[0];

  const filteredBatches = batches.filter((b) => {
    const matchesSearch =
      b.batchCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.produceName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.farmerName.toLowerCase().includes(searchQuery.toLowerCase());

    if (filterStatus === 'ALL') return matchesSearch;
    return matchesSearch && b.status === filterStatus;
  });

  const getStatusBadge = (status: ProduceBatch['status']) => {
    switch (status) {
      case 'SAFE':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#ECFDF5] text-[#059669] border border-[#A7F3D0]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#059669] animate-pulse" />
            SAFE
          </span>
        );
      case 'WARNING':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#FFF9F0] text-[#D97706] border border-[#F5E6D3]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#D97706] animate-pulse" />
            WARNING
          </span>
        );
      case 'CRITICAL':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#FEF2F2] text-[#DC2626] border border-[#FEE2E2]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#DC2626] animate-ping" />
            CRITICAL
          </span>
        );
    }
  };

  return (
    <div className="space-y-5 pb-24 max-w-4xl mx-auto text-[#2D3129]">
      {/* 2 Instant Core Question Header Answers */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Question 1: Is this produce currently being stored within safe conditions? */}
        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#E8E6DA] shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] uppercase font-bold tracking-wider text-[#2D5A27] flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-[#4A7C44]" />
              Question 1 • Instant Safety Status
            </span>
            <span className="text-[11px] font-semibold text-[#7A786E]">
              Live Cold-Chain
            </span>
          </div>

          <h3 className="text-xs sm:text-sm font-bold text-[#2D3129] mb-3">
            “Is this produce currently being stored within safe conditions?”
          </h3>

          <div className="flex items-center justify-between p-3 rounded-xl bg-[#F2F1E9] border border-[#E8E6DA]">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-[#4A7C44] text-white flex items-center justify-center font-bold text-sm shadow-xs">
                94%
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold text-[#2D3129]">
                    {spotlightBatch?.produceName || 'Batch'} #{spotlightBatch?.batchCode}
                  </span>
                  <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-[#ECFDF5] text-[#059669] border border-[#A7F3D0]">
                    🟢 SAFE
                  </span>
                </div>
                <p className="text-[11px] text-[#7A786E] mt-0.5 font-medium">
                  Temp: <span className="text-[#2D5A27] font-bold">{activeUnit?.currentTemp}°C</span> • Humidity: <span className="text-[#2D5A27] font-bold">{activeUnit?.currentHumidity}%</span> • Backup: <span className="text-[#2D5A27] font-bold">{activeUnit?.remainingBackupHours}h</span>
                </p>
              </div>
            </div>
            <button
              onClick={() => setCurrentScreen('storage_monitor')}
              className="text-xs font-bold text-[#4A7C44] hover:text-[#2D5A27] flex items-center gap-0.5 whitespace-nowrap pl-2"
            >
              <span>Live Sensor</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Question 2: Where has this batch been? */}
        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#E8E6DA] shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] uppercase font-bold tracking-wider text-[#2D5A27] flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-[#4A7C44]" />
              Question 2 • Instant Traceability
            </span>
            <span className="text-[11px] font-semibold text-[#7A786E]">
              QR Verified
            </span>
          </div>

          <h3 className="text-xs sm:text-sm font-bold text-[#2D3129] mb-3">
            “Where has this batch been?”
          </h3>

          <div className="flex items-center justify-between p-3 rounded-xl bg-[#F2F1E9] border border-[#E8E6DA]">
            <div>
              <div className="flex items-center gap-1 text-xs text-[#2D3129] font-medium">
                <span className="font-bold text-[#2D5A27]">Devgad Orchard</span>
                <span className="text-[#7A786E]">→</span>
                <span>Pre-Cooler</span>
                <span className="text-[#7A786E]">→</span>
                <span className="text-[#4A7C44] font-bold">Cold Hub (Now)</span>
              </div>
              <p className="text-[11px] text-[#7A786E] mt-0.5">
                Farmer: <span className="text-[#2D3129] font-medium">{spotlightBatch?.farmerName}</span> • Harvest: <span className="text-[#2D3129] font-medium">Aug 27, 2026</span>
              </p>
            </div>
            <button
              onClick={() => {
                setSelectedBatch(spotlightBatch);
                setCurrentScreen('traceability');
              }}
              className="text-xs font-bold text-[#4A7C44] hover:text-[#2D5A27] flex items-center gap-0.5 whitespace-nowrap pl-2"
            >
              <span>Full Route</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* 4 Key KPI Metrics Cards (Natural Tones design) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        {/* Active Batches */}
        <div className="bg-white p-4 rounded-2xl border border-[#E8E6DA] shadow-sm">
          <p className="text-[10px] font-bold text-[#7A786E] uppercase mb-1">{t('activeBatches')}</p>
          <p className="text-3xl font-bold text-[#2D5A27]">{totalBatches}</p>
          <div className="mt-2 flex items-center gap-1 text-[10px] text-[#059669] font-bold">
            <span>↑ 12% from yesterday</span>
          </div>
        </div>

        {/* Safe Batches */}
        <div className="bg-white p-4 rounded-2xl border border-[#E8E6DA] shadow-sm">
          <p className="text-[10px] font-bold text-[#7A786E] uppercase mb-1">{t('safeBatches')}</p>
          <p className="text-3xl font-bold text-[#4A7C44]">{safeBatches}</p>
          <div className="mt-2 w-full bg-[#F2F1E9] h-1.5 rounded-full overflow-hidden">
            <div className="bg-[#4A7C44] h-full rounded-full" style={{ width: `${Math.round((safeBatches / (totalBatches || 1)) * 100)}%` }} />
          </div>
        </div>

        {/* At Risk */}
        <div className="bg-[#FFF9F0] p-4 rounded-2xl border border-[#F5E6D3] shadow-sm">
          <p className="text-[10px] font-bold text-[#B07A2A] uppercase mb-1">{t('atRiskBatches')}</p>
          <p className="text-3xl font-bold text-[#D97706]">0{warningBatches}</p>
          <p className="mt-2 text-[10px] text-[#D97706] font-bold italic">Check storage unit C-4</p>
        </div>

        {/* Critical */}
        <div className="bg-[#FEF2F2] p-4 rounded-2xl border border-[#FEE2E2] shadow-sm">
          <p className="text-[10px] font-bold text-[#991B1B] uppercase mb-1">{t('criticalBatches')}</p>
          <p className="text-3xl font-bold text-[#DC2626]">0{criticalBatches}</p>
          <p className="mt-2 text-[10px] text-[#991B1B] font-bold">System healthy</p>
        </div>
      </div>

      {/* BATCH SAFETY MONITOR & SHELF-LIFE RISK DETECTION SECTION */}
      <div className="space-y-3">
        {/* Section Header with Quick Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-[#ECFDF5] text-[#2D5A27] border border-[#A7F3D0]">
              <Activity className="w-4 h-4 text-[#4A7C44]" />
            </span>
            <div>
              <h3 className="text-sm font-bold text-[#2D3129]">
                Smart Shelf-Life & Spoilage Risk Detection
              </h3>
              <p className="text-[11px] text-[#7A786E]">
                Explainable risk calculations from real-time and historical cold-chain sensor streams
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsConfigManagerOpen(true)}
              className="px-3 py-1.5 rounded-xl bg-white hover:bg-[#F2F1E9] border border-[#E8E6DA] text-[#2D3129] font-bold text-xs flex items-center gap-1.5 shadow-xs transition"
            >
              <Settings2 className="w-3.5 h-3.5 text-[#4A7C44]" />
              <span>Storage Config Master</span>
            </button>

            <button
              onClick={() => openSimulatorForBatch(activeMonitoredBatch)}
              className="px-3 py-1.5 rounded-xl bg-[#4A7C44] text-white hover:bg-[#2D5A27] font-bold text-xs flex items-center gap-1.5 shadow-xs transition"
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>Simulate What-If</span>
            </button>
          </div>
        </div>

        {/* Batch Selector Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {batches.map((b) => {
            const isSelected = b.batchCode === activeMonitoredBatch.batchCode;
            return (
              <button
                key={b.id}
                onClick={() => {
                  setMonitoredBatchCode(b.batchCode);
                  setSelectedBatch(b);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition flex items-center gap-1.5 ${
                  isSelected
                    ? 'bg-[#2D5A27] text-white shadow-xs'
                    : 'bg-white hover:bg-[#F2F1E9] text-[#7A786E] border border-[#E8E6DA]'
                }`}
              >
                <span>
                  {b.produceName.includes('Tomato') ? '🍅' : b.produceName.includes('Mango') ? '🥭' : b.produceName.includes('Straw') ? '🍓' : '🍎'}
                </span>
                <span>#{b.batchCode} ({b.produceName})</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                  b.status === 'SAFE' ? 'bg-[#ECFDF5] text-[#059669]' : b.status === 'WARNING' ? 'bg-[#FFF9F0] text-[#D97706]' : 'bg-[#FEF2F2] text-[#DC2626]'
                }`}>
                  {b.safetyScore} pts
                </span>
              </button>
            );
          })}
        </div>

        {/* Render Batch Safety Monitor Card */}
        <BatchSafetyMonitorCard
          batch={activeMonitoredBatch}
          onOpenSimulator={(b) => openSimulatorForBatch(b)}
          onOpenTraceability={(b) => {
            setSelectedBatch(b);
            setCurrentScreen('traceability');
          }}
        />
      </div>

      {/* Live Cold Storage Chamber & Solar Resilience Section */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Live Cold Storage Unit */}
        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#E8E6DA] shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-[#ECFDF5] text-[#2D5A27]">
                <Thermometer className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-[#2D3129]">{activeUnit?.name}</h4>
                <p className="text-[10px] text-[#7A786E]">{activeUnit?.location}</p>
              </div>
            </div>
            {getStatusBadge(activeUnit?.status || 'SAFE')}
          </div>

          <div className="grid grid-cols-3 gap-2 my-3 text-center">
            <div className="p-2.5 rounded-xl bg-[#F2F1E9] border border-[#E8E6DA]">
              <p className="text-[10px] font-semibold text-[#7A786E]">Temperature</p>
              <p className="text-base font-bold text-[#2D5A27] mt-0.5">{activeUnit?.currentTemp}°C</p>
              <p className="text-[9px] text-[#7A786E]">Target {activeUnit?.targetTemp}°C</p>
            </div>
            <div className="p-2.5 rounded-xl bg-[#F2F1E9] border border-[#E8E6DA]">
              <p className="text-[10px] font-semibold text-[#7A786E]">Humidity</p>
              <p className="text-base font-bold text-[#4A7C44] mt-0.5">{activeUnit?.currentHumidity}%</p>
              <p className="text-[9px] text-[#7A786E]">Target {activeUnit?.targetHumidity}%</p>
            </div>
            <div className="p-2.5 rounded-xl bg-[#F2F1E9] border border-[#E8E6DA]">
              <p className="text-[10px] font-semibold text-[#7A786E]">Door Seal</p>
              <p className={`text-base font-bold mt-0.5 ${activeUnit?.doorStatus === 'OPEN' ? 'text-[#DC2626] animate-pulse' : 'text-[#2D5A27]'}`}>
                {activeUnit?.doorStatus}
              </p>
              <p className="text-[9px] text-[#7A786E]">Magnetic Lock</p>
            </div>
          </div>

          <button
            onClick={() => setCurrentScreen('storage_monitor')}
            className="w-full py-2.5 rounded-xl text-xs font-bold bg-[#F2F1E9] hover:bg-[#E8E6DA] text-[#2D5A27] border border-[#E8E6DA] transition flex items-center justify-center gap-1.5"
          >
            <span>View All Cold Storage Chambers</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Solar & Power Resilience Card */}
        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#E8E6DA] shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-[#FFF9F0] text-[#B07A2A]">
                <Sun className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-[#2D3129]">Solar Power Resilience</h4>
                <p className="text-[10px] text-[#7A786E]">Automated Smart Inverter Grid</p>
              </div>
            </div>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#FFF9F0] text-[#B07A2A] border border-[#F5E6D3]">
              {activeUnit?.powerSource}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 my-3 text-center">
            <div className="p-2.5 rounded-xl bg-[#F2F1E9] border border-[#E8E6DA]">
              <p className="text-[10px] font-semibold text-[#7A786E]">Solar Output</p>
              <p className="text-base font-bold text-[#D97706] mt-0.5">{(activeUnit?.solarGenerationWatts / 1000).toFixed(1)} kW</p>
              <p className="text-[9px] text-[#7A786E]">Peak Sun</p>
            </div>
            <div className="p-2.5 rounded-xl bg-[#F2F1E9] border border-[#E8E6DA]">
              <p className="text-[10px] font-semibold text-[#7A786E]">Battery Level</p>
              <p className="text-base font-bold text-[#4A7C44] mt-0.5">{activeUnit?.batteryPct}%</p>
              <p className="text-[9px] text-[#7A786E]">LiFePO4</p>
            </div>
            <div className="p-2.5 rounded-xl bg-[#F2F1E9] border border-[#E8E6DA]">
              <p className="text-[10px] font-semibold text-[#7A786E]">Autonomy</p>
              <p className="text-base font-bold text-[#2D5A27] mt-0.5">{activeUnit?.remainingBackupHours}h</p>
              <p className="text-[9px] text-[#7A786E]">Zero Grid Risk</p>
            </div>
          </div>

          <button
            onClick={() => setCurrentScreen('solar_power')}
            className="w-full py-2.5 rounded-xl text-xs font-bold bg-[#F2F1E9] hover:bg-[#E8E6DA] text-[#2D5A27] border border-[#E8E6DA] transition flex items-center justify-center gap-1.5"
          >
            <span>Inspect Power Diagnostics & Graphs</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Data Store Integrity & Self-Healing Flight Recorder Card */}
      <DataIntegrityStatusCard onOpenRecoveryModal={() => setIsDisasterRecoveryOpen(true)} />

      {/* SatyaTrace Truth Guard & Anti-Misinformation Quick Banner */}
      <div className="bg-gradient-to-r from-[#2D5A27] to-[#1E3A1D] rounded-3xl p-4 sm:p-5 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-white/10 flex items-center justify-center border border-white/20">
            <ShieldCheck className="w-5 h-5 text-[#A7F3D0]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-extrabold text-sm sm:text-base">SatyaTrace Truth & Fact-Check Guard</h3>
              <span className="bg-white/20 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">ACTIVE</span>
            </div>
            <p className="text-xs text-white/80 mt-0.5">
              Verify viral WhatsApp forwards, fake crop damage claims, and coordinated reviews with cryptographic IoT telemetry.
            </p>
          </div>
        </div>

        <button
          onClick={() => setCurrentScreen('truth_guard')}
          className="px-4 py-2 rounded-xl bg-white text-[#2D5A27] font-bold text-xs hover:bg-[#F2F1E9] transition shadow-xs flex items-center justify-center gap-1.5 whitespace-nowrap self-start sm:self-center"
        >
          <span>Open Truth Guard</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Quick Action Buttons in Natural Tones */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <button
          onClick={() => setCurrentScreen('scanner')}
          className="p-3 rounded-2xl bg-[#2D5A27] text-white font-bold text-xs shadow-sm hover:bg-[#23461e] transition flex items-center justify-center gap-2"
        >
          <QrCode className="w-4 h-4" />
          <span>Scan Batch QR</span>
        </button>

        <button
          onClick={() => setCurrentScreen('add_batch')}
          className="p-3 rounded-2xl bg-white hover:bg-[#F2F1E9] border border-[#E8E6DA] text-[#2D3129] font-bold text-xs shadow-xs transition flex items-center justify-center gap-2"
        >
          <PlusCircle className="w-4 h-4 text-[#4A7C44]" />
          <span>Add New Batch</span>
        </button>

        <button
          onClick={() => setCurrentScreen('ai_spoilage')}
          className="p-3 rounded-2xl bg-white hover:bg-[#F2F1E9] border border-[#E8E6DA] text-[#2D3129] font-bold text-xs shadow-xs transition flex items-center justify-center gap-2"
        >
          <Sparkles className="w-4 h-4 text-[#E8AF30]" />
          <span>AI Spoilage Engine</span>
        </button>

        <button
          onClick={() => setCurrentScreen('verify')}
          className="p-3 rounded-2xl bg-white hover:bg-[#F2F1E9] border border-[#E8E6DA] text-[#2D3129] font-bold text-xs shadow-xs transition flex items-center justify-center gap-2"
        >
          <ShieldCheck className="w-4 h-4 text-[#4A7C44]" />
          <span>Consumer Portal</span>
        </button>
      </div>

      {/* Active Produce Batches List in Natural Tones */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#E8E6DA] shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E8E6DA]">
          <div>
            <h3 className="text-sm font-bold text-[#2D3129] flex items-center gap-2">
              <span>Active Produce Batches ({filteredBatches.length})</span>
            </h3>
            <p className="text-xs text-[#7A786E]">
              Click any batch to inspect end-to-end journey or generate QR code
            </p>
          </div>

          {/* Status Filters */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            {(['ALL', 'SAFE', 'WARNING', 'CRITICAL'] as const).map((st) => (
              <button
                key={st}
                onClick={() => setFilterStatus(st)}
                className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap transition ${
                  filterStatus === st
                    ? 'bg-[#4A7C44] text-white shadow-xs'
                    : 'bg-[#F2F1E9] text-[#7A786E] hover:text-[#2D3129] border border-[#E8E6DA]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {/* Search bar */}
        <div className="relative my-3">
          <Search className="w-4 h-4 text-[#7A786E] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by Batch #, produce, or farmer..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-[#F2F1E9] border border-[#E8E6DA] text-[#2D3129] placeholder:text-[#7A786E] focus:outline-none focus:border-[#4A7C44] focus:bg-white transition"
          />
        </div>

        {/* Batch Cards */}
        <div className="space-y-2.5">
          {filteredBatches.map((b) => (
            <div
              key={b.id}
              onClick={() => {
                setSelectedBatch(b);
                setCurrentScreen('traceability');
              }}
              className="p-3.5 rounded-xl bg-[#FDFCF8] hover:bg-[#F2F1E9] border border-[#E8E6DA] hover:border-[#4A7C44] cursor-pointer transition flex items-center justify-between gap-3 group shadow-xs"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white border border-[#E8E6DA] flex items-center justify-center text-xl shadow-xs">
                  {b.produceName.includes('Mango') ? '🥭' :
                   b.produceName.includes('Strawberry') ? '🍓' :
                   b.produceName.includes('Tomato') ? '🍅' :
                   b.produceName.includes('Apple') ? '🍎' : '🥬'}
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs text-[#2D3129] group-hover:text-[#2D5A27] transition-colors">
                      #{b.batchCode} • {b.produceName}
                    </span>
                    {getStatusBadge(b.status)}
                  </div>

                  <p className="text-[11px] text-[#7A786E] mt-0.5">
                    {b.quantityKg}kg • Farmer: <span className="text-[#2D3129] font-medium">{b.farmerName}</span> ({b.farmerLocation})
                  </p>

                  <div className="flex items-center gap-2 mt-1 text-[10px] text-[#7A786E]">
                    <span className="text-[#2D5A27] font-semibold">🌡️ {b.currentTemp}°C</span>
                    <span>•</span>
                    <span className="text-[#4A7C44] font-semibold">🛡️ Safety {b.safetyScore}/100</span>
                    <span>•</span>
                    <span className="text-[#2D3129] font-medium">Stage: {b.currentStage}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="hidden sm:block text-right">
                  <span className="text-[10px] text-[#7A786E] block font-semibold">Spoilage Risk</span>
                  <span className="text-xs font-bold text-[#4A7C44]">{b.spoilageRiskScore}% Risk</span>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    openHandoverForBatch(b);
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-[#ECFDF5] text-[#2D5A27] border border-[#A7F3D0] text-[11px] font-bold shadow-xs transition hidden md:flex items-center gap-1"
                >
                  <ShieldCheck className="w-3 h-3 text-[#059669]" />
                  <span>Handover</span>
                </button>
                <div className="w-8 h-8 rounded-lg bg-[#F2F1E9] text-[#7A786E] group-hover:text-[#2D5A27] group-hover:bg-[#E8E6DA] flex items-center justify-center transition">
                  <ChevronRight className="w-4 h-4" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Smart Alerts List in Natural Tones */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#E8E6DA] shadow-sm">
        <div className="flex items-center justify-between pb-2 mb-3 border-b border-[#E8E6DA]">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-[#D97706]" />
            <h4 className="text-xs font-bold text-[#2D3129]">{t('recentAlerts')}</h4>
          </div>
          <button
            onClick={() => setCurrentScreen('alerts')}
            className="text-xs font-bold text-[#4A7C44] hover:text-[#2D5A27]"
          >
            View All ({alerts.length})
          </button>
        </div>

        <div className="space-y-2">
          {alerts.slice(0, 3).map((a) => (
            <div
              key={a.id}
              className={`p-3 rounded-xl border text-xs flex items-start justify-between gap-2 ${
                a.severity === 'CRITICAL'
                  ? 'bg-[#FEF2F2] border-[#FEE2E2] text-[#991B1B]'
                  : a.severity === 'WARNING'
                  ? 'bg-[#FFF9F0] border-[#F5E6D3] text-[#B07A2A]'
                  : 'bg-[#F2F1E9] border-[#E8E6DA] text-[#2D3129]'
              }`}
            >
              <div>
                <p className="font-bold">{a.title}</p>
                <p className="text-[11px] opacity-90 mt-0.5">{a.message}</p>
                {a.actionRequired && (
                  <p className="text-[10px] font-bold mt-1">
                    ⚡ Action: {a.actionRequired}
                  </p>
                )}
              </div>
              <span className="text-[10px] opacity-70 whitespace-nowrap">{a.timestamp}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
