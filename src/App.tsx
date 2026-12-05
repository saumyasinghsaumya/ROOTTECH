import {AnimatePresence, MotionConfig, motion} from 'motion/react';
import {useCallback, useEffect, useState} from 'react';
import {AppShell, type AppRoute} from './components/AppShell.tsx';
import {ErrorBoundary} from './components/ErrorBoundary.tsx';
import {FarmerWelcomeModal} from './components/FarmerWelcomeModal.tsx';
import {RootTechLogo} from './components/RootTechLogo.tsx';
import {RootTechProvider, useRootTech} from './context/RootTechContext.tsx';
import {AccountGatePage} from './pages/AccountGatePage.tsx';
import {AssistantPage} from './pages/AssistantPage.tsx';
import {CropCarePage} from './pages/CropCarePage.tsx';
import {CropHealthPage} from './pages/CropHealthPage.tsx';
import {DashboardPage} from './pages/DashboardPage.tsx';
import {HistoryPage} from './pages/HistoryPage.tsx';
import {IrrigationPage} from './pages/IrrigationPage.tsx';
import {LandingPage} from './pages/LandingPage.tsx';
import {MyFarmPage} from './pages/MyFarmPage.tsx';
import {OnboardingPage} from './pages/OnboardingPage.tsx';
import {SettingsPage} from './pages/SettingsPage.tsx';

const VALID_ROUTES: AppRoute[] = [
  '/',
  '/onboarding',
  '/dashboard',
  '/irrigation',
  '/crop-care',
  '/crop-health',
  '/my-farm',
  '/assistant',
  '/history',
  '/settings',
];

function parseRoute(pathname: string): AppRoute {
  const normalized = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
  if (VALID_ROUTES.includes(normalized as AppRoute)) {
    return normalized as AppRoute;
  }
  return '/';
}

const SEO_CONFIG: Record<AppRoute, {title: string; description: string; indexable: boolean}> = {
  '/': {
    title: 'RootTech – Smart Agricultural Intelligence for Bihar Farmers',
    description:
      'Grow Smarter. Farm Better. RootTech empowers Bihar farmers with weather-aware smart irrigation, crop care calendars, and offline-first AI crop health checkups.',
    indexable: true,
  },
  '/onboarding': {
    title: 'Register Your Farm – RootTech Bihar',
    description: 'Set up your Bihar district, farm plot, soil type, and active crop.',
    indexable: false,
  },
  '/dashboard': {
    title: 'Farmer Dashboard – RootTech',
    description: 'Personalized Bihar farm overview, today’s priorities, weather, and crop stages.',
    indexable: false,
  },
  '/irrigation': {
    title: 'Smart Irrigation Intelligence – RootTech',
    description: 'Weather-aware irrigation guidance powered by Open-Meteo and farm context.',
    indexable: false,
  },
  '/crop-care': {
    title: 'Crop Care & Maintenance Calendar – RootTech',
    description: 'Offline-first growth-stage crop care timeline and task tracker.',
    indexable: false,
  },
  '/crop-health': {
    title: 'AI Crop Health Checkup – RootTech',
    description: 'Upload or capture crop leaf photos for structured AI health screening.',
    indexable: false,
  },
  '/my-farm': {
    title: 'My Farms & Active Crops – RootTech',
    description: 'Manage multiple Bihar farm plots, soil records, and crops.',
    indexable: false,
  },
  '/assistant': {
    title: 'AI Agricultural Assistant – RootTech',
    description: 'Contextual Bihar agricultural advisor in English, Hindi, Bhojpuri, Maithili, Magahi, and Angika.',
    indexable: false,
  },
  '/history': {
    title: 'Farm Management History – RootTech',
    description: 'Unified timeline of irrigation logs, care completions, notes, and reports.',
    indexable: false,
  },
  '/settings': {
    title: 'Settings & Language Preferences – RootTech',
    description: 'Configure language, offline sync, and reminders.',
    indexable: false,
  },
};

