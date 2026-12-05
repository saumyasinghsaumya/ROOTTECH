import 'dotenv/config';
import express from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {
  deleteCropById,
  deleteFarmById,
  findAccountByIdentifier,
  getFarmerWorkspace,
  insertAssistantMessage,
  insertFarmNote,
  insertHealthReport,
  insertHistoryEvent,
  insertIrrigationLog,
  insertRecommendation,
  registerFarmerAccount,
  upsertCareTask,
  upsertCrop,
  upsertFarm,
  upsertFarmer,
  verifyFarmerAccount,
} from './server/db.ts';
import {
  AIServiceError,
  analyzeCropHealthWithAI,
  askAgriculturalAssistantWithAI,
  generateCropCarePlanWithAI,
  generateIrrigationAdviceWithAI,
  getAIStatus,
} from './server/services/openrouter.ts';
import {fetchOpenMeteoWeather} from './server/services/weather.ts';
import type {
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
  WeatherData,
} from './src/types/agri.ts';

const PORT = 3000;
const app = express();
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

function signSessionToken(farmerId: string): string {
  const payload = Buffer.from(
    JSON.stringify({farmerId, iat: Date.now()}),
    'utf8'
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  next();
});

app.use(express.json({limit: '6mb'}));

app.post('/api/auth/register', (req, res) => {
  const body = req.body as {
    identifier?: string;
    password?: string;
    farmer?: FarmerProfile;
    farm?: Farm;
    crop?: CropRecord;
    tasks?: CropCareTask[];
  };

  const identifier = String(body?.identifier || '').trim();
  const password = String(body?.password || '');

  if (identifier.length < 3 || identifier.length > 80) {
    res.status(400).json({error: 'Please enter a valid mobile number or login ID (at least 3 characters).'});
    return;
  }
  if (password.length < 4 || password.length > 100) {
    res.status(400).json({error: 'Please choose a password or PIN with at least 4 characters.'});
    return;
  }
  if (!body?.farmer?.id || !body?.farm?.id) {
    res.status(400).json({error: 'Farmer and initial farm details are required.'});
    return;
  }

  if (findAccountByIdentifier(identifier)) {
    res.status(409).json({
      error: 'An account with this mobile number / login ID already exists. Please log in instead.',
    });
    return;
  }

  try {
    upsertFarmer(body.farmer);
    upsertFarm(body.farm);
    if (body.crop) {
      upsertCrop(body.crop);
    }
    if (Array.isArray(body.tasks)) {
      for (const task of body.tasks) {
        upsertCareTask(task);
      }
    }
    registerFarmerAccount({
      identifier,
      password,
      farmerId: body.farmer.id,
    });

    const workspace = getFarmerWorkspace(body.farmer.id);
    const token = signSessionToken(body.farmer.id);
    res.status(201).json({ok: true, token, workspace});
  } catch (err) {
    res.status(500).json({error: `Unable to create account: ${(err as Error).message}`});
  }
});

app.post('/api/auth/login', (req, res) => {
  const body = req.body as {identifier?: string; password?: string};
  const identifier = String(body?.identifier || '').trim();
  const password = String(body?.password || '');

  if (!identifier || !password) {
    res.status(400).json({error: 'Please enter both mobile number / ID and password.'});
    return;
  }

  const farmerId = verifyFarmerAccount(identifier, password);
  if (!farmerId) {
    res.status(401).json({error: 'Incorrect mobile number / ID or password.'});
    return;
  }

  const workspace = getFarmerWorkspace(farmerId);
  if (!workspace) {
    res.status(404).json({error: 'Farmer workspace not found for this account.'});
    return;
  }

  const token = signSessionToken(farmerId);
  res.json({ok: true, token, workspace});
});

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'roottech-server',
    weatherApi: 'open-meteo',
    ai: getAIStatus(),
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/weather', async (req, res) => {
  const lat = Number(req.query.lat ?? 25.8629);
  const lon = Number(req.query.lon ?? 85.7811);
  const locationLabel = String(req.query.label || 'Bihar').slice(0, 80);

  if (Number.isNaN(lat) || Number.isNaN(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
    res.status(400).json({error: 'Invalid latitude or longitude coordinates.'});
    return;
  }

  try {
    const weather = await fetchOpenMeteoWeather(lat, lon, locationLabel);
    res.json(weather);
  } catch (err) {
    res.status(502).json({
      error: `Unable to fetch Open-Meteo weather: ${(err as Error).message}`,
    });
  }
});

