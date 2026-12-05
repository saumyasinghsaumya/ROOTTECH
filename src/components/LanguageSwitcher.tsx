import {Check, ChevronDown, Globe} from 'lucide-react';
import {AnimatePresence, motion} from 'motion/react';
import React, {useEffect, useRef, useState} from 'react';
import {useRootTech} from '../context/RootTechContext.tsx';
import {BIHAR_LANGUAGES} from '../i18n/translations.ts';
import type {LanguageCode} from '../types/agri.ts';

interface LanguageSwitcherProps {
  variant?: 'dropdown' | 'grid';
  compact?: boolean;
  align?: 'left' | 'right';
}

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({
  variant = 'dropdown',
  compact = false,
  align = 'right',
}) => {
  const {preferences, setLanguage} = useRootTech();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const activeLang =
    BIHAR_LANGUAGES.find((l) => l.code === preferences.language) || BIHAR_LANGUAGES[0];

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  if (variant === 'grid') {
    return (
      <div
        role="group"
        aria-label="Bihar Language Selector"
        className={`grid ${compact ? 'grid-cols-3 gap-1' : 'grid-cols-2 sm:grid-cols-3 gap-2.5'}`}
      >
        {BIHAR_LANGUAGES.map((lang) => {
          const isActive = preferences.language === lang.code;
          return (
            <motion.button
              key={lang.code}
              type="button"
              onClick={() => setLanguage(lang.code as LanguageCode)}
              whileHover={{y: -1}}
              whileTap={{scale: 0.96}}
              transition={{type: 'spring', stiffness: 450, damping: 28}}
              className={`relative text-left rounded-sm border transition-colors overflow-hidden ${
                compact ? 'px-2 py-1.5 text-center' : 'px-4 py-3'
              } ${
                isActive
                  ? 'border-[#1A2E22] text-[#F5F2EA]'
                  : 'border-[#1A2E22]/15 bg-[#FAF8F3] text-[#1C241E] hover:bg-[#EBE6DA]'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId={compact ? 'sidebar-lang-active' : 'settings-lang-active'}
                  transition={{type: 'spring', stiffness: 420, damping: 32}}
                  className="absolute inset-0 bg-[#1A2E22] -z-0"
                />
              )}
              <span className="relative z-10 block">
                {compact ? (
                  <span className="text-[11px] font-medium block truncate">{lang.shortLabel}</span>
                ) : (
                  <>
                    <span className="text-sm font-medium block">{lang.label}</span>
                    <span
                      className={`text-[11px] block mt-0.5 ${
                        isActive ? 'text-[#EBE6DA]/80' : 'text-[#5A655D]'
                      }`}
                    >
                      {lang.region}
                    </span>
                  </>
                )}
              </span>
            </motion.button>
          );
        })}
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative inline-block">
      <motion.button
        type="button"
        onClick={() => setOpen((v) => !v)}
        whileHover={{y: -1}}
        whileTap={{scale: 0.96}}
        transition={{type: 'spring', stiffness: 450, damping: 28}}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Select Bihar language"
        className="inline-flex items-center gap-1.5 rounded-sm border border-[#1A2E22]/20 bg-[#FAF8F3] px-2.5 py-1.5 text-xs font-medium text-[#1A2E22] hover:bg-[#EBE6DA] transition-colors whitespace-nowrap min-h-[36px]"
      >
        <Globe className="w-3.5 h-3.5 text-[#4A5D46] shrink-0" />
        <span>{activeLang.shortLabel}</span>
        <motion.span
          animate={{rotate: open ? 180 : 0}}
          transition={{duration: 0.2}}
          className="inline-flex"
        >
          <ChevronDown className="w-3.5 h-3.5 text-[#5A655D]" />
        </motion.span>
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="listbox"
            aria-label="Bihar Languages"
            initial={{opacity: 0, y: 6, scale: 0.98}}
            animate={{opacity: 1, y: 0, scale: 1}}
            exit={{opacity: 0, y: 4, scale: 0.98}}
            transition={{duration: 0.16, ease: [0.16, 1, 0.3, 1]}}
            className={`absolute ${
              align === 'left' ? 'left-0' : 'right-0'
            } mt-1.5 w-60 rounded-sm border border-[#1A2E22]/20 bg-[#FAF8F3] shadow-lg z-50 py-1 divide-y divide-[#1A2E22]/10`}
          >
            <div className="px-3 py-1.5 text-[10px] uppercase tracking-wider text-[#5A655D]">
              Bihar Regional Languages
            </div>
            <div className="py-1">
              {BIHAR_LANGUAGES.map((lang) => {
                const selected = preferences.language === lang.code;
                return (
                  <motion.button
                    key={lang.code}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    whileHover={{x: 2}}
                    whileTap={{scale: 0.98}}
                    onClick={() => {
                      setLanguage(lang.code);
                      setOpen(false);
                    }}
                    className={`w-full px-3 py-2 text-left flex items-center justify-between gap-2 text-xs transition-colors ${
                      selected
                        ? 'bg-[#1A2E22] text-[#F5F2EA] font-medium'
                        : 'text-[#1C241E] hover:bg-[#EBE6DA]'
                    }`}
                  >
                    <div>
                      <div className="font-medium">{lang.label}</div>
                      <div
                        className={`text-[10px] ${
                          selected ? 'text-[#EBE6DA]/80' : 'text-[#5A655D]'
                        }`}
                      >
                        {lang.region}
                      </div>
                    </div>
                    {selected && <Check className="w-3.5 h-3.5 shrink-0" />}
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
