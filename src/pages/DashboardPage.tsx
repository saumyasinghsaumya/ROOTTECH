import {Camera, Check, Droplets, MapPin, RefreshCw} from 'lucide-react';
import {motion} from 'motion/react';
import React, {useMemo, useState} from 'react';
import type {AppRoute} from '../components/AppShell.tsx';
import {useRootTech} from '../context/RootTechContext.tsx';
import {useCurrentLocation} from '../hooks/useCurrentLocation.ts';

interface DashboardPageProps {
  navigate: (route: AppRoute) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({navigate}) => {
  const {
    farmer,
    activeFarm,
    activeCrop,
    careTasks,
    recommendations,
    healthReports,
    weather,
    weatherLoading,
    weatherError,
    refreshWeather,
    saveFarm,
    toggleTaskComplete,
    saveFarmNote,
    activateDemoMode,
    queuedAI,
    t,
  } = useRootTech();

  const {
    locating,
    error: gpsError,
    detectLocation,
  } = useCurrentLocation();

  const [noteTitle, setNoteTitle] = useState('');
  const [noteBody, setNoteBody] = useState('');
  const [noteSaved, setNoteSaved] = useState(false);
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);

  const todayStr = new Date().toISOString().slice(0, 10);

  const todaysPriorities = useMemo(() => {
    const cropTasks = careTasks.filter(
      (task) => !activeCrop || task.cropId === activeCrop.id
    );
    const pending = cropTasks.filter((task) => !task.completed);
    const overdue = pending.filter((task) => task.dueDate < todayStr);
    const upcoming = pending.filter((task) => task.dueDate >= todayStr).slice(0, 4);
    return [...overdue, ...upcoming].slice(0, 5);
  }, [careTasks, activeCrop, todayStr]);

  const latestRec = useMemo(
    () =>
      recommendations.find((r) => !activeCrop || r.cropId === activeCrop.id) ||
      recommendations[0] ||
      null,
    [recommendations, activeCrop]
  );

  const latestHealth = healthReports[0] || null;

  if (!farmer || !activeFarm) {
    return (
      <div className="bg-[#FAF8F3] border border-[#1A2E22]/15 rounded-sm p-10 max-w-xl mx-auto my-12 text-center space-y-5 topo-contour-bg">
        <p className="text-xs uppercase tracking-[0.15em] text-[#4A5D46]">RootTech Workspace</p>
        <h1 className="font-display text-3xl font-medium text-[#1A2E22]">
          Begin your seasonal farm journal
        </h1>
        <p className="text-sm text-[#5A655D] leading-relaxed max-w-md mx-auto">
          Register your Bihar district, soil type, and active crop to receive weather-aware irrigation advice, crop-care schedules, and leaf health checkups.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <motion.button
            type="button"
            whileHover={{y: -1.5}}
            whileTap={{scale: 0.96}}
            onClick={() => navigate('/onboarding')}
            className="px-5 py-2.5 rounded-sm bg-[#1A2E22] text-[#F5F2EA] text-sm font-medium hover:bg-[#264131]"
          >
            {t.registerFarmBtn}
          </motion.button>
          <motion.button
            type="button"
            whileHover={{y: -1.5}}
            whileTap={{scale: 0.96}}
            onClick={() => activateDemoMode()}
            className="px-5 py-2.5 rounded-sm border border-[#1A2E22]/25 text-[#1A2E22] text-sm font-medium hover:bg-[#EBE6DA]"
          >
            {t.tryDemo}
          </motion.button>
        </div>
      </div>
    );
  }

  const daysSinceSowing = activeCrop
    ? Math.max(
        0,
        Math.floor((Date.now() - new Date(activeCrop.sowingDate).getTime()) / 86400000)
      )
    : 0;

