import {GoogleGenAI} from '@google/genai';
import type {
  AssistantMessage,
  CropCareTask,
  CropHealthStructuredReport,
  CropRecord,
  Farm,
  FarmerProfile,
  IrrigationRecommendation,
  LanguageCode,
  WeatherData,
} from '../../src/types/agri.ts';

const OPENROUTER_ENDPOINT = 'https://openrouter.ai/api/v1/chat/completions';
const DEFAULT_TEXT_MODEL = process.env.OPENROUTER_TEXT_MODEL || 'google/gemini-2.5-flash';
const DEFAULT_VISION_MODEL = process.env.OPENROUTER_VISION_MODEL || 'google/gemini-2.5-flash';

export class AIServiceError extends Error {
  status: number;
  code: string;

  constructor(message: string, status = 503, code = 'AI_SERVICE_UNAVAILABLE') {
    super(message);
    this.status = status;
    this.code = code;
  }
}

function getOpenRouterKey(): string {
  const key = (process.env.OPENROUTER_API_KEY || '').trim();
  if (!key || key === 'MY_OPENROUTER_API_KEY') return '';
  return key;
}

function getGeminiFallbackKey(): string {
  const key = (process.env.GEMINI_API_KEY || '').trim();
  if (!key || key === 'MY_GEMINI_API_KEY') return '';
  return key;
}

export function getAIStatus() {
  const openrouterConfigured = Boolean(getOpenRouterKey());
  const geminiFallbackConfigured = Boolean(getGeminiFallbackKey());
  return {
    openrouterConfigured,
    geminiFallbackConfigured,
    activeProvider: openrouterConfigured
      ? 'openrouter'
      : geminiFallbackConfigured
        ? 'gemini-fallback'
        : 'unconfigured',
    textModel: DEFAULT_TEXT_MODEL,
    visionModel: DEFAULT_VISION_MODEL,
  };
}

function languageInstruction(lang: LanguageCode): string {
  if (lang === 'hi') {
    return 'Respond in clear, farmer-friendly Hindi (Devanagari script) using simple agricultural terms understood in Bihar.';
  }
  if (lang === 'bho') {
    return 'Respond in natural, respectful Bhojpuri (Devanagari script) mixed with clear common Hindi agricultural terms where needed so Bihar farmers easily understand.';
  }
  if (lang === 'mai') {
    return 'Respond in natural, respectful Maithili (Devanagari script) suited for farmers of Mithila / North Bihar, keeping technical crop terms clear.';
  }
  if (lang === 'mag') {
    return 'Respond in natural, respectful Magahi (Devanagari script) suited for farmers of Magadh / South-Central Bihar, keeping technical crop terms clear.';
  }
  if (lang === 'anp') {
    return 'Respond in natural, respectful Angika (Devanagari script) suited for farmers of Bhagalpur and Eastern Bihar, keeping technical crop terms clear.';
  }
  return 'Respond in clear, concise, practical English suited for farmers and extension workers in Bihar, India.';
}

