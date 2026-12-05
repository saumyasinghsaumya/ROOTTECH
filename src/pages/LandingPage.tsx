import {ArrowRight} from 'lucide-react';
import {AnimatePresence, motion} from 'motion/react';
import React from 'react';
import type {AppRoute} from '../components/AppShell.tsx';
import {LanguageSwitcher} from '../components/LanguageSwitcher.tsx';
import {PageGuide} from '../components/PageGuide.tsx';
import {PWAInstallButton} from '../components/PWAInstallButton.tsx';
import {RootTechLogo} from '../components/RootTechLogo.tsx';
import {useRootTech} from '../context/RootTechContext.tsx';

interface LandingPageProps {
  navigate: (route: AppRoute) => void;
  forceOpenGuide?: boolean;
  onForceOpenGuideHandled?: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  navigate,
  forceOpenGuide = false,
  onForceOpenGuideHandled,
}) => {
  const {farmer, activateDemoMode, preferences, t} = useRootTech();

  const handleDemoStart = async () => {
    await activateDemoMode();
    navigate('/dashboard');
  };

  const openFeature = (route: AppRoute) => {
    if (farmer) {
      navigate(route);
    } else {
      navigate('/dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F2EA] text-[#1C241E] flex flex-col">
      {/* Simple Top Header */}
      <header className="sticky top-0 z-40 bg-[#F5F2EA] border-b border-[#1A2E22]/12">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <motion.a
            href="/"
            whileHover={{x: 1}}
            whileTap={{scale: 0.97}}
            onClick={(e) => {
              e.preventDefault();
              navigate('/');
            }}
            className="whitespace-nowrap shrink-0"
          >
            <RootTechLogo size="md" />
          </motion.a>

          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <motion.button
              type="button"
              whileHover={{y: -1}}
              whileTap={{scale: 0.96}}
              onClick={handleDemoStart}
              className="hidden sm:inline-flex px-3 py-2 text-xs font-medium text-[#1A2E22] hover:underline underline-offset-4 whitespace-nowrap"
            >
              Demo
            </motion.button>

            <LanguageSwitcher variant="dropdown" />

            <motion.button
              type="button"
              whileHover={{y: -1}}
              whileTap={{scale: 0.96}}
              transition={{type: 'spring', stiffness: 450, damping: 28}}
              onClick={() => navigate('/dashboard')}
              className="px-3.5 sm:px-4 py-2 rounded-sm bg-[#1A2E22] text-[#F5F2EA] text-xs sm:text-sm font-medium hover:bg-[#264131] transition-colors whitespace-nowrap shrink-0 min-h-[38px]"
            >
              {t.navDashboard}
            </motion.button>
          </div>
        </div>
      </header>

      {/* Main Focused Hero */}
      <section className="topo-contour-bg border-b border-[#1A2E22]/12">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 pt-5 pb-14 lg:pt-8 lg:pb-16">
          <PageGuide
            route="/"
            forceOpen={forceOpenGuide}
            onForceOpenHandled={onForceOpenGuideHandled}
            className="mb-8"
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={`hero-copy-${preferences.language}`}
                initial={{opacity: 0, y: 12}}
                animate={{opacity: 1, y: 0}}
                exit={{opacity: 0, y: -6}}
                transition={{duration: 0.3, ease: [0.16, 1, 0.3, 1]}}
                className="lg:col-span-6"
              >
                <p className="text-xs uppercase tracking-[0.14em] text-[#4A5D46] font-medium">
                  {t.heroEyebrow}
                </p>

                <h1 className="font-display text-4xl sm:text-5xl font-medium tracking-tight leading-[1.1] text-[#1A2E22] mt-3">
                  {t.heroTitle}
                </h1>

                <p className="mt-4 text-base text-[#1C241E]/80 leading-relaxed max-w-lg">
                  {t.heroSubtitle}
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-3.5">
                  <motion.button
                    type="button"
                    whileHover={{y: -1.5}}
                    whileTap={{scale: 0.96}}
                    transition={{type: 'spring', stiffness: 450, damping: 28}}
                    onClick={() => navigate('/dashboard')}
                    className="group inline-flex items-center gap-2.5 px-6 py-3.5 rounded-sm bg-[#1A2E22] text-[#F5F2EA] text-sm font-medium hover:bg-[#264131] transition-colors whitespace-nowrap min-h-[46px]"
                  >
                    <span>{farmer ? t.openWorkspace : t.navDashboard}</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                  </motion.button>

                  {!farmer && (
                    <motion.button
                      type="button"
                      whileHover={{y: -1.5}}
                      whileTap={{scale: 0.96}}
                      onClick={() => navigate('/onboarding')}
                      className="px-5 py-3.5 rounded-sm border border-[#1A2E22]/25 bg-[#FAF8F3] text-[#1A2E22] text-sm font-medium hover:bg-[#EBE6DA] transition-colors whitespace-nowrap min-h-[46px]"
                    >
                      Create Account
                    </motion.button>
                  )}

                  <motion.button
                    type="button"
                    whileHover={{y: -1.5}}
                    whileTap={{scale: 0.96}}
                    onClick={handleDemoStart}
                    className="px-5 py-3.5 rounded-sm border border-[#9A5E3B]/35 bg-[#FAF8F3] text-[#9A5E3B] text-sm font-medium hover:bg-[#EBE6DA] transition-colors whitespace-nowrap min-h-[46px]"
                  >
                    {t.tryDemo}
                  </motion.button>
                </div>

                <p className="mt-6 text-xs text-[#5A655D]">
                  English · हिन्दी · भोजपुरी · मैथिली · मगही · अंगिका
                </p>
              </motion.div>
            </AnimatePresence>

            <motion.div
              initial={{opacity: 0, y: 14}}
              animate={{opacity: 1, y: 0}}
              transition={{duration: 0.45, delay: 0.05}}
              className="lg:col-span-6"
            >
              <div className="aspect-[16/10] w-full overflow-hidden rounded-sm bg-[#EBE6DA] border border-[#1A2E22]/12">
                <img
                  src="/src/assets/images/hero_bihar_farmland_1796450097289.jpg"
                  alt="Green paddy and wheat agricultural fields in Bihar"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Three Essential Farming Tools */}
      <section className="bg-[#FAF8F3] border-b border-[#1A2E22]/12 flex-1">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#1A2E22]/12">
          <div className="py-8 md:pr-8 flex flex-col justify-between gap-4">
            <div>
              <h2 className="font-display text-xl font-medium text-[#1A2E22]">
                {t.scopeWaterTitle}
              </h2>
              <p className="text-sm text-[#5A655D] mt-2 leading-relaxed">
                {t.scopeWaterDesc}
              </p>
            </div>
            <button
              type="button"
              onClick={() => openFeature('/irrigation')}
              className="self-start text-xs font-medium text-[#1A2E22] underline underline-offset-4 hover:text-[#4A5D46]"
            >
              {t.navIrrigation} →
            </button>
          </div>

          <div className="py-8 md:px-8 flex flex-col justify-between gap-4">
            <div>
              <h2 className="font-display text-xl font-medium text-[#1A2E22]">
                {t.scopeCareTitle}
              </h2>
              <p className="text-sm text-[#5A655D] mt-2 leading-relaxed">
                {t.scopeCareDesc}
              </p>
            </div>
            <button
              type="button"
              onClick={() => openFeature('/crop-care')}
              className="self-start text-xs font-medium text-[#1A2E22] underline underline-offset-4 hover:text-[#4A5D46]"
            >
              {t.navCropCare} →
            </button>
          </div>

          <div className="py-8 md:pl-8 flex flex-col justify-between gap-4">
            <div>
              <h2 className="font-display text-xl font-medium text-[#1A2E22]">
                {t.scopeHealthTitle}
              </h2>
              <p className="text-sm text-[#5A655D] mt-2 leading-relaxed">
                {t.scopeHealthDesc}
              </p>
            </div>
            <button
              type="button"
              onClick={() => openFeature('/crop-health')}
              className="self-start text-xs font-medium text-[#1A2E22] underline underline-offset-4 hover:text-[#4A5D46]"
            >
              {t.navCropHealth} →
            </button>
          </div>
        </div>
      </section>

      {/* Quiet Offline Install & Footer */}
      <footer className="bg-[#F5F2EA] py-7">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#5A655D]">
          <div className="flex items-center gap-3">
            <RootTechLogo size="sm" />
            <span aria-hidden="true">·</span>
            <span>{t.brandTagline}</span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <PWAInstallButton compact />
            <LanguageSwitcher variant="dropdown" />
          </div>
        </div>
      </footer>
    </div>
  );
};
