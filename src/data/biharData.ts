import type {
  CropCareTask,
  CropHealthReport,
  CropRecord,
  CropStage,
  Farm,
  FarmerProfile,
  FarmNote,
  IrrigationLog,
  IrrigationMethod,
  IrrigationRecommendation,
  SeasonType,
  SoilType,
  WaterSource,
} from '../types/agri.ts';

export interface BiharDistrictInfo {
  name: string;
  agroZone: string;
  lat: number;
  lon: number;
  defaultSoil: SoilType;
  blocks: string[];
}

export const BIHAR_DISTRICTS: BiharDistrictInfo[] = [
  {
    name: 'Samastipur',
    agroZone: 'North West Alluvial Plain (Zone I)',
    lat: 25.8629,
    lon: 85.7811,
    defaultSoil: 'Alluvial (Gangetic Loam)',
    blocks: ['Pusa', 'Kalyanpur', 'Tajpur', 'Warisnagar', 'Rosera', 'Dalsinghsarai'],
  },
  {
    name: 'Patna',
    agroZone: 'South Bihar Alluvial Plain (Zone IIIB)',
    lat: 25.5941,
    lon: 85.1376,
    defaultSoil: 'Clay Loam (Kewal)',
    blocks: ['Bihta', 'Phulwari Sharif', 'Danapur', 'Barh', 'Masaurhi', 'Mokama'],
  },
  {
    name: 'Muzaffarpur',
    agroZone: 'North West Alluvial Plain (Zone I)',
    lat: 26.1209,
    lon: 85.3647,
    defaultSoil: 'Sandy Loam (Balsundari)',
    blocks: ['Kanti', 'Mushahri', 'Kurhani', 'Sakra', 'Bochahan', 'Motipur'],
  },
  {
    name: 'Nalanda',
    agroZone: 'South Bihar Alluvial Plain (Zone IIIB)',
    lat: 25.1365,
    lon: 85.4439,
    defaultSoil: 'Clay Loam (Kewal)',
    blocks: ['Biharsharif', 'Rajgir', 'Hilsa', 'Asthawan', 'Silao', 'Noorsarai'],
  },
  {
    name: 'Darbhanga',
    agroZone: 'North West Alluvial Plain (Zone I)',
    lat: 26.1542,
    lon: 85.8918,
    defaultSoil: 'Alluvial (Gangetic Loam)',
    blocks: ['Bahadurpur', 'Keoti', 'Jale', 'Benipur', 'Biraul', 'Hayaghat'],
  },
  {
    name: 'Gaya',
    agroZone: 'South Bihar Alluvial Plain (Zone IIIB)',
    lat: 24.7914,
    lon: 85.0002,
    defaultSoil: 'Red & Yellow Soil',
    blocks: ['Bodh Gaya', 'Tekari', 'Sherghati', 'Belaganj', 'Wazirganj', 'Dobhi'],
  },
  {
    name: 'Bhagalpur',
    agroZone: 'South Bihar Alluvial Plain (Zone IIIA)',
    lat: 25.2425,
    lon: 86.9842,
    defaultSoil: 'Silty Loam (Tal)',
    blocks: ['Sabour', 'Kahalgaon', 'Sultanganj', 'Naugachhia', 'Nathnagar', 'Pirpainti'],
  },
  {
    name: 'Purnia',
    agroZone: 'North East Alluvial Plain (Zone II)',
    lat: 25.7771,
    lon: 87.4753,
    defaultSoil: 'Sandy Loam (Balsundari)',
    blocks: ['Kasba', 'Banmankhi', 'Dhamdaha', 'Baisi', 'Rupauli', 'Jalalgarh'],
  },
  {
    name: 'Begusarai',
    agroZone: 'North West Alluvial Plain (Zone I)',
    lat: 25.4182,
    lon: 86.1272,
    defaultSoil: 'Alluvial (Gangetic Loam)',
    blocks: ['Barauni', 'Teghra', 'Bakhri', 'Ballia', 'Cheria Bariarpur', 'Bachhwara'],
  },
  {
    name: 'Vaishali',
    agroZone: 'North West Alluvial Plain (Zone I)',
    lat: 25.6858,
    lon: 85.2145,
    defaultSoil: 'Alluvial (Gangetic Loam)',
    blocks: ['Hajipur', 'Mahnar', 'Mahua', 'Lalganj', 'Bidupur', 'Raghopur'],
  },
  {
    name: 'Rohtas',
    agroZone: 'South Bihar Alluvial Plain (Zone IIIB)',
    lat: 24.9531,
    lon: 84.0119,
    defaultSoil: 'Clay Loam (Kewal)',
    blocks: ['Sasaram', 'Dehri', 'Bikramganj', 'Nokha', 'Kargahar', 'Kochas'],
  },
  {
    name: 'Madhubani',
    agroZone: 'North West Alluvial Plain (Zone I)',
    lat: 26.3537,
    lon: 86.0717,
    defaultSoil: 'Alluvial (Gangetic Loam)',
    blocks: ['Rahika', 'Jhanjharpur', 'Benipatti', 'Jainagar', 'Bisfi', 'Phulparas'],
  },
  {
    name: 'East Champaran',
    agroZone: 'North West Alluvial Plain (Zone I)',
    lat: 26.647,
    lon: 84.9189,
    defaultSoil: 'Sandy Loam (Balsundari)',
    blocks: ['Motihari', 'Chakia', 'Raxaul', 'Areraj', 'Dhaka', 'Piprakothi'],
  },
  {
    name: 'Saran',
    agroZone: 'North West Alluvial Plain (Zone I)',
    lat: 25.7818,
    lon: 84.7495,
    defaultSoil: 'Alluvial (Gangetic Loam)',
    blocks: ['Chapra', 'Sonepur', 'Marhaura', 'Dighwara', 'Ekma', 'Parsa'],
  },
  {
    name: 'Sitamarhi',
    agroZone: 'North West Alluvial Plain (Zone I)',
    lat: 26.5887,
    lon: 85.5013,
    defaultSoil: 'Alluvial (Gangetic Loam)',
    blocks: ['Dumra', 'Pupri', 'Belsand', 'Runnisaidpur', 'Bairgania', 'Sursand'],
  },
];