function extractJsonBlock<T>(text: string): T {
  const cleaned = text
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```$/i, '')
    .trim();
  const firstBrace = cleaned.indexOf('{');
  const firstBracket = cleaned.indexOf('[');
  let start = 0;
  if (firstBrace >= 0 && (firstBracket === -1 || firstBrace < firstBracket)) {
    start = firstBrace;
  } else if (firstBracket >= 0) {
    start = firstBracket;
  }
  const sliced = cleaned.slice(start);
  return JSON.parse(sliced) as T;
}

type OpenRouterContentPart =
  | {type: 'text'; text: string}
  | {type: 'image_url'; image_url: {url: string}};

async function callModel(options: {
  messages: Array<{role: 'system' | 'user' | 'assistant'; content: string | OpenRouterContentPart[]}>;
  vision?: boolean;
  temperature?: number;
  jsonMode?: boolean;
}): Promise<{text: string; modelUsed: string}> {
  const openrouterKey = getOpenRouterKey();
  const model = options.vision ? DEFAULT_VISION_MODEL : DEFAULT_TEXT_MODEL;

  if (openrouterKey) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 30000);
    try {
      const body: Record<string, unknown> = {
        model,
        messages: options.messages,
        temperature: options.temperature ?? 0.3,
      };
      if (options.jsonMode) {
        body.response_format = {type: 'json_object'};
      }

      const response = await fetch(OPENROUTER_ENDPOINT, {
        method: 'POST',
        signal: controller.signal,
        headers: {
          Authorization: `Bearer ${openrouterKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': process.env.APP_URL || 'https://roottech.agri',
          'X-Title': 'RootTech Bihar AgriTech',
        },
        body: JSON.stringify(body),
      });

      if (response.status === 429) {
        throw new AIServiceError(
          'OpenRouter rate limit reached. Please wait a moment and try again; your saved data is safe.',
          429,
          'RATE_LIMITED'
        );
      }

      if (!response.ok) {
        const errText = await response.text().catch(() => '');
        throw new AIServiceError(
          `OpenRouter request failed (${response.status}): ${errText.slice(0, 180) || response.statusText}`,
          response.status >= 500 ? 503 : response.status,
          'OPENROUTER_ERROR'
        );
      }

      const payload = (await response.json()) as {
        model?: string;
        choices?: Array<{message?: {content?: string}}>;
      };
      const text = payload.choices?.[0]?.message?.content?.trim();
      if (!text) {
        throw new AIServiceError('OpenRouter returned an empty response.', 502, 'EMPTY_RESPONSE');
      }
      return {text, modelUsed: payload.model || model};
    } catch (err) {
      if (err instanceof AIServiceError) throw err;
      if ((err as Error)?.name === 'AbortError') {
        throw new AIServiceError(
          'AI request timed out on slow connection. Your local records remain saved.',
          504,
          'TIMEOUT'
        );
      }
      throw new AIServiceError(
        `Unable to reach OpenRouter service: ${(err as Error).message}`,
        503,
        'NETWORK_ERROR'
      );
    } finally {
      clearTimeout(timer);
    }
  }

  // Secondary fallback only if user has GEMINI_API_KEY configured in AI Studio Secrets
  const geminiKey = getGeminiFallbackKey();
  if (geminiKey) {
    const ai = new GoogleGenAI({apiKey: geminiKey});
    const geminiParts: Array<{text?: string; inlineData?: {mimeType: string; data: string}}> = [];
    for (const msg of options.messages) {
      if (typeof msg.content === 'string') {
        geminiParts.push({text: `${msg.role.toUpperCase()}: ${msg.content}`});
      } else {
        for (const p of msg.content) {
          if (p.type === 'text') {
            geminiParts.push({text: p.text});
          } else if (p.type === 'image_url') {
            const match = p.image_url.url.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
            if (match) {
              geminiParts.push({
                inlineData: {mimeType: match[1], data: match[2]},
              });
            }
          }
        }
      }
    }
    const resp = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: geminiParts,
    });
    const text = resp.text?.trim();
    if (!text) {
      throw new AIServiceError('AI service returned an empty response.', 502, 'EMPTY_RESPONSE');
    }
    return {text, modelUsed: 'gemini-2.5-flash (server key)'};
  }

  throw new AIServiceError(
    'OPENROUTER_API_KEY is not configured. Please add OPENROUTER_API_KEY in AI Studio Secrets to run live AI analysis.',
    503,
    'AI_KEY_MISSING'
  );
}

export async function analyzeCropHealthWithAI(input: {
  cropName: string;
  variety?: string;
  growthStage?: string;
  district?: string;
  soilType?: string;
  observations: string;
  imageDataUrl: string;
  language: LanguageCode;
}): Promise<{report: CropHealthStructuredReport; modelUsed: string}> {
  const systemPrompt = `You are an agricultural plant pathology and crop health triage advisor supporting farmers in Bihar, India.
Analyze the uploaded crop/leaf photograph honestly and conservatively.
Rules:
1. Never present a guess as a confirmed laboratory diagnosis.
2. If the image is blurry, too dark, not a plant, or lacks visible symptoms, set "imageClarityOk": false and politely ask for a clearer daylight close-up photo in "clarityNote".
3. Never give unsafe or exact chemical pesticide dosages; recommend safe cultural practices and consulting a local Krishi Vigyan Kendra (KVK) or agricultural officer before major chemical sprays.
4. ${languageInstruction(input.language)}
5. Output ONLY valid JSON matching this exact schema:
{
  "imageClarityOk": boolean,
  "clarityNote": string,
  "cropIdentification": string,
  "visibleSymptoms": string[],
  "possibleDiseases": string[],
  "possiblePests": string[],
  "nutrientDeficiencies": string[],
  "alternativeExplanations": string[],
  "confidenceAssessment": "low" | "moderate" | "high",
  "confidenceReason": string,
  "summary": string,
  "nextSteps": string[],
  "preventiveMeasures": string[],
  "whenToConsultExpert": string
}`;

  const userContext = `Farm Context:
- District: ${input.district || 'Bihar'}
- Soil: ${input.soilType || 'Not specified'}
- Selected Crop: ${input.cropName} ${input.variety ? `(${input.variety})` : ''}
- Growth Stage: ${input.growthStage || 'Not specified'}
- Farmer Observations: ${input.observations || 'None provided'}`;

  const {text, modelUsed} = await callModel({
    vision: true,
    jsonMode: true,
    temperature: 0.2,
    messages: [
      {role: 'system', content: systemPrompt},
      {
        role: 'user',
        content: [
          {type: 'text', text: userContext},
          {type: 'image_url', image_url: {url: input.imageDataUrl}},
        ],
      },
    ],
  });

  const parsed = extractJsonBlock<CropHealthStructuredReport>(text);
  return {report: parsed, modelUsed};
}

