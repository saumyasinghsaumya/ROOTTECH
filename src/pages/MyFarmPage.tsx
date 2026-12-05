import {LocateFixed, Plus, Sprout, Tractor, Trash2} from 'lucide-react';
import {AnimatePresence, motion} from 'motion/react';
import React, {useState} from 'react';
import type {AppRoute} from '../components/AppShell.tsx';
import {useRootTech} from '../context/RootTechContext.tsx';
import {useCurrentLocation} from '../hooks/useCurrentLocation.ts';
import {
  BIHAR_CROPS,
  BIHAR_DISTRICTS,
  CROP_STAGES,
  IRRIGATION_METHODS,
  SOIL_TYPES,
  WATER_SOURCES,
  estimateCropStageFromSowing,
} from '../data/biharData.ts';
import type {
  CropStage,
  IrrigationMethod,
  SeasonType,
  SoilType,
  WaterSource,
} from '../types/agri.ts';

interface MyFarmPageProps {
  navigate: (route: AppRoute) => void;
}

export const MyFarmPage: React.FC<MyFarmPageProps> = ({navigate}) => {
  const {
    farmer,
    farms,
    crops,
    activeFarm,
    activeCrop,
    setActiveFarmId,
    setActiveCropId,
    saveFarm,
    removeFarm,
    saveCrop,
    removeCrop,
    refreshWeather,
    t,
  } = useRootTech();

  const {locating, error: gpsError, detectLocation} = useCurrentLocation();
  const [gpsStatusMsg, setGpsStatusMsg] = useState<string | null>(null);
  const [newFarmCoords, setNewFarmCoords] = useState<{lat: number; lon: number} | null>(null);

  const [showAddFarm, setShowAddFarm] = useState(false);
  const [farmName, setFarmName] = useState('');
  const [district, setDistrict] = useState(farmer?.district || BIHAR_DISTRICTS[0].name);
  const [block, setBlock] = useState(farmer?.block || BIHAR_DISTRICTS[0].blocks[0]);
  const [village, setVillage] = useState(farmer?.village || '');
  const [sizeAcres, setSizeAcres] = useState('1.0');
  const [soilType, setSoilType] = useState<SoilType>('Alluvial (Gangetic Loam)');
  const [irrigationMethod, setIrrigationMethod] = useState<IrrigationMethod>('Tube Well / Borewell');
  const [waterSource, setWaterSource] = useState<WaterSource>('Groundwater Borewell');

  const [showAddCrop, setShowAddCrop] = useState(false);
  const [cropFarmId, setCropFarmId] = useState(activeFarm?.id || '');
  const [cropName, setCropName] = useState('Wheat');
  const [variety, setVariety] = useState('HD-2967');
  const [sowingDate, setSowingDate] = useState(new Date().toISOString().slice(0, 10));
  const [season, setSeason] = useState<SeasonType>('Rabi');
  const [growthStage, setGrowthStage] = useState<CropStage>('Vegetative / Tillering');

  const selectedDistObj =
    BIHAR_DISTRICTS.find((d) => d.name === district) || BIHAR_DISTRICTS[0];

  if (!farmer) {
    return (
      <div className="bg-[#FAF8F3] border border-[#1A2E22]/15 rounded-sm p-10 text-center max-w-xl mx-auto my-10 space-y-4 topo-contour-bg">
        <Tractor className="w-8 h-8 text-[#1A2E22] mx-auto stroke-[1.5]" />
        <h1 className="font-display text-3xl font-medium text-[#1A2E22]">{t.myFarmTitle}</h1>
        <p className="text-sm text-[#5A655D] leading-relaxed">
          Register your farmer profile first to manage multiple Bihar plots and seasonal crops.
        </p>
        <button
          type="button"
          onClick={() => navigate('/onboarding')}
          className="px-5 py-2.5 rounded-sm bg-[#1A2E22] text-[#F5F2EA] text-sm font-medium hover:bg-[#264131]"
        >
          Start Onboarding
        </button>
      </div>
    );
  }

  const handleUseLocationForForm = async () => {
    setGpsStatusMsg(null);
    const res = await detectLocation();
    if (!res) return;
    setDistrict(res.matchedDistrict.name);
    setBlock(res.matchedBlock);
    setSoilType(res.matchedDistrict.defaultSoil);
    if (res.localityName) setVillage(res.localityName);
    setNewFarmCoords({lat: res.lat, lon: res.lon});
    setGpsStatusMsg(
      `Detected ${res.localityName}, ${res.matchedDistrict.name} (${res.lat.toFixed(3)}°N, ${res.lon.toFixed(3)}°E)`
    );
  };

  const handleUpdatePlotLocation = async (farmId: string) => {
    setGpsStatusMsg(null);
    const target = farms.find((f) => f.id === farmId);
    if (!target) return;
    const res = await detectLocation();
    if (!res) return;
    await saveFarm({
      ...target,
      district: res.matchedDistrict.name,
      block: res.matchedBlock,
      village: res.localityName || target.village,
      lat: res.lat,
      lon: res.lon,
    });
    if (activeFarm?.id === farmId) {
      await refreshWeather(true);
    }
    setGpsStatusMsg(
      `Updated "${target.name}" to current GPS (${res.lat.toFixed(3)}°N, ${res.lon.toFixed(3)}°E · ${res.matchedDistrict.name}).`
    );
  };

  const handleAddFarm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!farmName.trim()) return;
    const saved = await saveFarm({
      name: farmName.trim(),
      district,
      block,
      village: village.trim() || block,
      lat: newFarmCoords ? newFarmCoords.lat : selectedDistObj.lat,
      lon: newFarmCoords ? newFarmCoords.lon : selectedDistObj.lon,
      sizeAcres: Math.max(0.1, Number(sizeAcres) || 1),
      soilType,
      irrigationMethod,
      waterSource,
    });
    await setActiveFarmId(saved.id);
    setCropFarmId(saved.id);
    setFarmName('');
    setNewFarmCoords(null);
    setShowAddFarm(false);
  };

  const handleAddCrop = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetFarmId = cropFarmId || activeFarm?.id || farms[0]?.id;
    if (!targetFarmId) return;
    await saveCrop({
      farmId: targetFarmId,
      cropName,
      variety: variety.trim() || undefined,
      sowingDate,
      season,
      growthStage,
      status: 'active',
    });
    setShowAddCrop(false);
  };

  return (
    <div className="space-y-10">
      {/* Editorial Header */}
      <header className="pb-6 border-b border-[#1A2E22]/15 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.14em] text-[#4A5D46] font-medium">
            Multi-Plot &amp; Multi-Crop Registry
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#1A2E22] mt-1.5">
            {t.myFarmTitle}
          </h1>
          <p className="text-xs sm:text-sm text-[#5A655D] mt-1.5 max-w-2xl">
            Manage your Bihar farm plots, soil classifications, irrigation sources, and seasonal crops. All edits save locally first and sync automatically.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <motion.button
            type="button"
            whileHover={{y: -1.5}}
            whileTap={{scale: 0.96}}
            onClick={() => setShowAddFarm((v) => !v)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-sm border border-[#1A2E22]/25 bg-[#FAF8F3] text-xs font-medium text-[#1A2E22] hover:bg-[#EBE6DA] whitespace-nowrap min-h-[40px]"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t.addFarmPlotBtn}</span>
          </motion.button>
          <motion.button
            type="button"
            whileHover={{y: -1.5}}
            whileTap={{scale: 0.96}}
            onClick={() => {
              setCropFarmId(activeFarm?.id || farms[0]?.id || '');
              setShowAddCrop((v) => !v);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-sm bg-[#1A2E22] text-[#F5F2EA] text-xs font-medium hover:bg-[#264131] whitespace-nowrap min-h-[40px]"
          >
            <Sprout className="w-3.5 h-3.5" />
            <span>{t.addCropBtn}</span>
          </motion.button>
        </div>
      </header>

      {/* Add Farm Form */}
      <AnimatePresence>
        {showAddFarm && (
          <motion.form
            initial={{opacity: 0, y: -8}}
            animate={{opacity: 1, y: 0}}
            exit={{opacity: 0, y: -8}}
            transition={{duration: 0.2}}
            onSubmit={handleAddFarm}
            className="bg-[#FAF8F3] rounded-sm border border-[#1A2E22]/15 p-6 space-y-5"
          >
          <div className="pb-3 border-b border-[#1A2E22]/12 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-medium text-[#1A2E22]">
                Register New Farm Plot
              </h2>
              <p className="text-xs text-[#5A655D] mt-0.5">
                Use live GPS or choose your Bihar district, block, and acreage manually.
              </p>
            </div>
            <button
              type="button"
              onClick={handleUseLocationForForm}
              disabled={locating}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-sm border border-[#1A2E22]/25 bg-[#F5F2EA] text-xs font-medium text-[#1A2E22] hover:bg-[#EBE6DA] disabled:opacity-60"
            >
              <LocateFixed className="w-3.5 h-3.5 text-[#4A5D46]" />
              <span>{locating ? t.detectingLocation : t.useCurrentLocation}</span>
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-[#5A655D] mb-1">
                Plot Name
              </label>
              <input
                type="text"
                required
                placeholder="e.g. East Canal Plot"
                value={farmName}
                onChange={(e) => setFarmName(e.target.value)}
                className="w-full rounded-sm border border-[#1A2E22]/20 bg-[#F5F2EA] px-3 py-2 text-sm text-[#1C241E] focus:outline-none focus:border-[#1A2E22]"
              />
            </div>
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-[#5A655D] mb-1">
                District
              </label>
              <select
                value={district}
                onChange={(e) => {
                  setDistrict(e.target.value);
                  setNewFarmCoords(null);
                  const d = BIHAR_DISTRICTS.find((x) => x.name === e.target.value);
                  if (d) {
                    setBlock(d.blocks[0]);
                    setSoilType(d.defaultSoil);
                  }
                }}
                className="w-full rounded-sm border border-[#1A2E22]/20 bg-[#F5F2EA] px-3 py-2 text-sm text-[#1C241E]"
              >
                {BIHAR_DISTRICTS.map((d) => (
                  <option key={d.name} value={d.name}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-[#5A655D] mb-1">
                Block
              </label>
              <select
                value={block}
                onChange={(e) => setBlock(e.target.value)}
                className="w-full rounded-sm border border-[#1A2E22]/20 bg-[#F5F2EA] px-3 py-2 text-sm text-[#1C241E]"
              >
                {selectedDistObj.blocks.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-[#5A655D] mb-1">
                Village / Panchayat
              </label>
              <input
                type="text"
                placeholder="Village name"
                value={village}
                onChange={(e) => setVillage(e.target.value)}
                className="w-full rounded-sm border border-[#1A2E22]/20 bg-[#F5F2EA] px-3 py-2 text-sm text-[#1C241E] focus:outline-none focus:border-[#1A2E22]"
              />
            </div>
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-[#5A655D] mb-1">
                Plot Size (Acres)
              </label>
              <input
                type="number"
                step="0.1"
                min="0.1"
                value={sizeAcres}
                onChange={(e) => setSizeAcres(e.target.value)}
                className="w-full rounded-sm border border-[#1A2E22]/20 bg-[#F5F2EA] px-3 py-2 text-sm font-mono tabular-nums text-[#1C241E]"
              />
            </div>
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-[#5A655D] mb-1">
                Soil Classification
              </label>
              <select
                value={soilType}
                onChange={(e) => setSoilType(e.target.value as SoilType)}
                className="w-full rounded-sm border border-[#1A2E22]/20 bg-[#F5F2EA] px-3 py-2 text-sm text-[#1C241E]"
              >
                {SOIL_TYPES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-[#5A655D] mb-1">
                Irrigation Method
              </label>
              <select
                value={irrigationMethod}
                onChange={(e) => setIrrigationMethod(e.target.value as IrrigationMethod)}
                className="w-full rounded-sm border border-[#1A2E22]/20 bg-[#F5F2EA] px-3 py-2 text-sm text-[#1C241E]"
              >
                {IRRIGATION_METHODS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-[#5A655D] mb-1">
                Water Source
              </label>
              <select
                value={waterSource}
                onChange={(e) => setWaterSource(e.target.value as WaterSource)}
                className="w-full rounded-sm border border-[#1A2E22]/20 bg-[#F5F2EA] px-3 py-2 text-sm text-[#1C241E]"
              >
                {WATER_SOURCES.map((w) => (
                  <option key={w} value={w}>
                    {w}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex items-center gap-3 pt-1">
            <motion.button
              type="submit"
              whileHover={{y: -1}}
              whileTap={{scale: 0.96}}
              className="px-5 py-2 rounded-sm bg-[#1A2E22] text-[#F5F2EA] text-xs font-medium hover:bg-[#264131]"
            >
              Save Plot
            </motion.button>
            <motion.button
              type="button"
              whileTap={{scale: 0.96}}
              onClick={() => setShowAddFarm(false)}
              className="px-4 py-2 rounded-sm border border-[#1A2E22]/20 text-xs font-medium text-[#1A2E22] hover:bg-[#EBE6DA]"
            >
              Cancel
            </motion.button>
          </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Add Crop Form */}
      <AnimatePresence>
        {showAddCrop && farms.length > 0 && (
          <motion.form
            initial={{opacity: 0, y: -8}}
            animate={{opacity: 1, y: 0}}
            exit={{opacity: 0, y: -8}}
            transition={{duration: 0.2}}
            onSubmit={handleAddCrop}
            className="bg-[#FAF8F3] rounded-sm border border-[#1A2E22]/15 p-6 space-y-5"
          >
          <div className="pb-3 border-b border-[#1A2E22]/12">
            <h2 className="font-display text-xl font-medium text-[#1A2E22]">Add New Crop</h2>
            <p className="text-xs text-[#5A655D] mt-0.5">
              Assign a crop cycle and sowing date to automatically generate stage care tasks.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-[#5A655D] mb-1">
                Farm Plot
              </label>
              <select
                value={cropFarmId || farms[0].id}
                onChange={(e) => setCropFarmId(e.target.value)}
                className="w-full rounded-sm border border-[#1A2E22]/20 bg-[#F5F2EA] px-3 py-2 text-sm text-[#1C241E]"
              >
                {farms.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name} ({f.district})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-[#5A655D] mb-1">
                Crop
              </label>
              <select
                value={cropName}
                onChange={(e) => {
                  setCropName(e.target.value);
                  const c = BIHAR_CROPS.find((x) => x.name === e.target.value);
                  if (c) {
                    setVariety(c.commonVarieties[0] || '');
                    setSeason(c.season);
                    setGrowthStage(estimateCropStageFromSowing(sowingDate, e.target.value));
                  }
                }}
                className="w-full rounded-sm border border-[#1A2E22]/20 bg-[#F5F2EA] px-3 py-2 text-sm text-[#1C241E]"
              >
                {BIHAR_CROPS.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-[#5A655D] mb-1">
                Variety
              </label>
              <input
                type="text"
                placeholder="e.g. HD-2967"
                value={variety}
                onChange={(e) => setVariety(e.target.value)}
                className="w-full rounded-sm border border-[#1A2E22]/20 bg-[#F5F2EA] px-3 py-2 text-sm text-[#1C241E]"
              />
            </div>
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-[#5A655D] mb-1">
                Sowing Date
              </label>
              <input
                type="date"
                value={sowingDate}
                onChange={(e) => {
                  setSowingDate(e.target.value);
                  setGrowthStage(estimateCropStageFromSowing(e.target.value, cropName));
                }}
                className="w-full rounded-sm border border-[#1A2E22]/20 bg-[#F5F2EA] px-3 py-2 text-sm font-mono tabular-nums text-[#1C241E]"
              />
            </div>
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-[#5A655D] mb-1">
                Season
              </label>
              <select
                value={season}
                onChange={(e) => setSeason(e.target.value as SeasonType)}
                className="w-full rounded-sm border border-[#1A2E22]/20 bg-[#F5F2EA] px-3 py-2 text-sm text-[#1C241E]"
              >
                <option value="Rabi">Rabi</option>
                <option value="Kharif">Kharif</option>
                <option value="Zaid">Zaid</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-[#5A655D] mb-1">
                Current Growth Stage
              </label>
              <select
                value={growthStage}
                onChange={(e) => setGrowthStage(e.target.value as CropStage)}
                className="w-full rounded-sm border border-[#1A2E22]/20 bg-[#F5F2EA] px-3 py-2 text-sm text-[#1C241E]"
              >
                {CROP_STAGES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex items-center gap-3 pt-1">
            <motion.button
              type="submit"
              whileHover={{y: -1}}
              whileTap={{scale: 0.96}}
              className="px-5 py-2 rounded-sm bg-[#1A2E22] text-[#F5F2EA] text-xs font-medium hover:bg-[#264131]"
            >
              Save Crop &amp; Generate Calendar
            </motion.button>
            <motion.button
              type="button"
              whileTap={{scale: 0.96}}
              onClick={() => setShowAddCrop(false)}
              className="px-4 py-2 rounded-sm border border-[#1A2E22]/20 text-xs font-medium text-[#1A2E22] hover:bg-[#EBE6DA]"
            >
              Cancel
            </motion.button>
          </div>
          </motion.form>
        )}
      </AnimatePresence>

      {(gpsStatusMsg || gpsError) && (
        <div
          className={`rounded-sm border px-4 py-2.5 text-xs ${
            gpsError
              ? 'border-[#9A5E3B]/40 bg-[#FAF8F3] text-[#9A5E3B]'
              : 'border-[#4A5D46]/30 bg-[#FAF8F3] text-[#1A2E22]'
          }`}
        >
          {gpsError || gpsStatusMsg}
        </div>
      )}

      {/* Registered Farm Plots Ledger */}
      <section className="space-y-3">
        <div className="flex items-baseline justify-between pb-3 border-b border-[#1A2E22]/15">
          <h2 className="font-display text-2xl font-medium text-[#1A2E22]">
            Registered Farm Plots ({farms.length})
          </h2>
          <span className="text-xs text-[#5A655D]">Select a plot or update its live GPS location</span>
        </div>

        <div className="divide-y divide-[#1A2E22]/12 border-b border-[#1A2E22]/12">
          {farms.map((farm) => {
            const isActive = activeFarm?.id === farm.id;
            return (
              <div
                key={farm.id}
                className={`py-5 px-4 -mx-4 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-colors ${
                  isActive ? 'bg-[#FAF8F3]' : 'hover:bg-[#EBE6DA]/35'
                }`}
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#5A655D]">
                    <span className="text-[#9A5E3B] font-medium">
                      {farm.district} · {farm.block}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>Village {farm.village}</span>
                    {isActive && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#1A2E22] font-semibold">Active Plot</span>
                      </>
                    )}
                  </div>
                  <h3 className="font-display text-xl font-medium text-[#1A2E22]">{farm.name}</h3>
                  <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-[#5A655D]">
                    <span>
                      Area: <span className="font-mono tabular-nums text-[#1C241E]">{farm.sizeAcres}</span> acres
                    </span>
                    <span>
                      Soil: <span className="text-[#1C241E]">{farm.soilType}</span>
                    </span>
                    <span>
                      Irrigation: <span className="text-[#1C241E]">{farm.irrigationMethod}</span> ({farm.waterSource})
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleUpdatePlotLocation(farm.id)}
                    disabled={locating}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-sm border border-[#1A2E22]/20 bg-[#FAF8F3] text-xs font-medium text-[#1A2E22] hover:bg-[#EBE6DA] disabled:opacity-60 whitespace-nowrap"
                  >
                    <LocateFixed className="w-3.5 h-3.5 text-[#4A5D46]" />
                    <span>{locating ? t.detectingLocation : t.useCurrentLocation}</span>
                  </button>
                  <motion.button
                    type="button"
                    whileHover={{y: -1}}
                    whileTap={{scale: 0.96}}
                    onClick={() => setActiveFarmId(farm.id)}
                    className={`px-3.5 py-2 rounded-sm text-xs font-medium whitespace-nowrap ${
                      isActive
                        ? 'bg-[#1A2E22] text-[#F5F2EA]'
                        : 'border border-[#1A2E22]/25 bg-[#FAF8F3] text-[#1A2E22] hover:bg-[#EBE6DA]'
                    }`}
                  >
                    {isActive ? 'Selected Plot' : 'Set Active'}
                  </motion.button>
                  {farms.length > 1 && (
                    <motion.button
                      type="button"
                      whileTap={{scale: 0.94}}
                      onClick={() => removeFarm(farm.id)}
                      className="inline-flex items-center gap-1 text-xs text-[#9A5E3B] hover:underline whitespace-nowrap"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </motion.button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Registered Crops Ledger */}
      <section className="space-y-3">
        <div className="flex items-baseline justify-between pb-3 border-b border-[#1A2E22]/15">
          <h2 className="font-display text-2xl font-medium text-[#1A2E22]">
            Registered Crops ({crops.length})
          </h2>
          <span className="text-xs text-[#5A655D]">Update growth stage directly as field conditions evolve</span>
        </div>

        <div className="divide-y divide-[#1A2E22]/12 border-b border-[#1A2E22]/12">
          {crops.map((crop) => {
            const parentFarm = farms.find((f) => f.id === crop.farmId);
            const isActive = activeCrop?.id === crop.id;
            return (
              <div
                key={crop.id}
                className={`py-5 px-4 -mx-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 transition-colors ${
                  isActive ? 'bg-[#FAF8F3]' : 'hover:bg-[#EBE6DA]/35'
                }`}
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#5A655D]">
                    <span className="text-[#9A5E3B] font-medium">
                      {parentFarm?.name || 'Plot'} · {crop.season} Season
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      Sown <span className="font-mono tabular-nums">{crop.sowingDate}</span>
                    </span>
                    {isActive && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#1A2E22] font-semibold">Active Crop</span>
                      </>
                    )}
                  </div>
                  <h3 className="font-display text-xl font-medium text-[#1A2E22]">
                    {crop.cropName} {crop.variety ? `(${crop.variety})` : ''}
                  </h3>
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <div className="min-w-[210px]">
                    <label className="sr-only" htmlFor={`stage-${crop.id}`}>
                      Growth Stage for {crop.cropName}
                    </label>
                    <select
                      id={`stage-${crop.id}`}
                      value={crop.growthStage}
                      onChange={(e) =>
                        saveCrop({
                          ...crop,
                          growthStage: e.target.value as CropStage,
                        })
                      }
                      className="w-full rounded-sm border border-[#1A2E22]/20 px-3 py-2 text-xs bg-[#F5F2EA] text-[#1C241E]"
                    >
                      {CROP_STAGES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  <motion.button
                    type="button"
                    whileHover={{y: -1}}
                    whileTap={{scale: 0.96}}
                    onClick={() => setActiveCropId(crop.id)}
                    className={`px-3.5 py-2 rounded-sm text-xs font-medium whitespace-nowrap ${
                      isActive
                        ? 'bg-[#1A2E22] text-[#F5F2EA]'
                        : 'border border-[#1A2E22]/25 bg-[#FAF8F3] text-[#1A2E22] hover:bg-[#EBE6DA]'
                    }`}
                  >
                    {isActive ? 'Selected Crop' : 'Set Active'}
                  </motion.button>

                  <motion.button
                    type="button"
                    whileTap={{scale: 0.94}}
                    onClick={() => removeCrop(crop.id)}
                    className="inline-flex items-center gap-1 text-xs text-[#9A5E3B] hover:underline whitespace-nowrap"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Remove</span>
                  </motion.button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
