import React, {createContext, useCallback, useContext, useEffect, useMemo, useRef, useState} from 'react';
import {
  createDemoDataset,
  generateBaselineTasksForCrop,
  getDistrictCoordinates,
} from '../data/biharData.ts';
import {TRANSLATIONS, type UIStrings} from '../i18n/translations.ts';
import {clearFarmerLocalStores, getOfflineDB, loadAllLocalState} from '../offline/db.ts';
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
  LanguageCode,
  PendingOperation,
  QueuedAIRequest,
  SyncOpType,
  SyncState,
  WeatherData,
} from '../types/agri.ts';
import {buildOfflineIrrigationEstimate} from '../utils/offlineIrrigation.ts';

interface AIStatusInfo {
  openrouterConfigured: boolean;
  geminiFallbackConfigured: boolean;
  activeProvider: string;
  textModel?: string;
  visionModel?: string;
}

interface RootTechContextValue {
  ready: boolean;
  isOnline: boolean;
  syncState: SyncState;
  lastSyncError: string | null;
  aiStatus: AIStatusInfo | null;
  farmer: FarmerProfile | null;
  preferences: AppPreferences;
  t: UIStrings;
  farms: Farm[];
  crops: CropRecord[];
  activeFarm: Farm | null;
  activeCrop: CropRecord | null;
  careTasks: CropCareTask[];
  irrigationLogs: IrrigationLog[];
  recommendations: IrrigationRecommendation[];
  healthReports: CropHealthReport[];
  assistantMessages: AssistantMessage[];
  notes: FarmNote[];
  history: ActivityHistoryItem[];
  pendingOps: PendingOperation[];
  queuedAI: QueuedAIRequest[];
  weather: WeatherData | null;
  weatherLoading: boolean;
  weatherError: string | null;

  setLanguage: (lang: LanguageCode) => Promise<void>;
  setActiveFarmId: (id: string) => Promise<void>;
  setActiveCropId: (id: string) => Promise<void>;
  activateDemoMode: () => Promise<void>;
  exitDemoMode: () => Promise<void>;
  registerAccount: (input: {
    identifier: string;
    password: string;
    farmer: Omit<FarmerProfile, 'id' | 'createdAt' | 'updatedAt'>;
    farm: Omit<Farm, 'id' | 'farmerId' | 'createdAt' | 'updatedAt'>;
    crop?: Omit<CropRecord, 'id' | 'farmId' | 'farmerId' | 'createdAt' | 'updatedAt'>;
  }) => Promise<{ok: boolean; error?: string}>;
  loginAccount: (identifier: string, password: string) => Promise<{ok: boolean; error?: string}>;
  logoutAccount: () => Promise<void>;
  completeOnboarding: (input: {
    farmer: Omit<FarmerProfile, 'id' | 'createdAt' | 'updatedAt'>;
    farm: Omit<Farm, 'id' | 'farmerId' | 'createdAt' | 'updatedAt'>;
    crop?: Omit<CropRecord, 'id' | 'farmId' | 'farmerId' | 'createdAt' | 'updatedAt'>;
  }) => Promise<void>;
  updateFarmerProfile: (patch: Partial<FarmerProfile>) => Promise<void>;
  saveFarm: (farm: Omit<Farm, 'id' | 'farmerId' | 'createdAt' | 'updatedAt'> & {id?: string}) => Promise<Farm>;
  removeFarm: (farmId: string) => Promise<void>;
  saveCrop: (crop: Omit<CropRecord, 'id' | 'farmerId' | 'createdAt' | 'updatedAt'> & {id?: string}) => Promise<CropRecord>;
  removeCrop: (cropId: string) => Promise<void>;
  toggleTaskComplete: (taskId: string, notes?: string) => Promise<void>;
  addCustomTask: (task: Omit<CropCareTask, 'id' | 'farmerId' | 'updatedAt' | 'sourceType'>) => Promise<void>;
  updateTaskSchedule: (taskId: string, dueDate: string, farmerNotes?: string) => Promise<void>;
  logIrrigationActivity: (
    input: Omit<IrrigationLog, 'id' | 'farmerId' | 'loggedAt'> & {loggedAt?: string}
  ) => Promise<void>;
  saveFarmNote: (input: {farmId: string; cropId?: string; title: string; body: string}) => Promise<void>;
  refreshWeather: (force?: boolean) => Promise<WeatherData | null>;
  requestIrrigationAdvice: () => Promise<{ok: boolean; error?: string; rec?: IrrigationRecommendation}>;
  generateAICarePlan: (farm: Farm, crop: CropRecord) => Promise<{ok: boolean; error?: string}>;
  submitCropHealthCheckup: (input: {
    crop: CropRecord;
    farm: Farm;
    imageDataUrl: string;
    observations: string;
  }) => Promise<{ok: boolean; queued?: boolean; error?: string; report?: CropHealthReport}>;
  sendAssistantQuestion: (question: string) => Promise<{ok: boolean; queued?: boolean; error?: string}>;
  syncNow: () => Promise<void>;
  toggleBrowserNotifications: () => Promise<boolean>;
}

const RootTechContext = createContext<RootTechContextValue | null>(null);

