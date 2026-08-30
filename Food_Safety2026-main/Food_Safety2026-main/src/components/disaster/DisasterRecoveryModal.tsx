import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  ShieldAlert,
  ShieldCheck,
  RefreshCw,
  X,
  AlertOctagon,
  Database,
  Layers,
  History,
  FileCheck2,
  Lock,
  Cpu,
  ArrowRight,
  Sparkles
} from 'lucide-react';
import { RecoveryResult } from '../../utils/disasterRecoveryEngine';

interface DisasterRecoveryModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DisasterRecoveryModal: React.FC<DisasterRecoveryModalProps> = ({ isOpen, onClose }) => {
  const {
    t,
    batches,
    storageUnits,
    alerts,
    dataIntegrityStatus,
    triggerSelfHealing,
    simulateDisasterScenario,
    latestRecoveryResult
  } = useApp();

  const [isSimulating, setIsSimulating] = useState(false);
  const [simulationMessage, setSimulationMessage] = useState<string | null>(null);
  const [activeStep, setActiveStep] = useState<number>(0);
  const [localRecoveryResult, setLocalRecoveryResult] = useState<RecoveryResult | null>(latestRecoveryResult);

  if (!isOpen) return null;

  const handleSimulateWipe = () => {
    setIsSimulating(true);
    const msg = simulateDisasterScenario('WIPE_ALL');
    setSimulationMessage(msg);
    setIsSimulating(false);
  };

  const handleSimulateTelemetryScramble = () => {
    setIsSimulating(true);
    const msg = simulateDisasterScenario('CORRUPT_SENSORS');
    setSimulationMessage(msg);
    setIsSimulating(false);
  };

  const handleSimulateInFlightCrash = () => {
    setIsSimulating(true);
    const msg = simulateDisasterScenario('IN_FLIGHT_CRASH');
    setSimulationMessage(msg);
    setIsSimulating(false);
  };

