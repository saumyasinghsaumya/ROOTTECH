import {BookOpen, ChevronDown, ChevronUp, Volume2, VolumeX, X} from 'lucide-react';
import {AnimatePresence, motion} from 'motion/react';
import React, {useEffect, useState} from 'react';
import {useRootTech} from '../context/RootTechContext.tsx';
import {useSpeechSynthesis} from '../hooks/useSpeechSynthesis.ts';
import {getGuideSpeechText, PAGE_GUIDES} from '../i18n/guideContent.ts';
import type {AppRoute} from './AppShell.tsx';

interface PageGuideProps {
  route: AppRoute;
  /** Controlled open flag optional (allows Welcome Modal "Open Page Guide" button to expand it) */
  forceOpen?: boolean;
  onForceOpenHandled?: () => void;
  className?: string;
}

export const PageGuide: React.FC<PageGuideProps> = ({
  route,
  forceOpen = false,
  onForceOpenHandled,
  className = '',
}) => {
  const {preferences, t} = useRootTech();
  const {supported, speaking, toggle, stop} = useSpeechSynthesis();
  const [open, setOpen] = useState(false);
  const [voiceError, setVoiceError] = useState(false);

  const guide =
    (PAGE_GUIDES[preferences.language] && PAGE_GUIDES[preferences.language][route]) ||
    PAGE_GUIDES.en[route];

  useEffect(() => {
    if (forceOpen) {
      setOpen(true);
      onForceOpenHandled?.();
    }
  }, [forceOpen, onForceOpenHandled]);

  // Stop speaking cleanly when user changes page or switches language
  useEffect(() => {
    stop();
    setVoiceError(false);
  }, [route, preferences.language, stop]);

  const handleToggleListen = () => {
    if (!supported) {
      setVoiceError(true);
      return;
    }
    setVoiceError(false);
    const fullSpeech = getGuideSpeechText(guide, t.guideTitlePrefix);
    toggle(fullSpeech, preferences.language, `guide-${route}`);
  };

  return (
    <div className={`w-full ${className}`}>
      {/* Compact Utility Toolbar Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 py-2.5 px-3.5 sm:px-4 rounded-sm bg-[#EBE6DA]/65 border border-[#1A2E22]/14">
        <div className="flex items-center gap-2.5 min-w-0">
          <BookOpen className="w-4 h-4 text-[#4A5D46] shrink-0" />
          <div className="min-w-0 flex items-center gap-2 text-xs">
            <span className="font-medium uppercase tracking-wider text-[#4A5D46] whitespace-nowrap">
              {t.guideTitlePrefix}
            </span>
            <span aria-hidden="true" className="text-[#1A2E22]/30">
              ·
            </span>
            <span className="text-[#1A2E22] font-medium truncate">{guide.title}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Voice "Listen" Toggle Key */}
          <button
            type="button"
            role="switch"
            aria-checked={speaking}
            onClick={handleToggleListen}
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-sm border text-xs font-medium transition-colors whitespace-nowrap min-h-[36px] ${
              speaking
                ? 'bg-[#9A5E3B] text-[#FAF8F3] border-[#9A5E3B]'
                : 'bg-[#FAF8F3] text-[#1A2E22] border-[#1A2E22]/20 hover:bg-[#F5F2EA]'
            }`}
          >
            {speaking ? (
              <>
                <VolumeX className="w-3.5 h-3.5 shrink-0" />
                <span>{t.listeningActive}</span>
                <span className="inline-flex items-end gap-0.5 h-3" aria-hidden="true">
                  <motion.span
                    animate={{height: ['4px', '11px', '5px']}}
                    transition={{repeat: Infinity, duration: 0.7}}
                    className="w-0.5 bg-[#FAF8F3] rounded-full"
                  />
                  <motion.span
                    animate={{height: ['10px', '4px', '12px']}}
                    transition={{repeat: Infinity, duration: 0.55}}
                    className="w-0.5 bg-[#FAF8F3] rounded-full"
                  />
                  <motion.span
                    animate={{height: ['5px', '12px', '4px']}}
                    transition={{repeat: Infinity, duration: 0.65}}
                    className="w-0.5 bg-[#FAF8F3] rounded-full"
                  />
                </span>
              </>
            ) : (
              <>
                <Volume2 className="w-3.5 h-3.5 shrink-0 text-[#4A5D46]" />
                <span>{t.listenToggle}</span>
              </>
            )}
          </button>

          {/* Guide Text Panel Toggle */}
          <button
            type="button"
            aria-expanded={open}
            onClick={() => setOpen((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm border text-xs font-medium transition-colors whitespace-nowrap min-h-[36px] ${
              open
                ? 'bg-[#1A2E22] text-[#F5F2EA] border-[#1A2E22]'
                : 'bg-[#FAF8F3] text-[#1A2E22] border-[#1A2E22]/20 hover:bg-[#F5F2EA]'
            }`}
          >
            <span>{t.guideButton}</span>
            {open ? (
              <ChevronUp className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5 shrink-0" />
            )}
          </button>
        </div>
      </div>

      {voiceError && (
        <p className="mt-2 text-xs text-[#9A5E3B] px-1">{t.voiceUnsupported}</p>
      )}

      {/* Expandable Step-by-Step Guide Panel */}
      <AnimatePresence initial={false}>
        {open && (
          <motion.section
            initial={{opacity: 0, y: -6}}
            animate={{opacity: 1, y: 0}}
            exit={{opacity: 0, y: -6}}
            transition={{duration: 0.22, ease: [0.16, 1, 0.3, 1]}}
            aria-label={guide.title}
            className="mt-2.5 rounded-sm bg-[#FAF8F3] border border-[#1A2E22]/18 p-5 sm:p-6 space-y-4"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#1A2E22]/10 pb-3.5">
              <div>
                <div className="text-[11px] uppercase tracking-[0.14em] text-[#4A5D46] font-medium">
                  {t.guideTitlePrefix}
                </div>
                <h2 className="font-display text-xl font-medium text-[#1A2E22] mt-0.5">
                  {guide.title}
                </h2>
                <p className="text-xs sm:text-sm text-[#5A655D] mt-1 leading-relaxed max-w-2xl">
                  {guide.summary}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={t.closeLabel}
                className="p-1.5 rounded-sm text-[#5A655D] hover:text-[#1A2E22] hover:bg-[#EBE6DA] shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <ol className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {guide.steps.map((stepText, idx) => (
                <li
                  key={idx}
                  className="bg-[#F5F2EA]/75 rounded-sm border border-[#1A2E22]/10 p-4 space-y-1.5"
                >
                  <div className="font-mono text-[11px] text-[#6F7F67] tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </div>
                  <p className="text-xs sm:text-sm text-[#1C241E] leading-relaxed">
                    {stepText}
                  </p>
                </li>
              ))}
            </ol>

            <div className="pt-3 border-t border-[#1A2E22]/10 flex flex-wrap items-center justify-between gap-3 text-xs text-[#4A5D46]">
              <p className="leading-relaxed">
                <span className="font-semibold text-[#1A2E22]">Field Note: </span>
                {guide.tip}
              </p>
              <button
                type="button"
                role="switch"
                aria-checked={speaking}
                onClick={handleToggleListen}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm border text-xs font-medium transition-colors whitespace-nowrap ${
                  speaking
                    ? 'bg-[#9A5E3B] text-[#FAF8F3] border-[#9A5E3B]'
                    : 'bg-[#F5F2EA] text-[#1A2E22] border-[#1A2E22]/20 hover:bg-[#EBE6DA]'
                }`}
              >
                {speaking ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                <span>{speaking ? t.listeningActive : t.listenToggle}</span>
              </button>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
};
