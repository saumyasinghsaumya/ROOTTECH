import {ArrowRight, BookOpen, Volume2, VolumeX, X} from 'lucide-react';
import {AnimatePresence, motion} from 'motion/react';
import React, {useEffect, useState} from 'react';
import {useRootTech} from '../context/RootTechContext.tsx';
import {useSpeechSynthesis} from '../hooks/useSpeechSynthesis.ts';
import {WELCOME_COPY} from '../i18n/guideContent.ts';
import {BIHAR_LANGUAGES} from '../i18n/translations.ts';
import {RootTechLogo} from './RootTechLogo.tsx';

interface FarmerWelcomeModalProps {
  open: boolean;
  onClose: () => void;
  onOpenGuide: () => void;
}

export const FarmerWelcomeModal: React.FC<FarmerWelcomeModalProps> = ({
  open,
  onClose,
  onOpenGuide,
}) => {
  const {farmer, preferences, setLanguage, t} = useRootTech();
  const {supported, speaking, toggle, stop} = useSpeechSynthesis();
  const [voiceNotice, setVoiceNotice] = useState(false);

  const copy = WELCOME_COPY[preferences.language] || WELCOME_COPY.en;

  useEffect(() => {
    if (!open) {
      stop();
      setVoiceNotice(false);
    }
  }, [open, stop]);

  useEffect(() => {
    stop();
  }, [preferences.language, stop]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        stop();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose, stop]);

  const handleToggleListen = () => {
    if (!supported) {
      setVoiceNotice(true);
      return;
    }
    setVoiceNotice(false);
    toggle(copy.spokenText(farmer?.name), preferences.language, 'welcome-modal');
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="welcome-modal-title"
          initial={{opacity: 0}}
          animate={{opacity: 1}}
          exit={{opacity: 0}}
          transition={{duration: 0.22}}
          onClick={() => {
            stop();
            onClose();
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#14231A]/55 p-4 sm:p-6 overflow-y-auto"
        >
          <motion.div
            initial={{opacity: 0, y: 18, scale: 0.97}}
            animate={{opacity: 1, y: 0, scale: 1}}
            exit={{opacity: 0, y: 12, scale: 0.97}}
            transition={{duration: 0.28, ease: [0.16, 1, 0.3, 1]}}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-sm bg-[#FAF8F3] border border-[#1A2E22]/20 overflow-hidden shadow-[0_24px_60px_-15px_rgba(20,35,26,0.35)] my-auto"
          >
            {/* Top Editorial Contour Banner */}
            <div className="topo-contour-bg bg-[#EBE6DA]/70 px-6 sm:px-8 py-5 border-b border-[#1A2E22]/12 flex items-center justify-between gap-4">
              <RootTechLogo size="md" />

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  role="switch"
                  aria-checked={speaking}
                  onClick={handleToggleListen}
                  className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-sm border text-xs font-medium transition-colors whitespace-nowrap min-h-[36px] ${
                    speaking
                      ? 'bg-[#1A2E22] text-[#F5F2EA] border-[#1A2E22]'
                      : 'bg-[#FAF8F3] text-[#1A2E22] border-[#1A2E22]/22 hover:bg-[#EBE6DA]'
                  }`}
                >
                  {speaking ? (
                    <VolumeX className="w-3.5 h-3.5 shrink-0" />
                  ) : (
                    <Volume2 className="w-3.5 h-3.5 shrink-0" />
                  )}
                  <span>{speaking ? t.listeningActive : t.listenToggle}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    stop();
                    onClose();
                  }}
                  aria-label={t.closeLabel}
                  className="p-2 rounded-sm text-[#5A655D] hover:text-[#1A2E22] hover:bg-[#FAF8F3]/80 transition-colors min-h-[36px] min-w-[36px] flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="px-6 sm:px-8 py-6 sm:py-7 space-y-6">
              {voiceNotice && (
                <p className="text-xs text-[#9A5E3B] border border-[#9A5E3B]/30 bg-[#F5F2EA] px-3 py-2 rounded-sm">
                  {t.voiceUnsupported}
                </p>
              )}

              <div>
                <p className="text-xs uppercase tracking-[0.15em] text-[#4A5D46] font-medium">
                  {copy.eyebrow}
                </p>
                <h2
                  id="welcome-modal-title"
                  className="font-display text-2xl sm:text-3xl font-medium text-[#1A2E22] leading-tight mt-2 text-balance"
                >
                  {copy.greetingGuest}
                </h2>
                <p className="text-sm font-medium text-[#9A5E3B] mt-1">
                  {copy.headline}
                </p>
                <p className="text-sm text-[#5A655D] mt-2.5 leading-relaxed">
                  {copy.subtitle}
                </p>
              </div>

              {/* Language Quick Selector */}
              <div className="pt-4 border-t border-[#1A2E22]/12 space-y-2.5">
                <div className="text-[11px] uppercase tracking-[0.14em] text-[#5A655D] font-medium">
                  {copy.chooseLanguageLabel}
                </div>
                <div className="flex flex-wrap gap-2">
                  {BIHAR_LANGUAGES.map((lang) => {
                    const active = preferences.language === lang.code;
                    return (
                      <button
                        key={lang.code}
                        type="button"
                        onClick={() => setLanguage(lang.code)}
                        className={`px-3 py-1.5 rounded-sm border text-xs font-medium transition-colors whitespace-nowrap min-h-[34px] ${
                          active
                            ? 'bg-[#1A2E22] text-[#F5F2EA] border-[#1A2E22]'
                            : 'bg-[#F5F2EA] text-[#1C241E] border-[#1A2E22]/18 hover:bg-[#EBE6DA]'
                        }`}
                      >
                        {lang.nativeName}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Footer Actions */}
              <div className="pt-4 border-t border-[#1A2E22]/12 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => {
                    stop();
                    onClose();
                    onOpenGuide();
                  }}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-sm border border-[#1A2E22]/25 text-xs font-medium text-[#1A2E22] hover:bg-[#EBE6DA] transition-colors min-h-[42px]"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>{copy.openGuideBtn}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    stop();
                    onClose();
                  }}
                  className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-sm bg-[#1A2E22] text-[#F5F2EA] text-sm font-medium hover:bg-[#264131] transition-colors min-h-[42px]"
                >
                  <span>{copy.continueBtn}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