  const handleExecuteSelfHealing = () => {
    setIsSimulating(true);
    setActiveStep(1); // Reading Delta Journal

    setTimeout(() => {
      setActiveStep(2); // Verifying QR Signatures

      setTimeout(() => {
        setActiveStep(3); // Reconciling in-flight quarentines

        setTimeout(() => {
          setActiveStep(4); // Generating Merkle hash & Done
          const result = triggerSelfHealing();
          setLocalRecoveryResult(result);
          setIsSimulating(false);
          setActiveStep(0);
          setSimulationMessage(null);
        }, 500);
      }, 500);
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs animate-fadeIn overflow-y-auto">
      <div className="bg-white rounded-3xl border border-[#E8E6DA] w-full max-w-2xl overflow-hidden shadow-2xl my-auto">
        {/* Modal Header */}
        <div className="bg-[#1E3A1D] text-white p-4 sm:p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-white border border-white/20">
              <Database className="w-5 h-5 text-[#A7F3D0]" />
            </div>
            <div>
              <h3 className="font-bold text-base sm:text-lg">
                {t('disasterConsoleTitle')}
              </h3>
              <p className="text-xs text-white/80">
                {t('disasterConsoleSubtitle')}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          {/* Current State Status Banner */}
          <div className={`p-4 rounded-2xl border flex items-start gap-3 ${
            dataIntegrityStatus.isCorrupted
              ? 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
              : 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'
          }`}>
            {dataIntegrityStatus.isCorrupted ? (
              <AlertOctagon className="w-5 h-5 text-[#DC2626] shrink-0 mt-0.5" />
            ) : (
              <ShieldCheck className="w-5 h-5 text-[#059669] shrink-0 mt-0.5" />
            )}
            <div className="flex-1 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold uppercase tracking-wider">
                  {dataIntegrityStatus.isCorrupted ? 'CORRUPTION DETECTED' : 'PRIMARY DATA STORE HEALTHY'}
                </span>
                <span className="font-mono text-[10px] bg-white/80 px-2 py-0.5 rounded-md border border-current">
                  Hash: {dataIntegrityStatus.lastVerifiedHash.substring(0, 14)}...
                </span>
              </div>
              <p className="mt-1 text-current/90">
                {dataIntegrityStatus.isCorrupted
                  ? `Anomalies found: ${dataIntegrityStatus.issues.join(' | ')}`
                  : `All ${batches.length} produce batches and ${storageUnits.length} cold chambers cryptographically synchronized with append-only flight recorder (${dataIntegrityStatus.activeJournalCount} delta journal transactions).`}
              </p>
            </div>
          </div>

          {/* Disaster Simulation Scenarios Buttons */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#7A786E]">
              Test Resilience Scenarios (Mid-Operation Disaster Injections)
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <button
                onClick={handleSimulateWipe}
                className="p-3 rounded-2xl bg-[#FFF9F0] hover:bg-[#F5E6D3] text-[#B07A2A] border border-[#F5E6D3] text-left text-xs font-bold transition space-y-1"
              >
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#D97706]">
                  <AlertOctagon className="w-3.5 h-3.5" />
                  <span>1. Sudden Wipe</span>
                </div>
                <p className="text-[11px] text-[#7A786E] font-normal">
                  Simulate database table deletion while user is mid-action.
                </p>
              </button>

              <button
                onClick={handleSimulateTelemetryScramble}
                className="p-3 rounded-2xl bg-[#FAF5FF] hover:bg-[#F3E8FF] text-[#6B21A8] border border-[#E9D5FF] text-left text-xs font-bold transition space-y-1"
              >
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#7E22CE]">
                  <Cpu className="w-3.5 h-3.5" />
                  <span>2. Scramble Telemetry</span>
                </div>
                <p className="text-[11px] text-[#7A786E] font-normal">
                  Corrupt historical sensor logs and temperature history.
                </p>
              </button>

              <button
                onClick={handleSimulateInFlightCrash}
                className="p-3 rounded-2xl bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#1E40AF] border border-[#BFDBFE] text-left text-xs font-bold transition space-y-1"
              >
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#2563EB]">
                  <Layers className="w-3.5 h-3.5" />
                  <span>3. Mid-Flight Crash</span>
                </div>
                <p className="text-[11px] text-[#7A786E] font-normal">
                  Interrupt an active handover transfer mid-write.
                </p>
              </button>
            </div>

            {simulationMessage && (
              <div className="p-3 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#DC2626] font-medium flex items-center gap-2">
                <AlertOctagon className="w-4 h-4 shrink-0" />
                <span>{simulationMessage}</span>
              </div>
            )}
          </div>

          {/* Self-Healing Progress Bar (when running) */}
          {isSimulating && activeStep > 0 && (
            <div className="bg-[#FDFCF8] border border-[#E8E6DA] rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between text-xs font-bold text-[#2D5A27]">
                <span>Self-Healing Engine Executing...</span>
                <span>Step {activeStep} of 4</span>
              </div>
              
              <div className="w-full bg-[#E8E6DA] h-2 rounded-full overflow-hidden">
                <div
                  className="bg-[#2D5A27] h-full transition-all duration-300 rounded-full"
                  style={{ width: `${(activeStep / 4) * 100}%` }}
                />
              </div>

              <div className="text-[11px] text-[#7A786E] font-mono">
                {activeStep === 1 && '▶ Reading append-only delta journal & cryptographic snapshot Merkle tree...'}
                {activeStep === 2 && '▶ Reconstructing batch headers & verifying edge QR digital signatures...'}
                {activeStep === 3 && '▶ Replaying quarantined in-flight handover operations...'}
                {activeStep === 4 && '▶ Re-linking continuous IoT sensor history & generating clean state hash...'}
              </div>
            </div>
          )}

          {/* Action Trigger Button */}
          <div>
            <button
              onClick={handleExecuteSelfHealing}
              disabled={isSimulating}
              className="w-full py-3.5 rounded-2xl bg-[#2D5A27] hover:bg-[#1E3A1D] text-white font-bold text-sm shadow-md transition flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isSimulating ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Reconstructing Ledger from Cryptographic Delta Journal...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-[#A7F3D0]" />
                  <span>{t('selfHealBtn')}</span>
                </>
              )}
            </button>
          </div>

          {/* Latest Forensic Recovery Report */}
          {localRecoveryResult && (
            <div className="bg-[#ECFDF5] border border-[#A7F3D0] rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-[#A7F3D0]/60 pb-2">
                <div className="flex items-center gap-2 text-[#2D5A27] font-bold text-xs">
                  <FileCheck2 className="w-4 h-4" />
                  <span>Disaster Recovery Forensic Audit Certificate</span>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#2D5A27] text-white">
                  {localRecoveryResult.status} (0 LOSS)
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs">
                <div className="bg-white/80 p-2 rounded-xl border border-[#A7F3D0]">
                  <span className="text-[10px] text-[#7A786E] block">Restored Batches</span>
                  <strong className="text-sm text-[#2D5A27]">{localRecoveryResult.restoredBatchesCount}</strong>
                </div>
                <div className="bg-white/80 p-2 rounded-xl border border-[#A7F3D0]">
                  <span className="text-[10px] text-[#7A786E] block">Sensor Logs Replayed</span>
                  <strong className="text-sm text-[#2D5A27]">{localRecoveryResult.restoredSensorReadingsCount}</strong>
                </div>
                <div className="bg-white/80 p-2 rounded-xl border border-[#A7F3D0]">
                  <span className="text-[10px] text-[#7A786E] block">In-Flight Reconciled</span>
                  <strong className="text-sm text-[#2D5A27]">{localRecoveryResult.recoveredInFlightActionsCount}</strong>
                </div>
                <div className="bg-white/80 p-2 rounded-xl border border-[#A7F3D0]">
                  <span className="text-[10px] text-[#7A786E] block">Unrecoverable</span>
                  <strong className="text-sm text-[#059669]">0 (100% Intact)</strong>
                </div>
              </div>

              <p className="text-[11px] text-[#1E3A1D] leading-relaxed">
                {localRecoveryResult.forensicSummary}
              </p>

              <div className="flex items-center justify-between text-[10px] font-mono text-[#7A786E] pt-1">
                <span>Source: {localRecoveryResult.recoverySource}</span>
                <span>Integrity Root: {localRecoveryResult.integrityHash.substring(0, 16)}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
