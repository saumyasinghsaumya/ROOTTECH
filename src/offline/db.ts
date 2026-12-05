import {openDB, type DBSchema, type IDBPDatabase} from 'idb';
import type {
  ActivityHistoryItem,
  AppPreferences,
  AssistantMessage,
  CropCareTask,
  CropHealthReport,
  CropRecord,
  Farm,
  FarmerProfile,
  FarmNote,
  IrrigationLog,
  IrrigationRecommendation,
  PendingOperation,
  QueuedAIRequest,
  WeatherData,
} from '../types/agri.ts';

interface RootTechDBSchema extends DBSchema {
  kv: {
    key: string;
    value: unknown;
  };
  farms: {
    key: string;
    value: Farm;
  };
  crops: {
    key: string;
    value: CropRecord;
  };
  careTasks: {
    key: string;
    value: CropCareTask;
  };
  irrigationLogs: {
    key: string;
    value: IrrigationLog;
  };
  recommendations: {
    key: string;
    value: IrrigationRecommendation;
  };
  healthReports: {
    key: string;
    value: CropHealthReport;
  };
  assistantMessages: {
    key: string;
    value: AssistantMessage;
  };
  notes: {
    key: string;
    value: FarmNote;
  };
  history: {
    key: string;
    value: ActivityHistoryItem;
  };
  weatherCache: {
    key: string;
    value: WeatherData;
  };
  pendingOps: {
    key: string;
    value: PendingOperation;
  };
  queuedAI: {
    key: string;
    value: QueuedAIRequest;
  };
}

const DB_NAME = 'roottech-offline-db';
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase<RootTechDBSchema>> | null = null;

export function getOfflineDB() {
  if (!dbPromise) {
    dbPromise = openDB<RootTechDBSchema>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('kv')) db.createObjectStore('kv');
        if (!db.objectStoreNames.contains('farms')) db.createObjectStore('farms', {keyPath: 'id'});
        if (!db.objectStoreNames.contains('crops')) db.createObjectStore('crops', {keyPath: 'id'});
        if (!db.objectStoreNames.contains('careTasks')) db.createObjectStore('careTasks', {keyPath: 'id'});
        if (!db.objectStoreNames.contains('irrigationLogs'))
          db.createObjectStore('irrigationLogs', {keyPath: 'id'});
        if (!db.objectStoreNames.contains('recommendations'))
          db.createObjectStore('recommendations', {keyPath: 'id'});
        if (!db.objectStoreNames.contains('healthReports'))
          db.createObjectStore('healthReports', {keyPath: 'id'});
        if (!db.objectStoreNames.contains('assistantMessages'))
          db.createObjectStore('assistantMessages', {keyPath: 'id'});
        if (!db.objectStoreNames.contains('notes')) db.createObjectStore('notes', {keyPath: 'id'});
        if (!db.objectStoreNames.contains('history')) db.createObjectStore('history', {keyPath: 'id'});
        if (!db.objectStoreNames.contains('weatherCache')) db.createObjectStore('weatherCache');
        if (!db.objectStoreNames.contains('pendingOps'))
          db.createObjectStore('pendingOps', {keyPath: 'id'});
        if (!db.objectStoreNames.contains('queuedAI'))
          db.createObjectStore('queuedAI', {keyPath: 'id'});
      },
    });
  }
  return dbPromise;
}

export async function loadAllLocalState() {
  const db = await getOfflineDB();
  const [
    farmer,
    preferences,
    activeFarmId,
    activeCropId,
    farms,
    crops,
    careTasks,
    irrigationLogs,
    recommendations,
    healthReports,
    assistantMessages,
    notes,
    history,
    pendingOps,
    queuedAI,
  ] = await Promise.all([
    db.get('kv', 'farmer') as Promise<FarmerProfile | undefined>,
    db.get('kv', 'preferences') as Promise<AppPreferences | undefined>,
    db.get('kv', 'activeFarmId') as Promise<string | undefined>,
    db.get('kv', 'activeCropId') as Promise<string | undefined>,
    db.getAll('farms'),
    db.getAll('crops'),
    db.getAll('careTasks'),
    db.getAll('irrigationLogs'),
    db.getAll('recommendations'),
    db.getAll('healthReports'),
    db.getAll('assistantMessages'),
    db.getAll('notes'),
    db.getAll('history'),
    db.getAll('pendingOps'),
    db.getAll('queuedAI'),
  ]);

  return {
    farmer: farmer || null,
    preferences: preferences || {
      language: 'en' as const,
      browserNotificationsEnabled: false,
      demoModeActive: false,
      lastSyncedAt: null,
    },
    activeFarmId: activeFarmId || farms[0]?.id || null,
    activeCropId: activeCropId || crops[0]?.id || null,
    farms: farms.sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    crops: crops.sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    careTasks: careTasks.sort((a, b) => a.dueDate.localeCompare(b.dueDate)),
    irrigationLogs: irrigationLogs.sort((a, b) => b.loggedAt.localeCompare(a.loggedAt)),
    recommendations: recommendations.sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    healthReports: healthReports.sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    assistantMessages: assistantMessages.sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
    notes: notes.sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    history: history.sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    pendingOps: pendingOps.sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
    queuedAI: queuedAI.sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
  };
}

export async function clearFarmerLocalStores() {
  const db = await getOfflineDB();
  const stores = [
    'farms',
    'crops',
    'careTasks',
    'irrigationLogs',
    'recommendations',
    'healthReports',
    'assistantMessages',
    'notes',
    'history',
    'pendingOps',
    'queuedAI',
  ] as const;
  await Promise.all(stores.map((s) => db.clear(s)));
}
