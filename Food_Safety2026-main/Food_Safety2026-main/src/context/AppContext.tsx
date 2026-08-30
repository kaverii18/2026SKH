import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { ProduceBatch, StorageUnit, AlertItem, UserRole, Language, OfflinePendingRecord, BatchStatus, SyncState, StorageSensorReading, ProductConfig, DataIntegrityState } from '../types';
import { INITIAL_BATCHES, INITIAL_STORAGE_UNITS, INITIAL_ALERTS, PRODUCE_PRESETS } from '../data/mockData';
import { translations } from '../data/translations';
import { generateBatchQRCodeDataUrl } from '../utils/qrGenerator';
import { DEFAULT_PRODUCT_CONFIGS, generateSensorHistoryForBatch, getProductConfigForBatch, calculateSmartShelfLifeAndRisk } from '../utils/shelfLifeRiskEngine';
import { DisasterRecoveryEngine, computeStateHash, RecoveryResult } from '../utils/disasterRecoveryEngine';
import { TruthVerificationEngine, RumorFactCheckReport, FakeIncidentForensicsResult, VERIFIED_RUMOR_DATABASE } from '../utils/truthVerificationEngine';

interface AppContextType {
  role: UserRole;
  setRole: (r: UserRole) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
  
  currentScreen: string;
  setCurrentScreen: (screen: string) => void;
  
  batches: ProduceBatch[];
  selectedBatch: ProduceBatch | null;
  setSelectedBatch: (batch: ProduceBatch | null) => void;
  selectBatchByCode: (code: string) => boolean;
  updateBatch: (updatedBatch: ProduceBatch) => void;
  
  // Product Configs
  productConfigs: ProductConfig[];
  updateProductConfigs: (configs: ProductConfig[]) => void;
  
  // Smart Shelf-Life Simulator & Config Modals
  isSimulatorOpen: boolean;
  setIsSimulatorOpen: (open: boolean) => void;
  activeSimulatorBatch: ProduceBatch | null;
  openSimulatorForBatch: (batch?: ProduceBatch) => void;
  isConfigManagerOpen: boolean;
  setIsConfigManagerOpen: (open: boolean) => void;
  
  storageUnits: StorageUnit[];
  selectedStorageUnit: StorageUnit | null;
  setSelectedStorageUnit: (unit: StorageUnit | null) => void;
  
  alerts: AlertItem[];
  unreadAlertsCount: number;
  acknowledgeAlert: (id: string) => void;
  addAlert: (alert: Omit<AlertItem, 'id' | 'timestamp' | 'acknowledged'>) => void;
  executeActionableAlert: (id: string) => void;
  
  addNewBatch: (newBatch: Omit<ProduceBatch, 'id' | 'batchCode' | 'safetyScore' | 'spoilageRiskScore' | 'status' | 'isSynced' | 'createdAt' | 'journey'>) => Promise<ProduceBatch>;
  updateBatchStage: (batchCode: string, newStage: ProduceBatch['currentStage'], checkpointNotes?: string) => void;
  updateBatchOfflineReading: (batchCode: string, temp: number, humidity: number, notes?: string) => void;
  recordHandoverCheckpoint: (batchCode: string, checkpointData: Partial<import('../types').JourneyCheckpoint>, updateBatchStageFlag?: boolean) => void;
  recordSealVerification: (batchCode: string, sealStatus: import('../types').SealStatus, sealNumber?: string, sealPhotoUrl?: string, notes?: string) => void;
  
  // Handover Modal State
  isHandoverModalOpen: boolean;
  setIsHandoverModalOpen: (open: boolean) => void;
  activeHandoverBatch: ProduceBatch | null;
  openHandoverForBatch: (batch?: ProduceBatch) => void;
  
  // AI Spoilage Analysis
  runAIBatchAnalysis: (batchCode: string) => Promise<{ success: boolean; data?: any; error?: string }>;
  isAnalyzingAI: boolean;
  
  // Offline Mode & Sync
  isOffline: boolean;
  setIsOffline: (offline: boolean) => void;
  syncState: SyncState;
  pendingOfflineRecords: OfflinePendingRecord[];
  syncPendingRecords: () => void;
  lastSyncedAt: string | null;
  
  // Disaster Recovery & Anti-Corruption Subsystem
  isDisasterRecoveryOpen: boolean;
  setIsDisasterRecoveryOpen: (open: boolean) => void;
  dataIntegrityStatus: DataIntegrityState;
  latestRecoveryResult: RecoveryResult | null;
  triggerSelfHealing: () => RecoveryResult;
  simulateDisasterScenario: (scenario: 'WIPE_ALL' | 'CORRUPT_SENSORS' | 'IN_FLIGHT_CRASH') => string;

  // SatyaTrace Truth & Anti-Disinformation Subsystem
  isTruthVerificationOpen: boolean;
  setIsTruthVerificationOpen: (open: boolean) => void;
  activeTruthReport: RumorFactCheckReport | null;
  setActiveTruthReport: (rep: RumorFactCheckReport | null) => void;
  runTruthAnalysis: (query: string) => RumorFactCheckReport;
  runSmearForensics: () => FakeIncidentForensicsResult;
  activeSmearForensics: FakeIncidentForensicsResult | null;

  // Live Simulation Controls for Demos
  simulationMode: {
    isPowerOutageSimulated: boolean;
    isTempSpikeSimulated: boolean;
    isDoorOpenSimulated: boolean;
  };
  toggleSimulationPowerOutage: () => void;
  toggleSimulationTempSpike: () => void;
  toggleSimulationDoorOpen: () => void;
  resetAllSimulations: () => void;
  
  // View mode (phone simulator frame vs full responsive view)
  isPhoneFrameView: boolean;
  setIsPhoneFrameView: (val: boolean | ((prev: boolean) => boolean)) => void;
}