export async function generateIrrigationAdviceWithAI(input: {
  farm: Farm;
  crop: CropRecord;
  weather: WeatherData | null;
  recentLogsSummary: string;
  language: LanguageCode;
}): Promise<{
  recommendation: Omit<IrrigationRecommendation, 'id' | 'farmId' | 'cropId' | 'farmerId' | 'createdAt'>;
  modelUsed: string;
}> {
  const systemPrompt = `You are a Bihar agricultural irrigation planning advisor.
Generate practical, transparent irrigation guidance using ONLY the farmer-supplied data and real weather data provided.
Rules:
1. Never claim physical soil sensors are connected unless the farmer manually entered a moisture reading.
2. Distinguish clearly between farmer-provided inputs, live Open-Meteo weather data, and calculated estimates.
3. If weather or sowing info is missing, list what is missing in "missingInformation".
4. ${languageInstruction(input.language)}
5. Output ONLY valid JSON matching this schema:
{
  "decision": "irrigate_soon" | "postpone" | "monitor" | "insufficient_data",
  "headline": string,
  "reasoning": string,
  "suggestedNextWindow": string (concrete farmer-friendly timing, e.g. "Early morning tomorrow" or "Wait 2-3 days after expected rain"),
  "reviewWindowHours": number,
  "waterManagementTips": string[],
  "missingInformation": string[],
  "dataTransparency": {
    "farmerProvided": string[],
    "liveWeatherData": string[],
    "calculatedEstimates": string[],
    "aiAdvisoryNote": string
  }
}`;

  const weatherText = input.weather
    ? `Open-Meteo Weather (${input.weather.fetchedAt}):
- Current Temp: ${input.weather.current.temperatureC}°C, Humidity: ${input.weather.current.humidityPct}%
- Past 3 Days Rainfall: ${input.weather.past3DaysRainMm} mm
- Next 48h Expected Rain: ${input.weather.next48hRainMm} mm (Max probability: ${input.weather.next48hRainProbPct}%)`
    : 'Live weather data unavailable (offline or failed).';

  const userPrompt = `Farm & Crop Profile:
- Location: ${input.farm.village}, ${input.farm.block}, ${input.farm.district}, Bihar
- Farm Size: ${input.farm.sizeAcres} acres
- Soil Type: ${input.farm.soilType}
- Irrigation Method: ${input.farm.irrigationMethod} (Water source: ${input.farm.waterSource})
- Farmer-Entered Soil Moisture: ${input.farm.soilMoisturePct != null ? `${input.farm.soilMoisturePct}%` : 'Not entered'}
- Crop: ${input.crop.cropName} ${input.crop.variety ? `(${input.crop.variety})` : ''}
- Sowing Date: ${input.crop.sowingDate}, Growth Stage: ${input.crop.growthStage}
- Recent Irrigation Logs: ${input.recentLogsSummary || 'None logged'}
${weatherText}`;

  const {text, modelUsed} = await callModel({
    vision: false,
    jsonMode: true,
    temperature: 0.25,
    messages: [
      {role: 'system', content: systemPrompt},
      {role: 'user', content: userPrompt},
    ],
  });

  const parsed = extractJsonBlock<
    Omit<
      IrrigationRecommendation,
      'id' | 'farmId' | 'cropId' | 'farmerId' | 'createdAt' | 'source' | 'modelUsed'
    >
  >(text);

  return {
    recommendation: {
      ...parsed,
      source: 'openrouter_ai',
      modelUsed,
    },
    modelUsed,
  };
}

