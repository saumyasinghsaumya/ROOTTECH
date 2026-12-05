export type LanguageCode = 'en' | 'hi' | 'bho' | 'mai' | 'mag' | 'anp';

export type SoilType =
  | 'Alluvial (Gangetic Loam)'
  | 'Clay Loam (Kewal)'
  | 'Sandy Loam (Balsundari)'
  | 'Silty Loam (Tal)'
  | 'Red & Yellow Soil';

export type IrrigationMethod =
  | 'Tube Well / Borewell'
  | 'Canal Irrigation'
  | 'Drip Irrigation'
  | 'Sprinkler'
  | 'Diesel Pump'
  | 'Rainfed';

export type WaterSource =
  | 'Groundwater Borewell'
  | 'Government Canal'
  | 'River / Tributary'
  | 'Farm Pond / Ahar-Pyne'
  | 'Monsoon Rainfall';

export type SeasonType = 'Kharif' | 'Rabi' | 'Zaid';

export type CropStage =
  | 'Germination / Emergence'
  | 'Seedling / Establishment'
  | 'Vegetative / Tillering'
  | 'Flowering / Heading'
  | 'Grain Filling / Pod Development'
  | 'Maturation / Pre-Harvest';

export interface FarmerProfile {
  id: string;
  name: string;
  phone?: string;
  district: string;
  block: string;
  village: string;
  language: LanguageCode;
  isDemo?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Farm {
  id: string;
  farmerId: string;
  name: string;
  district: string;
  block: string;
  village: string;
  lat: number;
  lon: number;
  sizeAcres: number;
  soilType: SoilType;
  irrigationMethod: IrrigationMethod;
  waterSource: WaterSource;
  soilMoisturePct?: number | null;
  soilMoistureUpdatedAt?: string | null;
  isDemo?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CropRecord {
  id: string;
  farmId: string;
  farmerId: string;
  cropName: string;
  variety?: string;
  sowingDate: string;
  season: SeasonType;
  growthStage: CropStage;
  notes?: string;
  status: 'active' | 'harvested';
  isDemo?: boolean;
  createdAt: string;
  updatedAt: string;
}

export type TaskImportance = 'critical' | 'recommended' | 'routine';
export type TaskCategory =
  | 'irrigation'
  | 'fertilizer'
  | 'weed_management'
  | 'pest_prevention'
  | 'soil_care'
  | 'harvest';

export interface CropCareTask {
  id: string;
  cropId: string;
  farmId: string;
  farmerId: string;
  title: string;
  category: TaskCategory;
  dueDate: string;
  recommendedTiming: string;
  importance: TaskImportance;
  explanation: string;
  precautions: string;
  completed: boolean;
  completedAt?: string | null;
  farmerNotes?: string;
  sourceType: 'agronomy_baseline' | 'ai_generated' | 'farmer_custom';
  updatedAt: string;
}

export interface IrrigationLog {
  id: string;
  farmId: string;
  cropId?: string;
  farmerId: string;
  actionType: 'irrigated' | 'postponed_rain' | 'moisture_check';
  waterDepthMm?: number | null;
  durationHours?: number | null;
  soilMoistureInput?: number | null;
  notes?: string;
  loggedAt: string;
}

export interface IrrigationRecommendation {
  id: string;
  farmId: string;
  cropId: string;
  farmerId: string;
  decision: 'irrigate_soon' | 'postpone' | 'monitor' | 'insufficient_data';
  headline: string;
  reasoning: string;
  suggestedNextWindow?: string;
  reviewWindowHours: number;
  waterManagementTips: string[];
  missingInformation?: string[];
  dataTransparency: {
    farmerProvided: string[];
    liveWeatherData: string[];
    calculatedEstimates: string[];
    aiAdvisoryNote: string;
  };
  source: 'openrouter_ai' | 'offline_estimate';
  modelUsed?: string;
  createdAt: string;
}

export interface CropHealthStructuredReport {
  imageClarityOk: boolean;
  clarityNote?: string;
  cropIdentification: string;
  visibleSymptoms: string[];
  possibleDiseases: string[];
  possiblePests: string[];
  nutrientDeficiencies: string[];
  alternativeExplanations: string[];
  confidenceAssessment: 'low' | 'moderate' | 'high';
  confidenceReason: string;
  summary: string;
  nextSteps: string[];
  preventiveMeasures: string[];
  whenToConsultExpert: string;
}

export interface CropHealthReport {
  id: string;
  cropId: string;
  farmId: string;
  farmerId: string;
  cropName: string;
  imageDataUrl: string;
  observations: string;
  status: 'analyzed' | 'queued_offline' | 'failed';
  errorMessage?: string;
  report?: CropHealthStructuredReport;
  modelUsed?: string;
  createdAt: string;
}

export interface AssistantMessage {
  id: string;
  farmerId: string;
  farmId?: string;
  cropId?: string;
  role: 'user' | 'assistant';
  content: string;
  language: LanguageCode;
  status: 'sent' | 'queued_offline' | 'failed';
  contextLabel?: string;
  modelUsed?: string;
  createdAt: string;
}

export interface FarmNote {
  id: string;
  farmId: string;
  cropId?: string;
  farmerId: string;
  title: string;
  body: string;
  createdAt: string;
}

export interface ActivityHistoryItem {
  id: string;
  farmerId: string;
  farmId?: string;
  cropId?: string;
  eventType:
    | 'irrigation'
    | 'crop_care'
    | 'health_checkup'
    | 'ai_recommendation'
    | 'farmer_note'
    | 'crop_update';
  summary: string;
  details?: string;
  createdAt: string;
}

export interface DailyWeatherForecast {
  date: string;
  tempMaxC: number;
  tempMinC: number;
  precipitationMm: number;
  precipitationProbPct: number;
  weatherCode: number;
  et0Mm?: number;
}

export interface WeatherData {
  lat: number;
  lon: number;
  locationLabel: string;
  current: {
    temperatureC: number;
    humidityPct: number;
    precipitationMm: number;
    windSpeedKmh: number;
    weatherCode: number;
    isDay: boolean;
  };
  past3DaysRainMm: number;
  next48hRainMm: number;
  next48hRainProbPct: number;
  daily: DailyWeatherForecast[];
  fetchedAt: string;
  source: 'open-meteo';
  fromCache?: boolean;
}

export type SyncOpType =
  | 'upsert_farmer'
  | 'upsert_farm'
  | 'delete_farm'
  | 'upsert_crop'
  | 'delete_crop'
  | 'upsert_care_task'
  | 'add_irrigation_log'
  | 'add_note'
  | 'save_health_report'
  | 'save_assistant_message'
  | 'add_history';

export interface PendingOperation {
  id: string;
  type: SyncOpType;
  payload: unknown;
  createdAt: string;
  retryCount: number;
  lastError?: string;
}

export interface QueuedAIRequest {
  id: string;
  kind: 'crop_health' | 'assistant' | 'irrigation_ai' | 'crop_care_ai';
  payload: Record<string, unknown>;
  createdAt: string;
  status: 'queued' | 'processing' | 'failed';
  lastError?: string;
}

export interface AppPreferences {
  language: LanguageCode;
  browserNotificationsEnabled: boolean;
  demoModeActive: boolean;
  lastSyncedAt?: string | null;
}

export type SyncState = 'online' | 'offline' | 'syncing' | 'pending' | 'failed';
