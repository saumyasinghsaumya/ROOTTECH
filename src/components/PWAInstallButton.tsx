import {Download} from 'lucide-react';
import {motion} from 'motion/react';
import React, {useState} from 'react';
import {usePWAInstall} from '../hooks/usePWAInstall.ts';

export const PWAInstallButton: React.FC<{compact?: boolean}> = ({compact = false}) => {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <motion.button
        type="button"
        whileHover={{y: -1}}
        whileTap={{scale: 0.96}}
        onClick={install}
        className={`inline-flex items-center justify-center gap-2 rounded-sm border border-[#1A2E22] bg-[#1A2E22] text-[#F5F2EA] font-medium transition-colors hover:bg-[#274232] whitespace-nowrap shrink-0 min-h-[40px] ${
          compact ? 'px-3 py-1.5 text-xs' : 'px-4 py-2 text-xs'
        }`}
      >
        <Download className="w-3.5 h-3.5 shrink-0" />
        <span>Install Offline App</span>
      </motion.button>
    );
  }

  if (isIOS) {
    return (
      <>
        <motion.button
          type="button"
          whileHover={{y: -1}}
          whileTap={{scale: 0.96}}
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex items-center justify-center gap-1.5 rounded-sm border border-[#1A2E22]/30 bg-[#FAF8F3] px-3 py-2 text-xs font-medium text-[#1A2E22] hover:bg-[#EBE6DA] whitespace-nowrap shrink-0 min-h-[40px]"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Install on iOS</span>
        </motion.button>
        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
            <motion.div
              initial={{opacity: 0, scale: 0.96}}
              animate={{opacity: 1, scale: 1}}
              className="w-full max-w-sm rounded-sm bg-[#FAF8F3] p-6 border border-[#1A2E22]/20"
            >
              <h3 className="font-display text-lg font-semibold text-[#1A2E22]">
                Install RootTech on iPhone
              </h3>
              <p className="mt-2 text-sm text-[#1C241E]/80 leading-relaxed">
                1. Tap the <strong>Share</strong> icon in Safari.<br />
                2. Scroll down and tap <strong>Add to Home Screen</strong> for offline field access.
              </p>
              <motion.button
                type="button"
                whileTap={{scale: 0.96}}
                onClick={() => setShowIOSGuide(false)}
                className="mt-4 w-full rounded-sm bg-[#1A2E22] py-2.5 text-xs font-medium text-[#F5F2EA]"
              >
                Close
              </motion.button>
            </motion.div>
          </div>
        )}
      </>
    );
  }

  return null;
};
