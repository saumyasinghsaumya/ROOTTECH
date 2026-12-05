import type {
  CropRecord,
  Farm,
  IrrigationLog,
  IrrigationRecommendation,
  WeatherData,
} from '../types/agri.ts';

export function buildOfflineIrrigationEstimate(input: {
  farm: Farm;
  crop: CropRecord;
  weather: WeatherData | null;
  recentLogs: IrrigationLog[];
}): IrrigationRecommendation {
  const {farm, crop, weather, recentLogs} = input;
  const nowIso = new Date().toISOString();

  const missingInformation: string[] = [];
  if (!weather) {
    missingInformation.push('Live or cached Open-Meteo rainfall forecast');
  }
  if (farm.soilMoisturePct == null) {
    missingInformation.push('Optional farmer-entered soil moisture check');
  }

  const lastIrrigated = recentLogs.find((l) => l.actionType === 'irrigated');
  const daysSinceLastIrrigation = lastIrrigated
    ? Math.floor((Date.now() - new Date(lastIrrigated.loggedAt).getTime()) / 86400000)
    : null;

  const pastRain = weather?.past3DaysRainMm ?? 0;
  const nextRain = weather?.next48hRainMm ?? 0;
  const rainProb = weather?.next48hRainProbPct ?? 0;
  const moisture = farm.soilMoisturePct;

  const isCriticalStage =
    crop.growthStage.includes('Flowering') ||
    crop.growthStage.includes('Grain Filling') ||
    crop.growthStage.includes('Germination');

  const isSandySoil = farm.soilType.includes('Sandy');
  const isClaySoil = farm.soilType.includes('Clay');

  let decision: IrrigationRecommendation['decision'] = 'monitor';
  let headline = 'Offline Estimate: Monitor field moisture over the next 24–48 hours';
  let reasoning = '';
  let suggestedNextWindow = 'Re-check soil moisture in 48 hours';
  let reviewWindowHours = 48;

  if (!weather && moisture == null && daysSinceLastIrrigation == null) {
    decision = 'insufficient_data';
    headline = 'More local context needed for a reliable irrigation estimate';
    reasoning =
      'You are offline with no cached weather forecast, no soil moisture entry, and no logged irrigation history. Enter a manual topsoil feel-check or connect briefly to fetch live weather.';
    suggestedNextWindow = 'Log your last irrigation date or check weather online';
    reviewWindowHours = 12;
  } else if (nextRain >= 12 || rainProb >= 65) {
    decision = 'postpone';
    headline = `Postpone irrigation — ${nextRain} mm rain forecast (${rainProb}% chance)`;
    reasoning = `Expected rainfall (${rainProb}% chance over the next 48 hours) should supply root-zone moisture. Holding irrigation saves pump fuel and prevents waterlogging in ${farm.soilType}.`;
    suggestedNextWindow = 'Wait 2–3 days until after expected rain passes';
    reviewWindowHours = 36;
  } else if (pastRain >= 20) {
    decision = 'postpone';
    headline = `Delay watering — ${pastRain} mm recent rainfall recorded`;
    reasoning = `Recent rainfall (${pastRain} mm in past 3 days) should still support root-zone moisture, especially in ${farm.soilType}.`;
    suggestedNextWindow = 'Check soil again in 2–3 days';
    reviewWindowHours = 48;
  } else if (moisture != null && moisture < 30) {
    decision = 'irrigate_soon';
    headline = `Irrigate soon — soil moisture is low (${moisture}%)`;
    reasoning = `Based on your entered soil reading (${moisture}%) during ${crop.growthStage} of ${crop.cropName} on ${farm.soilType}, delaying watering may stress the crop.`;
    suggestedNextWindow = 'Today evening or early tomorrow morning (next 24 hrs)';
    reviewWindowHours = 24;
  } else if (
    daysSinceLastIrrigation != null &&
    daysSinceLastIrrigation >= (isSandySoil ? 10 : isClaySoil ? 18 : 14) &&
    isCriticalStage
  ) {
    decision = 'irrigate_soon';
    headline = `Irrigate within 24–48 hrs — ${daysSinceLastIrrigation} days since last watering`;
    reasoning = `${crop.cropName} is in ${crop.growthStage}, a moisture-sensitive stage, and ${daysSinceLastIrrigation} days have passed since your last recorded irrigation.`;
    suggestedNextWindow = 'Next 24–48 hours (morning or late afternoon)';
    reviewWindowHours = 24;
  } else {
    decision = 'monitor';
    headline = 'Hold irrigation for now — re-check moisture in 48 hours';
    reasoning = `Saved crop stage (${crop.growthStage}) and ${farm.soilType} profile do not show immediate water stress. Check topsoil moisture at 10 cm depth before starting ${farm.irrigationMethod}.`;
    suggestedNextWindow = 'Re-check after 48 hours';
    reviewWindowHours = 48;
  }

  const weatherAgeMinutes = weather
    ? Math.max(0, Math.round((Date.now() - new Date(weather.fetchedAt).getTime()) / 60000))
    : null;

  return {
    id: `offline_est_${Date.now()}`,
    farmId: farm.id,
    cropId: crop.id,
    farmerId: farm.farmerId,
    decision,
    headline,
    reasoning,
    suggestedNextWindow,
    reviewWindowHours,
    waterManagementTips: [
      `Using ${farm.irrigationMethod}: irrigate during cool morning or evening hours to reduce evaporation.`,
      isClaySoil
        ? 'Clay Loam (Kewal) retains moisture longer; avoid deep flooding to protect root aeration.'
        : 'Alluvial/Sandy loam benefits from shorter, uniform border-strip runs.',
      'Always clear weeds from field channels before pumping water.',
    ],
    missingInformation: missingInformation.length > 0 ? missingInformation : undefined,
    dataTransparency: {
      farmerProvided: [
        `Crop: ${crop.cropName} (${crop.growthStage})`,
        `Soil: ${farm.soilType} · Method: ${farm.irrigationMethod}`,
        moisture != null ? `Farmer moisture entry: ${moisture}%` : 'No manual soil moisture entered',
      ],
      liveWeatherData: weather
        ? [
            `Cached Open-Meteo forecast (${weatherAgeMinutes} min old)`,
            `Past 3d rain: ${pastRain} mm · Next 48h: ${nextRain} mm (${rainProb}%)`,
          ]
        : ['No cached weather forecast stored on device yet'],
      calculatedEstimates: [
        'Offline rule-based agronomy estimate (not a physical soil sensor reading)',
        daysSinceLastIrrigation != null
          ? `Calculated ${daysSinceLastIrrigation} days since last logged irrigation`
          : 'No prior irrigation timestamp logged',
      ],
      aiAdvisoryNote:
        'Generated locally on-device without internet. Connect to run full OpenRouter AI contextual analysis.',
    },
    source: 'offline_estimate',
    createdAt: nowIso,
  };
}