const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [role, setRole] = useState<UserRole>('storage_manager');
  const [language, setLanguage] = useState<Language>('en');
  const [currentScreen, setCurrentScreen] = useState<string>('dashboard');
  const [isPhoneFrameView, setIsPhoneFrameView] = useState<boolean>(false);
  
  // Product Configs Master Table
  const [productConfigs, setProductConfigs] = useState<ProductConfig[]>(() => {
    try {
      const saved = localStorage.getItem('farm2fresh_products');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return DEFAULT_PRODUCT_CONFIGS;
  });

  const updateProductConfigs = (configs: ProductConfig[]) => {
    setProductConfigs(configs);
    try {
      localStorage.setItem('farm2fresh_products', JSON.stringify(configs));
    } catch (e) {
      console.error(e);
    }
  };

  // Simulator & Config Modals
  const [isSimulatorOpen, setIsSimulatorOpen] = useState<boolean>(false);
  const [isConfigManagerOpen, setIsConfigManagerOpen] = useState<boolean>(false);
  const [activeSimulatorBatch, setActiveSimulatorBatch] = useState<ProduceBatch | null>(null);

  const openSimulatorForBatch = (batch?: ProduceBatch) => {
    setActiveSimulatorBatch(batch || selectedBatch || batches[0] || null);
    setIsSimulatorOpen(true);
  };

  // Handover & Seal Verification Modal
  const [isHandoverModalOpen, setIsHandoverModalOpen] = useState<boolean>(false);
  const [activeHandoverBatch, setActiveHandoverBatch] = useState<ProduceBatch | null>(null);

  const openHandoverForBatch = (batch?: ProduceBatch) => {
    setActiveHandoverBatch(batch || selectedBatch || batches[0] || null);
    setIsHandoverModalOpen(true);
  };
  
  const [batches, setBatches] = useState<ProduceBatch[]>(() => {
    try {
      const saved = localStorage.getItem('farm2fresh_batches');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return INITIAL_BATCHES;
  });

  const [selectedBatch, setSelectedBatch] = useState<ProduceBatch | null>(batches[0] || null);

  const [storageUnits, setStorageUnits] = useState<StorageUnit[]>(() => {
    try {
      const saved = localStorage.getItem('farm2fresh_units');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return INITIAL_STORAGE_UNITS;
  });

  const [selectedStorageUnit, setSelectedStorageUnit] = useState<StorageUnit | null>(storageUnits[0] || null);

  const [alerts, setAlerts] = useState<AlertItem[]>(() => {
    try {
      const saved = localStorage.getItem('farm2fresh_alerts');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return INITIAL_ALERTS;
  });

  const [isOffline, setIsOffline] = useState<boolean>(() => {
    return !navigator.onLine;
  });

  const [syncState, setSyncState] = useState<SyncState>(() => {
    return !navigator.onLine ? 'OFFLINE_SAVED' : 'ONLINE_SYNCED';
  });

  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(() => {
    try {
      return localStorage.getItem('farm2fresh_last_synced') || new Date().toLocaleTimeString();
    } catch {
      return new Date().toLocaleTimeString();
    }
  });

  const [pendingOfflineRecords, setPendingOfflineRecords] = useState<OfflinePendingRecord[]>(() => {
    try {
      const saved = localStorage.getItem('farm2fresh_pending_records');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return [];
  });

  const [isAnalyzingAI, setIsAnalyzingAI] = useState<boolean>(false);

  // Disaster Recovery & Resilience States
  const [isDisasterRecoveryOpen, setIsDisasterRecoveryOpen] = useState<boolean>(false);
  const [latestRecoveryResult, setLatestRecoveryResult] = useState<RecoveryResult | null>(null);
  const [dataIntegrityStatus, setDataIntegrityStatus] = useState<DataIntegrityState>(() => {
    return {
      isCorrupted: false,
      issues: [],
      lastVerifiedHash: computeStateHash({ batches: INITIAL_BATCHES, storage: INITIAL_STORAGE_UNITS }),
      activeJournalCount: 0,
      lastSnapshotTime: new Date().toLocaleTimeString()
    };
  });

  // SatyaTrace Truth Guard States
  const [isTruthVerificationOpen, setIsTruthVerificationOpen] = useState<boolean>(false);
  const [activeTruthReport, setActiveTruthReport] = useState<RumorFactCheckReport | null>(VERIFIED_RUMOR_DATABASE[0]);
  const [activeSmearForensics, setActiveSmearForensics] = useState<FakeIncidentForensicsResult | null>(null);

  // Periodic integrity check and snapshot saving
  useEffect(() => {
    const check = DisasterRecoveryEngine.checkIntegrity(batches, storageUnits);
    const hash = computeStateHash({ batches, storageUnits });
    
    // Retrieve journal count
    let journalCount = 0;
    try {
      const jRaw = localStorage.getItem('farm2fresh_delta_journal_v2');
      if (jRaw) {
        const jList = JSON.parse(jRaw);
        journalCount = jList.length;
      }
    } catch {}

    setDataIntegrityStatus({
      isCorrupted: check.isCorrupted,
      issues: check.issues,
      lastVerifiedHash: hash,
      activeJournalCount: journalCount,
      lastSnapshotTime: new Date().toLocaleTimeString()
    });

    // Take periodic snapshot if healthy
    if (!check.isCorrupted && batches.length > 0) {
      DisasterRecoveryEngine.saveSnapshot(batches, storageUnits, alerts);
    }
  }, [batches, storageUnits, alerts]);

  // Disaster Recovery Operations
  const triggerSelfHealing = useCallback((): RecoveryResult => {
    const { reconstructedBatches, reconstructedStorage, reconstructedAlerts, recoveryResult } =
      DisasterRecoveryEngine.selfHealAndReconstruct(
        batches,
        storageUnits,
        alerts,
        INITIAL_BATCHES,
        INITIAL_STORAGE_UNITS,
        INITIAL_ALERTS
      );

    setBatches(reconstructedBatches);
    setSelectedBatch(reconstructedBatches[0] || null);
    setStorageUnits(reconstructedStorage);
    setSelectedStorageUnit(reconstructedStorage[0] || null);
    setAlerts(reconstructedAlerts);
    setLatestRecoveryResult(recoveryResult);

    addAlert({
      title: '🛡️ Self-Healing Reconstruct Succeeded',
      message: `Restored ${recoveryResult.restoredBatchesCount} batches and ${recoveryResult.restoredSensorReadingsCount} sensor logs from cryptographic ledger. In-flight transactions reconciled.`,
      severity: 'INFO',
      category: 'POWER'
    });

    return recoveryResult;
  }, [batches, storageUnits, alerts]);

  const simulateDisasterScenario = useCallback((scenario: 'WIPE_ALL' | 'CORRUPT_SENSORS' | 'IN_FLIGHT_CRASH'): string => {
    const message = DisasterRecoveryEngine.simulateDisaster(scenario);

    if (scenario === 'WIPE_ALL') {
      setBatches([]);
      setSelectedBatch(null);
      setStorageUnits([]);
      setSelectedStorageUnit(null);
    } else if (scenario === 'CORRUPT_SENSORS') {
      setBatches((prev) =>
        prev.map((b) => ({
          ...b,
          sensorHistory: undefined,
          safetyScore: 0,
          status: 'CRITICAL'
        }))
      );
    }

    addAlert({
      title: '🚨 Data Disaster Injected (Simulation)',
      message,
      severity: 'CRITICAL',
      category: 'POWER'
    });

    return message;
  }, []);

  // Truth Verification & Smear Forensics Operations
  const runTruthAnalysis = useCallback((query: string): RumorFactCheckReport => {
    const report = TruthVerificationEngine.analyzeClaim(query, batches, storageUnits);
    setActiveTruthReport(report);
    return report;
  }, [batches, storageUnits]);

  const runSmearForensics = useCallback((): FakeIncidentForensicsResult => {
    const simulatedBurst = [
      { id: 'sub_1', reporterIp: '103.21.24.12', batchCode: 'FD1024', farmerOrFpo: 'Sahyadri Farmers Co-op', ratingOrComplaint: 'Rotten grapes and poison smell', timestamp: Date.now() - 300000, hasQrScanSignature: false, hasPhotoEvidence: false },
      { id: 'sub_2', reporterIp: '103.21.24.13', batchCode: 'FD1024', farmerOrFpo: 'Sahyadri Farmers Co-op', ratingOrComplaint: 'Fake organic certificate', timestamp: Date.now() - 240000, hasQrScanSignature: false, hasPhotoEvidence: false },
      { id: 'sub_3', reporterIp: '103.21.24.14', batchCode: 'FD1024', farmerOrFpo: 'Sahyadri Farmers Co-op', ratingOrComplaint: 'Chemical toxicity reported', timestamp: Date.now() - 120000, hasQrScanSignature: false, hasPhotoEvidence: false },
      { id: 'sub_4', reporterIp: '103.21.24.15', batchCode: 'FD1024', farmerOrFpo: 'Sahyadri Farmers Co-op', ratingOrComplaint: 'Beware bad quality avoid', timestamp: Date.now() - 60000, hasQrScanSignature: false, hasPhotoEvidence: false }
    ];

    const result = TruthVerificationEngine.detectCoordinatedSmearAttack(simulatedBurst);
    setActiveSmearForensics(result);
    return result;
  }, []);

  // Auto-listen to window online/offline events
  useEffect(() => {
    const handleOnline = () => {
      setIsOffline(false);
    };
    const handleOffline = () => {
      setIsOffline(true);
      setSyncState('OFFLINE_SAVED');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Update syncState when offline state changes
  useEffect(() => {
    if (isOffline) {
      setSyncState('OFFLINE_SAVED');
    } else {
      if (pendingOfflineRecords.length > 0) {
        // Auto-trigger sync when returning online
        syncPendingRecords();
      } else {
        setSyncState('ONLINE_SYNCED');
      }
    }
  }, [isOffline]);

  // Persist pendingOfflineRecords to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('farm2fresh_pending_records', JSON.stringify(pendingOfflineRecords));
    } catch (e) {
      console.error(e);
    }
  }, [pendingOfflineRecords]);

  const [simulationMode, setSimulationMode] = useState({
    isPowerOutageSimulated: false,
    isTempSpikeSimulated: false,
    isDoorOpenSimulated: false,
  });

  // Translation helper
  const t = (key: string): string => {
    return translations[language]?.[key] || translations['en']?.[key] || key;
  };

  // Generate QR Codes for batches on startup
  useEffect(() => {
    let isMounted = true;
    const enrichQRCodes = async () => {
      let changed = false;
      const updatedBatches = await Promise.all(
        batches.map(async (b) => {
          if (!b.qrCodeUrl) {
            changed = true;
            const url = await generateBatchQRCodeDataUrl(b.batchCode);
            return { ...b, qrCodeUrl: url };
          }
          return b;
        })
      );
      if (changed && isMounted) {
        setBatches(updatedBatches);
      }
    };
    enrichQRCodes();
    return () => { isMounted = false; };
  }, []);

  // Save to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('farm2fresh_batches', JSON.stringify(batches));
    } catch (e) {
      console.error(e);
    }
  }, [batches]);

  useEffect(() => {
    try {
      localStorage.setItem('farm2fresh_units', JSON.stringify(storageUnits));
    } catch (e) {
      console.error(e);
    }
  }, [storageUnits]);

  useEffect(() => {
    try {
      localStorage.setItem('farm2fresh_alerts', JSON.stringify(alerts));
    } catch (e) {
      console.error(e);
    }
  }, [alerts]);

  // Live simulation tick interval (fluctuates temps slightly or applies simulation factors)
  useEffect(() => {
    const timer = setInterval(() => {
      setStorageUnits((prevUnits) =>
        prevUnits.map((u) => {
          let temp = u.currentTemp;
          let humidity = u.currentHumidity;
          let battery = u.batteryPct;
          let solarWatts = u.solarGenerationWatts;
          let powerSource = u.powerSource;
          let doorStatus = u.doorStatus;

          if (simulationMode.isPowerOutageSimulated) {
            powerSource = 'BATTERY';
            solarWatts = 0;
            battery = Math.max(12, battery - 0.2);
            temp = Number((temp + 0.08).toFixed(1));
          } else if (simulationMode.isTempSpikeSimulated) {
            temp = Number((temp + 0.15).toFixed(1));
            humidity = Math.max(40, Number((humidity - 0.2).toFixed(0)));
          } else if (simulationMode.isDoorOpenSimulated) {
            doorStatus = 'OPEN';
            temp = Number((temp + 0.12).toFixed(1));
          } else {
            // Natural slight realistic jitter
            const deltaTemp = (Math.random() * 0.1 - 0.05);
            temp = Number(Math.max(0.5, temp + deltaTemp).toFixed(1));
            // Solar wattage fluctuation
            const solarJitter = Math.floor(Math.random() * 50 - 25);
            solarWatts = Math.max(0, solarWatts + solarJitter);
          }

          const status: BatchStatus =
            temp > u.targetTemp + 3.0 || battery < 18 ? 'CRITICAL' :
            temp > u.targetTemp + 1.2 || battery < 30 ? 'WARNING' : 'SAFE';

          return {
            ...u,
            currentTemp: temp,
            currentHumidity: humidity,
            batteryPct: Number(battery.toFixed(1)),
            solarGenerationWatts: solarWatts,
            powerSource,
            doorStatus,
            status,
          };
        })
      );
    }, 4000);

    return () => clearInterval(timer);
  }, [simulationMode]);

  const selectBatchByCode = (code: string): boolean => {
    const found = batches.find((b) => b.batchCode.toUpperCase() === code.trim().toUpperCase());
    if (found) {
      setSelectedBatch(found);
      return true;
    }
    return false;
  };

  const acknowledgeAlert = (id: string) => {
    setAlerts((prev) =>
      prev.map((a) => (a.id === id ? { ...a, acknowledged: true } : a))
    );
  };

  const addAlert = (alertData: Omit<AlertItem, 'id' | 'timestamp' | 'acknowledged'>) => {
    const newAlert: AlertItem = {
      ...alertData,
      id: `alert-${Date.now()}`,
      timestamp: 'Just now',
      acknowledged: false,
    };
    setAlerts((prev) => [newAlert, ...prev]);
  };

  const addNewBatch = async (
    batchData: Omit<ProduceBatch, 'id' | 'batchCode' | 'safetyScore' | 'spoilageRiskScore' | 'status' | 'isSynced' | 'createdAt' | 'journey'>
  ): Promise<ProduceBatch> => {
    const codeNumber = 1024 + batches.length;
    const batchCode = `FD${codeNumber}`;
    const qrCodeUrl = await generateBatchQRCodeDataUrl(batchCode);
    const now = new Date().toISOString();

    const initialCheckpoint = {
      id: `j-${batchCode}-1`,
      stage: 'Farm' as const,
      title: `${batchData.produceName} Harvest & Barcoding`,
      location: batchData.farmerLocation || 'Local Farm Cluster',
      coordinates: batchData.farmCoordinates || { lat: 18.5204, lng: 73.8567 },
      timestamp: new Date().toLocaleString(),
      handledBy: batchData.farmerName,
      organization: batchData.farmerFPO || 'Local Farmers Producer Org',
      temperatureRecorded: batchData.currentTemp,
      humidityRecorded: batchData.currentHumidity,
      status: 'COMPLETED' as const,
      verifiedHash: `0x${Math.random().toString(16).substring(2, 18)}`,
      notes: `Freshly harvested ${batchData.quantityKg}kg of ${batchData.produceName} (${batchData.variety}). Tagged with QR ${batchCode}.`
    };

    const newBatch: ProduceBatch = {
      ...batchData,
      id: `batch-${Date.now()}`,
      batchCode,
      safetyScore: 95,
      spoilageRiskScore: 5,
      status: 'SAFE',
      estimatedRemainingShelfLifeDays: 12,
      primaryRiskFactor: 'Fresh batch initialized. Stored in solar cold room.',
      aiRecommendations: [
        `Ensure fast pre-cooling to target ${batchData.targetMinTemp}°C - ${batchData.targetMaxTemp}°C range.`,
        'Keep QR code label visible on dispatch crates.'
      ],
      aiAnalyzedAt: now,
      powerStatus: 'SOLAR_RUNNING',
      solarBatteryPct: 90,
      remainingBackupHours: 10,
      doorOpenIncidents: 0,
      transitDurationHours: 0,
      currentStage: 'Farm',
      qrCodeUrl,
      isSynced: !isOffline,
      createdAt: now,
      journey: [initialCheckpoint]
    };

    if (isOffline) {
      const offlineRecord: OfflinePendingRecord = {
        id: `pending-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        type: 'NEW_BATCH',
        title: `New Batch #${batchCode} (${newBatch.produceName})`,
        summary: `${newBatch.quantityKg}kg by ${newBatch.farmerName} • Safe temp ${newBatch.targetMinTemp}°C-${newBatch.targetMaxTemp}°C`,
        data: newBatch,
        batchCode: newBatch.batchCode,
        storageUnitId: newBatch.storageUnitId,
        timestamp: new Date().toLocaleTimeString(),
        status: 'PENDING'
      };
      setPendingOfflineRecords((prev) => [offlineRecord, ...prev]);
    }

    setBatches((prev) => [newBatch, ...prev]);
    setSelectedBatch(newBatch);

    // Delta journal record for instant zero-loss crash recovery
    DisasterRecoveryEngine.recordDelta('BATCH_CREATE', newBatch);

    addAlert({
      title: isOffline ? `Offline Batch #${batchCode} Saved Locally` : `New Batch #${batchCode} Registered`,
      message: `${newBatch.produceName} (${newBatch.quantityKg}kg) registered by ${newBatch.farmerName}. ${isOffline ? 'Queued for Cloud sync.' : 'QR Code generated.'}`,
      severity: 'INFO',
      category: 'TRANSPORT',
      batchCode: newBatch.batchCode
    });

    return newBatch;
  };

  const updateBatchStage = (
    batchCode: string,
    newStage: ProduceBatch['currentStage'],
    checkpointNotes?: string
  ) => {
    const timestampStr = new Date().toLocaleString();
    const coordinates = { lat: 18.5204 + (Math.random() * 0.05 - 0.025), lng: 73.8567 + (Math.random() * 0.05 - 0.025) };

    if (isOffline) {
      const offlineRecord: OfflinePendingRecord = {
        id: `pending-stage-${Date.now()}-${batchCode}`,
        type: 'CHECKPOINT_UPDATE',
        title: `Stage Updated: Batch #${batchCode} → ${newStage}`,
        summary: checkpointNotes || `Transitioned to ${newStage} with verified cold-chain`,
        data: { batchCode, newStage, checkpointNotes, timestampStr, coordinates },
        batchCode,
        timestamp: new Date().toLocaleTimeString(),
        status: 'PENDING'
      };
      setPendingOfflineRecords((prev) => [offlineRecord, ...prev]);
    }

    setBatches((prev) =>
      prev.map((b) => {
        if (b.batchCode === batchCode) {
          const newCheckpoint = {
            id: `j-${batchCode}-${b.journey.length + 1}`,
            stage: newStage,
            title: `Transfer to ${newStage}`,
            location: b.storageUnitName,
            coordinates,
            timestamp: timestampStr,
            handledBy: role === 'transporter' ? 'Reefer Logistics Team' : role === 'storage_manager' ? 'Cold Room Operator' : 'Authorized Handler',
            organization: 'Farm2Fresh Certified Network',
            temperatureRecorded: b.currentTemp,
            humidityRecorded: b.currentHumidity,
            status: 'COMPLETED' as const,
            verifiedHash: `0x${Math.random().toString(16).substring(2, 18)}`,
            notes: checkpointNotes || `Batch transitioned to ${newStage} checkpoint with cold-chain verified.`
          };

          return {
            ...b,
            currentStage: newStage,
            isSynced: !isOffline,
            journey: [...b.journey, newCheckpoint]
          };
        }
        return b;
      })
    );
  };

  const updateBatchOfflineReading = (
    batchCode: string,
    temp: number,
    humidity: number,
    notes?: string
  ) => {
    const timestampStr = new Date().toLocaleTimeString();

    // Offline local calculation for safetyScore and spoilageRiskScore
    const target = batches.find((b) => b.batchCode === batchCode);
    let newSafetyScore = target ? target.safetyScore : 90;
    let newSpoilageRisk = target ? target.spoilageRiskScore : 10;
    let newStatus: BatchStatus = 'SAFE';

    if (target) {
      let deviation = 0;
      if (temp > target.targetMaxTemp) deviation = temp - target.targetMaxTemp;
      else if (temp < target.targetMinTemp) deviation = target.targetMinTemp - temp;

      newSpoilageRisk = Math.min(95, Math.max(5, Math.round(deviation * 12 + target.doorOpenIncidents * 5)));
      newSafetyScore = Math.max(10, 100 - newSpoilageRisk);
      newStatus = newSafetyScore >= 80 ? 'SAFE' : newSafetyScore >= 50 ? 'WARNING' : 'CRITICAL';
    }

    if (isOffline) {
      const offlineRecord: OfflinePendingRecord = {
        id: `pending-reading-${Date.now()}-${batchCode}`,
        type: 'STORAGE_READING',
        title: `Telemetry Reading: #${batchCode}`,
        summary: `Temp: ${temp}°C, Humidity: ${humidity}%, Score: ${newSafetyScore}/100`,
        data: { batchCode, temp, humidity, notes, newSafetyScore, newSpoilageRisk, newStatus },
        batchCode,
        timestamp: timestampStr,
        status: 'PENDING'
      };
      setPendingOfflineRecords((prev) => [offlineRecord, ...prev]);
    }

    setBatches((prev) =>
      prev.map((b) => {
        if (b.batchCode === batchCode) {
          return {
            ...b,
            currentTemp: temp,
            currentHumidity: humidity,
            safetyScore: newSafetyScore,
            spoilageRiskScore: newSpoilageRisk,
            status: newStatus,
            isSynced: !isOffline,
          };
        }
        return b;
      })
    );
  };

  const recordHandoverCheckpoint = (
    batchCode: string,
    checkpointData: Partial<import('../types').JourneyCheckpoint>,
    updateBatchStageFlag: boolean = true
  ) => {
    const timestampStr = checkpointData.timestamp || new Date().toLocaleString();
    const newCheckpoint: import('../types').JourneyCheckpoint = {
      id: `chk-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      stage: checkpointData.stage || 'Storage',
      title: checkpointData.title || `${checkpointData.stage || 'Custody'} Checkpoint Transfer`,
      location: checkpointData.location || 'Cold-Chain Node',
      coordinates: checkpointData.coordinates || { lat: 18.5204, lng: 73.8567 },
      timestamp: timestampStr,
      handledBy: checkpointData.handledBy || 'Operations Lead',
      handlerRole: checkpointData.handlerRole || role,
      organization: checkpointData.organization || 'Farm2Fresh Regional Trust Network',
      temperatureRecorded: checkpointData.temperatureRecorded ?? 12.0,
      humidityRecorded: checkpointData.humidityRecorded ?? 85,
      status: 'COMPLETED',
      verifiedHash: checkpointData.verifiedHash || `0x${Math.random().toString(16).substring(2, 12)}`,
      sealStatus: checkpointData.sealStatus || 'SEAL_INTACT',
      sealNumber: checkpointData.sealNumber || `SL-${Math.floor(1000 + Math.random() * 9000)}-IN`,
      sealPhotoUrl: checkpointData.sealPhotoUrl,
      producePhotoUrl: checkpointData.producePhotoUrl,
      proofOfLocationVerified: true,
      proofOfConditionVerified: (checkpointData.temperatureRecorded ?? 12) <= 15,
      gpsAccuracyMeters: checkpointData.gpsAccuracyMeters || 3.5,
      offlineLogged: isOffline,
      notes: checkpointData.notes
    };

    if (isOffline) {
      const offlineRecord: OfflinePendingRecord = {
        id: `pending-handover-${Date.now()}-${batchCode}`,
        type: 'HANDOVER_CONFIRM',
        title: `Handover Transfer: #${batchCode}`,
        summary: `Stage: ${newCheckpoint.stage} • Seal: ${newCheckpoint.sealStatus} • Temp: ${newCheckpoint.temperatureRecorded}°C`,
        data: { batchCode, checkpoint: newCheckpoint, updateBatchStageFlag },
        batchCode,
        timestamp: timestampStr,
        status: 'PENDING'
      };
      setPendingOfflineRecords((prev) => [offlineRecord, ...prev]);
    }

    setBatches((prev) =>
      prev.map((b) => {
        if (b.batchCode === batchCode) {
          const updatedJourney = [...b.journey, newCheckpoint];
          const updatedStage = updateBatchStageFlag && newCheckpoint.stage ? newCheckpoint.stage : b.currentStage;
          const updated = {
            ...b,
            currentStage: updatedStage,
            currentTemp: newCheckpoint.temperatureRecorded,
            currentHumidity: newCheckpoint.humidityRecorded,
            journey: updatedJourney,
            isSynced: !isOffline
          };
          // Record delta journal
          DisasterRecoveryEngine.recordDelta('HANDOVER_SIGN', { batchCode, checkpoint: newCheckpoint });
          return updated;
        }
        return b;
      })
    );

    if (selectedBatch && selectedBatch.batchCode === batchCode) {
      setSelectedBatch((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          currentStage: updateBatchStageFlag && newCheckpoint.stage ? newCheckpoint.stage : prev.currentStage,
          currentTemp: newCheckpoint.temperatureRecorded,
          currentHumidity: newCheckpoint.humidityRecorded,
          journey: [...prev.journey, newCheckpoint],
          isSynced: !isOffline
        };
      });
    }

    addAlert({
      title: `Handover Logged: #${batchCode}`,
      message: `Successfully transferred custody to ${newCheckpoint.handledBy} (${newCheckpoint.stage}). Seal intact: ${newCheckpoint.sealStatus === 'SEAL_INTACT' ? 'YES' : 'FLAGGED'}.`,
      severity: newCheckpoint.sealStatus === 'SEAL_INTACT' ? 'INFO' : 'WARNING',
      category: 'TRANSPORT',
      batchCode: batchCode
    });
  };

  const recordSealVerification = (
    batchCode: string,
    sealStatus: import('../types').SealStatus,
    sealNumber?: string,
    sealPhotoUrl?: string,
    notes?: string
  ) => {
    const target = batches.find((b) => b.batchCode === batchCode);
    if (!target) return;

    recordHandoverCheckpoint(batchCode, {
      stage: target.currentStage,
      title: `Seal & Tamper Audit (${sealStatus.replace('_', ' ')})`,
      location: target.storageUnitName || 'Verified Facility',
      coordinates: target.farmCoordinates || { lat: 18.5204, lng: 73.8567 },
      timestamp: new Date().toLocaleString(),
      handledBy: `Inspector Verified`,
      handlerRole: 'regulator',
      organization: 'FSSAI Regional Cold-Chain Audit Hub',
      temperatureRecorded: target.currentTemp,
      humidityRecorded: target.currentHumidity,
      sealStatus: sealStatus,
      sealNumber: sealNumber || `SL-AUDIT-${Math.floor(1000 + Math.random() * 9000)}`,
      sealPhotoUrl: sealPhotoUrl,
      notes: notes || `Field seal condition verified as ${sealStatus}`
    }, false);
  };

  const executeActionableAlert = (alertId: string) => {
    const targetAlert = alerts.find((a) => a.id === alertId);
    if (!targetAlert) return;

    // Apply remediation according to category
    if (targetAlert.category === 'TEMPERATURE' || targetAlert.category === 'SPOILAGE') {
      // Re-calibrate storage units to safe target
      setStorageUnits((prev) =>
        prev.map((unit) => {
          if (!targetAlert.storageUnitId || unit.id === targetAlert.storageUnitId) {
            return {
              ...unit,
              currentTemp: unit.targetTemp,
              currentHumidity: unit.targetHumidity,
              status: 'SAFE'
            };
          }
          return unit;
        })
      );

      // Re-calibrate affected batch
      if (targetAlert.batchCode) {
        setBatches((prev) =>
          prev.map((b) => {
            if (b.batchCode === targetAlert.batchCode) {
              const idealTemp = (b.targetMinTemp + b.targetMaxTemp) / 2;
              return {
                ...b,
                currentTemp: idealTemp,
                safetyScore: Math.min(100, b.safetyScore + 15),
                status: 'SAFE'
              };
            }
            return b;
          })
        );
      }
    } else if (targetAlert.category === 'DOOR') {
      setStorageUnits((prev) =>
        prev.map((unit) => ({ ...unit, doorStatus: 'CLOSED' }))
      );
    } else if (targetAlert.category === 'POWER' || targetAlert.category === 'BATTERY') {
      setStorageUnits((prev) =>
        prev.map((unit) => ({
          ...unit,
          powerSource: 'SOLAR',
          solarGenerationWatts: Math.max(3200, unit.solarGenerationWatts),
          batteryPct: Math.min(100, unit.batteryPct + 20),
          status: 'SAFE'
        }))
      );
    }

    // Acknowledge the alert
    acknowledgeAlert(alertId);

    // Notify user of execution
    addAlert({
      title: `Action Executed: ${targetAlert.title}`,
      message: `Recommended field intervention completed. Operating parameters restored to compliant range.`,
      severity: 'INFO',
      category: targetAlert.category
    });
  };

  const runAIBatchAnalysis = async (batchCode: string) => {
    const target = batches.find((b) => b.batchCode === batchCode);
    if (!target) return { success: false, error: 'Batch not found' };

    setIsAnalyzingAI(true);
    try {
      const payload = {
        produceName: target.produceName,
        variety: target.variety,
        currentTemp: target.currentTemp,
        currentHumidity: target.currentHumidity,
        targetMinTemp: target.targetMinTemp,
        targetMaxTemp: target.targetMaxTemp,
        storageDurationHours: Math.max(8, Math.round((Date.now() - new Date(target.createdAt).getTime()) / (1000 * 60 * 60))),
        powerStatus: target.powerStatus,
        solarBatteryPct: target.solarBatteryPct,
        doorOpenIncidents: target.doorOpenIncidents,
        transitDurationHours: target.transitDurationHours
      };

      const res = await fetch('/api/ai-risk-predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const resData = await res.json();
      if (resData.success && resData.data) {
        const result = resData.data;
        setBatches((prev) =>
          prev.map((b) => {
            if (b.batchCode === batchCode) {
              return {
                ...b,
                safetyScore: result.safetyScore ?? b.safetyScore,
                spoilageRiskScore: result.spoilageRiskScore ?? b.spoilageRiskScore,
                status: result.status ?? b.status,
                estimatedRemainingShelfLifeDays: result.estimatedRemainingShelfLifeDays ?? b.estimatedRemainingShelfLifeDays,
                primaryRiskFactor: result.primaryRiskFactor || b.primaryRiskFactor,
                aiRecommendations: result.actionRecommendations || b.aiRecommendations,
                aiAnalyzedAt: new Date().toISOString()
              };
            }
            return b;
          })
        );
        return { success: true, data: result };
      } else {
        throw new Error(resData.error || 'Failed to analyze with AI');
      }
    } catch (err: any) {
      console.warn('Using client-side fallback AI estimation', err);
      // Fallback calculation
      let deviation = 0;
      if (target.currentTemp > target.targetMaxTemp) deviation = target.currentTemp - target.targetMaxTemp;
      else if (target.currentTemp < target.targetMinTemp) deviation = target.targetMinTemp - target.currentTemp;
      
      const risk = Math.min(92, Math.max(4, Math.round(deviation * 12 + target.doorOpenIncidents * 6)));
      const safetyScore = Math.max(10, 100 - risk);
      const status: BatchStatus = safetyScore >= 80 ? 'SAFE' : safetyScore >= 50 ? 'WARNING' : 'CRITICAL';

      const fallbackResult = {
        safetyScore,
        spoilageRiskScore: risk,
        status,
        estimatedRemainingShelfLifeDays: status === 'SAFE' ? 10 : 3,
        primaryRiskFactor: deviation > 0 ? `Thermal delta +${deviation.toFixed(1)}°C` : 'Optimal storage atmosphere maintained',
        actionRecommendations: [
          'Verify cold airflow distribution across pallet stacks',
          'Continue solar-assisted cold preservation'
        ]
      };

      setBatches((prev) =>
        prev.map((b) =>
          b.batchCode === batchCode
            ? { ...b, ...fallbackResult, aiAnalyzedAt: new Date().toISOString() }
            : b
        )
      );
      return { success: true, data: fallbackResult };
    } finally {
      setIsAnalyzingAI(false);
    }
  };

  const syncPendingRecords = async () => {
    if (pendingOfflineRecords.length === 0) {
      setSyncState('ONLINE_SYNCED');
      setIsOffline(false);
      return;
    }

    setSyncState('SYNCING');

    try {
      // Simulate network request upload / server verification with slight natural delay
      await new Promise((resolve) => setTimeout(resolve, 800));

      // Merge and deduplicate records
      setBatches((prev) => {
        const batchMap = new Map<string, ProduceBatch>();
        // First add existing
        prev.forEach((b) => batchMap.set(b.batchCode, { ...b, isSynced: true }));

        // Merge pending new batches and updates
        pendingOfflineRecords.forEach((record) => {
          if (record.type === 'NEW_BATCH' && record.data) {
            const batch: ProduceBatch = record.data;
            if (!batchMap.has(batch.batchCode)) {
              batchMap.set(batch.batchCode, { ...batch, isSynced: true });
            }
          } else if (record.type === 'CHECKPOINT_UPDATE' && record.data) {
            const { batchCode, newStage, checkpointNotes } = record.data;
            const existing = batchMap.get(batchCode);
            if (existing) {
              const alreadyHasStage = existing.journey.some(
                (j) => j.stage === newStage && j.notes === checkpointNotes
              );
              if (!alreadyHasStage) {
                const newCheckpoint = {
                  id: `j-${batchCode}-${existing.journey.length + 1}`,
                  stage: newStage,
                  title: `Transfer to ${newStage}`,
                  location: existing.storageUnitName,
                  coordinates: record.data.coordinates || { lat: 18.5204, lng: 73.8567 },
                  timestamp: record.data.timestampStr || new Date().toLocaleString(),
                  handledBy: 'Synced Field Operator',
                  organization: 'Farm2Fresh Certified Network',
                  temperatureRecorded: existing.currentTemp,
                  humidityRecorded: existing.currentHumidity,
                  status: 'COMPLETED' as const,
                  verifiedHash: `0x${Math.random().toString(16).substring(2, 18)}`,
                  notes: checkpointNotes || `Batch transitioned to ${newStage} checkpoint with cold-chain verified.`
                };
                batchMap.set(batchCode, {
                  ...existing,
                  currentStage: newStage,
                  isSynced: true,
                  journey: [...existing.journey, newCheckpoint]
                });
              }
            }
          } else if (record.type === 'STORAGE_READING' && record.data) {
            const { batchCode, temp, humidity, newSafetyScore, newSpoilageRisk, newStatus } = record.data;
            const existing = batchMap.get(batchCode);
            if (existing) {
              batchMap.set(batchCode, {
                ...existing,
                currentTemp: temp,
                currentHumidity: humidity,
                safetyScore: newSafetyScore ?? existing.safetyScore,
                spoilageRiskScore: newSpoilageRisk ?? existing.spoilageRiskScore,
                status: newStatus ?? existing.status,
                isSynced: true
              });
            }
          }
        });

        return Array.from(batchMap.values());
      });

      const syncedCount = pendingOfflineRecords.length;
      setPendingOfflineRecords([]);
      setIsOffline(false);
      const syncTime = new Date().toLocaleTimeString();
      setLastSyncedAt(syncTime);
      try {
        localStorage.setItem('farm2fresh_last_synced', syncTime);
      } catch (e) {
        console.error(e);
      }

      setSyncState('SYNC_COMPLETE');

      addAlert({
        title: '✅ Offline Sync Succeeded',
        message: `Successfully synchronized ${syncedCount} offline cold-chain record${syncedCount === 1 ? '' : 's'} with Cloud Ledger. Deduplicated 0 collisions.`,
        severity: 'INFO',
        category: 'POWER'
      });

      // After 3 seconds, transition from SYNC_COMPLETE to ONLINE_SYNCED
      setTimeout(() => {
        setSyncState('ONLINE_SYNCED');
      }, 3000);
    } catch (err) {
      console.error('Failed to sync records', err);
      setSyncState('OFFLINE_SAVED');
    }
  };

  // Simulation controls
  const toggleSimulationPowerOutage = () => {
    setSimulationMode((prev) => {
      const next = !prev.isPowerOutageSimulated;
      if (next) {
        addAlert({
          title: '🚨 CRITICAL: Main Power Grid Interrupted',
          message: 'Automatic failover triggered: Micro-Solar Inverter switched to LiFePO4 Battery Bank. Backup: 8.5 hours remaining.',
          severity: 'CRITICAL',
          category: 'POWER',
          actionRequired: 'Monitor battery state of charge. Ensure solar panels are clear of dust.'
        });
      }
      return { ...prev, isPowerOutageSimulated: next };
    });
  };

  const toggleSimulationTempSpike = () => {
    setSimulationMode((prev) => {
      const next = !prev.isTempSpikeSimulated;
      if (next) {
        addAlert({
          title: '⚠️ Temperature Breach Alert',
          message: 'Cold Room #1 temperature climbed to 16.8°C (+4.8°C above threshold). High Spoilage Risk triggered.',
          severity: 'WARNING',
          category: 'TEMPERATURE',
          actionRequired: 'Inspect refrigerant compressor suction valve immediately.'
        });
      }
      return { ...prev, isTempSpikeSimulated: next };
    });
  };

  const toggleSimulationDoorOpen = () => {
    setSimulationMode((prev) => {
      const next = !prev.isDoorOpenSimulated;
      if (next) {
        addAlert({
          title: '⚠️ Storage Door Left Open > 3 Minutes',
          message: 'Thermal seal broken on Chamber B. Cold air loss detected.',
          severity: 'WARNING',
          category: 'DOOR',
          actionRequired: 'Close chamber insulated sliding door.'
        });
      }
      return { ...prev, isDoorOpenSimulated: next };
    });
  };

  const resetAllSimulations = () => {
    setSimulationMode({
      isPowerOutageSimulated: false,
      isTempSpikeSimulated: false,
      isDoorOpenSimulated: false,
    });
    setStorageUnits(INITIAL_STORAGE_UNITS);
    addAlert({
      title: 'Systems Restored to Normal',
      message: 'All thermal parameters and power sources calibrated to nominal safe setpoints.',
      severity: 'INFO',
      category: 'POWER'
    });
  };

  const updateBatch = (updatedBatch: ProduceBatch) => {
    setBatches((prev) =>
      prev.map((b) => (b.batchCode === updatedBatch.batchCode ? updatedBatch : b))
    );
    if (selectedBatch && selectedBatch.batchCode === updatedBatch.batchCode) {
      setSelectedBatch(updatedBatch);
    }
  };

  const unreadAlertsCount = alerts.filter((a) => !a.acknowledged).length;

  return (
    <AppContext.Provider
      value={{
        role,
        setRole,
        language,
        setLanguage,
        t,
        currentScreen,
        setCurrentScreen,
        batches,
        selectedBatch,
        setSelectedBatch,
        selectBatchByCode,
        updateBatch,
        productConfigs,
        updateProductConfigs,
        isSimulatorOpen,
        setIsSimulatorOpen,
        activeSimulatorBatch,
        openSimulatorForBatch,
        isConfigManagerOpen,
        setIsConfigManagerOpen,
        storageUnits,
        selectedStorageUnit,
        setSelectedStorageUnit,
        alerts,
        unreadAlertsCount,
        acknowledgeAlert,
        addAlert,
        executeActionableAlert,
        addNewBatch,
        updateBatchStage,
        updateBatchOfflineReading,
        recordHandoverCheckpoint,
        recordSealVerification,
        isHandoverModalOpen,
        setIsHandoverModalOpen,
        activeHandoverBatch,
        openHandoverForBatch,
        runAIBatchAnalysis,
        isAnalyzingAI,
        isOffline,
        setIsOffline,
        syncState,
        pendingOfflineRecords,
        syncPendingRecords,
        lastSyncedAt,
        simulationMode,
        toggleSimulationPowerOutage,
        toggleSimulationTempSpike,
        toggleSimulationDoorOpen,
        resetAllSimulations,
        isPhoneFrameView,
        setIsPhoneFrameView,
        isDisasterRecoveryOpen,
        setIsDisasterRecoveryOpen,
        dataIntegrityStatus,
        latestRecoveryResult,
        triggerSelfHealing,
        simulateDisasterScenario,
        isTruthVerificationOpen,
        setIsTruthVerificationOpen,
        activeTruthReport,
        setActiveTruthReport,
        runTruthAnalysis,
        runSmearForensics,
        activeSmearForensics,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