function RootTechRouter() {
  const {ready, farmer, preferences} = useRootTech();
  const [route, setRoute] = useState<AppRoute>(() => parseRoute(window.location.pathname));
  const [welcomeOpen, setWelcomeOpen] = useState(true);
  const [forceOpenGuide, setForceOpenGuide] = useState(false);

  const handleForceGuideHandled = useCallback(() => {
    setForceOpenGuide(false);
  }, []);

  useEffect(() => {
    const onPopState = () => setRoute(parseRoute(window.location.pathname));
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    document.documentElement.lang = preferences.language || 'en';
  }, [preferences.language]);

  // Sync dynamic SEO title, robots directive, and canonical link per route
  useEffect(() => {
    const meta = SEO_CONFIG[route];
    document.title = meta.title;

    const descTag = document.querySelector('meta[name="description"]');
    if (descTag) descTag.setAttribute('content', meta.description);

    const robotsTag = document.querySelector('meta[name="robots"]');
    if (robotsTag) {
      robotsTag.setAttribute('content', meta.indexable ? 'index, follow' : 'noindex, nofollow');
    }

    const canonicalTag = document.querySelector('link[rel="canonical"]');
    if (canonicalTag) {
      canonicalTag.setAttribute('href', `${window.location.origin}${route}`);
    }
  }, [route]);

  const navigate = useCallback((next: AppRoute) => {
    if (window.location.pathname !== next) {
      window.history.pushState({}, '', next);
    }
    setRoute(next);
    window.scrollTo({top: 0, behavior: 'smooth'});
  }, []);

  if (!ready) {
    return (
      <div className="min-h-screen bg-[#F5F2EA] flex items-center justify-center topo-contour-bg">
        <motion.div
          initial={{opacity: 0, y: 10}}
          animate={{opacity: 1, y: 0}}
          transition={{duration: 0.35}}
          className="text-center space-y-3 flex flex-col items-center"
        >
          <RootTechLogo size="lg" />
          <div className="text-xs text-[#5A655D]">Loading your offline farm workspace...</div>
        </motion.div>
      </div>
    );
  }

  const topShellKey =
    route === '/'
      ? 'landing'
      : route === '/onboarding'
        ? 'onboarding'
        : !farmer
          ? 'account-gate'
          : 'workspace';

  return (
    <>
      <FarmerWelcomeModal
        open={welcomeOpen}
        onClose={() => setWelcomeOpen(false)}
        onOpenGuide={() => setForceOpenGuide(true)}
      />

      <AnimatePresence mode="wait">
        {topShellKey === 'landing' && (
          <motion.div
            key="landing"
            initial={{opacity: 0, y: 10}}
            animate={{opacity: 1, y: 0}}
            exit={{opacity: 0, y: -10}}
            transition={{duration: 0.25, ease: [0.22, 1, 0.36, 1]}}
          >
            <LandingPage
              navigate={navigate}
              forceOpenGuide={forceOpenGuide}
              onForceOpenGuideHandled={handleForceGuideHandled}
            />
          </motion.div>
        )}

        {topShellKey === 'onboarding' && (
          <motion.div
            key="onboarding"
            initial={{opacity: 0, y: 10}}
            animate={{opacity: 1, y: 0}}
            exit={{opacity: 0, y: -10}}
            transition={{duration: 0.25, ease: [0.22, 1, 0.36, 1]}}
          >
            <OnboardingPage
              navigate={navigate}
              forceOpenGuide={forceOpenGuide}
              onForceOpenGuideHandled={handleForceGuideHandled}
            />
          </motion.div>
        )}

        {topShellKey === 'account-gate' && (
          <motion.div
            key="account-gate"
            initial={{opacity: 0, y: 10}}
            animate={{opacity: 1, y: 0}}
            exit={{opacity: 0, y: -10}}
            transition={{duration: 0.25, ease: [0.22, 1, 0.36, 1]}}
          >
            <AccountGatePage navigate={navigate} />
          </motion.div>
        )}

        {topShellKey === 'workspace' && (
          <motion.div
            key="workspace"
            initial={{opacity: 0}}
            animate={{opacity: 1}}
            exit={{opacity: 0}}
            transition={{duration: 0.22}}
          >
            <AppShell
              currentRoute={route}
              navigate={navigate}
              forceOpenGuide={forceOpenGuide}
              onForceOpenGuideHandled={handleForceGuideHandled}
            >
              {route === '/dashboard' && <DashboardPage navigate={navigate} />}
              {route === '/irrigation' && <IrrigationPage navigate={navigate} />}
              {route === '/crop-care' && <CropCarePage navigate={navigate} />}
              {route === '/crop-health' && <CropHealthPage navigate={navigate} />}
              {route === '/my-farm' && <MyFarmPage navigate={navigate} />}
              {route === '/assistant' && <AssistantPage />}
              {route === '/history' && <HistoryPage />}
              {route === '/settings' && <SettingsPage navigate={navigate} />}
            </AppShell>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <RootTechProvider>
          <RootTechRouter />
        </RootTechProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}
