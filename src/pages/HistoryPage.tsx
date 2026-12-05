import {Camera, Droplets, FileText, History as HistoryIcon, Sparkles, Sprout} from 'lucide-react';
import {motion} from 'motion/react';
import React, {useMemo, useState} from 'react';
import {useRootTech} from '../context/RootTechContext.tsx';

export const HistoryPage: React.FC = () => {
  const {history, irrigationLogs, healthReports, notes, careTasks, t} = useRootTech();
  const [filter, setFilter] = useState<
    'all' | 'irrigation' | 'crop_care' | 'health_checkup' | 'ai_recommendation' | 'farmer_note'
  >('all');

  const combinedEntries = useMemo(() => {
    const items: Array<{
      id: string;
      type: 'irrigation' | 'crop_care' | 'health_checkup' | 'ai_recommendation' | 'farmer_note' | 'crop_update';
      title: string;
      details?: string;
      date: string;
    }> = history.map((h) => ({
      id: h.id,
      type: h.eventType,
      title: h.summary,
      details: h.details,
      date: h.createdAt,
    }));

    const existingIds = new Set(items.map((x) => x.id));

    for (const log of irrigationLogs) {
      if (!existingIds.has(log.id)) {
        items.push({
          id: log.id,
          type: 'irrigation',
          title: `Irrigation: ${log.actionType.replace('_', ' ')}`,
          details: log.notes,
          date: log.loggedAt,
        });
      }
    }

    for (const rep of healthReports) {
      if (!existingIds.has(rep.id)) {
        items.push({
          id: rep.id,
          type: 'health_checkup',
          title: `Crop Health Checkup (${rep.cropName})`,
          details: rep.report?.summary || rep.observations,
          date: rep.createdAt,
        });
      }
    }

    for (const note of notes) {
      if (!existingIds.has(note.id)) {
        items.push({
          id: note.id,
          type: 'farmer_note',
          title: note.title,
          details: note.body,
          date: note.createdAt,
        });
      }
    }

    for (const task of careTasks.filter((c) => c.completed && c.completedAt)) {
      const tid = `done_${task.id}`;
      if (!existingIds.has(tid)) {
        items.push({
          id: tid,
          type: 'crop_care',
          title: `Completed Care Task: ${task.title}`,
          details: task.farmerNotes,
          date: task.completedAt || task.updatedAt,
        });
      }
    }

    return items.sort((a, b) => b.date.localeCompare(a.date));
  }, [history, irrigationLogs, healthReports, notes, careTasks]);

  const filtered = useMemo(() => {
    if (filter === 'all') return combinedEntries;
    return combinedEntries.filter((e) => e.type === filter);
  }, [combinedEntries, filter]);

  const iconFor = (type: string) => {
    switch (type) {
      case 'irrigation':
        return Droplets;
      case 'health_checkup':
        return Camera;
      case 'ai_recommendation':
        return Sparkles;
      case 'farmer_note':
        return FileText;
      default:
        return Sprout;
    }
  };

  return (
    <div className="space-y-8">
      <header className="pb-5 border-b border-[#1A2E22]/15">
        <p className="text-xs uppercase tracking-[0.14em] text-[#4A5D46] font-medium">
          Unified Activity Ledger
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#1A2E22] mt-1.5">
          {t.historyTitle}
        </h1>
        <p className="text-xs sm:text-sm text-[#5A655D] mt-1.5 max-w-2xl">
          Complete chronological ledger of irrigation logs, crop-care completions, AI guidance, leaf health checkups, and field notes.
        </p>
      </header>

      {/* Editorial Underline Tabs */}
      <div className="flex flex-wrap gap-6 border-b border-[#1A2E22]/15">
        {(
          [
            {id: 'all', label: `All (${combinedEntries.length})`},
            {id: 'irrigation', label: 'Irrigation'},
            {id: 'crop_care', label: 'Crop Care'},
            {id: 'health_checkup', label: 'Health Reports'},
            {id: 'ai_recommendation', label: 'AI Advice'},
            {id: 'farmer_note', label: 'Notes'},
          ] as const
        ).map((tab) => {
          const active = filter === tab.id;
          return (
            <motion.button
              key={tab.id}
              type="button"
              whileTap={{scale: 0.96}}
              onClick={() => setFilter(tab.id)}
              className={`relative pb-3 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
                active ? 'text-[#1A2E22]' : 'text-[#5A655D] hover:text-[#1A2E22]'
              }`}
            >
              {tab.label}
              {active && (
                <motion.span
                  layoutId="history-tab-underline"
                  transition={{type: 'spring', stiffness: 420, damping: 32}}
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#1A2E22]"
                />
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Chronological Ledger */}
      <div className="divide-y divide-[#1A2E22]/12 border-b border-[#1A2E22]/12">
        {filtered.length === 0 ? (
          <div className="py-12 text-center text-sm text-[#5A655D] space-y-2">
            <HistoryIcon className="w-7 h-7 text-[#4A5D46] mx-auto stroke-[1.5]" />
            <p>No agricultural history entries match this filter yet.</p>
          </div>
        ) : (
          filtered.map((entry, idx) => {
            const Icon = iconFor(entry.type);
            return (
              <motion.div
                key={entry.id}
                initial={{opacity: 0, y: 8}}
                animate={{opacity: 1, y: 0}}
                transition={{duration: 0.2, delay: Math.min(idx * 0.025, 0.2)}}
                className="py-4 sm:py-5 flex items-start justify-between gap-4"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="w-9 h-9 rounded-sm bg-[#EBE6DA]/70 border border-[#1A2E22]/12 text-[#1A2E22] flex items-center justify-center shrink-0 mt-0.5">
                    <Icon className="w-4 h-4 stroke-[1.75]" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-[#1A2E22]">{entry.title}</div>
                    {entry.details && (
                      <p className="text-xs text-[#5A655D] mt-1 leading-relaxed">{entry.details}</p>
                    )}
                  </div>
                </div>
                <div className="font-mono text-xs text-[#5A655D] tabular-nums shrink-0 pt-0.5">
                  {new Date(entry.date).toLocaleDateString()}
                </div>
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
};
