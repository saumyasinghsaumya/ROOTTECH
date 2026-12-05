import {
  Bot,
  Camera,
  CloudRain,
  LayoutDashboard,
  Menu,
  Settings,
  Sprout,
  Tractor,
  X,
} from 'lucide-react';
import {AnimatePresence, motion} from 'motion/react';
import React, {useState} from 'react';
import {useRootTech} from '../context/RootTechContext.tsx';
import {ConnectionBanner} from './ConnectionBanner.tsx';
import {LanguageSwitcher} from './LanguageSwitcher.tsx';
import {PageGuide} from './PageGuide.tsx';
import {PWAInstallButton} from './PWAInstallButton.tsx';
import {RootTechLogo} from './RootTechLogo.tsx';

export type AppRoute =
  | '/'
  | '/onboarding'
  | '/dashboard'
  | '/irrigation'
  | '/crop-care'
  | '/crop-health'
  | '/my-farm'
  | '/assistant'
  | '/history'
  | '/settings';

interface AppShellProps {
  currentRoute: AppRoute;
  navigate: (route: AppRoute) => void;
  forceOpenGuide?: boolean;
  onForceOpenGuideHandled?: () => void;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  currentRoute,
  navigate,
  forceOpenGuide = false,
  onForceOpenGuideHandled,
  children,
}) => {
  const {
    farmer,
    farms,
    crops,
    activeFarm,
    activeCrop,
    setActiveFarmId,
    setActiveCropId,
    careTasks,
    exitDemoMode,
    t,
  } = useRootTech();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const overdueCount = careTasks.filter(
    (task) => !task.completed && task.dueDate < new Date().toISOString().slice(0, 10)
  ).length;

  const navItems: Array<{route: AppRoute; label: string; icon: React.ComponentType<{className?: string}>}> = [
    {route: '/dashboard', label: t.navDashboard, icon: LayoutDashboard},
    {route: '/irrigation', label: t.navIrrigation, icon: CloudRain},
    {route: '/crop-care', label: t.navCropCare, icon: Sprout},
    {route: '/crop-health', label: t.navCropHealth, icon: Camera},
    {route: '/assistant', label: t.navAssistant, icon: Bot},
    {route: '/my-farm', label: t.navMyFarm, icon: Tractor},
    {route: '/settings', label: t.navSettings, icon: Settings},
  ];

  const mobileTabs: Array<{route: AppRoute; label: string; icon: React.ComponentType<{className?: string}>}> = [
    {route: '/dashboard', label: t.navDashboard, icon: LayoutDashboard},
    {route: '/irrigation', label: t.navIrrigation, icon: CloudRain},
    {route: '/crop-care', label: t.navCropCare, icon: Sprout},
    {route: '/crop-health', label: t.navCropHealth, icon: Camera},
  ];

  return (
    <div className="min-h-screen bg-[#F5F2EA] text-[#1C241E] flex flex-col lg:flex-row">
      {/* Desktop Navigation Rail */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-[#EBE6DA] border-r border-[#1A2E22]/12 z-30">
        <div className="px-6 py-5 border-b border-[#1A2E22]/12 flex items-center">
          <motion.button
            type="button"
            whileHover={{x: 1}}
            whileTap={{scale: 0.97}}
            onClick={() => navigate('/')}
            className="text-left focus-visible:outline-2 focus-visible:outline-[#1A2E22]"
          >
            <RootTechLogo size="md" />
          </motion.button>
        </div>

        {/* Active Farm & Crop Context Selectors */}
        {farms.length > 0 && (
          <div className="px-5 py-4 border-b border-[#1A2E22]/12 space-y-3 bg-[#F5F2EA]/50">
            <div>
              <label htmlFor="sidebar-farm" className="block text-[10px] uppercase tracking-wider font-medium text-[#5A655D] mb-1">
                {t.activePlotLabel}
              </label>
              <select
                id="sidebar-farm"
                value={activeFarm?.id || ''}
                onChange={(e) => setActiveFarmId(e.target.value)}
                className="w-full rounded-sm border border-[#1A2E22]/18 bg-[#FAF8F3] px-2.5 py-1.5 text-xs font-medium text-[#1A2E22] focus:outline-none focus:border-[#1A2E22]"
              >
                {farms.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name} ({f.district})
                  </option>
                ))}
              </select>
            </div>
            {crops.length > 0 && (
              <div>
                <label htmlFor="sidebar-crop" className="block text-[10px] uppercase tracking-wider font-medium text-[#5A655D] mb-1">
                  {t.activeCropLabel}
                </label>
                <select
                  id="sidebar-crop"
                  value={activeCrop?.id || ''}
                  onChange={(e) => setActiveCropId(e.target.value)}
                  className="w-full rounded-sm border border-[#1A2E22]/18 bg-[#FAF8F3] px-2.5 py-1.5 text-xs font-medium text-[#1A2E22] focus:outline-none focus:border-[#1A2E22]"
                >
                  {crops.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.cropName} · {c.growthStage.split('/')[0].trim()}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        )}

        <nav aria-label="Workspace Navigation" className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = currentRoute === item.route;
            return (
              <motion.button
                key={item.route}
                type="button"
                onClick={() => navigate(item.route)}
                whileHover={{x: active ? 0 : 3}}
                whileTap={{scale: 0.97}}
                transition={{type: 'spring', stiffness: 450, damping: 30}}
                className={`relative w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-sm text-sm transition-colors whitespace-nowrap ${
                  active
                    ? 'text-[#F5F2EA] font-medium'
                    : 'text-[#1C241E]/80 hover:bg-[#F5F2EA]/70 hover:text-[#1A2E22]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="desktop-nav-active"
                    transition={{type: 'spring', stiffness: 380, damping: 32}}
                    className="absolute inset-0 rounded-sm bg-[#1A2E22]"
                  />
                )}
                <span className="relative z-10 flex items-center gap-3 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.route === '/crop-care' && overdueCount > 0 && (
                  <span
                    className={`relative z-10 font-mono text-xs tabular-nums ${
                      active ? 'text-[#EBE6DA]' : 'text-[#9A5E3B]'
                    }`}
                  >
                    {overdueCount}
                  </span>
                )}
              </motion.button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#1A2E22]/12 space-y-3">
          <LanguageSwitcher variant="grid" compact />
          <PWAInstallButton compact />
          <ConnectionBanner />
        </div>
      </aside>

      {/* Mobile Sticky Header (52px, solid paper, zero glassmorphism) */}
      <header className="lg:hidden sticky top-0 z-30 h-[52px] bg-[#F5F2EA] border-b border-[#1A2E22]/12 px-4 flex items-center justify-between gap-3">
        <motion.button
          type="button"
          whileTap={{scale: 0.96}}
          onClick={() => navigate('/')}
          className="whitespace-nowrap shrink-0"
        >
          <RootTechLogo size="sm" />
        </motion.button>

        <div className="flex items-center gap-2">
          <LanguageSwitcher variant="dropdown" />

          <motion.button
            type="button"
            whileTap={{scale: 0.92}}
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open menu"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-sm text-[#1A2E22] hover:bg-[#EBE6DA]"
          >
            <Menu className="w-5 h-5" />
          </motion.button>
        </div>
      </header>

      {/* Main Editorial Viewport */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0 pb-20 lg:pb-10">
        {/* Sample Demo Mode Disclosure */}
        {farmer?.isDemo && (
          <div className="bg-[#EBE6DA] border-b border-[#1A2E22]/15 px-4 sm:px-8 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#1C241E]">
            <span className="font-medium text-[#9A5E3B]">{t.demoBanner}</span>
            <div className="flex items-center gap-3">
              <motion.button
                type="button"
                whileHover={{y: -1}}
                whileTap={{scale: 0.96}}
                onClick={() => navigate('/onboarding')}
                className="px-3 py-1 rounded-sm bg-[#1A2E22] text-[#F5F2EA] font-medium hover:bg-[#274232] whitespace-nowrap"
              >
                {t.registerFarmBtn}
              </motion.button>
              <motion.button
                type="button"
                whileTap={{scale: 0.96}}
                onClick={() => {
                  exitDemoMode();
                  navigate('/');
                }}
                className="text-[#1A2E22] underline underline-offset-4 font-medium whitespace-nowrap"
              >
                Exit Demo
              </motion.button>
            </div>
          </div>
        )}

        {/* Mobile inline connection strip */}
        <div className="lg:hidden px-4 pt-3">
          <ConnectionBanner />
        </div>

        <main className="flex-1 px-4 sm:px-8 lg:px-10 py-6 lg:py-8 max-w-6xl w-full mx-auto">
          <PageGuide
            route={currentRoute}
            forceOpen={forceOpenGuide}
            onForceOpenHandled={onForceOpenGuideHandled}
            className="mb-6"
          />
          <AnimatePresence mode="wait">
            <motion.div
              key={currentRoute}
              initial={{opacity: 0, y: 12}}
              animate={{opacity: 1, y: 0}}
              exit={{opacity: 0, y: -8}}
              transition={{duration: 0.24, ease: [0.22, 1, 0.36, 1]}}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Mobile Fixed Bottom Thumb-Zone Bar */}
      <nav
        aria-label="Mobile Bottom Navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 h-16 bg-[#FAF8F3] border-t border-[#1A2E22]/15 grid grid-cols-5 items-center"
      >
        {mobileTabs.map((tab) => {
          const Icon = tab.icon;
          const active = currentRoute === tab.route;
          return (
            <motion.button
              key={tab.route}
              type="button"
              whileTap={{scale: 0.92}}
              onClick={() => navigate(tab.route)}
              className={`relative flex flex-col items-center justify-center h-full min-h-[44px] px-1 transition-colors ${
                active ? 'text-[#1A2E22] font-semibold' : 'text-[#5A655D]'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="mobile-tab-active"
                  transition={{type: 'spring', stiffness: 420, damping: 30}}
                  className="absolute top-0 inset-x-3 h-0.5 bg-[#1A2E22]"
                />
              )}
              <Icon className="w-4 h-4" />
              <span className="text-[10px] mt-1 truncate max-w-full">{tab.label}</span>
            </motion.button>
          );
        })}
        <motion.button
          type="button"
          whileTap={{scale: 0.92}}
          onClick={() => setMobileMenuOpen(true)}
          className={`flex flex-col items-center justify-center h-full min-h-[44px] px-1 ${
            ['/my-farm', '/assistant', '/settings'].includes(currentRoute)
              ? 'text-[#1A2E22] font-semibold'
              : 'text-[#5A655D]'
          }`}
        >
          <Bot className="w-4 h-4" />
          <span className="text-[10px] mt-1">{t.moreLabel}</span>
        </motion.button>
      </nav>

      {/* Animated Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{opacity: 0}}
            animate={{opacity: 1}}
            exit={{opacity: 0}}
            transition={{duration: 0.2}}
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 z-50 lg:hidden flex justify-end bg-black/45"
          >
            <motion.div
              initial={{x: '100%'}}
              animate={{x: 0}}
              exit={{x: '100%'}}
              transition={{type: 'spring', stiffness: 360, damping: 34}}
              onClick={(e) => e.stopPropagation()}
              className="w-80 max-w-full bg-[#F5F2EA] h-full p-5 flex flex-col justify-between overflow-y-auto border-l border-[#1A2E22]/15"
            >
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-[#1A2E22]/12">
                  <button
                    type="button"
                    onClick={() => {
                      navigate('/');
                      setMobileMenuOpen(false);
                    }}
                  >
                    <RootTechLogo size="sm" />
                  </button>
                  <motion.button
                    type="button"
                    whileTap={{scale: 0.9}}
                    onClick={() => setMobileMenuOpen(false)}
                    className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-sm hover:bg-[#EBE6DA]"
                  >
                    <X className="w-5 h-5" />
                  </motion.button>
                </div>

                <div className="py-3 border-b border-[#1A2E22]/12">
                  <div className="text-[10px] uppercase tracking-wider text-[#5A655D] mb-2">
                    Bihar Language
                  </div>
                  <LanguageSwitcher variant="grid" compact />
                </div>

                {farms.length > 0 && (
                  <div className="py-3 border-b border-[#1A2E22]/12 space-y-2">
                    <select
                      aria-label="Active Farm"
                      value={activeFarm?.id || ''}
                      onChange={(e) => setActiveFarmId(e.target.value)}
                      className="w-full rounded-sm border border-[#1A2E22]/20 bg-[#FAF8F3] px-3 py-2 text-xs font-medium"
                    >
                      {farms.map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.name} ({f.district})
                        </option>
                      ))}
                    </select>
                    {crops.length > 0 && (
                      <select
                        aria-label="Active Crop"
                        value={activeCrop?.id || ''}
                        onChange={(e) => setActiveCropId(e.target.value)}
                        className="w-full rounded-sm border border-[#1A2E22]/20 bg-[#FAF8F3] px-3 py-2 text-xs font-medium"
                      >
                        {crops.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.cropName} · {c.growthStage.split('/')[0].trim()}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                )}

                <div className="py-3 space-y-1">
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    const active = currentRoute === item.route;
                    return (
                      <motion.button
                        key={item.route}
                        type="button"
                        whileTap={{scale: 0.97}}
                        onClick={() => {
                          navigate(item.route);
                          setMobileMenuOpen(false);
                        }}
                        className={`w-full flex items-center gap-3 px-3 py-3 rounded-sm text-sm ${
                          active ? 'bg-[#1A2E22] text-[#F5F2EA] font-medium' : 'text-[#1C241E]/85 hover:bg-[#EBE6DA]'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{item.label}</span>
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4 border-t border-[#1A2E22]/12">
                <PWAInstallButton />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
