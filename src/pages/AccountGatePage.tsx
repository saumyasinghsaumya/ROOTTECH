import {ArrowRight, LogIn, Sprout, UserPlus} from 'lucide-react';
import {motion} from 'motion/react';
import React, {useState} from 'react';
import type {AppRoute} from '../components/AppShell.tsx';
import {LanguageSwitcher} from '../components/LanguageSwitcher.tsx';
import {RootTechLogo} from '../components/RootTechLogo.tsx';
import {useRootTech} from '../context/RootTechContext.tsx';

interface AccountGatePageProps {
  navigate: (route: AppRoute) => void;
}

export const AccountGatePage: React.FC<AccountGatePageProps> = ({navigate}) => {
  const {loginAccount, activateDemoMode, t} = useRootTech();

  const [showLoginForm, setShowLoginForm] = useState(false);
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!identifier.trim() || !password) {
      setErrorMsg('Please enter your mobile number / login ID and password.');
      return;
    }
    setLoading(true);
    try {
      const res = await loginAccount(identifier.trim(), password);
      if (!res.ok) {
        setErrorMsg(res.error || 'Could not log in. Please check your details.');
        return;
      }
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleDemo = async () => {
    setLoading(true);
    try {
      await activateDemoMode();
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F2EA] text-[#1C241E] topo-contour-bg flex flex-col">
      <header className="bg-[#F5F2EA] border-b border-[#1A2E22]/12 px-5 sm:px-8 h-16 flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="whitespace-nowrap shrink-0"
        >
          <RootTechLogo size="md" />
        </button>
        <div className="flex items-center gap-3">
          <LanguageSwitcher variant="dropdown" />
          <button
            type="button"
            onClick={() => navigate('/')}
            className="text-xs font-medium text-[#1A2E22] underline underline-offset-4"
          >
            {t.navHome}
          </button>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-10">
        <motion.div
          initial={{opacity: 0, y: 12}}
          animate={{opacity: 1, y: 0}}
          transition={{duration: 0.25}}
          className="w-full max-w-xl bg-[#FAF8F3] border border-[#1A2E22]/15 rounded-sm p-6 sm:p-10 space-y-6"
        >
          <div>
            <p className="text-xs uppercase tracking-[0.14em] text-[#4A5D46] font-medium">
              RootTech Farmer Access
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-medium text-[#1A2E22] mt-1.5">
              Sign in or create your farm account
            </h1>
            <p className="text-sm text-[#5A655D] mt-2 leading-relaxed">
              Create your personal farmer account to save your Bihar plot, crops, and irrigation logs, log in to an existing account, or explore in Demo Mode.
            </p>
          </div>

          {/* 3 Clear Farmer Options */}
          <div className="space-y-3 pt-2">
            <motion.button
              type="button"
              whileHover={{y: -1}}
              whileTap={{scale: 0.98}}
              onClick={() => navigate('/onboarding')}
              className="w-full flex items-center justify-between gap-4 px-5 py-4 rounded-sm bg-[#1A2E22] text-[#F5F2EA] hover:bg-[#264131] transition-colors text-left"
            >
              <div className="flex items-center gap-3.5">
                <UserPlus className="w-5 h-5 shrink-0" />
                <div>
                  <div className="text-sm font-medium">Create New Farmer Account</div>
                  <div className="text-xs text-[#EBE6DA]/80 mt-0.5">
                    Set up your login ID, Bihar location, soil, and crop
                  </div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </motion.button>

            <motion.button
              type="button"
              whileHover={{y: -1}}
              whileTap={{scale: 0.98}}
              onClick={() => {
                setShowLoginForm((v) => !v);
                setErrorMsg(null);
              }}
              className={`w-full flex items-center justify-between gap-4 px-5 py-4 rounded-sm border transition-colors text-left ${
                showLoginForm
                  ? 'border-[#1A2E22] bg-[#EBE6DA]'
                  : 'border-[#1A2E22]/25 bg-[#F5F2EA] hover:bg-[#EBE6DA]/70'
              }`}
            >
              <div className="flex items-center gap-3.5">
                <LogIn className="w-5 h-5 text-[#1A2E22] shrink-0" />
                <div>
                  <div className="text-sm font-medium text-[#1A2E22]">Log In to Existing Account</div>
                  <div className="text-xs text-[#5A655D] mt-0.5">
                    Access your saved farm, irrigation history, and crop calendar
                  </div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-[#1A2E22] shrink-0" />
            </motion.button>

            {showLoginForm && (
              <form
                onSubmit={handleLoginSubmit}
                className="border border-[#1A2E22]/15 bg-[#F5F2EA] rounded-sm p-4 space-y-3.5"
              >
                <div>
                  <label htmlFor="login-id" className="block text-xs font-medium text-[#1A2E22] mb-1">
                    Mobile Number or Login ID
                  </label>
                  <input
                    id="login-id"
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="e.g. 9876543210 or rameshwar"
                    className="w-full rounded-sm border border-[#1A2E22]/20 bg-[#FAF8F3] px-3 py-2 text-sm focus:outline-none focus:border-[#1A2E22]"
                  />
                </div>
                <div>
                  <label htmlFor="login-pw" className="block text-xs font-medium text-[#1A2E22] mb-1">
                    Password / PIN
                  </label>
                  <input
                    id="login-pw"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your PIN or password"
                    className="w-full rounded-sm border border-[#1A2E22]/20 bg-[#FAF8F3] px-3 py-2 text-sm focus:outline-none focus:border-[#1A2E22]"
                  />
                </div>
                {errorMsg && (
                  <p className="text-xs text-[#8C2D19] font-medium">{errorMsg}</p>
                )}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full px-4 py-2.5 rounded-sm bg-[#1A2E22] text-[#F5F2EA] text-sm font-medium hover:bg-[#264131] disabled:opacity-60 min-h-[42px]"
                >
                  {loading ? 'Logging in...' : 'Log In to Dashboard'}
                </button>
              </form>
            )}

            <motion.button
              type="button"
              whileHover={{y: -1}}
              whileTap={{scale: 0.98}}
              onClick={handleDemo}
              disabled={loading}
              className="w-full flex items-center justify-between gap-4 px-5 py-4 rounded-sm border border-[#9A5E3B]/35 bg-[#FAF8F3] hover:bg-[#EBE6DA]/60 transition-colors text-left"
            >
              <div className="flex items-center gap-3.5">
                <Sprout className="w-5 h-5 text-[#9A5E3B] shrink-0" />
                <div>
                  <div className="text-sm font-medium text-[#1A2E22]">Work in Demo Mode</div>
                  <div className="text-xs text-[#5A655D] mt-0.5">
                    Try RootTech with a sample Samastipur wheat farm without registering
                  </div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-[#9A5E3B] shrink-0" />
            </motion.button>
          </div>
        </motion.div>
      </main>
    </div>
  );
};