export const SOIL_TYPES: SoilType[] = [
  'Alluvial (Gangetic Loam)',
  'Clay Loam (Kewal)',
  'Sandy Loam (Balsundari)',
  'Silty Loam (Tal)',
  'Red & Yellow Soil',
];

export const IRRIGATION_METHODS: IrrigationMethod[] = [
  'Tube Well / Borewell',
  'Canal Irrigation',
  'Drip Irrigation',
  'Sprinkler',
  'Diesel Pump',
  'Rainfed',
];

export const WATER_SOURCES: WaterSource[] = [
  'Groundwater Borewell',
  'Government Canal',
  'River / Tributary',
  'Farm Pond / Ahar-Pyne',
  'Monsoon Rainfall',
];

export const CROP_STAGES: CropStage[] = [
  'Germination / Emergence',
  'Seedling / Establishment',
  'Vegetative / Tillering',
  'Flowering / Heading',
  'Grain Filling / Pod Development',
  'Maturation / Pre-Harvest',
];

export interface BiharCropCatalogItem {
  name: string;
  hindiName: string;
  season: SeasonType;
  commonVarieties: string[];
  cycleDays: number;
  waterNeedMm: string;
  criticalStages: string[];
  careTemplate: Array<{
    title: string;
    category: CropCareTask['category'];
    daysAfterSowing: number;
    recommendedTiming: string;
    importance: CropCareTask['importance'];
    explanation: string;
    precautions: string;
  }>;
}

