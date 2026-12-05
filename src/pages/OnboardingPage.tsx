import {ArrowLeft, ArrowRight, Check, LocateFixed} from 'lucide-react';
import {AnimatePresence, motion} from 'motion/react';
import React, {useState} from 'react';
import type {AppRoute} from '../components/AppShell.tsx';
import {LanguageSwitcher} from '../components/LanguageSwitcher.tsx';
import {PageGuide} from '../components/PageGuide.tsx';
import {RootTechLogo} from '../components/RootTechLogo.tsx';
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

interface OnboardingPageProps {
  navigate: (route: AppRoute) => void;
  forceOpenGuide?: boolean;
  onForceOpenGuideHandled?: () => void;
}

export const OnboardingPage: React.FC<OnboardingPageProps> = ({
  navigate,
  forceOpenGuide = false,
  onForceOpenGuideHandled,
}) => {
  const {registerAccount, activateDemoMode, preferences, t} = useRootTech();
  const {locating, error: gpsError, detectLocation, setError: setGpsError} = useCurrentLocation();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [saving, setSaving] = useState(false);
  const [accountError, setAccountError] = useState<string | null>(null);

  const [farmerName, setFarmerName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [district, setDistrict] = useState(BIHAR_DISTRICTS[0].name);
  const [block, setBlock] = useState(BIHAR_DISTRICTS[0].blocks[0]);
  const [village, setVillage] = useState('');
  const [gpsCoords, setGpsCoords] = useState<{lat: number; lon: number} | null>(null);
  const [gpsNotice, setGpsNotice] = useState<string | null>(null);

  const [farmName, setFarmName] = useState('Main Field Plot');
  const [sizeAcres, setSizeAcres] = useState('1.5');
  const [soilType, setSoilType] = useState<SoilType>(BIHAR_DISTRICTS[0].defaultSoil);
  const [irrigationMethod, setIrrigationMethod] = useState<IrrigationMethod>('Tube Well / Borewell');
  const [waterSource, setWaterSource] = useState<WaterSource>('Groundwater Borewell');
  const [soilMoisturePct, setSoilMoisturePct] = useState('');

  const [cropName, setCropName] = useState('Wheat');
  const [variety, setVariety] = useState('HD-2967');
  const [sowingDate, setSowingDate] = useState(
    new Date(Date.now() - 25 * 86400000).toISOString().slice(0, 10)
  );
  const [season, setSeason] = useState<SeasonType>('Rabi');
  const [growthStage, setGrowthStage] = useState<CropStage>('Vegetative / Tillering');

  const selectedDistrictObj =
    BIHAR_DISTRICTS.find((d) => d.name === district) || BIHAR_DISTRICTS[0];
  const selectedCropObj = BIHAR_CROPS.find((c) => c.name === cropName) || BIHAR_CROPS[0];

  const handleDistrictChange = (newDist: string) => {
    setDistrict(newDist);
    const info = BIHAR_DISTRICTS.find((d) => d.name === newDist) || BIHAR_DISTRICTS[0];
    setBlock(info.blocks[0]);
    setSoilType(info.defaultSoil);
    setGpsCoords(null);
    setGpsNotice(null);
  };

  const handleUseCurrentLocation = async () => {
    setGpsNotice(null);
    const res = await detectLocation();
    if (!res) return;
    setDistrict(res.matchedDistrict.name);
    setBlock(res.matchedBlock);
    setSoilType(res.matchedDistrict.defaultSoil);
    if (res.localityName) {
      setVillage(res.localityName);
    }
    setGpsCoords({lat: res.lat, lon: res.lon});
    setGpsNotice(
      res.distanceToBiharKm > 120
        ? `Live GPS set (${res.lat.toFixed(3)}°N, ${res.lon.toFixed(3)}°E). Nearest Bihar district preselected: ${res.matchedDistrict.name} — adjust manually anytime.`
        : `GPS detected near ${res.localityName}, ${res.matchedDistrict.name} (${res.lat.toFixed(3)}°N, ${res.lon.toFixed(3)}°E).`
    );
  };

  const handleCropChange = (newCrop: string) => {
    setCropName(newCrop);
    const cInfo = BIHAR_CROPS.find((c) => c.name === newCrop);
    if (cInfo) {
      setVariety(cInfo.commonVarieties[0] || '');
      setSeason(cInfo.season);
      setGrowthStage(estimateCropStageFromSowing(sowingDate, newCrop));
    }
  };

  const handleContinueFromStep1 = () => {
    setAccountError(null);
    if (!farmerName.trim()) {
      setAccountError('Please enter your name.');
      return;
    }
    if (phone.trim().length < 3) {
      setAccountError('Please enter a mobile number or login ID (at least 3 characters) so you can log in later.');
      return;
    }
    if (password.length < 4) {
      setAccountError('Please set a PIN or password (at least 4 characters).');
      return;
    }
    setStep(2);
  };

  const handleFinish = async (skipCrop = false) => {
    setSaving(true);
    setAccountError(null);
    try {
      const res = await registerAccount({
        identifier: phone.trim(),
        password,
        farmer: {
          name: farmerName.trim() || 'Bihar Farmer',
          phone: phone.trim() || undefined,
          district,
          block,
          village: village.trim() || block,
          language: preferences.language,
        },
        farm: {
          name: farmName.trim() || `${block} Plot`,
          district,
          block,
          village: village.trim() || block,
          lat: gpsCoords ? gpsCoords.lat : selectedDistrictObj.lat,
          lon: gpsCoords ? gpsCoords.lon : selectedDistrictObj.lon,
          sizeAcres: Math.max(0.1, Number(sizeAcres) || 1),
          soilType,
          irrigationMethod,
          waterSource,
          soilMoisturePct: soilMoisturePct ? Number(soilMoisturePct) : null,
          soilMoistureUpdatedAt: soilMoisturePct ? new Date().toISOString() : null,
        },
        crop: skipCrop
          ? undefined
          : {
              cropName,
              variety: variety.trim() || undefined,
              sowingDate,
              season,
              growthStage,
              status: 'active',
            },
      });
      if (!res.ok) {
        setAccountError(res.error || 'Could not create account.');
        setStep(1);
        return;
      }
      navigate('/dashboard');
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    'w-full rounded-sm border border-[#1A2E22]/20 bg-[#F5F2EA]/50 px-3.5 py-2.5 text-sm text-[#1C241E] focus:outline-none focus:border-[#1A2E22] focus:bg-[#FAF8F3]';

  return (
    <div className="min-h-screen bg-[#F5F2EA] text-[#1C241E] topo-contour-bg flex flex-col">
      <header className="bg-[#F5F2EA] border-b border-[#1A2E22]/12 px-5 sm:px-8 h-16 flex items-center justify-between">
        <motion.button
          type="button"
          whileHover={{x: 1}}
          whileTap={{scale: 0.96}}
          onClick={() => navigate('/')}
          className="whitespace-nowrap shrink-0"
        >
          <RootTechLogo size="md" />
        </motion.button>
        <div className="flex items-center gap-4">
          <LanguageSwitcher variant="dropdown" />
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="text-xs font-medium text-[#1A2E22] underline underline-offset-4"
          >
            Log In
          </button>
          <motion.button
            type="button"
            whileHover={{y: -1}}
            whileTap={{scale: 0.96}}
            onClick={async () => {
              await activateDemoMode();
              navigate('/dashboard');
            }}
            className="text-xs font-medium text-[#9A5E3B] underline underline-offset-4 hover:text-[#1A2E22]"
          >
            Work in Demo
          </motion.button>
        </div>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <PageGuide
          route="/onboarding"
          forceOpen={forceOpenGuide}
          onForceOpenHandled={onForceOpenGuideHandled}
          className="mb-8"
        />
        {/* Editorial Step Index */}
        <div className="grid grid-cols-3 border-b border-[#1A2E22]/15 mb-8">
          {[
            {n: 1 as const, label: '01 · Farmer & District'},
            {n: 2 as const, label: '02 · Farm & Soil'},
            {n: 3 as const, label: '03 · Active Crop'},
          ].map((item) => (
            <button
              key={item.n}
              type="button"
              onClick={() => item.n <= step && setStep(item.n)}
              className={`relative pb-3 text-left text-xs font-medium transition-colors ${
                step === item.n
                  ? 'text-[#1A2E22]'
                  : step > item.n
                    ? 'text-[#4A5D46]'
                    : 'text-[#5A655D]'
              }`}
            >
              {item.label}
              {step === item.n && (
                <motion.span
                  layoutId="onboarding-step-bar"
                  transition={{type: 'spring', stiffness: 420, damping: 32}}
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#1A2E22]"
                />
              )}
            </button>
          ))}
        </div>

        <div className="bg-[#FAF8F3] rounded-sm border border-[#1A2E22]/15 p-6 sm:p-10">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{opacity: 0, y: 8}}
                animate={{opacity: 1, y: 0}}
                exit={{opacity: 0, y: -8}}
                transition={{duration: 0.2}}
                className="space-y-6"
              >
                <div>
                  <p className="text-xs uppercase tracking-[0.14em] text-[#4A5D46] font-medium">
                    Step 01 · Bihar Farmer Registration
                  </p>
                  <h1 className="font-display text-2xl sm:text-3xl font-medium text-[#1A2E22] mt-2">
                    Where do you cultivate?
                  </h1>
                  <p className="text-sm text-[#5A655D] mt-2 leading-relaxed">
                    Your district and block map real Open-Meteo forecasts and regional crop schedules. All records save directly to your device even offline.
                  </p>
                </div>

                <div className="pt-2 border-t border-[#1A2E22]/10 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 bg-[#F5F2EA] border border-[#1A2E22]/12 rounded-sm px-4 py-3">
                    <div className="text-xs text-[#5A655D]">
                      Detect your field GPS automatically or select district and block manually below.
                    </div>
                    <button
                      type="button"
                      onClick={handleUseCurrentLocation}
                      disabled={locating}
                      className="inline-flex items-center gap-2 px-3.5 py-2 rounded-sm border border-[#1A2E22]/25 bg-[#FAF8F3] text-xs font-medium text-[#1A2E22] hover:bg-[#EBE6DA] disabled:opacity-60 whitespace-nowrap"
                    >
                      <LocateFixed className={`w-3.5 h-3.5 text-[#4A5D46] ${locating ? 'animate-pulse' : ''}`} />
                      <span>{locating ? t.detectingLocation : t.useCurrentLocation}</span>
                    </button>
                  </div>
                  {(gpsNotice || gpsError) && (
                    <div className="flex items-center justify-between gap-2 text-xs px-1">
                      <span className={gpsError ? 'text-[#9A5E3B]' : 'text-[#4A5D46]'}>
                        {gpsError || gpsNotice}
                      </span>
                      {gpsError && (
                        <button
                          type="button"
                          onClick={() => setGpsError(null)}
                          className="text-[11px] underline text-[#5A655D]"
                        >
                          Dismiss
                        </button>
                      )}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="sm:col-span-2">
                    <label htmlFor="ob-name" className="block text-xs font-medium text-[#1A2E22] mb-1.5">
                      Farmer Full Name *
                    </label>
                    <input
                      id="ob-name"
                      type="text"
                      value={farmerName}
                      onChange={(e) => setFarmerName(e.target.value)}
                      placeholder="e.g. Suresh Kumar Yadav"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="ob-phone" className="block text-xs font-medium text-[#1A2E22] mb-1.5">
                      Mobile Number or Login ID *
                    </label>
                    <input
                      id="ob-phone"
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="e.g. 9876543210"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="ob-password" className="block text-xs font-medium text-[#1A2E22] mb-1.5">
                      Create PIN / Password (4+ chars) *
                    </label>
                    <input
                      id="ob-password"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter PIN or password"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="ob-district" className="block text-xs font-medium text-[#1A2E22] mb-1.5">
                      Bihar District *
                    </label>
                    <select
                      id="ob-district"
                      value={district}
                      onChange={(e) => handleDistrictChange(e.target.value)}
                      className={inputClass}
                    >
                      {BIHAR_DISTRICTS.map((d) => (
                        <option key={d.name} value={d.name}>
                          {d.name}
                        </option>
                      ))}
                    </select>
                    <p className="text-[11px] text-[#5A655D] mt-1">{selectedDistrictObj.agroZone}</p>
                  </div>
                  <div>
                    <label htmlFor="ob-block" className="block text-xs font-medium text-[#1A2E22] mb-1.5">
                      Block (प्रखंड) *
                    </label>
                    <select
                      id="ob-block"
                      value={block}
                      onChange={(e) => setBlock(e.target.value)}
                      className={inputClass}
                    >
                      {selectedDistrictObj.blocks.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="ob-village" className="block text-xs font-medium text-[#1A2E22] mb-1.5">
                      Village / Panchayat (Optional)
                    </label>
                    <input
                      id="ob-village"
                      type="text"
                      value={village}
                      onChange={(e) => setVillage(e.target.value)}
                      placeholder="Enter village name"
                      className={inputClass}
                    />
                  </div>
                </div>

                {accountError && (
                  <p className="text-xs font-medium text-[#8C2D19]">{accountError}</p>
                )}

                <div className="pt-4 border-t border-[#1A2E22]/10 flex justify-end">
                  <motion.button
                    type="button"
                    whileHover={{y: -1}}
                    whileTap={{scale: 0.96}}
                    transition={{type: 'spring', stiffness: 450, damping: 28}}
                    onClick={handleContinueFromStep1}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-sm bg-[#1A2E22] text-[#F5F2EA] text-sm font-medium hover:bg-[#264131] min-h-[44px]"
                  >
                    <span>Continue to Plot &amp; Soil</span>
                    <ArrowRight className="w-4 h-4" />
                  </motion.button>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step2"
                initial={{opacity: 0, y: 8}}
                animate={{opacity: 1, y: 0}}
                exit={{opacity: 0, y: -8}}
                transition={{duration: 0.2}}
                className="space-y-6"
              >
                <div>
                  <p className="text-xs uppercase tracking-[0.14em] text-[#4A5D46] font-medium">
                    Step 02 · Soil &amp; Water Infrastructure
                  </p>
                  <h1 className="font-display text-2xl sm:text-3xl font-medium text-[#1A2E22] mt-2">
                    Describe your plot conditions
                  </h1>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2 border-t border-[#1A2E22]/10">
                  <div>
                    <label htmlFor="ob-farm-name" className="block text-xs font-medium text-[#1A2E22] mb-1.5">
                      Plot Name
                    </label>
                    <input
                      id="ob-farm-name"
                      type="text"
                      value={farmName}
                      onChange={(e) => setFarmName(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="ob-size" className="block text-xs font-medium text-[#1A2E22] mb-1.5">
                      Farm Size (Acres)
                    </label>
                    <input
                      id="ob-size"
                      type="number"
                      step="0.1"
                      min="0.1"
                      value={sizeAcres}
                      onChange={(e) => setSizeAcres(e.target.value)}
                      className={`${inputClass} font-mono tabular-nums`}
                    />
                  </div>
                  <div>
                    <label htmlFor="ob-soil" className="block text-xs font-medium text-[#1A2E22] mb-1.5">
                      Soil Type
                    </label>
                    <select
                      id="ob-soil"
                      value={soilType}
                      onChange={(e) => setSoilType(e.target.value as SoilType)}
                      className={inputClass}
                    >
                      {SOIL_TYPES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="ob-irr" className="block text-xs font-medium text-[#1A2E22] mb-1.5">
                      Irrigation Method
                    </label>
                    <select
                      id="ob-irr"
                      value={irrigationMethod}
                      onChange={(e) => setIrrigationMethod(e.target.value as IrrigationMethod)}
                      className={inputClass}
                    >
                      {IRRIGATION_METHODS.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="ob-water" className="block text-xs font-medium text-[#1A2E22] mb-1.5">
                      Water Source
                    </label>
                    <select
                      id="ob-water"
                      value={waterSource}
                      onChange={(e) => setWaterSource(e.target.value as WaterSource)}
                      className={inputClass}
                    >
                      {WATER_SOURCES.map((w) => (
                        <option key={w} value={w}>
                          {w}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="ob-moisture" className="block text-xs font-medium text-[#1A2E22] mb-1.5">
                      Optional Soil Moisture % (Manual)
                    </label>
                    <input
                      id="ob-moisture"
                      type="number"
                      min="5"
                      max="95"
                      value={soilMoisturePct}
                      onChange={(e) => setSoilMoisturePct(e.target.value)}
                      placeholder="Leave blank if unknown"
                      className={`${inputClass} font-mono tabular-nums`}
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-[#1A2E22]/10 flex items-center justify-between">
                  <motion.button
                    type="button"
                    whileHover={{x: -2}}
                    whileTap={{scale: 0.96}}
                    onClick={() => setStep(1)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-sm border border-[#1A2E22]/25 text-xs font-medium text-[#1A2E22] min-h-[42px]"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Back</span>
                  </motion.button>
                  <motion.button
                    type="button"
                    whileHover={{y: -1}}
                    whileTap={{scale: 0.96}}
                    transition={{type: 'spring', stiffness: 450, damping: 28}}
                    onClick={() => setStep(3)}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-sm bg-[#1A2E22] text-[#F5F2EA] text-sm font-medium hover:bg-[#264131] min-h-[44px]"
                  >
                    <span>Continue to Crop</span>
                    <ArrowRight className="w-4 h-4" />
                  </motion.button>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div
                key="step3"
                initial={{opacity: 0, y: 8}}
                animate={{opacity: 1, y: 0}}
                exit={{opacity: 0, y: -8}}
                transition={{duration: 0.2}}
                className="space-y-6"
              >
                <div>
                  <p className="text-xs uppercase tracking-[0.14em] text-[#4A5D46] font-medium">
                    Step 03 · Active Cultivation
                  </p>
                  <h1 className="font-display text-2xl sm:text-3xl font-medium text-[#1A2E22] mt-2">
                    Which crop is currently in the field?
                  </h1>
                  <p className="text-sm text-[#5A655D] mt-2 leading-relaxed">
                    RootTech generates a sowing-date care timeline and connects your plot to live rainfall guidance. You can add additional plots and crops anytime.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2 border-t border-[#1A2E22]/10">
                  <div>
                    <label htmlFor="ob-crop" className="block text-xs font-medium text-[#1A2E22] mb-1.5">
                      Crop Name
                    </label>
                    <select
                      id="ob-crop"
                      value={cropName}
                      onChange={(e) => handleCropChange(e.target.value)}
                      className={inputClass}
                    >
                      {BIHAR_CROPS.map((c) => (
                        <option key={c.name} value={c.name}>
                          {c.name} — {c.hindiName}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="ob-variety" className="block text-xs font-medium text-[#1A2E22] mb-1.5">
                      Variety (Optional)
                    </label>
                    <input
                      id="ob-variety"
                      type="text"
                      list="variety-suggestions"
                      value={variety}
                      onChange={(e) => setVariety(e.target.value)}
                      placeholder="e.g. HD-2967"
                      className={inputClass}
                    />
                    <datalist id="variety-suggestions">
                      {selectedCropObj.commonVarieties.map((v) => (
                        <option key={v} value={v} />
                      ))}
                    </datalist>
                  </div>
                  <div>
                    <label htmlFor="ob-sowing" className="block text-xs font-medium text-[#1A2E22] mb-1.5">
                      Sowing / Transplanting Date
                    </label>
                    <input
                      id="ob-sowing"
                      type="date"
                      value={sowingDate}
                      onChange={(e) => {
                        setSowingDate(e.target.value);
                        setGrowthStage(estimateCropStageFromSowing(e.target.value, cropName));
                      }}
                      className={`${inputClass} font-mono`}
                    />
                  </div>
                  <div>
                    <label htmlFor="ob-season" className="block text-xs font-medium text-[#1A2E22] mb-1.5">
                      Cultivation Season
                    </label>
                    <select
                      id="ob-season"
                      value={season}
                      onChange={(e) => setSeason(e.target.value as SeasonType)}
                      className={inputClass}
                    >
                      <option value="Rabi">Rabi (Winter)</option>
                      <option value="Kharif">Kharif (Monsoon)</option>
                      <option value="Zaid">Zaid (Summer)</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="ob-stage" className="block text-xs font-medium text-[#1A2E22] mb-1.5">
                      Current Growth Stage
                    </label>
                    <select
                      id="ob-stage"
                      value={growthStage}
                      onChange={(e) => setGrowthStage(e.target.value as CropStage)}
                      className={inputClass}
                    >
                      {CROP_STAGES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#1A2E22]/10 flex flex-wrap items-center justify-between gap-3">
                  <motion.button
                    type="button"
                    whileHover={{x: -2}}
                    whileTap={{scale: 0.96}}
                    onClick={() => setStep(2)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-sm border border-[#1A2E22]/25 text-xs font-medium text-[#1A2E22] min-h-[42px]"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Back</span>
                  </motion.button>

                  <div className="flex flex-wrap items-center gap-3">
                    <motion.button
                      type="button"
                      whileTap={{scale: 0.96}}
                      disabled={saving}
                      onClick={() => handleFinish(true)}
                      className="px-4 py-2.5 text-xs font-medium text-[#5A655D] hover:text-[#1A2E22] underline underline-offset-4 min-h-[42px]"
                    >
                      Skip Crop for Now
                    </motion.button>
                    <motion.button
                      type="button"
                      whileHover={{y: -1}}
                      whileTap={{scale: 0.96}}
                      transition={{type: 'spring', stiffness: 450, damping: 28}}
                      disabled={saving}
                      onClick={() => handleFinish(false)}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-sm bg-[#1A2E22] text-[#F5F2EA] text-sm font-medium hover:bg-[#264131] min-h-[44px]"
                    >
                      <Check className="w-4 h-4" />
                      <span>{saving ? 'Saving Plot...' : 'Complete Setup'}</span>
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
};