  const overdueTasksCount = careTasks.filter(
    (task) => !task.completed && task.dueDate < todayStr
  ).length;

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
    setGpsStatus(`Location updated to ${res.localityName || res.matchedBlock}, ${res.matchedDistrict.name}.`);
  };

  const handleQuickNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim() || !noteBody.trim()) return;
    await saveFarmNote({
      farmId: activeFarm.id,
      cropId: activeCrop?.id,
      title: noteTitle.trim(),
      body: noteBody.trim(),
    });
    setNoteTitle('');
    setNoteBody('');
    setNoteSaved(true);
    setTimeout(() => setNoteSaved(false), 3000);
  };

  return (
    <div className="space-y-8">
      {/* Essential Field Header */}
      <header className="pb-6 border-b border-[#1A2E22]/15 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <p className="text-xs uppercase tracking-[0.14em] text-[#4A5D46] font-medium">
            {activeFarm.village}, {activeFarm.block}, {activeFarm.district} ·{' '}
            <span className="font-mono tabular-nums">{activeFarm.sizeAcres}</span> acres ·{' '}
            {activeFarm.soilType}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#1A2E22] mt-2">
            {t.greetingPrefix} {farmer.name}
          </h1>
          <p className="text-sm text-[#5A655D] mt-1.5">
            {activeCrop
              ? `${activeCrop.cropName}${activeCrop.variety ? ` (${activeCrop.variety})` : ''} · Day ${daysSinceSowing} since sowing · ${activeCrop.growthStage}`
              : 'No active crop assigned to this plot yet.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <motion.button
            type="button"
            whileHover={{y: -1.5}}
            whileTap={{scale: 0.96}}
            transition={{type: 'spring', stiffness: 450, damping: 28}}
            onClick={() => navigate('/crop-health')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-sm bg-[#1A2E22] text-[#F5F2EA] text-xs font-medium hover:bg-[#264131] whitespace-nowrap min-h-[40px]"
          >
            <Camera className="w-3.5 h-3.5" />
            <span>{t.leafCheckupBtn}</span>
          </motion.button>
          <motion.button
            type="button"
            whileHover={{y: -1.5}}
            whileTap={{scale: 0.96}}
            transition={{type: 'spring', stiffness: 450, damping: 28}}
            onClick={() => navigate('/irrigation')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-sm border border-[#1A2E22]/25 bg-[#FAF8F3] text-[#1A2E22] text-xs font-medium hover:bg-[#EBE6DA] whitespace-nowrap min-h-[40px]"
          >
            <Droplets className="w-3.5 h-3.5" />
            <span>{t.irrigationPlanBtn}</span>
          </motion.button>
        </div>
      </header>

      {/* Practical Field Alerts */}
      {(overdueTasksCount > 0 ||
        queuedAI.length > 0 ||
        (weather && weather.next48hRainMm >= 12)) && (
        <section
          aria-label="Field Notices"
          className="bg-[#EBE6DA]/70 border border-[#1A2E22]/15 rounded-sm px-5 py-3.5 flex flex-wrap items-center gap-x-8 gap-y-2 text-xs"
        >
          {overdueTasksCount > 0 && (
            <button
              type="button"
              onClick={() => navigate('/crop-care')}
              className="text-[#9A5E3B] font-medium hover:underline text-left"
            >
              {overdueTasksCount} overdue crop-care task{overdueTasksCount > 1 ? 's' : ''} →
            </button>
          )}
          {weather && weather.next48hRainMm >= 12 && (
            <button
              type="button"
              onClick={() => navigate('/irrigation')}
              className="text-[#1A2E22] font-medium hover:underline text-left"
            >
              {weather.next48hRainMm} mm rain expected in next 48h — check before pumping →
            </button>
          )}
          {queuedAI.length > 0 && (
            <span className="text-[#5A655D]">
              {queuedAI.length} item{queuedAI.length > 1 ? 's' : ''} waiting for internet to finish
            </span>
          )}
        </section>
      )}

      {/* Main 2-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
        {/* Left 7 Cols: Today's Priorities & Quick Field Note */}
        <div className="lg:col-span-7 space-y-8">
          <section>
            <div className="flex items-baseline justify-between gap-4 pb-3 border-b border-[#1A2E22]/15">
              <div>
                <h2 className="font-display text-2xl font-medium text-[#1A2E22]">
                  {t.todaysPriorities}
                </h2>
                <p className="text-xs text-[#5A655D] mt-0.5">
                  {t.todaysPrioritiesSub}
                </p>
              </div>
              <motion.button
                type="button"
                whileHover={{x: 2}}
                whileTap={{scale: 0.96}}
                onClick={() => navigate('/crop-care')}
                className="text-xs font-medium text-[#1A2E22] underline underline-offset-4 whitespace-nowrap"
              >
                {t.fullCalendar}
              </motion.button>
            </div>

            {todaysPriorities.length === 0 ? (
              <p className="py-6 text-sm text-[#5A655D]">
                All scheduled care tasks for your active crop are complete.
              </p>
            ) : (
              <div className="divide-y divide-[#1A2E22]/12">
                {todaysPriorities.map((task, idx) => {
                  const isOverdue = task.dueDate < todayStr;
                  return (
                    <motion.div
                      key={task.id}
                      initial={{opacity: 0, y: 8}}
                      animate={{opacity: 1, y: 0}}
                      transition={{duration: 0.22, delay: idx * 0.04}}
                      className="py-4 flex items-start justify-between gap-4"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#5A655D]">
                          <span className={isOverdue ? 'text-[#9A5E3B] font-semibold' : 'text-[#4A5D46]'}>
                            {isOverdue ? `Overdue · ${task.dueDate}` : `Due ${task.dueDate}`}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="capitalize">{task.category.replace('_', ' ')}</span>
                        </div>
                        <div className="font-display text-base font-medium text-[#1A2E22] mt-1">
                          {task.title}
                        </div>
                        <p className="text-xs text-[#5A655D] mt-1 leading-relaxed">
                          {task.explanation}
                        </p>
                      </div>
                      <motion.button
                        type="button"
                        whileHover={{y: -1}}
                        whileTap={{scale: 0.94}}
                        onClick={() => toggleTaskComplete(task.id)}
                        className="shrink-0 px-3.5 py-2 rounded-sm border border-[#1A2E22]/25 bg-[#FAF8F3] text-xs font-medium text-[#1A2E22] hover:bg-[#1A2E22] hover:text-[#F5F2EA] transition-colors min-h-[38px] whitespace-nowrap"
                      >
                        {t.markCompleted}
                      </motion.button>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Quick Field Note */}
          <section className="border-t border-[#1A2E22]/15 pt-6">
            <h2 className="font-display text-lg font-medium text-[#1A2E22]">
              Quick Field Note
            </h2>
            <form onSubmit={handleQuickNote} className="mt-3 space-y-2.5">
              <input
                type="text"
                value={noteTitle}
                onChange={(e) => setNoteTitle(e.target.value)}
                placeholder="Note heading..."
                className="w-full rounded-sm border border-[#1A2E22]/20 bg-[#FAF8F3] px-3 py-2 text-xs focus:outline-none focus:border-[#1A2E22]"
              />
              <textarea
                rows={2}
                value={noteBody}
                onChange={(e) => setNoteBody(e.target.value)}
                placeholder="Field observation (saves offline)..."
                className="w-full rounded-sm border border-[#1A2E22]/20 bg-[#FAF8F3] px-3 py-2 text-xs focus:outline-none focus:border-[#1A2E22]"
              />
              <div className="flex items-center justify-between">
                <motion.button
                  type="submit"
                  whileHover={{y: -1}}
                  whileTap={{scale: 0.96}}
                  className="px-4 py-2 rounded-sm bg-[#1A2E22] text-[#F5F2EA] text-xs font-medium hover:bg-[#264131]"
                >
                  {t.saveOfflineNote}
                </motion.button>
                {noteSaved && (
                  <motion.span
                    initial={{opacity: 0, scale: 0.9}}
                    animate={{opacity: 1, scale: 1}}
                    className="inline-flex items-center gap-1 text-xs text-[#4A5D46] font-medium"
                  >
                    <Check className="w-3.5 h-3.5" /> Saved
                  </motion.span>
                )}
              </div>
            </form>
          </section>
        </div>

        {/* Right 5 Cols: Field Weather (with Use Current Location), Irrigation, Leaf Checkup */}
        <div className="lg:col-span-5 space-y-6">
          <section className="bg-[#FAF8F3] border border-[#1A2E22]/15 rounded-sm p-5 topo-contour-bg">
            <div className="flex items-start justify-between gap-2 pb-3 border-b border-[#1A2E22]/12">
              <div className="min-w-0">
                <h2 className="font-display text-lg font-medium text-[#1A2E22]">
                  {t.weatherTitle}
                </h2>
                <p className="text-xs text-[#5A655D] truncate">
                  {activeFarm.block}, {activeFarm.district}
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <motion.button
                  type="button"
                  whileTap={{scale: 0.94}}
                  onClick={handleUseCurrentLocation}
                  disabled={locating}
                  title={t.useCurrentLocation}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-sm border border-[#1A2E22]/20 bg-[#F5F2EA] hover:bg-[#EBE6DA] text-[#1A2E22] text-[11px] font-medium disabled:opacity-60 whitespace-nowrap"
                >
                  <MapPin className="w-3.5 h-3.5 text-[#4A5D46]" />
                  <span className="hidden sm:inline">
                    {locating ? t.detectingLocation : t.useCurrentLocation}
                  </span>
                </motion.button>
                <motion.button
                  type="button"
                  whileHover={{rotate: 45}}
                  whileTap={{scale: 0.9}}
                  onClick={() => refreshWeather(true)}
                  disabled={weatherLoading}
                  className="p-2 rounded-sm border border-[#1A2E22]/20 hover:bg-[#EBE6DA] text-[#1A2E22]"
                  title="Refresh weather"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${weatherLoading ? 'animate-spin' : ''}`} />
                </motion.button>
              </div>
            </div>

            {gpsStatus && (
              <p className="mt-2.5 text-[11px] text-[#4A5D46] font-medium">{gpsStatus}</p>
            )}
            {gpsError && (
              <p className="mt-2.5 text-[11px] text-[#8C2D19]">{gpsError}</p>
            )}

            {weather ? (
              <div className="pt-4 space-y-4">
                <div className="grid grid-cols-3 gap-3 pb-4 border-b border-[#1A2E22]/12">
                  <div>
                    <div className="text-[11px] text-[#5A655D]">Temperature</div>
                    <div className="font-display text-3xl font-medium text-[#1A2E22] tabular-nums mt-0.5">
                      {weather.current.temperatureC}°
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-[#5A655D]">48h Rain</div>
                    <div className="font-mono text-xl font-medium text-[#1A2E22] tabular-nums mt-1">
                      {weather.next48hRainMm} mm
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-[#5A655D]">Humidity</div>
                    <div className="font-mono text-xl font-medium text-[#1A2E22] tabular-nums mt-1">
                      {weather.current.humidityPct}%
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-5 gap-2 text-center">
                  {weather.daily.slice(0, 5).map((d) => (
                    <div key={d.date} className="py-2 border-r last:border-r-0 border-[#1A2E22]/10">
                      <div className="text-[10px] text-[#5A655D]">{d.date.slice(5)}</div>
                      <div className="font-mono text-xs font-medium text-[#1A2E22] tabular-nums mt-1">
                        {Math.round(d.tempMaxC)}°
                      </div>
                      <div className="font-mono text-[10px] text-[#9A5E3B] tabular-nums">
                        {d.precipitationProbPct}%
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-2 border-t border-[#1A2E22]/10 flex items-center justify-between text-[11px] text-[#5A655D]">
                  <span>
                    {weather.fromCache ? 'Saved forecast' : 'Live forecast'} ·{' '}
                    {new Date(weather.fetchedAt).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                  <button
                    type="button"
                    onClick={() => navigate('/irrigation')}
                    className="font-medium text-[#1A2E22] underline underline-offset-4"
                  >
                    7-Day Forecast
                  </button>
                </div>
              </div>
            ) : (
              <p className="pt-4 text-xs text-[#5A655D]">
                {weatherError || 'Loading local weather...'}
              </p>
            )}
          </section>

          {/* Irrigation Guidance */}
          <section className="border-t border-[#1A2E22]/15 pt-5 space-y-2">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-medium text-[#1A2E22]">
                Irrigation Guidance
              </h2>
              <button
                type="button"
                onClick={() => navigate('/irrigation')}
                className="text-xs font-medium text-[#1A2E22] underline underline-offset-4"
              >
                Open Planner
              </button>
            </div>
            {latestRec ? (
              <div className="space-y-1.5">
                <div className="text-sm font-semibold text-[#1A2E22]">{latestRec.headline}</div>
                <p className="text-xs text-[#5A655D] leading-relaxed line-clamp-3">
                  {latestRec.reasoning}
                </p>
              </div>
            ) : (
              <p className="text-xs text-[#5A655D]">
                No irrigation advice yet. Open Smart Irrigation to check when to run your pump.
              </p>
            )}
          </section>

          {/* Latest Health Checkup */}
          <section className="border-t border-[#1A2E22]/15 pt-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-medium text-[#1A2E22]">
                Latest Crop Health Check
              </h2>
              <button
                type="button"
                onClick={() => navigate('/crop-health')}
                className="text-xs font-medium text-[#1A2E22] underline underline-offset-4"
              >
                New Check
              </button>
            </div>
            {latestHealth ? (
              <div className="flex items-start gap-3.5">
                <img
                  src={latestHealth.imageDataUrl}
                  alt={`Crop checkup photo for ${latestHealth.cropName}`}
                  referrerPolicy="no-referrer"
                  className="w-16 h-16 rounded-sm object-cover shrink-0 border border-[#1A2E22]/15"
                />
                <div className="min-w-0">
                  <div className="text-[11px] text-[#9A5E3B] font-medium">
                    {latestHealth.cropName} ·{' '}
                    {latestHealth.status === 'queued_offline' ? 'Waiting for internet' : 'Checked'}
                  </div>
                  <p className="text-xs text-[#1C241E]/85 mt-1 leading-relaxed line-clamp-3">
                    {latestHealth.report?.summary || latestHealth.observations}
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-xs text-[#5A655D]">
                No leaf checkups yet. Take a clear daylight photo of affected leaves.
              </p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