export const BIHAR_CROPS: BiharCropCatalogItem[] = [
  {
    name: 'Wheat',
    hindiName: 'गेहूँ (Gehun)',
    season: 'Rabi',
    commonVarieties: ['HD-2967', 'HD-3086', 'DBW-187', 'Sabour Samriddhi', 'HI-1563'],
    cycleDays: 130,
    waterNeedMm: '350–450 mm across 4–5 irrigations',
    criticalStages: ['CRI Stage (21 DAS)', 'Tillering (40–45 DAS)', 'Flowering (80–85 DAS)', 'Milking (100–105 DAS)'],
    careTemplate: [
      {
        title: 'Crown Root Initiation (CRI) First Light Irrigation',
        category: 'irrigation',
        daysAfterSowing: 21,
        recommendedTiming: '20–22 days after sowing',
        importance: 'critical',
        explanation: 'CRI is the most moisture-sensitive stage in Bihar Rabi wheat; timely light irrigation supports strong root establishment and tillering.',
        precautions: 'Avoid waterlogging in heavy Kewal clay soils; drain excess standing water within 12 hours.',
      },
      {
        title: 'First Nitrogen Top-Dressing & Broadleaf Weed Check',
        category: 'fertilizer',
        daysAfterSowing: 25,
        recommendedTiming: 'Immediately after CRI irrigation',
        importance: 'critical',
        explanation: 'Applying split nitrogen when topsoil is moist maximizes uptake and boosts tiller count.',
        precautions: 'Inspect for Phalaris minor (Gehusa) and Bathua before applying nutrients; consult local Krishi Vigyan Kendra for dosage.',
      },
      {
        title: 'Active Tillering Weed & Yellow Rust Scouting',
        category: 'pest_prevention',
        daysAfterSowing: 45,
        recommendedTiming: '40–48 days after sowing',
        importance: 'recommended',
        explanation: 'Early morning walks along field bunds help detect stripe/yellow rust pustules or aphid colonies before spread.',
        precautions: 'Do not spray unverified mixtures; photograph suspicious leaves for Crop Health Checkup.',
      },
      {
        title: 'Booting & Flowering Moisture Review',
        category: 'irrigation',
        daysAfterSowing: 80,
        recommendedTiming: '75–85 days after sowing',
        importance: 'critical',
        explanation: 'Moisture deficit during ear emergence reduces spikelet fertility and final grain count.',
        precautions: 'Postpone irrigation if Open-Meteo forecasts >10 mm rain or strong westerly winds to avoid lodging.',
      },
      {
        title: 'Grain Filling & Pre-Harvest Drying Check',
        category: 'harvest',
        daysAfterSowing: 115,
        recommendedTiming: '110–120 days after sowing',
        importance: 'routine',
        explanation: 'Withhold late irrigation once grains turn hard dough so crop matures evenly for harvesting.',
        precautions: 'Ensure threshing floor and tarpaulin are ready in case of sudden pre-monsoon showers.',
      },
    ],
  },
  {
    name: 'Rice (Paddy)',
    hindiName: 'धान (Dhaan)',
    season: 'Kharif',
    commonVarieties: ['Swarna (MTU-7029)', 'Rajendra Sweta', 'Sabour Shree', 'Sahbhagi Dhan', 'Arize 6444'],
    cycleDays: 135,
    waterNeedMm: '900–1200 mm (supplemental during dry spells)',
    criticalStages: ['Transplanting Recovery', 'Active Tillering', 'Panicle Initiation', 'Flowering'],
    careTemplate: [
      {
        title: 'Bund Repair & Shallow Water Level Maintenance',
        category: 'irrigation',
        daysAfterSowing: 15,
        recommendedTiming: '10–18 days after transplanting',
        importance: 'critical',
        explanation: 'Maintaining 2–4 cm shallow water supports root aeration and reduces weed germination without wasting tube-well diesel.',
        precautions: 'Never submerge young seedlings completely; inspect field bunds for crab or rat burrows.',
      },
      {
        title: 'Active Tillering Top-Dressing & Zinc Deficiency Watch',
        category: 'fertilizer',
        daysAfterSowing: 28,
        recommendedTiming: '25–30 days after transplanting',
        importance: 'critical',
        explanation: 'Many calcareous North Bihar soils show Khaira (zinc deficiency) bronzing; early observation prevents stunted tillers.',
        precautions: 'Drain stagnant water slightly before nutrient application for better soil contact.',
      },
      {
        title: 'Brown Plant Hopper & Stem Borer Scouting',
        category: 'pest_prevention',
        daysAfterSowing: 52,
        recommendedTiming: '50–60 days after transplanting',
        importance: 'recommended',
        explanation: 'Part rice hills at the base weekly to spot hoppers or dead-heart symptoms early.',
        precautions: 'Preserve field spiders and beneficial insects; avoid unnecessary broad-spectrum sprays.',
      },
      {
        title: 'Panicle Initiation & Booting Water Assurance',
        category: 'irrigation',
        daysAfterSowing: 70,
        recommendedTiming: '65–75 days after transplanting',
        importance: 'critical',
        explanation: 'Moisture stress at panicle initiation directly cuts grain number per panicle.',
        precautions: 'Check 5-day rainfall forecast before running borewell pumps.',
      },
    ],
  },
  {
    name: 'Maize',
    hindiName: 'मक्का (Makka)',
    season: 'Rabi',
    commonVarieties: ['Shaktiman-1', 'DHM-117', 'Pusa HM-4', 'Pioneer P-3396', 'Suwan'],
    cycleDays: 125,
    waterNeedMm: '400–500 mm with strict drainage',
    criticalStages: ['Knee-High Stage', 'Tasseling', 'Silking', 'Grain Filling'],
    careTemplate: [
      {
        title: 'Ridge & Furrow Earthing Up + Weed Removal',
        category: 'weed_management',
        daysAfterSowing: 25,
        recommendedTiming: '22–28 days after sowing',
        importance: 'critical',
        explanation: 'Maize is highly sensitive to early weed competition and standing water; earthing up strengthens brace roots.',
        precautions: 'Keep drainage channels open at row ends.',
      },
      {
        title: 'Fall Armyworm Whorl Inspection',
        category: 'pest_prevention',
        daysAfterSowing: 35,
        recommendedTiming: '30–40 days after sowing',
        importance: 'critical',
        explanation: 'Check central leaf whorls for pin-holes or sawdust-like frass caused by Fall Armyworm.',
        precautions: 'Capture a clear close-up photo in Crop Health Checkup before any treatment.',
      },
      {
        title: 'Tasseling & Silking Moisture Management',
        category: 'irrigation',
        daysAfterSowing: 65,
        recommendedTiming: '60–72 days after sowing',
        importance: 'critical',
        explanation: 'Dry soil during silking delays pollen shed and causes poorly filled cobs.',
        precautions: 'Irrigate in alternate furrows to conserve water and prevent root suffocation.',
      },
    ],
  },
  {
    name: 'Potato',
    hindiName: 'आलू (Aalu)',
    season: 'Rabi',
    commonVarieties: ['Kufri Pukhraj', 'Kufri Jyoti', 'Kufri Sindhuri', 'Kufri Lalima'],
    cycleDays: 95,
    waterNeedMm: '350–450 mm light frequent furrow irrigations',
    criticalStages: ['Stolon Formation (25 DAS)', 'Tuber Initiation (40 DAS)', 'Tuber Bulking (60 DAS)'],
    careTemplate: [
      {
        title: 'Light Furrow Irrigation & Earthing Up',
        category: 'irrigation',
        daysAfterSowing: 25,
        recommendedTiming: '22–28 days after planting',
        importance: 'critical',
        explanation: 'Covers developing stolons to prevent greening and maintains even soil moisture.',
        precautions: 'Never flood above ridge tops; wet foliage increases blight risk.',
      },
      {
        title: 'Late Blight Morning Fog Surveillance',
        category: 'pest_prevention',
        daysAfterSowing: 45,
        recommendedTiming: '40–65 days after planting (humid/foggy days)',
        importance: 'critical',
        explanation: 'Cool misty Bihar December–January mornings favor Late Blight lesions on lower leaves.',
        precautions: 'Inspect undersides of leaves for white cottony rings after fog; upload photo immediately if spotted.',
      },
    ],
  },
  {
    name: 'Mustard',
    hindiName: 'सरसों (Sarso)',
    season: 'Rabi',
    commonVarieties: ['Pusa Bold', 'Varuna', 'RH-749', 'Rajendra Suflam'],
    cycleDays: 115,
    waterNeedMm: '200–250 mm (1–2 light irrigations)',
    criticalStages: ['Rosette / Pre-Flowering (30 DAS)', 'Pod Formation (60 DAS)'],
    careTemplate: [
      {
        title: 'Thinning & First Pre-Flowering Irrigation',
        category: 'irrigation',
        daysAfterSowing: 30,
        recommendedTiming: '25–32 days after sowing',
        importance: 'critical',
        explanation: 'Thinning crowded plants improves airflow and light; one light irrigation boosts branching.',
        precautions: 'Avoid over-irrigation which triggers stem rot and lodging.',
      },
      {
        title: 'Mustard Aphid (Mahu) Tip Monitoring',
        category: 'pest_prevention',
        daysAfterSowing: 58,
        recommendedTiming: '55–70 days after sowing',
        importance: 'recommended',
        explanation: 'Cloudy winter afternoons increase aphid clustering on flowering shoots.',
        precautions: 'Check 10–15 random plants along border rows before deciding on intervention.',
      },
    ],
  },
  {
    name: 'Pulses (Masoor / Chana)',
    hindiName: 'दलहन / मसूर-चना',
    season: 'Rabi',
    commonVarieties: ['HUL-57 (Masoor)', 'Arun (Masoor)', 'Pusa-372 (Chana)', 'Sabour Chana-1'],
    cycleDays: 120,
    waterNeedMm: '150–220 mm (very sensitive to excess water)',
    criticalStages: ['Branching (35 DAS)', 'Pod Filling (70 DAS)'],
    careTemplate: [
      {
        title: 'Wilt Inspection & Inter-Row Weeding',
        category: 'weed_management',
        daysAfterSowing: 30,
        recommendedTiming: '25–35 days after sowing',
        importance: 'recommended',
        explanation: 'Hand hoeing aerates Tal/clay soil and checks early broadleaf weeds.',
        precautions: 'Avoid deep root disturbance near pulse stems.',
      },
      {
        title: 'Pre-Podding Light Irrigation Check',
        category: 'irrigation',
        daysAfterSowing: 60,
        recommendedTiming: '55–65 days after sowing (only if soil is dry)',
        importance: 'critical',
        explanation: 'One light irrigation if winter rain fails doubles pod retention.',
        precautions: 'Never allow standing water in pulse fields; drain immediately.',
      },
    ],
  },
  {
    name: 'Vegetables (Tomato / Brinjal / Okra)',
    hindiName: 'सब्जियाँ',
    season: 'Zaid',
    commonVarieties: ['Pusa Ruby', 'Kashi Vishesh', 'Swarna Pratibha', 'Kashi Kranti'],
    cycleDays: 100,
    waterNeedMm: '350–450 mm regular light irrigation',
    criticalStages: ['Transplanting', 'Flowering', 'Fruit Set'],
    careTemplate: [
      {
        title: 'Mulching & Drip/Furrow Moisture Balance',
        category: 'soil_care',
        daysAfterSowing: 18,
        recommendedTiming: '15–20 days after transplanting',
        importance: 'recommended',
        explanation: 'Straw mulching lowers soil heat in Bihar summers and cuts evaporation by up to 30%.',
        precautions: 'Keep mulch 3–4 cm away from stem collar to prevent collar rot.',
      },
      {
        title: 'Fruit Borer & Whitefly Leaf Underside Check',
        category: 'pest_prevention',
        daysAfterSowing: 40,
        recommendedTiming: 'Weekly from flowering onward',
        importance: 'critical',
        explanation: 'Early scouting avoids fruit damage and viral leaf curl spread.',
        precautions: 'Remove and bury visibly infested fruits away from the plot.',
      },
    ],
  },
];

