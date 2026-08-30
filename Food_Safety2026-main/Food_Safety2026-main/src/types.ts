export type UserRole = 'farmer' | 'storage_manager' | 'transporter' | 'regulator' | 'consumer';

export type Language = 'en' | 'hi' | 'mr';

export type BatchStatus = 'SAFE' | 'WARNING' | 'CRITICAL';

export type PowerSource = 'SOLAR' | 'BATTERY' | 'GRID' | 'OFFLINE_BACKUP';

export interface ProductConfig {
  id: string;
  product_name: string;
  name?: string;
  category: 'Fruit' | 'Vegetable' | 'Dairy' | 'Flower';
  min_temperature: number;
  max_temperature: number;
  minTemp?: number;
  maxTemp?: number;
  ideal_humidity_min: number;
  ideal_humidity_max: number;
  minHumidity?: number;
  maxHumidity?: number;
  max_storage_days: number;
  shelfLifeDays?: number;
  default_shelf_life_days: number;
  icon: string;
  respiration_rate?: 'Low' | 'Medium' | 'High';
  respirationRate?: 'Low' | 'Medium' | 'High';
}

export type ProduceTypeConfig = ProductConfig;

export interface BatchSensorReading {
  id: string;
  batch_id: string;
  temperature: number;
  humidity: number;
  recorded_at: string;
  is_excursion?: boolean;
  excursion_delta?: number;
  notes?: string;
}

export interface BatchSmartRiskAnalysis {
  safetyScore: number; // 0-100
  spoilageRiskScore: number; // 0-100%
  estimatedRemainingShelfLifeDays: number;
  normalShelfLifeDays: number;
  consumedShelfLifeDays: number;
  consumedShelfLifePct: number;
  temperatureCompliancePct: number;
  excursionCount: number;
  totalUnsafeDurationHours: number;
  longestExcursionHours: number;
  storageDurationDays: number;
  storageDurationHours: number;
  storageConditionStatus: 'SAFE' | 'CAUTION' | 'HIGH_RISK';
  riskLevel: 'GREEN' | 'YELLOW' | 'RED';
  riskTitle: string;
  riskReasons: string[];
  recommendedAction: string;
  farmerRecommendation: string;
  disclaimer: string;
}

export type SealStatus = 'SEAL_INTACT' | 'SUSPICIOUS' | 'TAMPER_DETECTED' | 'NOT_APPLICABLE';

export interface JourneyCheckpoint {
  id: string;
  stage: 'Farm' | 'Collection' | 'Storage' | 'Transport' | 'Distributor' | 'Retailer' | 'Consumer';
  title: string;
  location: string;
  coordinates: { lat: number; lng: number };
  timestamp: string;
  handledBy: string;
  handlerRole?: UserRole;
  organization: string;
  temperatureRecorded: number;
  humidityRecorded: number;
  status: 'COMPLETED' | 'IN_TRANSIT' | 'SCHEDULED';
  verifiedHash: string;
  notes?: string;
  
  // Field-evidence and Digital Seal
  sealStatus?: SealStatus;
  sealNumber?: string;
  sealPhotoUrl?: string;
  producePhotoUrl?: string;
  proofOfLocationVerified?: boolean;
  proofOfConditionVerified?: boolean;
  gpsAccuracyMeters?: number;
  offlineLogged?: boolean;
}

export interface HandoverRecord {
  id: string;
  batchCode: string;
  fromStage: 'Farm' | 'Collection' | 'Storage' | 'Transport' | 'Distributor' | 'Retailer';
  toStage: 'Collection' | 'Storage' | 'Transport' | 'Distributor' | 'Retailer' | 'Consumer';
  fromHandler: string;
  toHandler: string;
  fromRole: UserRole;
  toRole: UserRole;
  locationName: string;
  coordinates?: { lat: number; lng: number };
  temperature: number;
  humidity: number;
  sealStatus: SealStatus;
  sealNumber?: string;
  sealPhotoUrl?: string;
  producePhotoUrl?: string;
  notes?: string;
  timestamp: string;
  offlineLogged: boolean;
  isSynced: boolean;
}

export interface ProduceBatch {
  id: string;
  batchCode: string; // e.g. "FD1024"
  productId?: string;
  produceName: string;
  variety: string;
  category: 'Fruit' | 'Vegetable' | 'Dairy' | 'Flower';
  farmerName: string;
  farmerFPO: string;
  farmerLocation: string;
  farmCoordinates: { lat: number; lng: number };
  harvestDate: string;
  storageStartTime?: string;
  expectedExpiry?: string;
  quantityKg: number;
  
