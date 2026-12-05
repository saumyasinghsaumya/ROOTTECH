import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {DatabaseSync} from 'node:sqlite';

const DATA_DIR = path.resolve(process.cwd(), 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, {recursive: true});
}

const DB_PATH = path.join(DATA_DIR, 'roottech.db');
const db = new DatabaseSync(DB_PATH);

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = OFF;

  CREATE TABLE IF NOT EXISTS farmers (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    phone TEXT,
    district TEXT NOT NULL,
    block TEXT NOT NULL,
    village TEXT NOT NULL,
    language TEXT NOT NULL DEFAULT 'en',
    is_demo INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS farms (
    id TEXT PRIMARY KEY,
    farmer_id TEXT NOT NULL,
    name TEXT NOT NULL,
    district TEXT NOT NULL,
    block TEXT NOT NULL,
    village TEXT NOT NULL,
    lat REAL NOT NULL,
    lon REAL NOT NULL,
    size_acres REAL NOT NULL,
    soil_type TEXT NOT NULL,
    irrigation_method TEXT NOT NULL,
    water_source TEXT NOT NULL,
    soil_moisture_pct REAL,
    soil_moisture_updated_at TEXT,
    is_demo INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS crops (
    id TEXT PRIMARY KEY,
    farm_id TEXT NOT NULL,
    farmer_id TEXT NOT NULL,
    crop_name TEXT NOT NULL,
    variety TEXT,
    sowing_date TEXT NOT NULL,
    season TEXT NOT NULL,
    growth_stage TEXT NOT NULL,
    notes TEXT,
    status TEXT NOT NULL DEFAULT 'active',
    is_demo INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS care_tasks (
    id TEXT PRIMARY KEY,
    crop_id TEXT NOT NULL,
    farm_id TEXT NOT NULL,
    farmer_id TEXT NOT NULL,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    due_date TEXT NOT NULL,
    recommended_timing TEXT NOT NULL,
    importance TEXT NOT NULL,
    explanation TEXT NOT NULL,
    precautions TEXT NOT NULL,
    completed INTEGER NOT NULL DEFAULT 0,
    completed_at TEXT,
    farmer_notes TEXT,
    source_type TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS irrigation_logs (
    id TEXT PRIMARY KEY,
    farm_id TEXT NOT NULL,
    crop_id TEXT,
    farmer_id TEXT NOT NULL,
    action_type TEXT NOT NULL,
    water_depth_mm REAL,
    duration_hours REAL,
    soil_moisture_input REAL,
    notes TEXT,
    logged_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS recommendations (
    id TEXT PRIMARY KEY,
    farm_id TEXT NOT NULL,
    crop_id TEXT NOT NULL,
    farmer_id TEXT NOT NULL,
    rec_type TEXT NOT NULL,
    payload_json TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS health_reports (
    id TEXT PRIMARY KEY,
    crop_id TEXT NOT NULL,
    farm_id TEXT NOT NULL,
    farmer_id TEXT NOT NULL,
    crop_name TEXT NOT NULL,
    image_data_url TEXT NOT NULL,
    observations TEXT,
    status TEXT NOT NULL,
    report_json TEXT,
    model_used TEXT,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS assistant_messages (
    id TEXT PRIMARY KEY,
    farmer_id TEXT NOT NULL,
    farm_id TEXT,
    crop_id TEXT,
    role TEXT NOT NULL,
    content TEXT NOT NULL,
    language TEXT NOT NULL DEFAULT 'en',
    status TEXT NOT NULL DEFAULT 'sent',
    context_label TEXT,
    model_used TEXT,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS farm_notes (
    id TEXT PRIMARY KEY,
    farm_id TEXT NOT NULL,
    crop_id TEXT,
    farmer_id TEXT NOT NULL,
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS history_events (
    id TEXT PRIMARY KEY,
    farmer_id TEXT NOT NULL,
    farm_id TEXT,
    crop_id TEXT,
    event_type TEXT NOT NULL,
    summary TEXT NOT NULL,
    details TEXT,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS farmer_accounts (
    id TEXT PRIMARY KEY,
    farmer_id TEXT NOT NULL,
    identifier TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    password_salt TEXT NOT NULL,
    created_at TEXT NOT NULL
  );
`);

export function upsertFarmer(f: {
  id: string;
  name: string;
  phone?: string;
  district: string;
  block: string;
  village: string;
  language: string;
  isDemo?: boolean;
  createdAt: string;
  updatedAt: string;
}): void {
  const stmt = db.prepare(`
    INSERT INTO farmers (id, name, phone, district, block, village, language, is_demo, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      name = excluded.name,
      phone = excluded.phone,
      district = excluded.district,
      block = excluded.block,
      village = excluded.village,
      language = excluded.language,
      updated_at = excluded.updated_at
  `);
  stmt.run(
    f.id,
    f.name,
    f.phone ?? null,
    f.district,
    f.block,
    f.village,
    f.language || 'en',
    f.isDemo ? 1 : 0,
    f.createdAt,
    f.updatedAt
  );
}

export function upsertFarm(farm: {
  id: string;
  farmerId: string;
  name: string;
  district: string;
  block: string;
  village: string;
  lat: number;
  lon: number;
  sizeAcres: number;
  soilType: string;
  irrigationMethod: string;
  waterSource: string;
  soilMoisturePct?: number | null;
  soilMoistureUpdatedAt?: string | null;
  isDemo?: boolean;
  createdAt: string;
  updatedAt: string;
}): void {
  const stmt = db.prepare(`
    INSERT INTO farms (
      id, farmer_id, name, district, block, village, lat, lon, size_acres,
      soil_type, irrigation_method, water_source, soil_moisture_pct,
      soil_moisture_updated_at, is_demo, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      name = excluded.name,
      district = excluded.district,
      block = excluded.block,
      village = excluded.village,
      lat = excluded.lat,
      lon = excluded.lon,
      size_acres = excluded.size_acres,
      soil_type = excluded.soil_type,
      irrigation_method = excluded.irrigation_method,
      water_source = excluded.water_source,
      soil_moisture_pct = excluded.soil_moisture_pct,
      soil_moisture_updated_at = excluded.soil_moisture_updated_at,
      updated_at = excluded.updated_at
  `);
  stmt.run(
    farm.id,
    farm.farmerId,
    farm.name,
    farm.district,
    farm.block,
    farm.village,
    farm.lat,
    farm.lon,
    farm.sizeAcres,
    farm.soilType,
    farm.irrigationMethod,
    farm.waterSource,
    farm.soilMoisturePct ?? null,
    farm.soilMoistureUpdatedAt ?? null,
    farm.isDemo ? 1 : 0,
    farm.createdAt,
    farm.updatedAt
  );
}

export function deleteFarmById(farmId: string, farmerId: string): void {
  db.prepare(`DELETE FROM farms WHERE id = ? AND farmer_id = ?`).run(farmId, farmerId);
  db.prepare(`DELETE FROM crops WHERE farm_id = ? AND farmer_id = ?`).run(farmId, farmerId);
  db.prepare(`DELETE FROM care_tasks WHERE farm_id = ? AND farmer_id = ?`).run(farmId, farmerId);
}

export function upsertCrop(crop: {
  id: string;
  farmId: string;
  farmerId: string;
  cropName: string;
  variety?: string;
  sowingDate: string;
  season: string;
  growthStage: string;
  notes?: string;
  status: string;
  isDemo?: boolean;
  createdAt: string;
  updatedAt: string;
}): void {
  const stmt = db.prepare(`
    INSERT INTO crops (
      id, farm_id, farmer_id, crop_name, variety, sowing_date,
      season, growth_stage, notes, status, is_demo, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      farm_id = excluded.farm_id,
      crop_name = excluded.crop_name,
      variety = excluded.variety,
      sowing_date = excluded.sowing_date,
      season = excluded.season,
      growth_stage = excluded.growth_stage,
      notes = excluded.notes,
      status = excluded.status,
      updated_at = excluded.updated_at
  `);
  stmt.run(
    crop.id,
    crop.farmId,
    crop.farmerId,
    crop.cropName,
    crop.variety ?? null,
    crop.sowingDate,
    crop.season,
    crop.growthStage,
    crop.notes ?? null,
    crop.status || 'active',
    crop.isDemo ? 1 : 0,
    crop.createdAt,
    crop.updatedAt
  );
}

export function deleteCropById(cropId: string, farmerId: string): void {
  db.prepare(`DELETE FROM crops WHERE id = ? AND farmer_id = ?`).run(cropId, farmerId);
  db.prepare(`DELETE FROM care_tasks WHERE crop_id = ? AND farmer_id = ?`).run(cropId, farmerId);
}

export function upsertCareTask(task: {
  id: string;
  cropId: string;
  farmId: string;
  farmerId: string;
  title: string;
  category: string;
  dueDate: string;
  recommendedTiming: string;
  importance: string;
  explanation: string;
  precautions: string;
  completed: boolean;
  completedAt?: string | null;
  farmerNotes?: string;
  sourceType: string;
  updatedAt: string;
}): void {
  const stmt = db.prepare(`
    INSERT INTO care_tasks (
      id, crop_id, farm_id, farmer_id, title, category, due_date,
      recommended_timing, importance, explanation, precautions,
      completed, completed_at, farmer_notes, source_type, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      title = excluded.title,
      due_date = excluded.due_date,
      recommended_timing = excluded.recommended_timing,
      importance = excluded.importance,
      explanation = excluded.explanation,
      precautions = excluded.precautions,
      completed = excluded.completed,
      completed_at = excluded.completed_at,
      farmer_notes = excluded.farmer_notes,
      updated_at = excluded.updated_at
  `);
  stmt.run(
    task.id,
    task.cropId,
    task.farmId,
    task.farmerId,
    task.title,
    task.category,
    task.dueDate,
    task.recommendedTiming,
    task.importance,
    task.explanation,
    task.precautions,
    task.completed ? 1 : 0,
    task.completedAt ?? null,
    task.farmerNotes ?? null,
    task.sourceType,
    task.updatedAt
  );
}

export function insertIrrigationLog(log: {
  id: string;
  farmId: string;
  cropId?: string;
  farmerId: string;
  actionType: string;
  waterDepthMm?: number | null;
  durationHours?: number | null;
  soilMoistureInput?: number | null;
  notes?: string;
  loggedAt: string;
}): void {
  db.prepare(`
    INSERT OR REPLACE INTO irrigation_logs (
      id, farm_id, crop_id, farmer_id, action_type,
      water_depth_mm, duration_hours, soil_moisture_input, notes, logged_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    log.id,
    log.farmId,
    log.cropId ?? null,
    log.farmerId,
    log.actionType,
    log.waterDepthMm ?? null,
    log.durationHours ?? null,
    log.soilMoistureInput ?? null,
    log.notes ?? null,
    log.loggedAt
  );
}

export function insertRecommendation(rec: {
  id: string;
  farmId: string;
  cropId: string;
  farmerId: string;
  recType: string;
  payload: unknown;
  createdAt: string;
}): void {
  db.prepare(`
    INSERT OR REPLACE INTO recommendations (
      id, farm_id, crop_id, farmer_id, rec_type, payload_json, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    rec.id,
    rec.farmId,
    rec.cropId,
    rec.farmerId,
    rec.recType,
    JSON.stringify(rec.payload),
    rec.createdAt
  );
}

export function insertHealthReport(rep: {
  id: string;
  cropId: string;
  farmId: string;
  farmerId: string;
  cropName: string;
  imageDataUrl: string;
  observations: string;
  status: string;
  report?: unknown;
  modelUsed?: string;
  createdAt: string;
}): void {
  db.prepare(`
    INSERT OR REPLACE INTO health_reports (
      id, crop_id, farm_id, farmer_id, crop_name, image_data_url,
      observations, status, report_json, model_used, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    rep.id,
    rep.cropId,
    rep.farmId,
    rep.farmerId,
    rep.cropName,
    rep.imageDataUrl,
    rep.observations || '',
    rep.status,
    rep.report ? JSON.stringify(rep.report) : null,
    rep.modelUsed ?? null,
    rep.createdAt
  );
}

export function insertAssistantMessage(msg: {
  id: string;
  farmerId: string;
  farmId?: string;
  cropId?: string;
  role: string;
  content: string;
  language: string;
  status: string;
  contextLabel?: string;
  modelUsed?: string;
  createdAt: string;
}): void {
  db.prepare(`
    INSERT OR REPLACE INTO assistant_messages (
      id, farmer_id, farm_id, crop_id, role, content, language,
      status, context_label, model_used, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    msg.id,
    msg.farmerId,
    msg.farmId ?? null,
    msg.cropId ?? null,
    msg.role,
    msg.content,
    msg.language || 'en',
    msg.status || 'sent',
    msg.contextLabel ?? null,
    msg.modelUsed ?? null,
    msg.createdAt
  );
}

export function insertFarmNote(note: {
  id: string;
  farmId: string;
  cropId?: string;
  farmerId: string;
  title: string;
  body: string;
  createdAt: string;
}): void {
  db.prepare(`
    INSERT OR REPLACE INTO farm_notes (id, farm_id, crop_id, farmer_id, title, body, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    note.id,
    note.farmId,
    note.cropId ?? null,
    note.farmerId,
    note.title,
    note.body,
    note.createdAt
  );
}

export function insertHistoryEvent(ev: {
  id: string;
  farmerId: string;
  farmId?: string;
  cropId?: string;
  eventType: string;
  summary: string;
  details?: string;
  createdAt: string;
}): void {
  db.prepare(`
    INSERT OR REPLACE INTO history_events (
      id, farmer_id, farm_id, crop_id, event_type, summary, details, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    ev.id,
    ev.farmerId,
    ev.farmId ?? null,
    ev.cropId ?? null,
    ev.eventType,
    ev.summary,
    ev.details ?? null,
    ev.createdAt
  );
}

export function getFarmerWorkspace(farmerId: string) {
  const farmerRow = db.prepare(`SELECT * FROM farmers WHERE id = ?`).get(farmerId) as Record<string, unknown> | undefined;
  if (!farmerRow) return null;

  const farms = (db.prepare(`SELECT * FROM farms WHERE farmer_id = ? ORDER BY created_at DESC`).all(farmerId) as Array<Record<string, unknown>>).map((r) => ({
    id: String(r.id),
    farmerId: String(r.farmer_id),
    name: String(r.name),
    district: String(r.district),
    block: String(r.block),
    village: String(r.village),
    lat: Number(r.lat),
    lon: Number(r.lon),
    sizeAcres: Number(r.size_acres),
    soilType: String(r.soil_type),
    irrigationMethod: String(r.irrigation_method),
    waterSource: String(r.water_source),
    soilMoisturePct: r.soil_moisture_pct != null ? Number(r.soil_moisture_pct) : null,
    soilMoistureUpdatedAt: r.soil_moisture_updated_at ? String(r.soil_moisture_updated_at) : null,
    isDemo: Boolean(r.is_demo),
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
  }));

  const crops = (db.prepare(`SELECT * FROM crops WHERE farmer_id = ? ORDER BY created_at DESC`).all(farmerId) as Array<Record<string, unknown>>).map((r) => ({
    id: String(r.id),
    farmId: String(r.farm_id),
    farmerId: String(r.farmer_id),
    cropName: String(r.crop_name),
    variety: r.variety ? String(r.variety) : '',
    sowingDate: String(r.sowing_date),
    season: String(r.season),
    growthStage: String(r.growth_stage),
    notes: r.notes ? String(r.notes) : '',
    status: String(r.status),
    isDemo: Boolean(r.is_demo),
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
  }));

  const tasks = (db.prepare(`SELECT * FROM care_tasks WHERE farmer_id = ? ORDER BY due_date ASC`).all(farmerId) as Array<Record<string, unknown>>).map((r) => ({
    id: String(r.id),
    cropId: String(r.crop_id),
    farmId: String(r.farm_id),
    farmerId: String(r.farmer_id),
    title: String(r.title),
    category: String(r.category),
    dueDate: String(r.due_date),
    recommendedTiming: String(r.recommended_timing),
    importance: String(r.importance),
    explanation: String(r.explanation),
    precautions: String(r.precautions),
    completed: Boolean(r.completed),
    completedAt: r.completed_at ? String(r.completed_at) : null,
    farmerNotes: r.farmer_notes ? String(r.farmer_notes) : '',
    sourceType: String(r.source_type),
    updatedAt: String(r.updated_at),
  }));

  const irrigationLogs = (db.prepare(`SELECT * FROM irrigation_logs WHERE farmer_id = ? ORDER BY logged_at DESC`).all(farmerId) as Array<Record<string, unknown>>).map((r) => ({
    id: String(r.id),
    farmId: String(r.farm_id),
    cropId: r.crop_id ? String(r.crop_id) : undefined,
    farmerId: String(r.farmer_id),
    actionType: String(r.action_type),
    waterDepthMm: r.water_depth_mm != null ? Number(r.water_depth_mm) : null,
    durationHours: r.duration_hours != null ? Number(r.duration_hours) : null,
    soilMoistureInput: r.soil_moisture_input != null ? Number(r.soil_moisture_input) : null,
    notes: r.notes ? String(r.notes) : '',
    loggedAt: String(r.logged_at),
  }));

  const recommendations = (db.prepare(`SELECT * FROM recommendations WHERE farmer_id = ? ORDER BY created_at DESC LIMIT 25`).all(farmerId) as Array<Record<string, unknown>>)
    .map((r) => {
      try {
        return JSON.parse(String(r.payload_json));
      } catch {
        return null;
      }
    })
    .filter(Boolean);

  const healthReports = (db.prepare(`SELECT * FROM health_reports WHERE farmer_id = ? ORDER BY created_at DESC LIMIT 30`).all(farmerId) as Array<Record<string, unknown>>).map((r) => ({
    id: String(r.id),
    cropId: String(r.crop_id),
    farmId: String(r.farm_id),
    farmerId: String(r.farmer_id),
    cropName: String(r.crop_name),
    imageDataUrl: String(r.image_data_url),
    observations: r.observations ? String(r.observations) : '',
    status: String(r.status),
    report: r.report_json ? JSON.parse(String(r.report_json)) : undefined,
    modelUsed: r.model_used ? String(r.model_used) : undefined,
    createdAt: String(r.created_at),
  }));

  const assistantMessages = (db.prepare(`SELECT * FROM assistant_messages WHERE farmer_id = ? ORDER BY created_at ASC LIMIT 80`).all(farmerId) as Array<Record<string, unknown>>).map((r) => ({
    id: String(r.id),
    farmerId: String(r.farmer_id),
    farmId: r.farm_id ? String(r.farm_id) : undefined,
    cropId: r.crop_id ? String(r.crop_id) : undefined,
    role: String(r.role),
    content: String(r.content),
    language: String(r.language),
    status: String(r.status),
    contextLabel: r.context_label ? String(r.context_label) : undefined,
    modelUsed: r.model_used ? String(r.model_used) : undefined,
    createdAt: String(r.created_at),
  }));

  const notes = (db.prepare(`SELECT * FROM farm_notes WHERE farmer_id = ? ORDER BY created_at DESC LIMIT 50`).all(farmerId) as Array<Record<string, unknown>>).map((r) => ({
    id: String(r.id),
    farmId: String(r.farm_id),
    cropId: r.crop_id ? String(r.crop_id) : undefined,
    farmerId: String(r.farmer_id),
    title: String(r.title),
    body: String(r.body),
    createdAt: String(r.created_at),
  }));

  const history = (db.prepare(`SELECT * FROM history_events WHERE farmer_id = ? ORDER BY created_at DESC LIMIT 100`).all(farmerId) as Array<Record<string, unknown>>).map((r) => ({
    id: String(r.id),
    farmerId: String(r.farmer_id),
    farmId: r.farm_id ? String(r.farm_id) : undefined,
    cropId: r.crop_id ? String(r.crop_id) : undefined,
    eventType: String(r.event_type),
    summary: String(r.summary),
    details: r.details ? String(r.details) : undefined,
    createdAt: String(r.created_at),
  }));

  return {
    farmer: {
      id: String(farmerRow.id),
      name: String(farmerRow.name),
      phone: farmerRow.phone ? String(farmerRow.phone) : '',
      district: String(farmerRow.district),
      block: String(farmerRow.block),
      village: String(farmerRow.village),
      language: String(farmerRow.language),
      isDemo: Boolean(farmerRow.is_demo),
      createdAt: String(farmerRow.created_at),
      updatedAt: String(farmerRow.updated_at),
    },
    farms,
    crops,
    tasks,
    irrigationLogs,
    recommendations,
    healthReports,
    assistantMessages,
    notes,
    history,
  };
}

function normalizeIdentifier(raw: string): string {
  return raw.trim().toLowerCase().replace(/\s+/g, '');
}

export function findAccountByIdentifier(identifier: string): {
  id: string;
  farmerId: string;
  identifier: string;
} | null {
  const norm = normalizeIdentifier(identifier);
  if (!norm) return null;
  const row = db
    .prepare(`SELECT id, farmer_id, identifier FROM farmer_accounts WHERE identifier = ?`)
    .get(norm) as Record<string, unknown> | undefined;
  if (!row) return null;
  return {
    id: String(row.id),
    farmerId: String(row.farmer_id),
    identifier: String(row.identifier),
  };
}

export function registerFarmerAccount(input: {
  identifier: string;
  password: string;
  farmerId: string;
}): {id: string; farmerId: string; identifier: string} {
  const norm = normalizeIdentifier(input.identifier);
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(input.password, salt, 64).toString('hex');
  const id = `acct_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
  const createdAt = new Date().toISOString();

  db.prepare(`
    INSERT INTO farmer_accounts (id, farmer_id, identifier, password_hash, password_salt, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(id, input.farmerId, norm, hash, salt, createdAt);

  return {id, farmerId: input.farmerId, identifier: norm};
}

export function verifyFarmerAccount(identifier: string, password: string): string | null {
  const norm = normalizeIdentifier(identifier);
  if (!norm || !password) return null;
  const row = db
    .prepare(`SELECT farmer_id, password_hash, password_salt FROM farmer_accounts WHERE identifier = ?`)
    .get(norm) as Record<string, unknown> | undefined;
  if (!row) return null;

  const expectedHex = String(row.password_hash);
  const salt = String(row.password_salt);
  const actualBuf = crypto.scryptSync(password, salt, 64);
  const expectedBuf = Buffer.from(expectedHex, 'hex');
  if (actualBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(actualBuf, expectedBuf)) return null;
  return String(row.farmer_id);
}