export function getDistrictCoordinates(districtName: string): BiharDistrictInfo {
  return (
    BIHAR_DISTRICTS.find((d) => d.name.toLowerCase() === districtName.toLowerCase()) ||
    BIHAR_DISTRICTS[0]
  );
}

export function estimateCropStageFromSowing(sowingDateStr: string, cropName: string): CropStage {
  const sowing = new Date(sowingDateStr);
  if (Number.isNaN(sowing.getTime())) return 'Vegetative / Tillering';
  const days = Math.max(0, Math.floor((Date.now() - sowing.getTime()) / (1000 * 60 * 60 * 24)));
  const catalog = BIHAR_CROPS.find((c) => c.name.toLowerCase() === cropName.toLowerCase());
  const cycle = catalog?.cycleDays || 120;
  const pct = days / cycle;
  if (pct < 0.08) return 'Germination / Emergence';
  if (pct < 0.2) return 'Seedling / Establishment';
  if (pct < 0.5) return 'Vegetative / Tillering';
  if (pct < 0.7) return 'Flowering / Heading';
  if (pct < 0.88) return 'Grain Filling / Pod Development';
  return 'Maturation / Pre-Harvest';
}

export function getCropCareStageGuidance(
  cropName: string,
  stage: CropStage,
  soilType: SoilType
): {
  fertilizerGuidance: string;
  weedInspectionReminder: string;
  stageAlert: string;
} {
  const lowerCrop = cropName.toLowerCase();
  const isClay = soilType.includes('Clay');
  const isSandy = soilType.includes('Sandy');

  const soilNutrientNote = isSandy
    ? `On ${soilType}, split nitrogen into smaller doses so nutrients do not leach out during watering.`
    : isClay
      ? `On ${soilType}, avoid applying urea on waterlogged soil; drain excess standing water first.`
      : `On ${soilType}, apply nutrients when topsoil has light moisture for better root uptake.`;

  if (stage === 'Germination / Emergence' || stage === 'Seedling / Establishment') {
    return {
      fertilizerGuidance: lowerCrop.includes('rice')
        ? `Check basal phosphorus/potash and watch for zinc deficiency (Khaira) bronze spots in nursery or newly transplanted seedlings. ${soilNutrientNote}`
        : `Ensure basal DAP/NPK was incorporated near seed depth; prepare first light nitrogen top-dressing after CRI/establishment irrigation. ${soilNutrientNote}`,
      weedInspectionReminder:
        'Walk the plot borders twice a week to remove early germinating broadleaf weeds before they compete with young seedlings.',
      stageAlert: `${cropName} is establishing roots (${stage}). Protect young plants from standing water and ensure uniform moisture without flooding.`,
    };
  }

  if (stage === 'Vegetative / Tillering') {
    const weedNote = lowerCrop.includes('wheat')
      ? 'Check between wheat rows for Phalaris minor (Gehusa) and Bathua weeds and hand-weed early.'
      : lowerCrop.includes('maize')
        ? 'Perform weeding + earthing up along rows and inspect central leaf whorls for Fall Armyworm pin-holes.'
        : 'Remove inter-row weeds before canopy closes and inspect lower leaves for early spots or pests.';
    return {
      fertilizerGuidance: lowerCrop.includes('pulse')
        ? `Pulses fix their own nitrogen; avoid heavy urea and follow local Krishi Vigyan Kendra advice for sulfur/phosphorus if leaves look pale. ${soilNutrientNote}`
        : `Active vegetative growth needs balanced nitrogen top-dressing after light watering, plus micronutrients (like zinc in Bihar alluvial plains) if yellowing appears. ${soilNutrientNote}`,
      weedInspectionReminder: weedNote,
      stageAlert: `Active growth stage for ${cropName}: complete timely top-dressing and weed removal this week so stems/tillers develop strongly.`,
    };
  }

  if (stage === 'Flowering / Heading') {
    return {
      fertilizerGuidance:
        'Avoid heavy late nitrogen applications now as excess leaf growth attracts pests and increases lodging risk; focus on foliar/potash balance only if recommended by KVK.',
      weedInspectionReminder: lowerCrop.includes('mustard')
        ? 'Inspect flowering shoots carefully on cloudy afternoons for mustard aphids (Mahu) and clear weed hosts along bunds.'
        : 'Walk bunds in the morning to check ear-heads, panicles, or flowers for sap-sucking pests or fungal rust/blight.',
      stageAlert: `Critical flowering stage for ${cropName}: protect crop moisture and monitor closely for pests before spraying anything.`,
    };
  }

  if (stage === 'Grain Filling / Pod Development') {
    return {
      fertilizerGuidance:
        'Root nutrient uptake slows during grain filling; no further basal nitrogen is needed. Maintain even soil moisture so grains/pods fill properly.',
      weedInspectionReminder:
        'Check field channels and border weeds; inspect pods, ears, or lower leaves for fungal spots or pod borers.',
      stageAlert: `${cropName} is filling grains/pods: avoid moisture stress or waterlogging, and stay alert for lodging in strong winds.`,
    };
  }

  return {
    fertilizerGuidance:
      'Stop all fertilizer and nutrient applications before harvest so the crop matures evenly and grain quality stays high.',
    weedInspectionReminder:
      'Remove tall late-season weeds before harvesting so weed seeds do not mix with harvested grain.',
    stageAlert: `${cropName} is approaching harvest (${stage}): gradually dry down the field and prepare clean drying/storage sheets.`,
  };
}