  // Storage & Cold Chain
  targetMinTemp: number;
  targetMaxTemp: number;
  targetMinHumidity: number;
  targetMaxHumidity: number;
  currentTemp: number;
  currentHumidity: number;
  storageUnitId: string;
  storageUnitName: string;
  
  // Historical Sensor Readings for this Batch
  sensorHistory?: BatchSensorReading[];
  smartRiskAnalysis?: BatchSmartRiskAnalysis;
  
  // AI Metrics
  safetyScore: number; // 0-100
  spoilageRiskScore: number; // 0-100%
  status: BatchStatus;
  estimatedRemainingShelfLifeDays: number;
  primaryRiskFactor?: string;
  aiRecommendations?: string[];
  aiAnalyzedAt?: string;

  // Resilience & Transit
  powerStatus: 'GRID_STABLE' | 'SOLAR_RUNNING' | 'BATTERY_BACKUP' | 'POWER_OUTAGE';
  solarBatteryPct: number;
  remainingBackupHours: number;
  doorOpenIncidents: number;
  transitDurationHours: number;

  // Digital Traceability
  currentStage: 'Farm' | 'Collection' | 'Storage' | 'Transport' | 'Distributor' | 'Retailer' | 'Consumer';
  qrCodeUrl?: string;
  journey: JourneyCheckpoint[];
  isSynced: boolean;
  createdAt: string;
}

export interface StorageUnit {
  id: string;
  name: string;
  type: 'Micro-Solar Cold Room' | 'Solar Reefer Truck' | 'Central Hub Cold Storage' | 'Packhouse Pre-Cooler';
  location: string;
  capacityMetricTons: number;
  currentLoadKg: number;
  currentTemp: number;
  targetTemp: number;
  currentHumidity: number;
  targetHumidity: number;
  powerSource: PowerSource;
  solarGenerationWatts: number;
  batteryPct: number;
  batteryHealthPct: number;
  remainingBackupHours: number;
  doorStatus: 'CLOSED' | 'OPEN';
  coolingCompressor: 'ACTIVE' | 'IDLE' | 'DEFROST';
  status: BatchStatus;
  tempHistory: { time: string; temp: number; humidity: number; solarWatts: number }[];
}

export interface AlertItem {
  id: string;
  title: string;
  message: string;
  severity: 'CRITICAL' | 'WARNING' | 'INFO';
  category: 'TEMPERATURE' | 'HUMIDITY' | 'POWER' | 'BATTERY' | 'DOOR' | 'SPOILAGE' | 'TRANSPORT';
  timestamp: string;
  batchCode?: string;
  storageUnitId?: string;
  acknowledged: boolean;
  actionRequired?: string;
}

export type SyncState = 'ONLINE_SYNCED' | 'OFFLINE_SAVED' | 'SYNCING' | 'SYNC_COMPLETE';

export interface StorageSensorReading {
  id: string;
  storageUnitId: string;
  storageUnitName: string;
  temperature: number;
  humidity: number;
  solarWatts: number;
  batteryPct: number;
  powerSource: PowerSource;
  doorStatus: 'CLOSED' | 'OPEN';
  timestamp: string;
  isSynced: boolean;
}

export interface OfflinePendingRecord {
  id: string;
  type: 'NEW_BATCH' | 'TEMP_LOG' | 'CHECKPOINT_UPDATE' | 'STORAGE_READING' | 'BATCH_UPDATE' | 'HANDOVER_CONFIRM' | 'SEAL_AUDIT';
  title: string;
  summary: string;
  data: any;
  timestamp: string;
  batchCode?: string;
  storageUnitId?: string;
  status: 'PENDING' | 'SYNCING' | 'SYNCED' | 'FAILED';
  retryCount?: number;
}

// Disaster Recovery & Cryptographic Resilience
export interface DataIntegrityState {
  isCorrupted: boolean;
  issues: string[];
  lastVerifiedHash: string;
  activeJournalCount: number;
  lastSnapshotTime?: string;
}

// Truth & Anti-Misinformation Engine
export type ClaimCategory = 
  | 'GOVERNMENT_SCHEME' 
  | 'BATCH_CONTAMINATION' 
  | 'CROP_TREATMENT' 
  | 'WATER_AIR_QUALITY' 
  | 'COORDINATED_SMEAR' 
  | 'ORGANIC_CERTIFICATION';

export type VerificationVerdict = 
  | 'VERIFIED_TRUE' 
  | 'DEBUNKED_FALSE_RUMOR' 
  | 'COORDINATED_SMEAR_ATTACK' 
  | 'MISLEADING_PARTIAL' 
  | 'UNDER_INVESTIGATION';