export async function generateCropCarePlanWithAI(input: {
  farm: Farm;
  crop: CropRecord;
  language: LanguageCode;
}): Promise<{
  tasks: Array<{
    title: string;
    category: CropCareTask['category'];
    daysFromSowing: number;
    recommendedTiming: string;
    importance: CropCareTask['importance'];
    explanation: string;
    precautions: string;
  }>;
  modelUsed: string;
}> {
  const systemPrompt = `You are a Bihar agricultural crop-care planner.
Create a realistic, stage-specific crop care schedule tailored to Bihar farming practices.
Rules:
1. Never invent government subsidy schemes or unverified chemical brand names.
2. Focus on agronomic timing, soil/moisture checks, balanced nutrition reminders (referring to KVK/soil health card), weed management, and pest scouting.
3. ${languageInstruction(input.language)}
4. Output ONLY valid JSON matching:
{
  "tasks": [
    {
      "title": string,
      "category": "irrigation" | "fertilizer" | "weed_management" | "pest_prevention" | "soil_care" | "harvest",
      "daysFromSowing": number,
      "recommendedTiming": string,
      "importance": "critical" | "recommended" | "routine",
      "explanation": string,
      "precautions": string
    }
  ]
}`;

  const userPrompt = `Generate 5-6 high-value crop care milestones for:
- District: ${input.farm.district} (${input.farm.soilType})
- Crop: ${input.crop.cropName} ${input.crop.variety || ''} (${input.crop.season} season)
- Sowing Date: ${input.crop.sowingDate}
- Current Growth Stage: ${input.crop.growthStage}
- Irrigation Method: ${input.farm.irrigationMethod}`;

  const {text, modelUsed} = await callModel({
    vision: false,
    jsonMode: true,
    temperature: 0.3,
    messages: [
      {role: 'system', content: systemPrompt},
      {role: 'user', content: userPrompt},
    ],
  });

  const parsed = extractJsonBlock<{
    tasks: Array<{
      title: string;
      category: CropCareTask['category'];
      daysFromSowing: number;
      recommendedTiming: string;
      importance: CropCareTask['importance'];
      explanation: string;
      precautions: string;
    }>;
  }>(text);

  return {tasks: parsed.tasks || [], modelUsed};
}

export async function askAgriculturalAssistantWithAI(input: {
  question: string;
  language: LanguageCode;
  farmer: FarmerProfile | null;
  farm: Farm | null;
  crop: CropRecord | null;
  weather: WeatherData | null;
  upcomingTasksSummary: string;
  recentHealthSummary: string;
  historyMessages: AssistantMessage[];
}): Promise<{answer: string; modelUsed: string}> {
  const systemPrompt = `You are RootTech's AI Agricultural Assistant for farmers in Bihar, India.
Provide practical, respectful, structured guidance grounded in the farmer's registered profile below.
Rules:
1. Clearly separate what comes from the farmer's registered local profile/weather vs. general agricultural best practices.
2. Never fabricate live sensor readings, government schemes, or unsafe chemical dosages.
3. Recommend consulting the district Krishi Vigyan Kendra (KVK) for severe disease outbreaks or soil-test dosage adjustments.
4. Keep responses concise, bulleted for readability on small Android phone screens.
5. Detect the language of the latest user question and reply in that same language, regardless of the app's selected language.
6. Match the question's script when practical. For code-switched questions, use the dominant language. Do not let older messages in the conversation determine the reply language when the latest question uses a different language.
7. Use the app's selected language only as a fallback when the latest question is too short or ambiguous to identify: ${languageInstruction(input.language)}`;

  const contextBlock = `Registered Context:
- Farmer: ${input.farmer?.name || 'Guest'} (${input.farmer?.district || 'Bihar'}, ${input.farmer?.block || ''})
- Farm: ${input.farm ? `${input.farm.name}, ${input.farm.sizeAcres} acres, Soil: ${input.farm.soilType}, Irrigation: ${input.farm.irrigationMethod}` : 'No farm registered yet'}
- Active Crop: ${input.crop ? `${input.crop.cropName} (${input.crop.variety || 'standard'}), Sown: ${input.crop.sowingDate}, Stage: ${input.crop.growthStage}` : 'None selected'}
- Weather: ${input.weather ? `${input.weather.current.temperatureC}°C, Humidity ${input.weather.current.humidityPct}%, Past 3d rain ${input.weather.past3DaysRainMm} mm, Next 48h forecast ${input.weather.next48hRainMm} mm (${input.weather.next48hRainProbPct}% prob)` : 'Offline / not fetched'}
- Upcoming Tasks: ${input.upcomingTasksSummary || 'None'}
- Latest Health Checkup: ${input.recentHealthSummary || 'None'}`;

  const recentChat = input.historyMessages.slice(-6).map((m) => ({
    role: m.role as 'user' | 'assistant',
    content: m.content,
  }));

  const {text, modelUsed} = await callModel({
    vision: false,
    jsonMode: false,
    temperature: 0.35,
    messages: [
      {role: 'system', content: `${systemPrompt}\n\n${contextBlock}`},
      ...recentChat,
      {role: 'user', content: input.question},
    ],
  });

  return {answer: text, modelUsed};
}