export function generateBaselineTasksForCrop(crop: CropRecord): CropCareTask[] {
  const catalog =
    BIHAR_CROPS.find((c) => c.name.toLowerCase() === crop.cropName.toLowerCase()) || BIHAR_CROPS[0];
  const sowingTime = new Date(crop.sowingDate).getTime() || Date.now();
  const nowIso = new Date().toISOString();

  return catalog.careTemplate.map((tpl, idx) => {
    const dueMs = sowingTime + tpl.daysAfterSowing * 24 * 60 * 60 * 1000;
    const dueDate = new Date(dueMs).toISOString().slice(0, 10);
    return {
      id: `task_${crop.id}_${idx + 1}`,
      cropId: crop.id,
      farmId: crop.farmId,
      farmerId: crop.farmerId,
      title: tpl.title,
      category: tpl.category,
      dueDate,
      recommendedTiming: tpl.recommendedTiming,
      importance: tpl.importance,
      explanation: tpl.explanation,
      precautions: tpl.precautions,
      completed: dueMs < Date.now() - 10 * 24 * 60 * 60 * 1000 && Boolean(crop.isDemo),
      completedAt:
        dueMs < Date.now() - 10 * 24 * 60 * 60 * 1000 && Boolean(crop.isDemo)
          ? new Date(dueMs + 86400000).toISOString()
          : null,
      farmerNotes: '',
      sourceType: 'agronomy_baseline',
      updatedAt: nowIso,
    };
  });
}

