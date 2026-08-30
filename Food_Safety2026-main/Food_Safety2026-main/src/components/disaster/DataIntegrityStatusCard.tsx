import React from 'react';
import { useApp } from '../../context/AppContext';
import { ShieldCheck, AlertTriangle, Database, RefreshCw, Cpu, Activity } from 'lucide-react';

interface DataIntegrityStatusCardProps {
  onOpenRecoveryModal?: () => void;
}

export const DataIntegrityStatusCard: React.FC<DataIntegrityStatusCardProps> = ({ onOpenRecoveryModal }) => {
  const { dataIntegrityStatus, t, batches, storageUnits } = useApp();

  return (
    <div className="bg-white rounded-3xl border border-[#E8E6DA] p-4 sm:p-5 shadow-xs transition hover:border-[#4A7C44]">
      <div className="flex items-center justify-between border-b border-[#E8E6DA] pb-3 mb-3">
        <div className="flex items-center gap-2.5">
          <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-white ${
            dataIntegrityStatus.isCorrupted ? 'bg-[#DC2626]' : 'bg-[#2D5A27]'
          }`}>
            <Database className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-xs sm:text-sm text-[#2D3129]">
              {t('dataIntegrityStatus')}
            </h3>
            <p className="text-[11px] text-[#7A786E]">
              Anti-Fragile Cryptographic Flight Recorder
            </p>
          </div>
        </div>

        <button
          onClick={onOpenRecoveryModal}
          className="text-xs font-bold px-3 py-1.5 rounded-xl bg-[#F2F1E9] hover:bg-[#E8E6DA] text-[#2D3129] border border-[#E8E6DA] transition flex items-center gap-1.5"
        >
          <Cpu className="w-3.5 h-3.5 text-[#4A7C44]" />
          <span>Disaster Console</span>
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs mb-3">
        <div className="bg-[#FDFCF8] p-2.5 rounded-xl border border-[#E8E6DA]">
          <span className="text-[10px] text-[#7A786E] block">Health Status</span>
          <span className={`font-bold inline-flex items-center gap-1 ${
            dataIntegrityStatus.isCorrupted ? 'text-[#DC2626]' : 'text-[#059669]'
          }`}>
            {dataIntegrityStatus.isCorrupted ? <AlertTriangle className="w-3 h-3" /> : <ShieldCheck className="w-3 h-3" />}
            {dataIntegrityStatus.isCorrupted ? 'Degraded' : '100% Verified'}
          </span>
        </div>

        <div className="bg-[#FDFCF8] p-2.5 rounded-xl border border-[#E8E6DA]">
          <span className="text-[10px] text-[#7A786E] block">Delta Journal</span>
          <span className="font-bold text-[#2D3129]">
            {dataIntegrityStatus.activeJournalCount} events
          </span>
        </div>

        <div className="bg-[#FDFCF8] p-2.5 rounded-xl border border-[#E8E6DA]">
          <span className="text-[10px] text-[#7A786E] block">Protected Batches</span>
          <span className="font-bold text-[#2D3129]">
            {batches.length} batches
          </span>
        </div>

        <div className="bg-[#FDFCF8] p-2.5 rounded-xl border border-[#E8E6DA]">
          <span className="text-[10px] text-[#7A786E] block">State Merkle Root</span>
          <span className="font-mono text-[10px] text-[#7A786E] truncate block">
            {dataIntegrityStatus.lastVerifiedHash.substring(0, 10)}...
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between text-[11px] text-[#7A786E] bg-[#F2F1E9]/50 px-3 py-2 rounded-xl">
        <span>In-Flight operations auto-reconciled with zero-loss rollback.</span>
        <button
          onClick={onOpenRecoveryModal}
          className="text-[#2D5A27] font-bold hover:underline"
        >
          Run Recovery Simulation →
        </button>
      </div>
    </div>
  );
};
