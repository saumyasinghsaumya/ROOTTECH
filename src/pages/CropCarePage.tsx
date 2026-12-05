import {
  AlertTriangle,
  Calendar,
  Check,
  Leaf,
  Plus,
  Search,
  Sparkles,
  Sprout,
} from 'lucide-react';
import {AnimatePresence, motion} from 'motion/react';
import React, {useMemo, useState} from 'react';
import type {AppRoute} from '../components/AppShell.tsx';
import {useRootTech} from '../context/RootTechContext.tsx';
import {
  CROP_STAGES,
  estimateCropStageFromSowing,
  getCropCareStageGuidance,
} from '../data/biharData.ts';
import type {CropCareTask} from '../types/agri.ts';

interface CropCarePageProps {
  navigate: (route: AppRoute) => void;
}

export const CropCarePage: React.FC<CropCarePageProps> = ({navigate}) => {
  const {
    activeFarm,
    activeCrop,
    careTasks,
    toggleTaskComplete,
    addCustomTask,
    updateTaskSchedule,
    generateAICarePlan,
    isOnline,
    t,
  } = useRootTech();

  const [filter, setFilter] = useState<'upcoming' | 'overdue' | 'completed' | 'all'>('upcoming');
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editDate, setEditDate] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<CropCareTask['category']>('soil_care');
  const [newDueDate, setNewDueDate] = useState(new Date().toISOString().slice(0, 10));
  const [newExplanation, setNewExplanation] = useState('');

  const [aiLoading, setAiLoading] = useState(false);
  const [aiMessage, setAiMessage] = useState<string | null>(null);

  const todayStr = new Date().toISOString().slice(0, 10);
  const threeDaysOutStr = new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10);

  const cropTasks = useMemo(
    () =>
      careTasks
        .filter((task) => !activeCrop || task.cropId === activeCrop.id)
        .sort((a, b) => a.dueDate.localeCompare(b.dueDate)),
    [careTasks, activeCrop]
  );

  // Today's important tasks: overdue or due within the next 3 days
  const todaysImportantTasks = useMemo(
    () =>
      cropTasks.filter(
        (task) => !task.completed && task.dueDate <= threeDaysOutStr
      ),
    [cropTasks, threeDaysOutStr]
  );

  const filteredTasks = useMemo(() => {
    if (filter === 'completed') return cropTasks.filter((t) => t.completed);
    if (filter === 'overdue') return cropTasks.filter((t) => !t.completed && t.dueDate < todayStr);
    if (filter === 'upcoming') return cropTasks.filter((t) => !t.completed && t.dueDate >= todayStr);
    return cropTasks;
  }, [cropTasks, filter, todayStr]);

  if (!activeFarm || !activeCrop) {
    return (
      <div className="bg-[#FAF8F3] border border-[#1A2E22]/15 rounded-sm p-10 text-center max-w-xl mx-auto my-10 space-y-4">
        <h1 className="font-display text-2xl font-medium text-[#1A2E22]">{t.cropCareTitle}</h1>
        <p className="text-sm text-[#5A655D]">
          Register a crop first to unlock your stage-by-stage crop care plan, fertilizer guidance, and task tracker.
        </p>
        <button
          type="button"
          onClick={() => navigate('/onboarding')}
          className="px-5 py-2.5 rounded-sm bg-[#1A2E22] text-[#F5F2EA] text-sm font-medium"
        >
          Add Your Crop
        </button>
      </div>
    );
  }

  const sowingBasedStage = estimateCropStageFromSowing(activeCrop.sowingDate, activeCrop.cropName);
  const stageIdx = Math.max(0, CROP_STAGES.indexOf(sowingBasedStage));
  const daysSinceSowing = Math.max(
    0,
    Math.floor((Date.now() - new Date(activeCrop.sowingDate).getTime()) / (1000 * 60 * 60 * 24))
  );
  const stageGuidance = getCropCareStageGuidance(
    activeCrop.cropName,
    sowingBasedStage,
    activeFarm.soilType
  );

  const fertilizerTasks = cropTasks.filter(
    (task) => !task.completed && task.category === 'fertilizer'
  );
  const weedAndInspectionTasks = cropTasks.filter(
    (task) =>
      !task.completed &&
      (task.category === 'weed_management' ||
        task.category === 'pest_prevention' ||
        task.category === 'soil_care')
  );
  const completedCount = cropTasks.filter((x) => x.completed).length;

  const handleGenerateAIPlan = async () => {
    setAiLoading(true);
    setAiMessage(null);
    const res = await generateAICarePlan(activeFarm, {
      ...activeCrop,
      growthStage: sowingBasedStage,
    });
    if (!res.ok && res.error) {
      setAiMessage(res.error);
    } else {
      setAiMessage('Added AI-recommended crop care tasks tailored to your growth stage.');
    }
    setAiLoading(false);
  };

  const handleCreateCustom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    await addCustomTask({
      cropId: activeCrop.id,
      farmId: activeFarm.id,
      title: newTitle.trim(),
      category: newCategory,
      dueDate: newDueDate,
      recommendedTiming: `Scheduled for ${newDueDate}`,
      importance: 'recommended',
      explanation: newExplanation.trim() || 'Farmer-scheduled maintenance activity.',
      precautions: 'Follow local safety and field hygiene practices.',
      completed: false,
      farmerNotes: '',
    });
    setNewTitle('');
    setNewExplanation('');
    setShowAddForm(false);
  };

  const getSourceBadge = (sourceType: CropCareTask['sourceType']) =>
    sourceType === 'ai_generated' ? (
      <span className="px-2 py-0.5 border border-[#9A5E3B]/35 bg-[#9A5E3B]/10 text-[#9A5E3B] text-[10px] font-medium">
        AI Recommendation
      </span>
    ) : (
      <span className="px-2 py-0.5 border border-[#1A2E22]/20 bg-[#F5F2EA] text-[#1A2E22] text-[10px] font-medium">
        Saved Crop Plan
      </span>
    );

  return (
    <div className="space-y-8">
      {/* 1. Current Crop Growth Stage Based on Sowing Date */}
      <header className="pb-6 border-b border-[#1A2E22]/15 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="font-display text-3xl font-medium text-[#1A2E22]">
            {t.cropCareTitle}
          </h1>
          <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-[#5A655D]">
            <span className="px-2 py-0.5 border border-[#1A2E22]/20 bg-[#FAF8F3] text-[#1A2E22] font-medium text-[11px]">
              Saved Crop Info
            </span>
            <span>
              {activeCrop.cropName}
              {activeCrop.variety ? ` (${activeCrop.variety})` : ''} · Sown{' '}
              <span className="font-mono text-[#1A2E22]">{activeCrop.sowingDate}</span> (
              {daysSinceSowing} days ago) · {activeFarm.soilType}
            </span>
          </div>
          <p className="text-sm text-[#1A2E22] font-medium flex items-center gap-2">
            <Sprout className="w-4 h-4 text-[#4A5D46]" />
            <span>
              Current Growth Stage ({stageIdx + 1}/{CROP_STAGES.length}):{' '}
              <strong>{sowingBasedStage}</strong>
            </span>
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <motion.button
            type="button"
            whileHover={{y: -1.5}}
            whileTap={{scale: 0.96}}
            onClick={() => setShowAddForm((v) => !v)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-sm border border-[#1A2E22]/25 bg-[#FAF8F3] text-xs font-medium text-[#1A2E22] hover:bg-[#EBE6DA] min-h-[42px]"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t.addTaskBtn}</span>
          </motion.button>
          <motion.button
            type="button"
            whileHover={{y: -1.5}}
            whileTap={{scale: 0.96}}
            onClick={handleGenerateAIPlan}
            disabled={aiLoading || !isOnline}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-sm bg-[#1A2E22] text-[#F5F2EA] text-xs font-medium hover:bg-[#264131] disabled:opacity-50 min-h-[42px]"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{aiLoading ? 'Generating...' : t.expandCarePlanBtn}</span>
          </motion.button>
        </div>
      </header>

      {aiMessage && (
        <div className="border border-[#4A5D46]/30 bg-[#FAF8F3] rounded-sm px-4 py-3 text-xs sm:text-sm text-[#1A2E22]">
          {aiMessage}
        </div>
      )}

      {/* 2. Crop Maintenance Alert Based on Growth Stage */}
      <section className="bg-[#FAF8F3] border-l-4 border-[#9A5E3B] border border-[#1A2E22]/15 rounded-sm p-5 space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#9A5E3B]">
            <AlertTriangle className="w-4 h-4" />
            <span>Stage Maintenance Alert · {sowingBasedStage}</span>
          </div>
          <span className="text-[11px] text-[#5A655D]">Calculated from Sowing Date</span>
        </div>
        <p className="text-sm text-[#1A2E22] leading-relaxed">{stageGuidance.stageAlert}</p>
      </section>

      {/* 3. Today's Important Farming Tasks */}
      <section className="space-y-3">
        <div className="flex items-center justify-between border-b border-[#1A2E22]/15 pb-2">
          <h2 className="font-display text-xl font-medium text-[#1A2E22]">
            Today’s Important Tasks ({todaysImportantTasks.length})
          </h2>
          <span className="text-xs text-[#5A655D]">Due now or within 3 days</span>
        </div>

        {todaysImportantTasks.length === 0 ? (
          <p className="text-sm text-[#5A655D] bg-[#FAF8F3] border border-[#1A2E22]/12 rounded-sm p-4">
            No urgent tasks due today for {activeCrop.cropName}. Check upcoming activities below.
          </p>
        ) : (
          <div className="divide-y divide-[#1A2E22]/12 bg-[#FAF8F3] border border-[#1A2E22]/15 rounded-sm">
            {todaysImportantTasks.map((task) => {
              const isOverdue = task.dueDate < todayStr;
              return (
                <div
                  key={task.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span
                        className={`font-medium ${
                          isOverdue ? 'text-[#9A5E3B]' : 'text-[#4A5D46]'
                        }`}
                      >
                        {isOverdue ? 'Due Now / Overdue' : 'Due Soon'} ·{' '}
                        <span className="font-mono">{task.dueDate}</span>
                      </span>
                      {getSourceBadge(task.sourceType)}
                    </div>
                    <div className="font-medium text-sm text-[#1A2E22]">{task.title}</div>
                    <p className="text-xs text-[#5A655D] leading-relaxed">{task.explanation}</p>
                  </div>
                  <motion.button
                    type="button"
                    whileTap={{scale: 0.95}}
                    onClick={() => toggleTaskComplete(task.id)}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-sm bg-[#1A2E22] text-[#F5F2EA] text-xs font-medium hover:bg-[#264131] shrink-0 min-h-[38px]"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{t.markCompleted}</span>
                  </motion.button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 4 & 5. Fertilizer & Nutrient Guidance + Weed & Field Inspection Reminders */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="bg-[#FAF8F3] border border-[#1A2E22]/15 rounded-sm p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-lg font-medium text-[#1A2E22] flex items-center gap-2">
              <Leaf className="w-4 h-4 text-[#4A5D46]" />
              <span>Fertilizer &amp; Nutrient Guidance</span>
            </h2>
            <span className="text-[10px] px-2 py-0.5 border border-[#1A2E22]/20 bg-[#F5F2EA] text-[#1A2E22]">
              Saved Crop &amp; Soil Guide
            </span>
          </div>
          <p className="text-sm text-[#1C241E]/85 leading-relaxed">
            {stageGuidance.fertilizerGuidance}
          </p>
          {fertilizerTasks.length > 0 && (
            <div className="pt-2 border-t border-[#1A2E22]/10 space-y-1.5">
              <div className="text-[11px] uppercase tracking-wider text-[#5A655D]">
                Upcoming Nutrient Schedule
              </div>
              {fertilizerTasks.slice(0, 2).map((ft) => (
                <div key={ft.id} className="text-xs text-[#1A2E22] flex justify-between gap-2">
                  <span>• {ft.title}</span>
                  <span className="font-mono text-[#5A655D] shrink-0">{ft.dueDate}</span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="bg-[#FAF8F3] border border-[#1A2E22]/15 rounded-sm p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-lg font-medium text-[#1A2E22] flex items-center gap-2">
              <Search className="w-4 h-4 text-[#9A5E3B]" />
              <span>Weed &amp; Field Inspection Reminders</span>
            </h2>
            <span className="text-[10px] px-2 py-0.5 border border-[#1A2E22]/20 bg-[#F5F2EA] text-[#1A2E22]">
              Stage Reminder
            </span>
          </div>
          <p className="text-sm text-[#1C241E]/85 leading-relaxed">
            {stageGuidance.weedInspectionReminder}
          </p>
          {weedAndInspectionTasks.length > 0 && (
            <div className="pt-2 border-t border-[#1A2E22]/10 space-y-1.5">
              <div className="text-[11px] uppercase tracking-wider text-[#5A655D]">
                Field Checks Scheduled
              </div>
              {weedAndInspectionTasks.slice(0, 2).map((wt) => (
                <div key={wt.id} className="text-xs text-[#1A2E22] flex justify-between gap-2">
                  <span>• {wt.title}</span>
                  <span className="font-mono text-[#5A655D] shrink-0">{wt.dueDate}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Add Custom Task Form */}
      <AnimatePresence>
        {showAddForm && (
          <motion.form
            initial={{opacity: 0, y: -8}}
            animate={{opacity: 1, y: 0}}
            exit={{opacity: 0, y: -8}}
            transition={{duration: 0.2}}
            onSubmit={handleCreateCustom}
            className="bg-[#FAF8F3] border border-[#1A2E22]/15 rounded-sm p-5 space-y-3"
          >
            <h3 className="font-display text-lg font-medium text-[#1A2E22]">
              Add Custom Field Activity
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Activity title (e.g. Manual weeding)"
                className="rounded-sm border border-[#1A2E22]/20 bg-[#F5F2EA]/60 px-3 py-2 text-sm"
              />
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as CropCareTask['category'])}
                className="rounded-sm border border-[#1A2E22]/20 bg-[#F5F2EA]/60 px-3 py-2 text-sm"
              >
                <option value="irrigation">Irrigation</option>
                <option value="fertilizer">Fertilizer / Nutrients</option>
                <option value="weed_management">Weed Management</option>
                <option value="pest_prevention">Pest / Field Inspection</option>
                <option value="soil_care">Soil Care</option>
                <option value="harvest">Harvest Prep</option>
              </select>
              <input
                type="date"
                value={newDueDate}
                onChange={(e) => setNewDueDate(e.target.value)}
                className="rounded-sm border border-[#1A2E22]/20 bg-[#F5F2EA]/60 px-3 py-2 text-sm font-mono"
              />
            </div>
            <textarea
              rows={2}
              value={newExplanation}
              onChange={(e) => setNewExplanation(e.target.value)}
              placeholder="Instructions or reminders..."
              className="w-full rounded-sm border border-[#1A2E22]/20 bg-[#F5F2EA]/60 px-3 py-2 text-sm"
            />
            <div className="flex gap-3">
              <motion.button
                type="submit"
                whileHover={{y: -1}}
                whileTap={{scale: 0.96}}
                className="px-4 py-2 rounded-sm bg-[#1A2E22] text-[#F5F2EA] text-xs font-medium"
              >
                Save Task
              </motion.button>
              <motion.button
                type="button"
                whileTap={{scale: 0.96}}
                onClick={() => setShowAddForm(false)}
                className="px-4 py-2 text-xs text-[#5A655D] hover:text-[#1A2E22]"
              >
                Cancel
              </motion.button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* 6. Upcoming Activities & Completed Tasks */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#1A2E22]/15">
          <div className="flex flex-wrap items-center gap-6">
            {(
              [
                {id: 'upcoming', label: 'Upcoming'},
                {id: 'overdue', label: 'Overdue'},
                {id: 'completed', label: `Completed (${completedCount})`},
                {id: 'all', label: `All (${cropTasks.length})`},
              ] as const
            ).map((tab) => {
              const active = filter === tab.id;
              return (
                <motion.button
                  key={tab.id}
                  type="button"
                  whileTap={{scale: 0.96}}
                  onClick={() => setFilter(tab.id)}
                  className={`relative pb-2.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    active ? 'text-[#1A2E22]' : 'text-[#5A655D] hover:text-[#1A2E22]'
                  }`}
                >
                  {tab.label}
                  {active && (
                    <motion.span
                      layoutId="cropcare-tab-underline"
                      transition={{type: 'spring', stiffness: 420, damping: 32}}
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#1A2E22]"
                    />
                  )}
                </motion.button>
              );
            })}
          </div>
        </div>

        <div className="divide-y divide-[#1A2E22]/15">
          {filteredTasks.length === 0 ? (
            <div className="py-8 text-sm text-[#5A655D]">No tasks match this filter.</div>
          ) : (
            filteredTasks.map((task, idx) => {
              const isOverdue = !task.completed && task.dueDate < todayStr;
              const isEditing = editingTaskId === task.id;
              return (
                <motion.article
                  key={task.id}
                  initial={{opacity: 0, y: 8}}
                  animate={{opacity: task.completed ? 0.7 : 1, y: 0}}
                  transition={{duration: 0.2, delay: Math.min(idx * 0.03, 0.25)}}
                  className="py-5"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-5">
                    <div className="space-y-2 flex-1 max-w-2xl">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#5A655D]">
                        <span
                          className={`font-medium ${
                            isOverdue ? 'text-[#9A5E3B]' : 'text-[#4A5D46]'
                          }`}
                        >
                          {task.completed
                            ? t.completedLabel
                            : isOverdue
                              ? 'Overdue'
                              : 'Scheduled'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{task.dueDate}</span>
                        <span aria-hidden="true">·</span>
                        <span className="capitalize">{task.category.replace('_', ' ')}</span>
                        {getSourceBadge(task.sourceType)}
                      </div>

                      <h3
                        className={`font-display text-xl font-medium ${
                          task.completed ? 'line-through text-[#5A655D]' : 'text-[#1A2E22]'
                        }`}
                      >
                        {task.title}
                      </h3>

                      <p className="text-xs font-medium text-[#9A5E3B]">
                        Timing: {task.recommendedTiming}
                      </p>
                      <p className="text-sm text-[#1C241E]/85 leading-relaxed">
                        {task.explanation}
                      </p>
                      <p className="text-xs text-[#5A655D] leading-relaxed">
                        <strong className="text-[#1A2E22] font-medium">Precaution:</strong>{' '}
                        {task.precautions}
                      </p>

                      {task.farmerNotes && !isEditing && (
                        <p className="text-xs text-[#4A5D46] italic">
                          Farmer note: {task.farmerNotes}
                        </p>
                      )}
                    </div>

                    <div className="flex sm:flex-col gap-2 shrink-0">
                      <motion.button
                        type="button"
                        whileHover={{y: -1}}
                        whileTap={{scale: 0.95}}
                        onClick={() => toggleTaskComplete(task.id)}
                        className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-sm text-xs font-medium min-h-[40px] whitespace-nowrap transition-colors ${
                          task.completed
                            ? 'border border-[#1A2E22]/25 text-[#1A2E22] hover:bg-[#EBE6DA]'
                            : 'bg-[#1A2E22] text-[#F5F2EA] hover:bg-[#264131]'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>{task.completed ? t.reopenLabel : t.markCompleted}</span>
                      </motion.button>
                      <motion.button
                        type="button"
                        whileHover={{y: -1}}
                        whileTap={{scale: 0.95}}
                        onClick={() => {
                          if (isEditing) {
                            setEditingTaskId(null);
                          } else {
                            setEditingTaskId(task.id);
                            setEditDate(task.dueDate);
                            setEditNotes(task.farmerNotes || '');
                          }
                        }}
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-sm border border-[#1A2E22]/20 bg-[#FAF8F3] text-xs font-medium text-[#1A2E22] hover:bg-[#EBE6DA] min-h-[40px]"
                      >
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{isEditing ? 'Close' : 'Edit / Note'}</span>
                      </motion.button>
                    </div>
                  </div>

                  {isEditing && (
                    <div className="mt-4 pt-4 border-t border-[#1A2E22]/10 grid grid-cols-1 sm:grid-cols-3 gap-3 items-end bg-[#FAF8F3] p-4 border rounded-sm">
                      <div>
                        <label className="block text-xs font-medium text-[#1A2E22] mb-1">
                          Reschedule Date
                        </label>
                        <input
                          type="date"
                          value={editDate}
                          onChange={(e) => setEditDate(e.target.value)}
                          className="w-full rounded-sm border border-[#1A2E22]/20 bg-white px-3 py-2 text-xs font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#1A2E22] mb-1">
                          Personal Farmer Note
                        </label>
                        <input
                          type="text"
                          value={editNotes}
                          onChange={(e) => setEditNotes(e.target.value)}
                          placeholder="Add field note..."
                          className="w-full rounded-sm border border-[#1A2E22]/20 bg-white px-3 py-2 text-xs"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await updateTaskSchedule(task.id, editDate, editNotes);
                          setEditingTaskId(null);
                        }}
                        className="px-4 py-2 rounded-sm bg-[#1A2E22] text-[#F5F2EA] text-xs font-medium min-h-[38px]"
                      >
                        Save Changes
                      </button>
                    </div>
                  )}
                </motion.article>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
};