export function createDemoDataset(): {
  farmer: FarmerProfile;
  farms: Farm[];
  crops: CropRecord[];
  tasks: CropCareTask[];
  irrigationLogs: IrrigationLog[];
  recommendations: IrrigationRecommendation[];
  healthReports: CropHealthReport[];
  notes: FarmNote[];
} {
  const now = new Date();
  const daysAgo = (n: number) => new Date(now.getTime() - n * 86400000).toISOString();
  const dateDaysAgo = (n: number) => daysAgo(n).slice(0, 10);

  const farmer: FarmerProfile = {
    id: 'demo_farmer_samastipur',
    name: 'Rameshwar Prasad Verma (Demo Profile)',
    phone: '+91 98350 00108',
    district: 'Samastipur',
    block: 'Pusa',
    village: 'Bishunpur Bira',
    language: 'en',
    isDemo: true,
    createdAt: daysAgo(45),
    updatedAt: daysAgo(1),
  };

  const farm1: Farm = {
    id: 'demo_farm_pusa_north',
    farmerId: farmer.id,
    name: 'Pusa North Plot (Sample Demo)',
    district: 'Samastipur',
    block: 'Pusa',
    village: 'Bishunpur Bira',
    lat: 25.8629,
    lon: 85.7811,
    sizeAcres: 2.5,
    soilType: 'Alluvial (Gangetic Loam)',
    irrigationMethod: 'Tube Well / Borewell',
    waterSource: 'Groundwater Borewell',
    soilMoisturePct: 44,
    soilMoistureUpdatedAt: daysAgo(2),
    isDemo: true,
    createdAt: daysAgo(45),
    updatedAt: daysAgo(2),
  };

  const crop1: CropRecord = {
    id: 'demo_crop_wheat_hd2967',
    farmId: farm1.id,
    farmerId: farmer.id,
    cropName: 'Wheat',
    variety: 'HD-2967',
    sowingDate: dateDaysAgo(38),
    season: 'Rabi',
    growthStage: 'Vegetative / Tillering',
    notes: 'Sample demonstration wheat crop sown in mid-November on alluvial soil.',
    status: 'active',
    isDemo: true,
    createdAt: daysAgo(38),
    updatedAt: daysAgo(1),
  };

  const crop2: CropRecord = {
    id: 'demo_crop_mustard_pusa',
    farmId: farm1.id,
    farmerId: farmer.id,
    cropName: 'Mustard',
    variety: 'Pusa Bold',
    sowingDate: dateDaysAgo(52),
    season: 'Rabi',
    growthStage: 'Flowering / Heading',
    notes: 'Border plot mustard crop for demonstration.',
    status: 'active',
    isDemo: true,
    createdAt: daysAgo(52),
    updatedAt: daysAgo(2),
  };

  const tasks = [
    ...generateBaselineTasksForCrop(crop1),
    ...generateBaselineTasksForCrop(crop2),
  ];

  const irrigationLogs: IrrigationLog[] = [
    {
      id: 'demo_irr_log_1',
      farmId: farm1.id,
      cropId: crop1.id,
      farmerId: farmer.id,
      actionType: 'irrigated',
      waterDepthMm: 45,
      durationHours: 3.5,
      soilMoistureInput: 38,
      notes: 'Sample CRI stage light irrigation via 5HP tube well.',
      loggedAt: daysAgo(17),
    },
    {
      id: 'demo_irr_log_2',
      farmId: farm1.id,
      cropId: crop1.id,
      farmerId: farmer.id,
      actionType: 'moisture_check',
      soilMoistureInput: 44,
      notes: 'Manual farmer feel-check at 10 cm depth: soil forms a soft ball without dripping.',
      loggedAt: daysAgo(2),
    },
  ];

  const recommendations: IrrigationRecommendation[] = [
    {
      id: 'demo_rec_1',
      farmId: farm1.id,
      cropId: crop1.id,
      farmerId: farmer.id,
      decision: 'monitor',
      headline: 'Sample Guidance: Hold irrigation for 48 hours and review topsoil moisture',
      reasoning:
        'This demonstration wheat plot in Samastipur is in the Vegetative / Tillering stage on Gangetic alluvial loam with a farmer-entered moisture check of 44%. Check live Open-Meteo rainfall probabilities before starting your tube well.',
      reviewWindowHours: 48,
      waterManagementTips: [
        'Irrigate in early morning or late afternoon to cut evaporation loss.',
        'Keep field channels cleared of weeds so tube-well water spreads evenly.',
      ],
      dataTransparency: {
        farmerProvided: ['Sample plot: 2.5 acres in Pusa, Samastipur', 'Alluvial soil · Tube Well · 44% manual feel-check'],
        liveWeatherData: ['Click "Refresh Live Weather & AI Advice" to fetch real-time Open-Meteo data for Samastipur'],
        calculatedEstimates: ['38 days after sowing → Vegetative / Tillering stage estimate'],
        aiAdvisoryNote: 'Sample demonstration card. Live AI advice uses OpenRouter when connected.',
      },
      source: 'offline_estimate',
      createdAt: daysAgo(1),
    },
  ];

  const healthReports: CropHealthReport[] = [
    {
      id: 'demo_health_1',
      cropId: crop1.id,
      farmId: farm1.id,
      farmerId: farmer.id,
      cropName: 'Wheat',
      imageDataUrl: '/src/assets/images/crop_health_checkup_1796450098997.jpg',
      observations: 'Sample checkup: checking lower wheat leaves after morning dew.',
      status: 'analyzed',
      report: {
        imageClarityOk: true,
        cropIdentification: 'Sample Demo Leaf Inspection (Wheat)',
        visibleSymptoms: ['Mild yellowing at older lower leaf tips', 'No severe pustules visible in sample photo'],
        possibleDiseases: ['Early stage Leaf Blight (low likelihood — verify closely)'],
        possiblePests: ['None clearly visible in sample image'],
        nutrientDeficiencies: ['Possible early nitrogen mobilization in lower leaves'],
        alternativeExplanations: ['Cool winter night dew stress or mild root-zone compaction'],
        confidenceAssessment: 'moderate',
        confidenceReason: 'Sample demonstration report for hackathon walkthrough; upload a real leaf photo for live OpenRouter vision analysis.',
        summary: 'Sample Demonstration Checkup: Crop appears mostly healthy with minor lower-leaf tip yellowing worth monitoring after irrigation.',
        nextSteps: [
          'Inspect 5–6 random spots across the plot in bright daylight.',
          'Ensure balanced top-dressing schedule per KVK Samastipur guidance.',
        ],
        preventiveMeasures: ['Avoid over-watering in cool morning hours', 'Keep bunds weed-free'],
        whenToConsultExpert: 'Contact your nearest Krishi Vigyan Kendra (KVK Pusa) if yellowing spreads to upper flag leaves within 4–5 days.',
      },
      createdAt: daysAgo(4),
    },
  ];

  const notes: FarmNote[] = [
    {
      id: 'demo_note_1',
      farmId: farm1.id,
      cropId: crop1.id,
      farmerId: farmer.id,
      title: 'Sample Note: Urea Top-Dressing Observation',
      body: 'Applied split top-dressing along northern ridges after CRI irrigation. Crop stand looks uniform.',
      createdAt: daysAgo(12),
    },
  ];

  return {
    farmer,
    farms: [farm1],
    crops: [crop1, crop2],
    tasks,
    irrigationLogs,
    recommendations,
    healthReports,
    notes,
  };
}
