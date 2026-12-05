import {Bell, CheckCircle2, Globe, MapPin, RefreshCw} from 'lucide-react';
import {motion} from 'motion/react';
import React, {useState} from 'react';
import type {AppRoute} from '../components/AppShell.tsx';
import {LanguageSwitcher} from '../components/LanguageSwitcher.tsx';
import {PWAInstallButton} from '../components/PWAInstallButton.tsx';
import {useRootTech} from '../context/RootTechContext.tsx';
import {useCurrentLocation} from '../hooks/useCurrentLocation.ts';

interface SettingsPageProps {
  navigate: (route: AppRoute) => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({navigate}) => {
  const {
    farmer,
    activeFarm,
    preferences,
    updateFarmerProfile,
    saveFarm,
    refreshWeather,
    toggleBrowserNotifications,
    pendingOps,
    queuedAI,
    syncNow,
    syncState,
    activateDemoMode,
    exitDemoMode,
    logoutAccount,
    t,
  } = useRootTech();

  const {
    locating,
    error: gpsError,
    detectLocation,
  } = useCurrentLocation();

  const [nameInput, setNameInput] = useState(farmer?.name || '');
  const [villageInput, setVillageInput] = useState(farmer?.village || '');
  const [savedFlag, setSavedFlag] = useState(false);
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!farmer) return;
    await updateFarmerProfile({
      name: nameInput.trim() || farmer.name,
      village: villageInput.trim() || farmer.village,
    });
    setSavedFlag(true);
    setTimeout(() => setSavedFlag(false), 3000);
  };

  const handleUseCurrentLocation = async () => {
    setGpsStatus(null);
    const res = await detectLocation();
    if (!res) return;
    if (res.localityName) {
      setVillageInput(res.localityName);
    }
    if (farmer) {
      await updateFarmerProfile({
        district: res.matchedDistrict.name,
        block: res.matchedBlock,
        village: res.localityName || farmer.village,
      });
    }
    if (activeFarm) {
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
    }
    setGpsStatus(`Location updated to ${res.localityName || res.matchedBlock}, ${res.matchedDistrict.name}.`);
  };

  const waitingCount = pendingOps.length + queuedAI.length;

  return (
    <div className="space-y-10 max-w-3xl">
      <header className="pb-5 border-b border-[#1A2E22]/15">
        <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#1A2E22]">
          {t.settingsTitle}
        </h1>
      </header>

      {/* Bihar Language Selection */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 text-sm font-medium text-[#1A2E22]">
          <Globe className="w-4 h-4 text-[#4A5D46]" />
          <h2 className="font-display text-xl font-medium">
            {t.languageSectionTitle}
          </h2>
        </div>
        <p className="text-xs text-[#5A655D]">
          {t.languageSectionDesc}
        </p>
        <div className="pt-1">
          <LanguageSwitcher variant="grid" />
        </div>
      </section>

      {/* Farmer Profile & Location */}
      {farmer && (
        <section className="pt-8 border-t border-[#1A2E22]/15 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-medium text-[#1A2E22]">
                {t.farmerProfileHeading}
              </h2>
              <p className="text-xs text-[#5A655D] mt-0.5">
                Current location: {farmer.village}, {farmer.block}, {farmer.district}
              </p>
            </div>
            <motion.button
              type="button"
              whileTap={{scale: 0.96}}
              onClick={handleUseCurrentLocation}
              disabled={locating}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm border border-[#1A2E22]/25 bg-[#FAF8F3] text-xs font-medium text-[#1A2E22] hover:bg-[#EBE6DA] disabled:opacity-60"
            >
              <MapPin className="w-3.5 h-3.5 text-[#4A5D46]" />
              <span>{locating ? t.detectingLocation : t.useCurrentLocation}</span>
            </motion.button>
          </div>

          {gpsStatus && <p className="text-xs text-[#4A5D46] font-medium">{gpsStatus}</p>}
          {gpsError && <p className="text-xs text-[#8C2D19]">{gpsError}</p>}

          <form onSubmit={handleSaveProfile} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-[#5A655D] mb-1">
                {t.farmerNameLabel}
              </label>
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="w-full rounded-sm border border-[#1A2E22]/20 bg-[#FAF8F3] px-3 py-2 text-sm text-[#1C241E] focus:outline-none focus:border-[#1A2E22]"
              />
            </div>
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-[#5A655D] mb-1">
                {t.villageLabel}
              </label>
              <input
                type="text"
                value={villageInput}
                onChange={(e) => setVillageInput(e.target.value)}
                className="w-full rounded-sm border border-[#1A2E22]/20 bg-[#FAF8F3] px-3 py-2 text-sm text-[#1C241E] focus:outline-none focus:border-[#1A2E22]"
              />
            </div>
            <div className="sm:col-span-2 flex flex-wrap items-center gap-3 pt-1">
              <motion.button
                type="submit"
                whileHover={{y: -1}}
                whileTap={{scale: 0.96}}
                className="px-5 py-2 rounded-sm bg-[#1A2E22] text-[#F5F2EA] text-xs font-medium hover:bg-[#264131]"
              >
                {t.saveProfileBtn}
              </motion.button>
              <button
                type="button"
                onClick={() => navigate('/my-farm')}
                className="text-xs font-medium text-[#1A2E22] underline underline-offset-4"
              >
                Edit District / Soil in {t.navMyFarm}
              </button>
              {savedFlag && (
                <motion.span
                  initial={{opacity: 0, scale: 0.9}}
                  animate={{opacity: 1, scale: 1}}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4A5D46]"
                >
                  <CheckCircle2 className="w-4 h-4" /> Updated
                </motion.span>
              )}
            </div>
          </form>
        </section>
      )}

      {/* Sync, Reminders & Install */}
      <section className="pt-8 border-t border-[#1A2E22]/15 space-y-4">
        <h2 className="font-display text-xl font-medium text-[#1A2E22]">
          Reminders, Sync &amp; App Install
        </h2>

        <div className="flex flex-wrap items-center gap-3">
          <motion.button
            type="button"
            whileHover={{y: -1}}
            whileTap={{scale: 0.96}}
            onClick={() => syncNow()}
            disabled={syncState === 'syncing' || syncState === 'offline'}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-sm bg-[#1A2E22] text-[#F5F2EA] text-xs font-medium hover:bg-[#264131] disabled:opacity-55 whitespace-nowrap"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${syncState === 'syncing' ? 'animate-spin' : ''}`} />
            <span>{t.syncNow}</span>
          </motion.button>

          <motion.button
            type="button"
            whileHover={{y: -1}}
            whileTap={{scale: 0.96}}
            onClick={() => toggleBrowserNotifications()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-sm border border-[#1A2E22]/25 bg-[#FAF8F3] text-xs font-medium text-[#1A2E22] hover:bg-[#EBE6DA] whitespace-nowrap"
          >
            <Bell className="w-3.5 h-3.5" />
            <span>
              {preferences.browserNotificationsEnabled
                ? 'Task Reminders On'
                : 'Turn On Task Reminders'}
            </span>
          </motion.button>

          <PWAInstallButton />
        </div>

        {(waitingCount > 0 || preferences.lastSyncedAt) && (
          <p className="text-xs text-[#5A655D]">
            {waitingCount > 0 ? `${waitingCount} update${waitingCount > 1 ? 's' : ''} waiting for internet · ` : ''}
            {preferences.lastSyncedAt
              ? `Last synced: ${new Date(preferences.lastSyncedAt).toLocaleString()}`
              : ''}
          </p>
        )}
      </section>

      {/* Account & Demo Switch */}
      <section className="pt-8 border-t border-[#1A2E22]/15 space-y-3">
        {farmer && (
          <p className="text-xs text-[#5A655D]">
            Signed in as <strong className="text-[#1A2E22]">{farmer.name}</strong>
            {farmer.isDemo ? ' (Demo Mode)' : farmer.phone ? ` · ID: ${farmer.phone}` : ''}
          </p>
        )}
        <div className="flex flex-wrap gap-3">
          {!farmer?.isDemo ? (
            <>
              <motion.button
                type="button"
                whileHover={{y: -1}}
                whileTap={{scale: 0.96}}
                onClick={async () => {
                  await logoutAccount();
                  navigate('/');
                }}
                className="px-4 py-2.5 rounded-sm border border-[#1A2E22]/25 bg-[#FAF8F3] text-[#1A2E22] text-xs font-medium hover:bg-[#EBE6DA]"
              >
                Log Out
              </motion.button>
              <motion.button
                type="button"
                whileHover={{y: -1}}
                whileTap={{scale: 0.96}}
                onClick={async () => {
                  await activateDemoMode();
                  navigate('/dashboard');
                }}
                className="px-4 py-2.5 rounded-sm bg-[#9A5E3B] text-[#F5F2EA] text-xs font-medium hover:opacity-90"
              >
                Try Samastipur Demo Farm
              </motion.button>
            </>
          ) : (
            <motion.button
              type="button"
              whileHover={{y: -1}}
              whileTap={{scale: 0.96}}
              onClick={async () => {
                await exitDemoMode();
                navigate('/onboarding');
              }}
              className="px-4 py-2.5 rounded-sm bg-[#1A2E22] text-[#F5F2EA] text-xs font-medium hover:bg-[#264131]"
            >
              Exit Demo &amp; Create Account
            </motion.button>
          )}
        </div>
      </section>
    </div>
  );
};
