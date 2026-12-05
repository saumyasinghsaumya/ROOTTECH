import {
  AlertTriangle,
  Calendar,
  Check,
  CloudRain,
  Droplets,
  Info,
  MapPin,
  RefreshCw,
  Sparkles,
  WifiOff,
} from 'lucide-react';
import {motion} from 'motion/react';
import React, {useMemo, useState} from 'react';
import type {AppRoute} from '../components/AppShell.tsx';
import {useRootTech} from '../context/RootTechContext.tsx';
import {estimateCropStageFromSowing} from '../data/biharData.ts';
import {useCurrentLocation} from '../hooks/useCurrentLocation.ts';
import type {IrrigationLog} from '../types/agri.ts';

interface IrrigationPageProps {
  navigate: (route: AppRoute) => void;
}

export const IrrigationPage: React.FC<IrrigationPageProps> = ({navigate}) => {
  const {
    activeFarm,
    activeCrop,
    weather,
    weatherLoading,
    weatherError,
    refreshWeather,
    saveFarm,
    recommendations,
    irrigationLogs,
    requestIrrigationAdvice,
    logIrrigationActivity,
    isOnline,
    t,
  } = useRootTech();

  const {
    locating,
    error: gpsError,
    detectLocation,
  } = useCurrentLocation();

  const [loadingAdvice, setLoadingAdvice] = useState(false);
  const [adviceError, setAdviceError] = useState<string | null>(null);
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);

  const todayDateStr = new Date().toISOString().slice(0, 10);
  const [actionType, setActionType] = useState<IrrigationLog['actionType']>('irrigated');
  const [activityDate, setActivityDate] = useState(todayDateStr);
  const [durationHours, setDurationHours] = useState('3.0');
  const [waterDepthMm, setWaterDepthMm] = useState('45');
  const [soilMoistureInput, setSoilMoistureInput] = useState(
    activeFarm?.soilMoisturePct != null ? String(activeFarm.soilMoisturePct) : ''
  );
  const [notes, setNotes] = useState('');
  const [logSaved, setLogSaved] = useState(false);

  const farmLogs = useMemo(
    () =>
      irrigationLogs
        .filter((l) => !activeFarm || l.farmId === activeFarm.id)
        .sort((a, b) => new Date(b.loggedAt).getTime() - new Date(a.loggedAt).getTime()),
    [irrigationLogs, activeFarm]
  );

  const lastIrrigatedLog = useMemo(
    () => farmLogs.find((l) => l.actionType === 'irrigated') || null,
    [farmLogs]
  );

  const daysSinceLastIrrigation = useMemo(() => {
    if (!lastIrrigatedLog) return null;
    const diff = Math.floor(
      (Date.now() - new Date(lastIrrigatedLog.loggedAt).getTime()) / (1000 * 60 * 60 * 24)
    );
    return Math.max(0, diff);
  }, [lastIrrigatedLog]);

  const latestRec = useMemo(
    () =>
      recommendations.find((r) => !activeCrop || r.cropId === activeCrop.id) ||
      recommendations[0] ||
      null,
    [recommendations, activeCrop]
  );

  if (!activeFarm || !activeCrop) {
    return (
      <div className="bg-[#FAF8F3] border border-[#1A2E22]/15 rounded-sm p-10 text-center max-w-xl mx-auto my-10 space-y-4">
        <h1 className="font-display text-2xl font-medium text-[#1A2E22]">{t.irrigationTitle}</h1>
        <p className="text-sm text-[#5A655D]">
          Register a farm plot and crop first to check local rainfall and get watering guidance.
        </p>
        <button
          type="button"
          onClick={() => navigate('/onboarding')}
          className="px-5 py-2.5 rounded-sm bg-[#1A2E22] text-[#F5F2EA] text-sm font-medium"
        >
          Register Farm &amp; Crop
        </button>
      </div>
    );
  }

  const currentStage = estimateCropStageFromSowing(activeCrop.sowingDate, activeCrop.cropName);

  const suggestedWindowText =
    latestRec?.suggestedNextWindow ||
    (latestRec
      ? latestRec.decision === 'irrigate_soon'
        ? 'Next 24 hours (morning or late afternoon)'
        : latestRec.decision === 'postpone'
          ? `Wait for expected rain; re-check after ${latestRec.reviewWindowHours} hrs`
          : `Re-check topsoil moisture in ${latestRec.reviewWindowHours} hrs`
      : 'Check advice above to view your suggested watering window');

  const handleUseCurrentLocation = async () => {
    setGpsStatus(null);
    const res = await detectLocation();
    if (!res) return;
    await saveFarm({
      id: activeFarm.id,
      name: activeFarm.name,
      district: res.matchedDistrict.name,
      block: res.matchedBlock,
      village: res.localityName || activeFarm.village,
      sizeAcres: activeFarm.sizeAcres,
      soilType: activeFarm.soilType,
      waterSource: activeFarm.waterSource,
      irrigationMethod: activeFarm.irrigationMethod,
      soilMoisturePct: activeFarm.soilMoisturePct,
      lat: res.lat,
      lon: res.lon,
    });
    await refreshWeather(true);
    setGpsStatus(
      `Forecast updated for ${res.localityName || res.matchedBlock}, ${res.matchedDistrict.name}.`
    );
  };

  const handleGenerateAdvice = async () => {
    setLoadingAdvice(true);
    setAdviceError(null);
    const res = await requestIrrigationAdvice();
    if (!res.ok && res.error) {
      setAdviceError(res.error);
    }
    setLoadingAdvice(false);
  };

  const handleLogSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const chosenDateIso = activityDate
      ? new Date(`${activityDate}T08:00:00`).toISOString()
      : new Date().toISOString();

    await logIrrigationActivity({
      farmId: activeFarm.id,
      cropId: activeCrop.id,
      actionType,
      waterDepthMm: actionType === 'irrigated' && waterDepthMm ? Number(waterDepthMm) : null,
      durationHours: actionType === 'irrigated' && durationHours ? Number(durationHours) : null,
      soilMoistureInput: soilMoistureInput ? Number(soilMoistureInput) : null,
      notes: notes.trim(),
      loggedAt: chosenDateIso,
    });
    setNotes('');
    setLogSaved(true);
    setTimeout(() => setLogSaved(false), 3000);
  };

  const inputClass =
    'w-full rounded-sm border border-[#1A2E22]/20 bg-[#F5F2EA]/60 px-3 py-2 text-sm text-[#1C241E] focus:outline-none focus:border-[#1A2E22]';

  return (
    <div className="space-y-8">
      {/* Header */}
      <header className="pb-6 border-b border-[#1A2E22]/15 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="font-display text-3xl font-medium text-[#1A2E22]">
            {t.irrigationTitle}
          </h1>
          <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-[#5A655D]">
            <span className="px-2 py-0.5 border border-[#1A2E22]/20 bg-[#FAF8F3] text-[#1A2E22] font-medium text-[11px]">
              Saved Farm Info
            </span>
            <span>
              {activeFarm.name} ({activeFarm.block}, {activeFarm.district}) · {activeCrop.cropName} ({currentStage}) · {activeFarm.soilType}
            </span>
          </div>
          <p className="text-xs text-[#4A5D46] font-medium">
            Last Recorded Irrigation:{' '}
            {lastIrrigatedLog
              ? `${new Date(lastIrrigatedLog.loggedAt).toLocaleDateString()} (${
                  daysSinceLastIrrigation === 0
                    ? 'Today'
                    : `${daysSinceLastIrrigation} day${daysSinceLastIrrigation === 1 ? '' : 's'} ago`
                })`
              : 'Not recorded yet — add your last watering date below'}
          </p>
        </div>

        <motion.button
          type="button"
          whileHover={{y: -1.5}}
          whileTap={{scale: 0.96}}
          transition={{type: 'spring', stiffness: 450, damping: 28}}
          onClick={handleGenerateAdvice}
          disabled={loadingAdvice}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-sm bg-[#1A2E22] text-[#F5F2EA] text-xs sm:text-sm font-medium hover:bg-[#264131] disabled:opacity-60 whitespace-nowrap min-h-[44px]"
        >
          {isOnline ? <Sparkles className="w-4 h-4" /> : <WifiOff className="w-4 h-4" />}
          <span>
            {loadingAdvice
              ? 'Checking Crop, Soil & Weather...'
              : isOnline
                ? t.generateAdviceBtn
                : t.offlineEstimateBtn}
          </span>
        </motion.button>
      </header>

      {adviceError && (
        <div className="border border-[#8C2D19]/35 bg-[#FAF8F3] rounded-sm p-4 text-xs sm:text-sm text-[#8C2D19] flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <div>{adviceError}</div>
        </div>
      )}

      {/* 1. Smart Irrigation Recommendation + Next Window + Why Needed/Delayed */}
      <section className="bg-[#FAF8F3] border border-[#1A2E22]/15 rounded-sm p-6 sm:p-8 space-y-5 topo-contour-bg">
        {latestRec ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#1A2E22]/12">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span
                  className={`px-2.5 py-0.5 border font-medium ${
                    latestRec.source === 'openrouter_ai'
                      ? 'border-[#9A5E3B]/40 bg-[#9A5E3B]/10 text-[#9A5E3B]'
                      : 'border-[#1A2E22]/25 bg-[#F5F2EA] text-[#1A2E22]'
                  }`}
                >
                  {latestRec.source === 'openrouter_ai'
                    ? 'AI-Generated Recommendation'
                    : 'Offline Soil Estimate (No AI)'}
                </span>
                <span className="text-[#5A655D]">
                  Based on {activeCrop.cropName} ({currentStage}), {activeFarm.soilType}, &amp;{' '}
                  {weather ? 'Live Weather' : 'Saved Weather'}
                </span>
              </div>
              <span className="font-mono text-[11px] text-[#5A655D]">
                Updated {new Date(latestRec.createdAt).toLocaleDateString()}
              </span>
            </div>

            <div className="space-y-3">
              <h2 className="font-display text-2xl font-medium text-[#1A2E22]">
                {latestRec.headline}
              </h2>

              {/* Suggested Next Irrigation Window */}
              <div className="border-l-2 border-[#4A5D46] bg-[#F5F2EA] px-4 py-3">
                <div className="text-[11px] uppercase tracking-wider font-medium text-[#4A5D46] flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Suggested Next Irrigation Window</span>
                </div>
                <p className="text-sm font-medium text-[#1A2E22] mt-1">{suggestedWindowText}</p>
              </div>

              {/* Why Irrigation Is Needed or Can Be Delayed */}
              <div>
                <h3 className="text-xs uppercase tracking-wider font-medium text-[#5A655D] mb-1">
                  Why Watering Is Needed or Can Be Delayed
                </h3>
                <p className="text-sm text-[#1C241E]/85 leading-relaxed max-w-3xl">
                  {latestRec.reasoning}
                </p>
              </div>
            </div>

            {latestRec.waterManagementTips?.length > 0 && (
              <div className="pt-2">
                <h3 className="text-xs uppercase tracking-wider font-medium text-[#4A5D46] mb-1.5">
                  Practical Field Advice
                </h3>
                <ul className="space-y-1.5 text-sm text-[#1C241E]/85 list-disc pl-5">
                  {latestRec.waterManagementTips.map((tip, idx) => (
                    <li key={idx}>{tip}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="pt-3 border-t border-[#1A2E22]/12 flex flex-wrap gap-x-5 gap-y-1 text-xs text-[#5A655D]">
              <span>
                <strong className="text-[#1A2E22] font-medium">Saved Farm:</strong>{' '}
                {activeFarm.irrigationMethod} ({activeFarm.waterSource})
                {activeFarm.soilMoisturePct != null
                  ? ` · Soil moisture: ${activeFarm.soilMoisturePct}%`
                  : ''}
              </span>
              {weather && (
                <span>
                  <strong className="text-[#1A2E22] font-medium">Weather Used:</strong>{' '}
                  {weather.next48hRainMm} mm expected in 48h ({weather.next48hRainProbPct}% chance)
                </span>
              )}
            </div>
          </>
        ) : (
          <div className="space-y-2">
            <div className="text-xs uppercase tracking-wider text-[#5A655D]">
              AI-Generated Recommendation
            </div>
            <p className="text-sm text-[#1C241E]">
              Tap <strong>{t.generateAdviceBtn}</strong> above to get a clear watering decision, suggested next window, and explanation for your {activeCrop.cropName} plot.
            </p>
          </div>
        )}
      </section>

      {/* 2. Current Weather & Expected Rainfall */}
      <section className="border-t border-[#1A2E22]/15 pt-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-xl font-medium text-[#1A2E22]">
                Current Weather &amp; Expected Rainfall
              </h2>
              <span className="px-2 py-0.5 border border-[#4A5D46]/35 bg-[#4A5D46]/10 text-[#4A5D46] text-[11px] font-medium">
                {weather
                  ? weather.fromCache
                    ? 'Saved Weather Cache'
                    : 'Live Weather'
                  : 'Not Loaded'}
              </span>
            </div>
            <p className="text-xs text-[#5A655D] mt-1">
              {activeFarm.village ? `${activeFarm.village}, ` : ''}
              {activeFarm.block}, {activeFarm.district}
              {weather
                ? ` · Updated ${new Date(weather.fetchedAt).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}`
                : ''}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <motion.button
              type="button"
              whileTap={{scale: 0.96}}
              onClick={handleUseCurrentLocation}
              disabled={locating}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-sm border border-[#1A2E22]/25 bg-[#FAF8F3] text-xs font-medium text-[#1A2E22] hover:bg-[#EBE6DA] disabled:opacity-60"
            >
              <MapPin className="w-3.5 h-3.5 text-[#4A5D46]" />
              <span>{locating ? t.detectingLocation : t.useCurrentLocation}</span>
            </motion.button>
            <motion.button
              type="button"
              whileHover={{y: -1}}
              whileTap={{scale: 0.96}}
              onClick={() => refreshWeather(true)}
              disabled={weatherLoading}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-sm border border-[#1A2E22]/25 bg-[#FAF8F3] text-xs font-medium text-[#1A2E22] hover:bg-[#EBE6DA]"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${weatherLoading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </motion.button>
          </div>
        </div>

        {gpsStatus && <p className="text-xs text-[#4A5D46] font-medium">{gpsStatus}</p>}
        {gpsError && <p className="text-xs text-[#8C2D19]">{gpsError}</p>}

        {weather ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 border border-[#1A2E22]/12 bg-[#FAF8F3] divide-y sm:divide-y-0 sm:divide-x divide-[#1A2E22]/12">
              <div className="p-4">
                <div className="text-xs text-[#5A655D]">Current Temperature</div>
                <div className="font-display text-2xl font-medium text-[#1A2E22] tabular-nums mt-0.5">
                  {weather.current.temperatureC}°C
                </div>
                <div className="text-[11px] text-[#5A655D] mt-0.5">
                  Humidity {weather.current.humidityPct}%
                </div>
              </div>
              <div className="p-4">
                <div className="text-xs text-[#5A655D]">Past 3 Days Rain</div>
                <div className="font-mono text-xl font-medium text-[#1A2E22] tabular-nums mt-1">
                  {weather.past3DaysRainMm} mm
                </div>
              </div>
              <div className="p-4">
                <div className="text-xs text-[#5A655D] flex items-center gap-1">
                  <CloudRain className="w-3.5 h-3.5 text-[#4A5D46]" />
                  <span>Expected Rain (48h)</span>
                </div>
                <div className="font-mono text-xl font-medium text-[#4A5D46] tabular-nums mt-1">
                  {weather.next48hRainMm} mm
                </div>
              </div>
              <div className="p-4">
                <div className="text-xs text-[#5A655D]">Rain Probability</div>
                <div className="font-mono text-xl font-medium text-[#9A5E3B] tabular-nums mt-1">
                  {weather.next48hRainProbPct}%
                </div>
              </div>
            </div>

            <div className="overflow-x-auto border border-[#1A2E22]/12 bg-[#FAF8F3]">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#1A2E22]/12 text-[#5A655D] uppercase tracking-wider text-[10px]">
                    <th className="py-2.5 px-4 font-medium">Date</th>
                    <th className="py-2.5 px-4 font-medium">Temp (High / Low)</th>
                    <th className="py-2.5 px-4 font-medium">Expected Rain</th>
                    <th className="py-2.5 px-4 font-medium">Rain Chance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1A2E22]/10 font-mono tabular-nums">
                  {weather.daily.slice(0, 5).map((day) => (
                    <tr key={day.date}>
                      <td className="py-2.5 px-4 font-sans font-medium text-[#1A2E22]">
                        {day.date}
                      </td>
                      <td className="py-2.5 px-4 text-[#1C241E]">
                        {Math.round(day.tempMaxC)}° / {Math.round(day.tempMinC)}°C
                      </td>
                      <td className="py-2.5 px-4 text-[#4A5D46]">{day.precipitationMm} mm</td>
                      <td className="py-2.5 px-4 text-[#9A5E3B]">{day.precipitationProbPct}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="bg-[#FAF8F3] border border-[#1A2E22]/12 rounded-sm p-4 text-xs text-[#5A655D] flex items-center gap-2">
            <Info className="w-4 h-4 shrink-0" />
            <span>
              {weatherError || 'Weather forecast unavailable offline without a saved forecast.'}
            </span>
          </div>
        )}
      </section>

      {/* 3. Record Last Irrigation Date & Irrigation History */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6 border-t border-[#1A2E22]/15">
        <section className="lg:col-span-5 bg-[#FAF8F3] border border-[#1A2E22]/15 rounded-sm p-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-xl font-medium text-[#1A2E22]">
              Record Irrigation or Check
            </h2>
            <span className="px-2 py-0.5 border border-[#1A2E22]/20 bg-[#F5F2EA] text-[#1A2E22] text-[10px] font-medium">
              Saved Information
            </span>
          </div>
          <p className="text-xs text-[#5A655D] mt-1">
            Record today’s watering or a past irrigation date so advice stays accurate. Saves offline too.
          </p>

          <form onSubmit={handleLogSubmit} className="mt-4 space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="irr-action" className="block text-xs font-medium text-[#1A2E22] mb-1">
                  Activity
                </label>
                <select
                  id="irr-action"
                  value={actionType}
                  onChange={(e) => setActionType(e.target.value as IrrigationLog['actionType'])}
                  className={inputClass}
                >
                  <option value="irrigated">Irrigated Plot</option>
                  <option value="postponed_rain">Delayed Due to Rain</option>
                  <option value="moisture_check">Checked Soil Moisture</option>
                </select>
              </div>
              <div>
                <label htmlFor="irr-date" className="block text-xs font-medium text-[#1A2E22] mb-1">
                  Date
                </label>
                <input
                  id="irr-date"
                  type="date"
                  max={todayDateStr}
                  value={activityDate}
                  onChange={(e) => setActivityDate(e.target.value)}
                  className={`${inputClass} font-mono`}
                />
              </div>
            </div>

            {actionType === 'irrigated' && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="irr-hrs" className="block text-xs font-medium text-[#1A2E22] mb-1">
                    Pump Hours
                  </label>
                  <input
                    id="irr-hrs"
                    type="number"
                    step="0.5"
                    value={durationHours}
                    onChange={(e) => setDurationHours(e.target.value)}
                    className={`${inputClass} font-mono tabular-nums`}
                  />
                </div>
                <div>
                  <label htmlFor="irr-mm" className="block text-xs font-medium text-[#1A2E22] mb-1">
                    Water Depth (mm)
                  </label>
                  <input
                    id="irr-mm"
                    type="number"
                    value={waterDepthMm}
                    onChange={(e) => setWaterDepthMm(e.target.value)}
                    className={`${inputClass} font-mono tabular-nums`}
                  />
                </div>
              </div>
            )}

            <div>
              <label htmlFor="irr-moist" className="block text-xs font-medium text-[#1A2E22] mb-1">
                Soil Moisture % (Optional)
              </label>
              <input
                id="irr-moist"
                type="number"
                min="5"
                max="95"
                value={soilMoistureInput}
                onChange={(e) => setSoilMoistureInput(e.target.value)}
                placeholder="e.g. 42"
                className={`${inputClass} font-mono tabular-nums`}
              />
            </div>

            <div>
              <label htmlFor="irr-notes" className="block text-xs font-medium text-[#1A2E22] mb-1">
                Field Notes
              </label>
              <textarea
                id="irr-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Watered northern plot in morning..."
                className={inputClass}
              />
            </div>

            <div className="flex items-center justify-between gap-3 pt-1">
              <motion.button
                type="submit"
                whileHover={{y: -1}}
                whileTap={{scale: 0.96}}
                className="px-5 py-2.5 rounded-sm bg-[#1A2E22] text-[#F5F2EA] text-xs font-medium hover:bg-[#264131] min-h-[42px]"
              >
                Save Record
              </motion.button>
              {logSaved && (
                <motion.span
                  initial={{opacity: 0, scale: 0.9}}
                  animate={{opacity: 1, scale: 1}}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#4A5D46]"
                >
                  <Check className="w-4 h-4" /> Saved
                </motion.span>
              )}
            </div>
          </form>
        </section>

        <section className="lg:col-span-7">
          <div className="flex items-center justify-between pb-3 border-b border-[#1A2E22]/15">
            <h2 className="font-display text-xl font-medium text-[#1A2E22] flex items-center gap-2">
              <Droplets className="w-4 h-4 text-[#4A5D46]" />
              <span>Irrigation History ({farmLogs.length})</span>
            </h2>
            <span className="text-[11px] text-[#5A655D]">Saved Plot Records</span>
          </div>
          {farmLogs.length === 0 ? (
            <p className="py-5 text-sm text-[#5A655D]">
              No watering records logged for this plot yet.
            </p>
          ) : (
            <div className="divide-y divide-[#1A2E22]/12">
              {farmLogs.map((log) => (
                <div key={log.id} className="py-4 flex items-start justify-between gap-4">
                  <div>
                    <div className="text-sm font-medium text-[#1A2E22] capitalize">
                      {log.actionType.replace('_', ' ')}
                    </div>
                    <div className="text-xs text-[#5A655D] mt-0.5 font-mono tabular-nums">
                      {log.durationHours != null && `${log.durationHours} hrs · `}
                      {log.waterDepthMm != null && `${log.waterDepthMm} mm · `}
                      {log.soilMoistureInput != null && `Moisture: ${log.soilMoistureInput}%`}
                    </div>
                    {log.notes && <p className="text-xs text-[#1C241E]/80 mt-1">{log.notes}</p>}
                  </div>
                  <div className="font-mono text-xs text-[#5A655D] tabular-nums shrink-0">
                    {new Date(log.loggedAt).toLocaleDateString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
