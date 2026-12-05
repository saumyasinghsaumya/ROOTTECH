import {AlertTriangle, Check, Clock, RefreshCw, WifiOff} from 'lucide-react';
import {motion} from 'motion/react';
import React from 'react';
import {useRootTech} from '../context/RootTechContext.tsx';

export const ConnectionBanner: React.FC = () => {
  const {syncState, pendingOps, queuedAI, lastSyncError, syncNow, t} = useRootTech();
  const totalPending = pendingOps.length + queuedAI.length;

  const statusConfig = {
    online: {
      icon: Check,
      label: t.statusOnline,
      tone: 'text-[#4A5D46] border-[#1A2E22]/15 bg-[#FAF8F3]',
    },
    offline: {
      icon: WifiOff,
      label: `${t.statusOffline}${totalPending > 0 ? ` · ${totalPending} queued` : ''}`,
      tone: 'text-[#9A5E3B] border-[#9A5E3B]/35 bg-[#EBE6DA]',
    },
    syncing: {
      icon: RefreshCw,
      label: t.statusSyncing,
      tone: 'text-[#1A2E22] border-[#1A2E22]/25 bg-[#FAF8F3]',
    },
    pending: {
      icon: Clock,
      label: `${t.statusPending} (${totalPending})`,
      tone: 'text-[#9A5E3B] border-[#9A5E3B]/30 bg-[#FAF8F3]',
    },
    failed: {
      icon: AlertTriangle,
      label: `${t.statusFailed}${lastSyncError ? ` — ${lastSyncError}` : ''}`,
      tone: 'text-[#8C2D19] border-[#8C2D19]/30 bg-[#FAF8F3]',
    },
  }[syncState];

  const Icon = statusConfig.icon;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex items-center justify-between gap-3 rounded-sm border px-3 py-2 text-[11px] font-medium ${statusConfig.tone}`}
    >
      <div className="flex items-center gap-2 min-w-0">
        <Icon className={`w-3.5 h-3.5 shrink-0 ${syncState === 'syncing' ? 'animate-spin' : ''}`} />
        <span className="truncate">{statusConfig.label}</span>
      </div>
      {(syncState === 'pending' || syncState === 'failed') && (
        <motion.button
          type="button"
          whileHover={{y: -1}}
          whileTap={{scale: 0.94}}
          onClick={() => syncNow()}
          className="px-2.5 py-1 rounded-sm bg-[#1A2E22] text-[#F5F2EA] text-[11px] font-medium hover:bg-[#274232] whitespace-nowrap shrink-0"
        >
          {t.syncNow}
        </motion.button>
      )}
    </div>
  );
};