export const RootTechProvider: React.FC<{children: React.ReactNode}> = ({children}) => {
  const [ready, setReady] = useState(false);
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [syncState, setSyncState] = useState<SyncState>(
    typeof navigator !== 'undefined' && !navigator.onLine ? 'offline' : 'online'
  );
  const [lastSyncError, setLastSyncError] = useState<string | null>(null);
  const [aiStatus, setAiStatus] = useState<AIStatusInfo | null>(null);

  const [farmer, setFarmer] = useState<FarmerProfile | null>(null);
  const [preferences, setPreferences] = useState<AppPreferences>({
    language: 'en',
    browserNotificationsEnabled: false,
    demoModeActive: false,
    lastSyncedAt: null,
  });
  const [activeFarmId, setActiveFarmIdState] = useState<string | null>(null);
  const [activeCropId, setActiveCropIdState] = useState<string | null>(null);

  const [farms, setFarms] = useState<Farm[]>([]);
  const [crops, setCrops] = useState<CropRecord[]>([]);
  const [careTasks, setCareTasks] = useState<CropCareTask[]>([]);
  const [irrigationLogs, setIrrigationLogs] = useState<IrrigationLog[]>([]);
  const [recommendations, setRecommendations] = useState<IrrigationRecommendation[]>([]);
  const [healthReports, setHealthReports] = useState<CropHealthReport[]>([]);
  const [assistantMessages, setAssistantMessages] = useState<AssistantMessage[]>([]);
  const [notes, setNotes] = useState<FarmNote[]>([]);
  const [history, setHistory] = useState<ActivityHistoryItem[]>([]);
  const [pendingOps, setPendingOps] = useState<PendingOperation[]>([]);
  const [queuedAI, setQueuedAI] = useState<QueuedAIRequest[]>([]);

  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherError, setWeatherError] = useState<string | null>(null);

  const syncingRef = useRef(false);

  const enqueueOp = useCallback(async (type: SyncOpType, payload: unknown) => {
    const db = await getOfflineDB();
    const op: PendingOperation = {
      id: `op_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      type,
      payload,
      createdAt: new Date().toISOString(),
      retryCount: 0,
    };
    await db.put('pendingOps', op);
    setPendingOps((prev) => [...prev, op]);
    return op;
  }, []);

  const recordHistory = useCallback(
    async (
      eventType: ActivityHistoryItem['eventType'],
      summary: string,
      farmId?: string,
      cropId?: string,
      details?: string
    ) => {
      if (!farmer) return;
      const ev: ActivityHistoryItem = {
        id: `hist_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        farmerId: farmer.id,
        farmId,
        cropId,
        eventType,
        summary,
        details,
        createdAt: new Date().toISOString(),
      };
      const db = await getOfflineDB();
      await db.put('history', ev);
      setHistory((prev) => [ev, ...prev]);
      await enqueueOp('add_history', ev);
    },
    [farmer, enqueueOp]
  );

  // Boot from IndexedDB
  useEffect(() => {
    let mounted = true;
    (async () => {
      const local = await loadAllLocalState();
      if (!mounted) return;
      setFarmer(local.farmer);
      setPreferences(local.preferences);
      setActiveFarmIdState(local.activeFarmId);
      setActiveCropIdState(local.activeCropId);
      setFarms(local.farms);
      setCrops(local.crops);
      setCareTasks(local.careTasks);
      setIrrigationLogs(local.irrigationLogs);
      setRecommendations(local.recommendations);
      setHealthReports(local.healthReports);
      setAssistantMessages(local.assistantMessages);
      setNotes(local.notes);
      setHistory(local.history);
      setPendingOps(local.pendingOps);
      setQueuedAI(local.queuedAI);

      if (local.farms[0]) {
        const db = await getOfflineDB();
        const f = local.farms.find((x) => x.id === local.activeFarmId) || local.farms[0];
        const key = `${f.lat.toFixed(2)},${f.lon.toFixed(2)}`;
        const cachedW = (await db.get('weatherCache', key)) as WeatherData | undefined;
        if (cachedW && mounted) {
          setWeather({...cachedW, fromCache: true});
        }
      }
      setReady(true);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  // Track online/offline
  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => {
      setIsOnline(false);
      setSyncState('offline');
    };
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  // Fetch server health/AI config
  useEffect(() => {
    if (!isOnline) return;
    fetch('/api/health')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.ai) setAiStatus(d.ai);
      })
      .catch(() => {});
  }, [isOnline]);

  const activeFarm = useMemo(
    () => farms.find((f) => f.id === activeFarmId) || farms[0] || null,
    [farms, activeFarmId]
  );

  const activeCrop = useMemo(() => {
    const found = crops.find((c) => c.id === activeCropId);
    if (found) return found;
    if (activeFarm) {
      return crops.find((c) => c.farmId === activeFarm.id) || crops[0] || null;
    }
    return crops[0] || null;
  }, [crops, activeCropId, activeFarm]);

  const refreshWeather = useCallback(
    async (force = false): Promise<WeatherData | null> => {
      const targetLat = activeFarm?.lat ?? 25.8629;
      const targetLon = activeFarm?.lon ?? 85.7811;
      const label = activeFarm
        ? `${activeFarm.block}, ${activeFarm.district}`
        : 'Samastipur, Bihar';
      const cacheKey = `${targetLat.toFixed(2)},${targetLon.toFixed(2)}`;

      const db = await getOfflineDB();
      const cached = (await db.get('weatherCache', cacheKey)) as WeatherData | undefined;

      if (!isOnline) {
        if (cached) {
          const w = {...cached, fromCache: true};
          setWeather(w);
          return w;
        }
        setWeatherError('Offline — no cached weather stored for this location yet.');
        return null;
      }

      if (cached && !force) {
        const ageMs = Date.now() - new Date(cached.fetchedAt).getTime();
        if (ageMs < 15 * 60 * 1000) {
          const w = {...cached, fromCache: true};
          setWeather(w);
          return w;
        }
      }

      setWeatherLoading(true);
      setWeatherError(null);
      try {
        const res = await fetch(
          `/api/weather?lat=${encodeURIComponent(targetLat)}&lon=${encodeURIComponent(targetLon)}&label=${encodeURIComponent(label)}`
        );
        if (!res.ok) {
          throw new Error(`Weather API error (${res.status})`);
        }
        const live = (await res.json()) as WeatherData;
        await db.put('weatherCache', live, cacheKey);
        setWeather(live);
        return live;
      } catch (err) {
        if (cached) {
          setWeather({...cached, fromCache: true});
        }
        setWeatherError((err as Error).message);
        return cached || null;
      } finally {
        setWeatherLoading(false);
      }
    },
    [activeFarm, isOnline]
  );

  useEffect(() => {
    if (ready) {
      refreshWeather(false);
    }
  }, [ready, activeFarm?.id, isOnline, refreshWeather]);

  const syncNow = useCallback(async () => {
    if (!isOnline) {
      setSyncState('offline');
      return;
    }
    if (syncingRef.current) return;
    syncingRef.current = true;
    setSyncState('syncing');
    setLastSyncError(null);

    try {
      const db = await getOfflineDB();
      const ops = await db.getAll('pendingOps');

      if (ops.length > 0) {
        const res = await fetch('/api/sync/push', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({operations: ops}),
        });

        if (!res.ok) {
          throw new Error(`Sync failed with HTTP ${res.status}`);
        }
        const data = (await res.json()) as {
          processedIds: string[];
          failedOps: Array<{id: string; error: string}>;
          syncedAt: string;
        };

        for (const id of data.processedIds) {
          await db.delete('pendingOps', id);
        }

        const remaining = await db.getAll('pendingOps');
        setPendingOps(remaining);

        if (data.failedOps?.length > 0) {
          setSyncState('failed');
          setLastSyncError(data.failedOps[0].error);
        }
      }

      // Process queued offline AI requests
      const aiQueue = await db.getAll('queuedAI');
      for (const reqItem of aiQueue) {
        if (reqItem.kind === 'crop_health') {
          try {
            const resp = await fetch('/api/ai/crop-health', {
              method: 'POST',
              headers: {'Content-Type': 'application/json'},
              body: JSON.stringify(reqItem.payload),
            });
            if (resp.ok) {
              const json = (await resp.json()) as {report: CropHealthReport};
              await db.put('healthReports', json.report);
              setHealthReports((prev) => [
                json.report,
                ...prev.filter((r) => r.id !== json.report.id),
              ]);
              await db.delete('queuedAI', reqItem.id);
            }
          } catch {
            // Keep in queue safely
          }
        } else if (reqItem.kind === 'assistant') {
          try {
            const resp = await fetch('/api/ai/assistant', {
              method: 'POST',
              headers: {'Content-Type': 'application/json'},
              body: JSON.stringify(reqItem.payload),
            });
            if (resp.ok) {
              const json = (await resp.json()) as {message: AssistantMessage};
              const origUserMsgId = String(reqItem.payload.userMessageId || '');
              if (origUserMsgId) {
                const existing = await db.get('assistantMessages', origUserMsgId);
                if (existing) {
                  const updated = {...existing, status: 'sent' as const};
                  await db.put('assistantMessages', updated);
                }
              }
              await db.put('assistantMessages', json.message);
              setAssistantMessages((prev) => [
                ...prev.map((m) => (m.id === origUserMsgId ? {...m, status: 'sent' as const} : m)),
                json.message,
              ]);
              await db.delete('queuedAI', reqItem.id);
            }
          } catch {
            // Keep in queue safely
          }
        }
      }

      const remainingAI = await db.getAll('queuedAI');
      setQueuedAI(remainingAI);

      const remainingOpsAfter = await db.getAll('pendingOps');
      setPendingOps(remainingOpsAfter);

      const newPrefs: AppPreferences = {
        ...preferences,
        lastSyncedAt: new Date().toISOString(),
      };
      await db.put('kv', newPrefs, 'preferences');
      setPreferences(newPrefs);

      if (remainingOpsAfter.length > 0 || remainingAI.length > 0) {
        setSyncState('pending');
      } else {
        setSyncState('online');
      }
    } catch (err) {
      setSyncState('failed');
      setLastSyncError((err as Error).message);
    } finally {
      syncingRef.current = false;
    }
  }, [isOnline, preferences]);

  // Trigger sync when coming online or when pendingOps appear while online
  useEffect(() => {
    if (!ready) return;
    if (!isOnline) {
      setSyncState('offline');
      return;
    }
    if (pendingOps.length > 0 || queuedAI.length > 0) {
      setSyncState('pending');
      const timer = setTimeout(() => {
        syncNow();
      }, 900);
      return () => clearTimeout(timer);
    } else {
      setSyncState('online');
    }
  }, [ready, isOnline, pendingOps.length, queuedAI.length, syncNow]);

  const setLanguage = useCallback(
    async (lang: LanguageCode) => {
      const db = await getOfflineDB();
      const updatedPrefs = {...preferences, language: lang};
      await db.put('kv', updatedPrefs, 'preferences');
      setPreferences(updatedPrefs);
      if (typeof document !== 'undefined') {
        document.documentElement.lang = lang;
      }
      if (farmer) {
        const updatedFarmer = {...farmer, language: lang, updatedAt: new Date().toISOString()};
        await db.put('kv', updatedFarmer, 'farmer');
        setFarmer(updatedFarmer);
        await enqueueOp('upsert_farmer', updatedFarmer);
      }
    },
    [preferences, farmer, enqueueOp]
  );

  const setActiveFarmId = useCallback(async (id: string) => {
    const db = await getOfflineDB();
    await db.put('kv', id, 'activeFarmId');
    setActiveFarmIdState(id);
  }, []);

  const setActiveCropId = useCallback(async (id: string) => {
    const db = await getOfflineDB();
    await db.put('kv', id, 'activeCropId');
    setActiveCropIdState(id);
  }, []);

  const activateDemoMode = useCallback(async () => {
    const demo = createDemoDataset();
    const db = await getOfflineDB();
    await clearFarmerLocalStores();

    await db.put('kv', demo.farmer, 'farmer');
    await db.put('kv', demo.farms[0].id, 'activeFarmId');
    await db.put('kv', demo.crops[0].id, 'activeCropId');
    const newPrefs: AppPreferences = {
      ...preferences,
      demoModeActive: true,
    };
    await db.put('kv', newPrefs, 'preferences');

    for (const f of demo.farms) await db.put('farms', f);
    for (const c of demo.crops) await db.put('crops', c);
    for (const t of demo.tasks) await db.put('careTasks', t);
    for (const l of demo.irrigationLogs) await db.put('irrigationLogs', l);
    for (const r of demo.recommendations) await db.put('recommendations', r);
    for (const h of demo.healthReports) await db.put('healthReports', h);
    for (const n of demo.notes) await db.put('notes', n);

    setFarmer(demo.farmer);
    setPreferences(newPrefs);
    setFarms(demo.farms);
    setCrops(demo.crops);
    setActiveFarmIdState(demo.farms[0].id);
    setActiveCropIdState(demo.crops[0].id);
    setCareTasks(demo.tasks);
    setIrrigationLogs(demo.irrigationLogs);
    setRecommendations(demo.recommendations);
    setHealthReports(demo.healthReports);
    setNotes(demo.notes);
    setAssistantMessages([]);
    setHistory([]);
    setPendingOps([]);
    setQueuedAI([]);

    // Queue demo state to server SQLite so server endpoints stay consistent
    await enqueueOp('upsert_farmer', demo.farmer);
    for (const f of demo.farms) await enqueueOp('upsert_farm', f);
    for (const c of demo.crops) await enqueueOp('upsert_crop', c);
    for (const t of demo.tasks) await enqueueOp('upsert_care_task', t);
  }, [preferences, enqueueOp]);

  const exitDemoMode = useCallback(async () => {
    const db = await getOfflineDB();
    await clearFarmerLocalStores();
    await db.delete('kv', 'farmer');
    await db.delete('kv', 'activeFarmId');
    await db.delete('kv', 'activeCropId');
    const newPrefs: AppPreferences = {...preferences, demoModeActive: false};
    await db.put('kv', newPrefs, 'preferences');

    setFarmer(null);
    setPreferences(newPrefs);
    setFarms([]);
    setCrops([]);
    setCareTasks([]);
    setIrrigationLogs([]);
    setRecommendations([]);
    setHealthReports([]);
    setAssistantMessages([]);
    setNotes([]);
    setHistory([]);
    setPendingOps([]);
    setQueuedAI([]);
    setActiveFarmIdState(null);
    setActiveCropIdState(null);
  }, [preferences]);

  const registerAccount: RootTechContextValue['registerAccount'] = useCallback(
    async ({identifier, password, farmer: farmerIn, farm: farmIn, crop: cropIn}) => {
      const db = await getOfflineDB();
      const nowIso = new Date().toISOString();
      const farmerId = `farmer_${Date.now()}`;
      const newFarmer: FarmerProfile = {
        ...farmerIn,
        id: farmerId,
        isDemo: false,
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      const coords = getDistrictCoordinates(farmIn.district);
      const newFarm: Farm = {
        ...farmIn,
        id: `farm_${Date.now()}`,
        farmerId,
        lat: farmIn.lat || coords.lat,
        lon: farmIn.lon || coords.lon,
        isDemo: false,
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      const newCrops: CropRecord[] = [];
      let newTasks: CropCareTask[] = [];
      if (cropIn && cropIn.cropName) {
        const newCrop: CropRecord = {
          ...cropIn,
          id: `crop_${Date.now()}`,
          farmId: newFarm.id,
          farmerId,
          isDemo: false,
          createdAt: nowIso,
          updatedAt: nowIso,
        };
        newCrops.push(newCrop);
        newTasks = generateBaselineTasksForCrop(newCrop);
      }

      if (isOnline) {
        try {
          const resp = await fetch('/api/auth/register', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({
              identifier,
              password,
              farmer: newFarmer,
              farm: newFarm,
              crop: newCrops[0],
              tasks: newTasks,
            }),
          });
          const data = (await resp.json()) as {ok?: boolean; error?: string};
          if (!resp.ok) {
            return {ok: false, error: data.error || 'Could not create account.'};
          }
        } catch (err) {
          return {ok: false, error: (err as Error).message};
        }
      }

      await clearFarmerLocalStores();
      const newPrefs: AppPreferences = {
        ...preferences,
        language: farmerIn.language || preferences.language,
        demoModeActive: false,
      };

      await db.put('kv', newFarmer, 'farmer');
      await db.put('kv', newPrefs, 'preferences');
      await db.put('kv', newFarm.id, 'activeFarmId');
      if (newCrops[0]) await db.put('kv', newCrops[0].id, 'activeCropId');
      await db.put('farms', newFarm);
      for (const c of newCrops) await db.put('crops', c);
      for (const t of newTasks) await db.put('careTasks', t);

      setFarmer(newFarmer);
      setPreferences(newPrefs);
      setFarms([newFarm]);
      setCrops(newCrops);
      setCareTasks(newTasks);
      setActiveFarmIdState(newFarm.id);
      setActiveCropIdState(newCrops[0]?.id || null);
      setIrrigationLogs([]);
      setRecommendations([]);
      setHealthReports([]);
      setAssistantMessages([]);
      setNotes([]);
      setHistory([]);

      if (!isOnline) {
        await enqueueOp('upsert_farmer', newFarmer);
        await enqueueOp('upsert_farm', newFarm);
        for (const c of newCrops) await enqueueOp('upsert_crop', c);
        for (const t of newTasks) await enqueueOp('upsert_care_task', t);
      }
      return {ok: true};
    },
    [isOnline, preferences, enqueueOp]
  );

  const loginAccount = useCallback(
    async (identifier: string, password: string) => {
      if (!isOnline) {
        return {ok: false, error: 'Internet connection is needed to log in to a saved account.'};
      }
      try {
        const resp = await fetch('/api/auth/login', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({identifier, password}),
        });
        const json = (await resp.json()) as {
          ok?: boolean;
          error?: string;
          workspace?: {
            farmer: FarmerProfile;
            farms: Farm[];
            crops: CropRecord[];
            tasks: CropCareTask[];
            irrigationLogs: IrrigationLog[];
            recommendations: IrrigationRecommendation[];
            healthReports: CropHealthReport[];
            assistantMessages: AssistantMessage[];
            notes: FarmNote[];
            history: ActivityHistoryItem[];
          };
        };
        if (!resp.ok || !json.workspace) {
          return {ok: false, error: json.error || 'Incorrect login ID or password.'};
        }

        const ws = json.workspace;
        const db = await getOfflineDB();
        await clearFarmerLocalStores();

        await db.put('kv', ws.farmer, 'farmer');
        const firstFarmId = ws.farms[0]?.id || null;
        const firstCropId = ws.crops[0]?.id || null;
        if (firstFarmId) await db.put('kv', firstFarmId, 'activeFarmId');
        else await db.delete('kv', 'activeFarmId');
        if (firstCropId) await db.put('kv', firstCropId, 'activeCropId');
        else await db.delete('kv', 'activeCropId');

        const nextPrefs: AppPreferences = {
          ...preferences,
          language: ws.farmer.language || preferences.language,
          demoModeActive: false,
        };
        await db.put('kv', nextPrefs, 'preferences');

        for (const f of ws.farms) await db.put('farms', f);
        for (const c of ws.crops) await db.put('crops', c);
        for (const t of ws.tasks) await db.put('careTasks', t);
        for (const l of ws.irrigationLogs) await db.put('irrigationLogs', l);
        for (const r of ws.recommendations) await db.put('recommendations', r);
        for (const h of ws.healthReports) await db.put('healthReports', h);
        for (const m of ws.assistantMessages) await db.put('assistantMessages', m);
        for (const n of ws.notes) await db.put('notes', n);
        for (const h of ws.history) await db.put('history', h);

        setFarmer(ws.farmer);
        setPreferences(nextPrefs);
        setFarms(ws.farms);
        setCrops(ws.crops);
        setCareTasks(ws.tasks);
        setIrrigationLogs(ws.irrigationLogs);
        setRecommendations(ws.recommendations);
        setHealthReports(ws.healthReports);
        setAssistantMessages(ws.assistantMessages);
        setNotes(ws.notes);
        setHistory(ws.history);
        setPendingOps([]);
        setQueuedAI([]);
        setActiveFarmIdState(firstFarmId);
        setActiveCropIdState(firstCropId);

        return {ok: true};
      } catch (err) {
        return {ok: false, error: (err as Error).message};
      }
    },
    [isOnline, preferences]
  );

  const logoutAccount = useCallback(async () => {
    await exitDemoMode();
  }, [exitDemoMode]);

  const completeOnboarding: RootTechContextValue['completeOnboarding'] = useCallback(
    async ({farmer: farmerIn, farm: farmIn, crop: cropIn}) => {
      const db = await getOfflineDB();
      await clearFarmerLocalStores();
      const nowIso = new Date().toISOString();
      const farmerId = `farmer_${Date.now()}`;
      const newFarmer: FarmerProfile = {
        ...farmerIn,
        id: farmerId,
        isDemo: false,
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      const coords = getDistrictCoordinates(farmIn.district);
      const newFarm: Farm = {
        ...farmIn,
        id: `farm_${Date.now()}`,
        farmerId,
        lat: farmIn.lat || coords.lat,
        lon: farmIn.lon || coords.lon,
        isDemo: false,
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      const newCrops: CropRecord[] = [];
      let newTasks: CropCareTask[] = [];
      if (cropIn && cropIn.cropName) {
        const newCrop: CropRecord = {
          ...cropIn,
          id: `crop_${Date.now()}`,
          farmId: newFarm.id,
          farmerId,
          isDemo: false,
          createdAt: nowIso,
          updatedAt: nowIso,
        };
        newCrops.push(newCrop);
        newTasks = generateBaselineTasksForCrop(newCrop);
      }

      const newPrefs: AppPreferences = {
        ...preferences,
        language: farmerIn.language || preferences.language,
        demoModeActive: false,
      };

      await db.put('kv', newFarmer, 'farmer');
      await db.put('kv', newPrefs, 'preferences');
      await db.put('kv', newFarm.id, 'activeFarmId');
      if (newCrops[0]) await db.put('kv', newCrops[0].id, 'activeCropId');
      await db.put('farms', newFarm);
      for (const c of newCrops) await db.put('crops', c);
      for (const t of newTasks) await db.put('careTasks', t);

      setFarmer(newFarmer);
      setPreferences(newPrefs);
      setFarms([newFarm]);
      setCrops(newCrops);
      setCareTasks(newTasks);
      setActiveFarmIdState(newFarm.id);
      setActiveCropIdState(newCrops[0]?.id || null);
      setIrrigationLogs([]);
      setRecommendations([]);
      setHealthReports([]);
      setAssistantMessages([]);
      setNotes([]);
      setHistory([]);

      await enqueueOp('upsert_farmer', newFarmer);
      await enqueueOp('upsert_farm', newFarm);
      for (const c of newCrops) await enqueueOp('upsert_crop', c);
      for (const t of newTasks) await enqueueOp('upsert_care_task', t);
    },
    [preferences, enqueueOp]
  );

  const updateFarmerProfile = useCallback(
    async (patch: Partial<FarmerProfile>) => {
      if (!farmer) return;
      const updated: FarmerProfile = {
        ...farmer,
        ...patch,
        updatedAt: new Date().toISOString(),
      };
      const db = await getOfflineDB();
      await db.put('kv', updated, 'farmer');
      setFarmer(updated);
      await enqueueOp('upsert_farmer', updated);
    },
    [farmer, enqueueOp]
  );

  const saveFarm = useCallback(
    async (
      farmIn: Omit<Farm, 'id' | 'farmerId' | 'createdAt' | 'updatedAt'> & {id?: string}
    ): Promise<Farm> => {
      const fId = farmer?.id || `farmer_${Date.now()}`;
      const nowIso = new Date().toISOString();
      const existing = farmIn.id ? farms.find((x) => x.id === farmIn.id) : undefined;
      const coords = getDistrictCoordinates(farmIn.district);
      const saved: Farm = {
        ...farmIn,
        id: existing?.id || `farm_${Date.now()}`,
        farmerId: fId,
        lat: farmIn.lat || coords.lat,
        lon: farmIn.lon || coords.lon,
        isDemo: farmer?.isDemo ?? false,
        createdAt: existing?.createdAt || nowIso,
        updatedAt: nowIso,
      };
      const db = await getOfflineDB();
      await db.put('farms', saved);
      setFarms((prev) => [saved, ...prev.filter((x) => x.id !== saved.id)]);
      if (!activeFarmId) {
        await db.put('kv', saved.id, 'activeFarmId');
        setActiveFarmIdState(saved.id);
      }
      await enqueueOp('upsert_farm', saved);
      await recordHistory(
        'crop_update',
        `${existing ? 'Updated' : 'Added'} farm plot: ${saved.name} (${saved.district})`,
        saved.id
      );
      return saved;
    },
    [farmer, farms, activeFarmId, enqueueOp, recordHistory]
  );

  const removeFarm = useCallback(
    async (farmId: string) => {
      if (!farmer) return;
      const db = await getOfflineDB();
      await db.delete('farms', farmId);
      const orphanCrops = crops.filter((c) => c.farmId === farmId);
      for (const c of orphanCrops) await db.delete('crops', c.id);
      const orphanTasks = careTasks.filter((t) => t.farmId === farmId);
      for (const t of orphanTasks) await db.delete('careTasks', t.id);

      setFarms((prev) => prev.filter((f) => f.id !== farmId));
      setCrops((prev) => prev.filter((c) => c.farmId !== farmId));
      setCareTasks((prev) => prev.filter((t) => t.farmId !== farmId));
      await enqueueOp('delete_farm', {farmId, farmerId: farmer.id});
    },
    [farmer, crops, careTasks, enqueueOp]
  );

  const saveCrop = useCallback(
    async (
      cropIn: Omit<CropRecord, 'id' | 'farmerId' | 'createdAt' | 'updatedAt'> & {id?: string}
    ): Promise<CropRecord> => {
      const fId = farmer?.id || `farmer_${Date.now()}`;
      const nowIso = new Date().toISOString();
      const existing = cropIn.id ? crops.find((x) => x.id === cropIn.id) : undefined;
      const saved: CropRecord = {
        ...cropIn,
        id: existing?.id || `crop_${Date.now()}`,
        farmerId: fId,
        isDemo: farmer?.isDemo ?? false,
        createdAt: existing?.createdAt || nowIso,
        updatedAt: nowIso,
      };
      const db = await getOfflineDB();
      await db.put('crops', saved);
      setCrops((prev) => [saved, ...prev.filter((x) => x.id !== saved.id)]);
      await db.put('kv', saved.id, 'activeCropId');
      setActiveCropIdState(saved.id);
      await enqueueOp('upsert_crop', saved);

      if (!existing) {
        const baselineTasks = generateBaselineTasksForCrop(saved);
        for (const t of baselineTasks) {
          await db.put('careTasks', t);
          await enqueueOp('upsert_care_task', t);
        }
        setCareTasks((prev) => [...prev, ...baselineTasks]);
      }

      await recordHistory(
        'crop_update',
        `${existing ? 'Updated' : 'Registered'} ${saved.cropName} (${saved.growthStage})`,
        saved.farmId,
        saved.id
      );
      return saved;
    },
    [farmer, crops, enqueueOp, recordHistory]
  );

  const removeCrop = useCallback(
    async (cropId: string) => {
      if (!farmer) return;
      const db = await getOfflineDB();
      await db.delete('crops', cropId);
      const orphanTasks = careTasks.filter((t) => t.cropId === cropId);
      for (const t of orphanTasks) await db.delete('careTasks', t.id);
      setCrops((prev) => prev.filter((c) => c.id !== cropId));
      setCareTasks((prev) => prev.filter((t) => t.cropId !== cropId));
      await enqueueOp('delete_crop', {cropId, farmerId: farmer.id});
    },
    [farmer, careTasks, enqueueOp]
  );

  const toggleTaskComplete = useCallback(
    async (taskId: string, notesStr?: string) => {
      const existing = careTasks.find((t) => t.id === taskId);
      if (!existing) return;
      const nowIso = new Date().toISOString();
      const updated: CropCareTask = {
        ...existing,
        completed: !existing.completed,
        completedAt: !existing.completed ? nowIso : null,
        farmerNotes: notesStr !== undefined ? notesStr : existing.farmerNotes,
        updatedAt: nowIso,
      };
      const db = await getOfflineDB();
      await db.put('careTasks', updated);
      setCareTasks((prev) => prev.map((t) => (t.id === taskId ? updated : t)));
      await enqueueOp('upsert_care_task', updated);
      await recordHistory(
        'crop_care',
        `${updated.completed ? 'Completed' : 'Reopened'} task: ${updated.title}`,
        updated.farmId,
        updated.cropId,
        updated.farmerNotes
      );
    },
    [careTasks, enqueueOp, recordHistory]
  );

  const addCustomTask = useCallback(
    async (taskIn: Omit<CropCareTask, 'id' | 'farmerId' | 'updatedAt' | 'sourceType'>) => {
      if (!farmer) return;
      const nowIso = new Date().toISOString();
      const newTask: CropCareTask = {
        ...taskIn,
        id: `custom_task_${Date.now()}`,
        farmerId: farmer.id,
        sourceType: 'farmer_custom',
        updatedAt: nowIso,
      };
      const db = await getOfflineDB();
      await db.put('careTasks', newTask);
      setCareTasks((prev) => [...prev, newTask].sort((a, b) => a.dueDate.localeCompare(b.dueDate)));
      await enqueueOp('upsert_care_task', newTask);
    },
    [farmer, enqueueOp]
  );

  const updateTaskSchedule = useCallback(
    async (taskId: string, dueDate: string, farmerNotes?: string) => {
      const existing = careTasks.find((t) => t.id === taskId);
      if (!existing) return;
      const updated: CropCareTask = {
        ...existing,
        dueDate,
        farmerNotes: farmerNotes !== undefined ? farmerNotes : existing.farmerNotes,
        updatedAt: new Date().toISOString(),
      };
      const db = await getOfflineDB();
      await db.put('careTasks', updated);
      setCareTasks((prev) =>
        prev.map((t) => (t.id === taskId ? updated : t)).sort((a, b) => a.dueDate.localeCompare(b.dueDate))
      );
      await enqueueOp('upsert_care_task', updated);
    },
    [careTasks, enqueueOp]
  );

  const logIrrigationActivity = useCallback(
    async (
      input: Omit<IrrigationLog, 'id' | 'farmerId' | 'loggedAt'> & {loggedAt?: string}
    ) => {
      if (!farmer) return;
      const nowIso = new Date().toISOString();
      const logDateIso = input.loggedAt
        ? new Date(input.loggedAt).toISOString()
        : nowIso;
      const log: IrrigationLog = {
        farmId: input.farmId,
        cropId: input.cropId,
        actionType: input.actionType,
        waterDepthMm: input.waterDepthMm,
        durationHours: input.durationHours,
        soilMoistureInput: input.soilMoistureInput,
        notes: input.notes,
        id: `irr_${Date.now()}`,
        farmerId: farmer.id,
        loggedAt: logDateIso,
      };
      const db = await getOfflineDB();
      await db.put('irrigationLogs', log);
      setIrrigationLogs((prev) =>
        [log, ...prev].sort((a, b) => b.loggedAt.localeCompare(a.loggedAt))
      );
      await enqueueOp('add_irrigation_log', log);

      if (input.soilMoistureInput != null) {
        const targetFarm = farms.find((f) => f.id === input.farmId);
        if (targetFarm) {
          const updatedFarm: Farm = {
            ...targetFarm,
            soilMoisturePct: input.soilMoistureInput,
            soilMoistureUpdatedAt: nowIso,
            updatedAt: nowIso,
          };
          await db.put('farms', updatedFarm);
          setFarms((prev) => prev.map((f) => (f.id === updatedFarm.id ? updatedFarm : f)));
          await enqueueOp('upsert_farm', updatedFarm);
        }
      }

      const label =
        input.actionType === 'irrigated'
          ? 'Recorded irrigation activity'
          : input.actionType === 'postponed_rain'
            ? 'Postponed irrigation due to rain/forecast'
            : 'Logged manual soil moisture check';
      await recordHistory('irrigation', label, input.farmId, input.cropId, input.notes);
    },
    [farmer, farms, enqueueOp, recordHistory]
  );

  const saveFarmNote = useCallback(
    async (input: {farmId: string; cropId?: string; title: string; body: string}) => {
      if (!farmer) return;
      const note: FarmNote = {
        id: `note_${Date.now()}`,
        farmerId: farmer.id,
        farmId: input.farmId,
        cropId: input.cropId,
        title: input.title,
        body: input.body,
        createdAt: new Date().toISOString(),
      };
      const db = await getOfflineDB();
      await db.put('notes', note);
      setNotes((prev) => [note, ...prev]);
      await enqueueOp('add_note', note);
      await recordHistory('farmer_note', `Note: ${note.title}`, note.farmId, note.cropId, note.body);
    },
    [farmer, enqueueOp, recordHistory]
  );

  const requestIrrigationAdvice = useCallback(async () => {
    if (!activeFarm || !activeCrop) {
      return {ok: false, error: 'Please select or register a farm and crop first.'};
    }

    const recentLogs = irrigationLogs.filter((l) => l.farmId === activeFarm.id).slice(0, 4);

    if (!isOnline) {
      const offlineRec = buildOfflineIrrigationEstimate({
        farm: activeFarm,
        crop: activeCrop,
        weather,
        recentLogs,
      });
      const db = await getOfflineDB();
      await db.put('recommendations', offlineRec);
      setRecommendations((prev) => [offlineRec, ...prev]);
      return {ok: true, rec: offlineRec};
    }

    try {
      const latestWeather = (await refreshWeather(true)) || weather;
      const summary = recentLogs
        .map((l) => `${l.loggedAt.slice(0, 10)}: ${l.actionType} (${l.notes || ''})`)
        .join('; ');
      const res = await fetch('/api/ai/irrigation', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          farm: activeFarm,
          crop: activeCrop,
          weather: latestWeather,
          recentLogsSummary: summary,
          language: preferences.language,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        // Preserve saved data and provide honest error + optional offline estimate
        return {ok: false, error: json.error || 'AI irrigation service unavailable.'};
      }
      const rec = json.recommendation as IrrigationRecommendation;
      const db = await getOfflineDB();
      await db.put('recommendations', rec);
      setRecommendations((prev) => [rec, ...prev]);
      await recordHistory(
        'ai_recommendation',
        `AI Irrigation Guidance: ${rec.headline}`,
        activeFarm.id,
        activeCrop.id
      );
      return {ok: true, rec};
    } catch (err) {
      return {ok: false, error: (err as Error).message};
    }
  }, [activeFarm, activeCrop, irrigationLogs, isOnline, weather, refreshWeather, preferences.language, recordHistory]);

  const generateAICarePlan = useCallback(
    async (farm: Farm, crop: CropRecord) => {
      if (!isOnline) {
        return {
          ok: false,
          error: 'Generating an AI crop-care plan requires connectivity. Your baseline calendar remains active offline.',
        };
      }
      try {
        const res = await fetch('/api/ai/crop-care', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({farm, crop, language: preferences.language}),
        });
        const json = await res.json();
        if (!res.ok) {
          return {ok: false, error: json.error || 'Crop care AI unavailable.'};
        }
        const tasks = (json.tasks || []) as CropCareTask[];
        const db = await getOfflineDB();
        for (const t of tasks) {
          await db.put('careTasks', t);
        }
        setCareTasks((prev) =>
          [...prev, ...tasks].sort((a, b) => a.dueDate.localeCompare(b.dueDate))
        );
        await recordHistory(
          'ai_recommendation',
          `Generated ${tasks.length} AI crop-care milestones for ${crop.cropName}`,
          farm.id,
          crop.id
        );
        return {ok: true};
      } catch (err) {
        return {ok: false, error: (err as Error).message};
      }
    },
    [isOnline, preferences.language, recordHistory]
  );

  const submitCropHealthCheckup = useCallback(
    async (input: {crop: CropRecord; farm: Farm; imageDataUrl: string; observations: string}) => {
      const reportId = `health_${Date.now()}`;
      const nowIso = new Date().toISOString();
      const db = await getOfflineDB();

      if (!isOnline) {
        const queuedReport: CropHealthReport = {
          id: reportId,
          cropId: input.crop.id,
          farmId: input.farm.id,
          farmerId: input.farm.farmerId,
          cropName: input.crop.cropName,
          imageDataUrl: input.imageDataUrl,
          observations: input.observations,
          status: 'queued_offline',
          createdAt: nowIso,
        };
        const queueEntry: QueuedAIRequest = {
          id: `qai_${reportId}`,
          kind: 'crop_health',
          payload: {
            reportId,
            farmerId: input.farm.farmerId,
            farmId: input.farm.id,
            cropId: input.crop.id,
            cropName: input.crop.cropName,
            variety: input.crop.variety,
            growthStage: input.crop.growthStage,
            district: input.farm.district,
            soilType: input.farm.soilType,
            observations: input.observations,
            imageDataUrl: input.imageDataUrl,
            language: preferences.language,
          },
          createdAt: nowIso,
          status: 'queued',
        };
        await db.put('healthReports', queuedReport);
        await db.put('queuedAI', queueEntry);
        setHealthReports((prev) => [queuedReport, ...prev]);
        setQueuedAI((prev) => [...prev, queueEntry]);
        return {ok: true, queued: true, report: queuedReport};
      }

      try {
        const res = await fetch('/api/ai/crop-health', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({
            reportId,
            farmerId: input.farm.farmerId,
            farmId: input.farm.id,
            cropId: input.crop.id,
            cropName: input.crop.cropName,
            variety: input.crop.variety,
            growthStage: input.crop.growthStage,
            district: input.farm.district,
            soilType: input.farm.soilType,
            observations: input.observations,
            imageDataUrl: input.imageDataUrl,
            language: preferences.language,
          }),
        });
        const json = await res.json();
        if (!res.ok) {
          return {ok: false, error: json.error || 'Crop health AI checkup failed.'};
        }
        const savedReport = json.report as CropHealthReport;
        await db.put('healthReports', savedReport);
        setHealthReports((prev) => [savedReport, ...prev]);
        await recordHistory(
          'health_checkup',
          `Crop Health Checkup (${input.crop.cropName}): ${savedReport.report?.summary.slice(0, 100) || 'Analyzed'}`,
          input.farm.id,
          input.crop.id
        );
        return {ok: true, queued: false, report: savedReport};
      } catch (err) {
        return {ok: false, error: (err as Error).message};
      }
    },
    [isOnline, preferences.language, recordHistory]
  );

  const sendAssistantQuestion = useCallback(
    async (question: string) => {
      const db = await getOfflineDB();
      const nowIso = new Date().toISOString();
      const userMsgId = `msg_user_${Date.now()}`;
      const userMsg: AssistantMessage = {
        id: userMsgId,
        farmerId: farmer?.id || 'guest',
        farmId: activeFarm?.id,
        cropId: activeCrop?.id,
        role: 'user',
        content: question,
        language: preferences.language,
        status: isOnline ? 'sent' : 'queued_offline',
        contextLabel: activeCrop
          ? `${activeCrop.cropName} · ${activeFarm?.district || 'Bihar'}`
          : activeFarm?.district || 'Bihar',
        createdAt: nowIso,
      };

      await db.put('assistantMessages', userMsg);
      setAssistantMessages((prev) => [...prev, userMsg]);
      await enqueueOp('save_assistant_message', userMsg);

      const upcomingSummary = careTasks
        .filter((t) => !t.completed)
        .slice(0, 4)
        .map((t) => `${t.title} (${t.dueDate})`)
        .join('; ');
      const latestHealthSummary = healthReports[0]?.report?.summary || '';

      const payload = {
        userMessageId: userMsgId,
        question,
        language: preferences.language,
        farmer,
        farm: activeFarm,
        crop: activeCrop,
        weather,
        upcomingTasksSummary: upcomingSummary,
        recentHealthSummary: latestHealthSummary,
        historyMessages: assistantMessages.slice(-6),
      };

      if (!isOnline) {
        const qEntry: QueuedAIRequest = {
          id: `qai_msg_${Date.now()}`,
          kind: 'assistant',
          payload,
          createdAt: nowIso,
          status: 'queued',
        };
        await db.put('queuedAI', qEntry);
        setQueuedAI((prev) => [...prev, qEntry]);
        return {ok: true, queued: true};
      }

      try {
        const res = await fetch('/api/ai/assistant', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify(payload),
        });
        const json = await res.json();
        if (!res.ok) {
          return {ok: false, error: json.error || 'AI Assistant unavailable right now.'};
        }
        const aiMsg = json.message as AssistantMessage;
        await db.put('assistantMessages', aiMsg);
        setAssistantMessages((prev) => [...prev, aiMsg]);
        return {ok: true, queued: false};
      } catch (err) {
        return {ok: false, error: (err as Error).message};
      }
    },
    [
      farmer,
      activeFarm,
      activeCrop,
      preferences.language,
      isOnline,
      careTasks,
      healthReports,
      weather,
      assistantMessages,
      enqueueOp,
    ]
  );

  const toggleBrowserNotifications = useCallback(async () => {
    const db = await getOfflineDB();
    if (!preferences.browserNotificationsEnabled) {
      if (typeof Notification !== 'undefined') {
        const perm = await Notification.requestPermission();
        if (perm !== 'granted') return false;
      }
      const next = {...preferences, browserNotificationsEnabled: true};
      await db.put('kv', next, 'preferences');
      setPreferences(next);
      return true;
    } else {
      const next = {...preferences, browserNotificationsEnabled: false};
      await db.put('kv', next, 'preferences');
      setPreferences(next);
      return false;
    }
  }, [preferences]);

  const value: RootTechContextValue = {
    ready,
    isOnline,
    syncState,
    lastSyncError,
    aiStatus,
    farmer,
    preferences,
    t: TRANSLATIONS[preferences.language] || TRANSLATIONS.en,
    farms,
    crops,
    activeFarm,
    activeCrop,
    careTasks,
    irrigationLogs,
    recommendations,
    healthReports,
    assistantMessages,
    notes,
    history,
    pendingOps,
    queuedAI,
    weather,
    weatherLoading,
    weatherError,
    setLanguage,
    setActiveFarmId,
    setActiveCropId,
    activateDemoMode,
    exitDemoMode,
    registerAccount,
    loginAccount,
    logoutAccount,
    completeOnboarding,
    updateFarmerProfile,
    saveFarm,
    removeFarm,
    saveCrop,
    removeCrop,
    toggleTaskComplete,
    addCustomTask,
    updateTaskSchedule,
    logIrrigationActivity,
    saveFarmNote,
    refreshWeather,
    requestIrrigationAdvice,
    generateAICarePlan,
    submitCropHealthCheckup,
    sendAssistantQuestion,
    syncNow,
    toggleBrowserNotifications,
  };

  return <RootTechContext.Provider value={value}>{children}</RootTechContext.Provider>;
};

export function useRootTech() {
  const ctx = useContext(RootTechContext);
  if (!ctx) throw new Error('useRootTech must be used inside RootTechProvider');
  return ctx;
}