app.get('/api/sync/bootstrap', (req, res) => {
  const farmerId = String(req.query.farmerId || '').trim();
  if (!farmerId || farmerId.length > 100) {
    res.status(400).json({error: 'Missing valid farmerId query parameter.'});
    return;
  }
  const workspace = getFarmerWorkspace(farmerId);
  if (!workspace) {
    res.json({found: false});
    return;
  }
  res.json({found: true, workspace});
});

app.post('/api/sync/push', (req, res) => {
  const body = req.body as {operations?: PendingOperation[]};
  if (!Array.isArray(body?.operations)) {
    res.status(400).json({error: 'Expected operations array.'});
    return;
  }

  const processedIds: string[] = [];
  const failedOps: Array<{id: string; error: string}> = [];

  for (const op of body.operations) {
    try {
      const p = op.payload as Record<string, unknown>;
      switch (op.type) {
        case 'upsert_farmer':
          upsertFarmer(p as unknown as FarmerProfile);
          break;
        case 'upsert_farm':
          upsertFarm(p as unknown as Farm);
          break;
        case 'delete_farm':
          deleteFarmById(String(p.farmId), String(p.farmerId));
          break;
        case 'upsert_crop':
          upsertCrop(p as unknown as CropRecord);
          break;
        case 'delete_crop':
          deleteCropById(String(p.cropId), String(p.farmerId));
          break;
        case 'upsert_care_task':
          upsertCareTask(p as unknown as CropCareTask);
          break;
        case 'add_irrigation_log':
          insertIrrigationLog(p as unknown as IrrigationLog);
          break;
        case 'add_note':
          insertFarmNote(p as unknown as FarmNote);
          break;
        case 'save_health_report':
          insertHealthReport(p as unknown as CropHealthReport);
          break;
        case 'save_assistant_message':
          insertAssistantMessage(p as unknown as AssistantMessage);
          break;
        case 'add_history':
          insertHistoryEvent({
            id: String(p.id),
            farmerId: String(p.farmerId),
            farmId: p.farmId ? String(p.farmId) : undefined,
            cropId: p.cropId ? String(p.cropId) : undefined,
            eventType: String(p.eventType),
            summary: String(p.summary),
            details: p.details ? String(p.details) : undefined,
            createdAt: String(p.createdAt),
          });
          break;
        default:
          break;
      }
      processedIds.push(op.id);
    } catch (err) {
      failedOps.push({id: op.id, error: (err as Error).message});
    }
  }

  res.json({
    ok: failedOps.length === 0,
    processedIds,
    failedOps,
    syncedAt: new Date().toISOString(),
  });
});

app.post('/api/ai/crop-health', async (req, res) => {
  const body = req.body as {
    reportId?: string;
    farmerId?: string;
    farmId?: string;
    cropId?: string;
    cropName?: string;
    variety?: string;
    growthStage?: string;
    district?: string;
    soilType?: string;
    observations?: string;
    imageDataUrl?: string;
    language?: LanguageCode;
  };

  if (!body?.cropName || !body?.imageDataUrl) {
    res.status(400).json({error: 'Crop name and crop photograph are required.'});
    return;
  }

  const dataUrlMatch = body.imageDataUrl.match(/^data:(image\/(?:jpeg|jpg|png|webp));base64,([A-Za-z0-9+/=]+)$/i);
  if (!dataUrlMatch) {
    res.status(400).json({error: 'Unsupported image format. Please upload a JPEG, PNG, or WebP photograph.'});
    return;
  }

  const approxBytes = Math.ceil((dataUrlMatch[2].length * 3) / 4);
  if (approxBytes > 4.5 * 1024 * 1024) {
    res.status(413).json({error: 'Compressed photograph exceeds 4.5 MB limit. Please select a smaller image.'});
    return;
  }

  try {
    const {report, modelUsed} = await analyzeCropHealthWithAI({
      cropName: String(body.cropName).slice(0, 80),
      variety: body.variety ? String(body.variety).slice(0, 80) : undefined,
      growthStage: body.growthStage ? String(body.growthStage).slice(0, 80) : undefined,
      district: body.district ? String(body.district).slice(0, 80) : undefined,
      soilType: body.soilType ? String(body.soilType).slice(0, 80) : undefined,
      observations: String(body.observations || '').slice(0, 600),
      imageDataUrl: body.imageDataUrl,
      language: body.language || 'en',
    });

    const savedReport: CropHealthReport = {
      id: body.reportId || `health_${Date.now()}`,
      cropId: body.cropId || 'unknown',
      farmId: body.farmId || 'unknown',
      farmerId: body.farmerId || 'anonymous',
      cropName: body.cropName,
      imageDataUrl: body.imageDataUrl,
      observations: body.observations || '',
      status: 'analyzed',
      report,
      modelUsed,
      createdAt: new Date().toISOString(),
    };

    if (body.farmerId) {
      insertHealthReport(savedReport);
      insertHistoryEvent({
        id: `hist_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        farmerId: body.farmerId,
        farmId: body.farmId,
        cropId: body.cropId,
        eventType: 'health_checkup',
        summary: `AI Crop Health Checkup for ${body.cropName}: ${report.summary.slice(0, 120)}`,
        createdAt: savedReport.createdAt,
      });
    }

    res.json({report: savedReport});
  } catch (err) {
    if (err instanceof AIServiceError) {
      res.status(err.status).json({error: err.message, code: err.code});
      return;
    }
    res.status(503).json({error: `Crop health analysis unavailable: ${(err as Error).message}`});
  }
});

app.post('/api/ai/irrigation', async (req, res) => {
  const body = req.body as {
    farm?: Farm;
    crop?: CropRecord;
    weather?: WeatherData | null;
    recentLogsSummary?: string;
    language?: LanguageCode;
  };

  if (!body?.farm || !body?.crop) {
    res.status(400).json({error: 'Farm and crop details are required.'});
    return;
  }

  try {
    let weatherToUse = body.weather || null;
    if (!weatherToUse && body.farm.lat && body.farm.lon) {
      try {
        weatherToUse = await fetchOpenMeteoWeather(
          body.farm.lat,
          body.farm.lon,
          `${body.farm.block}, ${body.farm.district}`
        );
      } catch {
        // Proceed transparently without live weather if Open-Meteo unreachable
      }
    }

    const {recommendation} = await generateIrrigationAdviceWithAI({
      farm: body.farm,
      crop: body.crop,
      weather: weatherToUse,
      recentLogsSummary: String(body.recentLogsSummary || '').slice(0, 600),
      language: body.language || 'en',
    });

    const fullRec: IrrigationRecommendation = {
      ...recommendation,
      id: `rec_${Date.now()}`,
      farmId: body.farm.id,
      cropId: body.crop.id,
      farmerId: body.farm.farmerId,
      createdAt: new Date().toISOString(),
    };

    insertRecommendation({
      id: fullRec.id,
      farmId: fullRec.farmId,
      cropId: fullRec.cropId,
      farmerId: fullRec.farmerId,
      recType: 'irrigation',
      payload: fullRec,
      createdAt: fullRec.createdAt,
    });

    insertHistoryEvent({
      id: `hist_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      farmerId: body.farm.farmerId,
      farmId: body.farm.id,
      cropId: body.crop.id,
      eventType: 'ai_recommendation',
      summary: `Irrigation Advice (${body.crop.cropName}): ${fullRec.headline}`,
      createdAt: fullRec.createdAt,
    });

    res.json({recommendation: fullRec, weather: weatherToUse});
  } catch (err) {
    if (err instanceof AIServiceError) {
      res.status(err.status).json({error: err.message, code: err.code});
      return;
    }
    res.status(503).json({error: `Irrigation AI service unavailable: ${(err as Error).message}`});
  }
});

app.post('/api/ai/crop-care', async (req, res) => {
  const body = req.body as {
    farm?: Farm;
    crop?: CropRecord;
    language?: LanguageCode;
  };

  if (!body?.farm || !body?.crop) {
    res.status(400).json({error: 'Farm and crop details are required.'});
    return;
  }

  try {
    const {tasks, modelUsed} = await generateCropCarePlanWithAI({
      farm: body.farm,
      crop: body.crop,
      language: body.language || 'en',
    });

    const sowingMs = new Date(body.crop.sowingDate).getTime() || Date.now();
    const nowIso = new Date().toISOString();

    const formattedTasks: CropCareTask[] = tasks.map((t, index) => {
      const dueMs = sowingMs + Math.max(0, Number(t.daysFromSowing || 0)) * 86400000;
      return {
        id: `ai_task_${body.crop!.id}_${Date.now()}_${index}`,
        cropId: body.crop!.id,
        farmId: body.farm!.id,
        farmerId: body.farm!.farmerId,
        title: t.title,
        category: t.category || 'soil_care',
        dueDate: new Date(dueMs).toISOString().slice(0, 10),
        recommendedTiming: t.recommendedTiming,
        importance: t.importance || 'recommended',
        explanation: t.explanation,
        precautions: t.precautions,
        completed: false,
        completedAt: null,
        farmerNotes: '',
        sourceType: 'ai_generated',
        updatedAt: nowIso,
      };
    });

    for (const task of formattedTasks) {
      upsertCareTask(task);
    }

    res.json({tasks: formattedTasks, modelUsed});
  } catch (err) {
    if (err instanceof AIServiceError) {
      res.status(err.status).json({error: err.message, code: err.code});
      return;
    }
    res.status(503).json({error: `Crop care AI unavailable: ${(err as Error).message}`});
  }
});

app.post('/api/ai/assistant', async (req, res) => {
  const body = req.body as {
    question?: string;
    language?: LanguageCode;
    farmer?: FarmerProfile | null;
    farm?: Farm | null;
    crop?: CropRecord | null;
    weather?: WeatherData | null;
    upcomingTasksSummary?: string;
    recentHealthSummary?: string;
    historyMessages?: AssistantMessage[];
  };

  if (!body?.question?.trim()) {
    res.status(400).json({error: 'Question text is required.'});
    return;
  }

  try {
    const {answer, modelUsed} = await askAgriculturalAssistantWithAI({
      question: body.question.trim().slice(0, 1000),
      language: body.language || 'en',
      farmer: body.farmer || null,
      farm: body.farm || null,
      crop: body.crop || null,
      weather: body.weather || null,
      upcomingTasksSummary: String(body.upcomingTasksSummary || '').slice(0, 600),
      recentHealthSummary: String(body.recentHealthSummary || '').slice(0, 600),
      historyMessages: Array.isArray(body.historyMessages) ? body.historyMessages : [],
    });

    const nowIso = new Date().toISOString();
    const reply: AssistantMessage = {
      id: `msg_ai_${Date.now()}`,
      farmerId: body.farmer?.id || 'guest',
      farmId: body.farm?.id,
      cropId: body.crop?.id,
      role: 'assistant',
      content: answer,
      language: body.language || 'en',
      status: 'sent',
      contextLabel: body.crop
        ? `${body.crop.cropName} · ${body.farm?.district || 'Bihar'}`
        : body.farm?.district || 'General Bihar Advisory',
      modelUsed,
      createdAt: nowIso,
    };

    if (body.farmer?.id) {
      insertAssistantMessage(reply);
    }

    res.json({message: reply});
  } catch (err) {
    if (err instanceof AIServiceError) {
      res.status(err.status).json({error: err.message, code: err.code});
      return;
    }
    res.status(503).json({error: `Assistant unavailable: ${(err as Error).message}`});
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(path.resolve('dist/index.html'));

  if (!isProd) {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      plugins: [
        {
          name: 'roottech-disable-hmr-ws-client',
          enforce: 'post',
          transform(code, id) {
            const cleanId = id.split('?')[0].replace(/\\/g, '/');
            if (!cleanId.endsWith('/vite/dist/client/client.mjs')) {
              return;
            }
            const transportPattern =
              /const transport = normalizeModuleRunnerTransport\(\(\(\) => \{[\s\S]*?\}\)\(\)\);/;
            const patched = code
              .replace(
                transportPattern,
                'const transport = normalizeModuleRunnerTransport({ async connect() {}, async disconnect() {}, async send() {} });',
              )
              .replace(
                'transport.connect(createHMRHandler(handleMessage));',
                '/* Vite HMR WebSocket disabled */',
              );
            return {code: patched, map: null};
          },
        },
      ],
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
        watch: process.env.DISABLE_HMR === 'true' ? null : {},
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve('dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`RootTech server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start RootTech server:', err);
  process.exit(1);
});
