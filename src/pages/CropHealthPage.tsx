import {AlertTriangle, Clock, FileWarning, Sparkles, Upload} from 'lucide-react';
import {AnimatePresence, motion} from 'motion/react';
import React, {useState} from 'react';
import type {AppRoute} from '../components/AppShell.tsx';
import {useRootTech} from '../context/RootTechContext.tsx';
import {BIHAR_CROPS} from '../data/biharData.ts';
import type {CropHealthReport} from '../types/agri.ts';
import {compressCropImage} from '../utils/imageCompress.ts';

interface CropHealthPageProps {
  navigate: (route: AppRoute) => void;
}

export const CropHealthPage: React.FC<CropHealthPageProps> = ({navigate}) => {
  const {
    activeFarm,
    activeCrop,
    crops,
    healthReports,
    submitCropHealthCheckup,
    isOnline,
    t,
  } = useRootTech();

  const [selectedCropId, setSelectedCropId] = useState(activeCrop?.id || crops[0]?.id || '');
  const [fallbackCropName, setFallbackCropName] = useState(BIHAR_CROPS[0].name);
  const [imageDataUrl, setImageDataUrl] = useState<string>('');
  const [compressedKb, setCompressedKb] = useState<number>(0);
  const [observations, setObservations] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisStep, setAnalysisStep] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [activeReport, setActiveReport] = useState<CropHealthReport | null>(
    healthReports[0] || null
  );

  const selectedCropObj = crops.find((c) => c.id === selectedCropId) || activeCrop;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);
    try {
      const compressed = await compressCropImage(file, 1024, 0.78);
      setImageDataUrl(compressed.dataUrl);
      setCompressedKb(compressed.approxKb);
    } catch (err) {
      setErrorMsg((err as Error).message);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageDataUrl) {
      setErrorMsg('Please capture or upload a clear crop leaf photograph first.');
      return;
    }
    if (!activeFarm) {
      setErrorMsg('Please register a farm first.');
      return;
    }

    const cropForAnalysis = selectedCropObj || {
      id: 'ad_hoc_crop',
      farmId: activeFarm.id,
      farmerId: activeFarm.farmerId,
      cropName: fallbackCropName,
      sowingDate: new Date().toISOString().slice(0, 10),
      season: 'Rabi' as const,
      growthStage: 'Vegetative / Tillering' as const,
      status: 'active' as const,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setAnalyzing(true);
    setErrorMsg(null);
    setAnalysisStep(1);
    const stepTimer = setInterval(() => {
      setAnalysisStep((s) => (s < 3 ? s + 1 : s));
    }, 1100);

    try {
      const res = await submitCropHealthCheckup({
        crop: cropForAnalysis,
        farm: activeFarm,
        imageDataUrl,
        observations: observations.trim(),
      });
      if (!res.ok && res.error) {
        setErrorMsg(res.error);
      } else if (res.report) {
        setActiveReport(res.report);
        setImageDataUrl('');
        setObservations('');
      }
    } finally {
      clearInterval(stepTimer);
      setAnalyzing(false);
      setAnalysisStep(0);
    }
  };

  if (!activeFarm) {
    return (
      <div className="bg-[#FAF8F3] border border-[#1A2E22]/15 rounded-sm p-10 text-center max-w-xl mx-auto my-10 space-y-4">
        <h1 className="font-display text-2xl font-medium text-[#1A2E22]">{t.cropHealthTitle}</h1>
        <p className="text-sm text-[#5A655D]">
          Register your farm profile or open the Samastipur Demo first so checkups attach to your field history.
        </p>
        <button
          type="button"
          onClick={() => navigate('/onboarding')}
          className="px-5 py-2.5 rounded-sm bg-[#1A2E22] text-[#F5F2EA] text-sm font-medium"
        >
          Register Farm
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <header className="pb-6 border-b border-[#1A2E22]/15">
        <h1 className="font-display text-3xl font-medium text-[#1A2E22]">
          {t.cropHealthTitle}
        </h1>
        <p className="text-xs sm:text-sm text-[#5A655D] mt-1">
          Take a clear daylight photo of affected leaves. Photos save safely if you are offline.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Submission Column */}
        <section className="lg:col-span-5 bg-[#FAF8F3] border border-[#1A2E22]/15 rounded-sm p-6 space-y-4">
          <h2 className="font-display text-xl font-medium text-[#1A2E22]">
            Upload Leaf Photo
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="hc-crop" className="block text-xs font-medium text-[#1A2E22] mb-1">
                Crop
              </label>
              {crops.length > 0 ? (
                <select
                  id="hc-crop"
                  value={selectedCropId}
                  onChange={(e) => setSelectedCropId(e.target.value)}
                  className="w-full rounded-sm border border-[#1A2E22]/20 bg-[#F5F2EA]/60 px-3 py-2.5 text-sm"
                >
                  {crops.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.cropName} ({c.growthStage})
                    </option>
                  ))}
                </select>
              ) : (
                <select
                  id="hc-crop"
                  value={fallbackCropName}
                  onChange={(e) => setFallbackCropName(e.target.value)}
                  className="w-full rounded-sm border border-[#1A2E22]/20 bg-[#F5F2EA]/60 px-3 py-2.5 text-sm"
                >
                  {BIHAR_CROPS.map((c) => (
                    <option key={c.name} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div>
              <label
                htmlFor="hc-photo"
                className="block rounded-sm border border-dashed border-[#1A2E22]/30 bg-[#F5F2EA] p-6 text-center cursor-pointer hover:border-[#1A2E22] transition-colors"
              >
                {imageDataUrl ? (
                  <div className="space-y-2">
                    <img
                      src={imageDataUrl}
                      alt="Selected crop leaf preview"
                      className="max-h-48 mx-auto rounded-sm object-contain"
                    />
                    <div className="text-xs text-[#4A5D46]">
                      Photo ready ({compressedKb} KB)
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2 py-2">
                    <Upload className="w-6 h-6 text-[#4A5D46] mx-auto" />
                    <div className="text-sm font-medium text-[#1A2E22]">{t.uploadPhoto}</div>
                    <div className="text-xs text-[#5A655D]">
                      JPEG, PNG, or WebP · Close-up in daylight
                    </div>
                  </div>
                )}
              </label>
              <input
                id="hc-photo"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                capture="environment"
                onChange={handleFileChange}
                className="sr-only"
              />
            </div>

            <div>
              <label htmlFor="hc-obs" className="block text-xs font-medium text-[#1A2E22] mb-1">
                Field Observations (Optional)
              </label>
              <textarea
                id="hc-obs"
                rows={3}
                value={observations}
                onChange={(e) => setObservations(e.target.value)}
                placeholder="Describe leaf discoloration, spots, wilting, or duration..."
                className="w-full rounded-sm border border-[#1A2E22]/20 bg-[#F5F2EA]/60 px-3 py-2 text-sm"
              />
            </div>

            {errorMsg && (
              <div className="border border-[#8C2D19]/35 bg-[#F5F2EA] rounded-sm p-3 text-xs text-[#8C2D19] flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {analyzing && (
              <motion.div
                initial={{opacity: 0}}
                animate={{opacity: 1}}
                className="border border-[#1A2E22]/25 bg-[#1A2E22] text-[#F5F2EA] rounded-sm p-4 space-y-1.5 text-xs"
              >
                <div className="font-medium">Inspecting Leaf Photograph...</div>
                <div className="opacity-85">
                  <div>{analysisStep >= 1 ? '✓' : '·'} Verifying daylight clarity</div>
                  <div>{analysisStep >= 2 ? '✓' : '·'} Screening symptoms &amp; nutrient cues</div>
                  <div>{analysisStep >= 3 ? '✓' : '·'} Compiling safe next steps</div>
                </div>
              </motion.div>
            )}

            <motion.button
              type="submit"
              whileHover={{y: -1.5}}
              whileTap={{scale: 0.96}}
              transition={{type: 'spring', stiffness: 450, damping: 28}}
              disabled={analyzing}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-sm bg-[#1A2E22] text-[#F5F2EA] text-sm font-medium hover:bg-[#264131] disabled:opacity-60 min-h-[44px]"
            >
              {isOnline ? (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>{analyzing ? 'Analyzing...' : t.analyzePhoto}</span>
                </>
              ) : (
                <>
                  <Clock className="w-4 h-4" />
                  <span>Save &amp; Queue for Online Analysis</span>
                </>
              )}
            </motion.button>
          </form>
        </section>

        {/* Pathology Triage Dossier */}
        <section className="lg:col-span-7 bg-[#FAF8F3] border border-[#1A2E22]/15 rounded-sm p-6 sm:p-8">
          <AnimatePresence mode="wait">
            {activeReport ? (
              <motion.div
                key={activeReport.id}
                initial={{opacity: 0, y: 8}}
                animate={{opacity: 1, y: 0}}
                exit={{opacity: 0, y: -6}}
                transition={{duration: 0.22}}
                className="space-y-6"
              >
              <div className="flex flex-col sm:flex-row gap-5 items-start pb-5 border-b border-[#1A2E22]/12">
                <img
                  src={activeReport.imageDataUrl}
                  alt={`Inspected ${activeReport.cropName} photo`}
                  referrerPolicy="no-referrer"
                  className="w-full sm:w-40 h-40 rounded-sm object-cover border border-[#1A2E22]/15 shrink-0"
                />
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#9A5E3B] font-medium">
                    <span>{activeReport.cropName}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono text-[#5A655D] tabular-nums">
                      {new Date(activeReport.createdAt).toLocaleString()}
                    </span>
                  </div>

                  {activeReport.status === 'queued_offline' ? (
                    <div className="border border-[#9A5E3B]/35 bg-[#EBE6DA] rounded-sm p-4 text-xs sm:text-sm text-[#1C241E]">
                      <strong>Queued Offline — Not Yet Analyzed:</strong> Your photograph and observations are safely stored locally and will be submitted automatically once connectivity returns.
                    </div>
                  ) : activeReport.report ? (
                    <>
                      <h2 className="font-display text-2xl font-medium text-[#1A2E22]">
                        {activeReport.report.cropIdentification}
                      </h2>
                      <p className="text-sm text-[#1C241E]/85 leading-relaxed">
                        {activeReport.report.summary}
                      </p>
                      <div className="text-xs text-[#4A5D46]">
                        Confidence:{' '}
                        <span className="uppercase font-semibold">
                          {activeReport.report.confidenceAssessment}
                        </span>{' '}
                        — {activeReport.report.confidenceReason}
                      </div>
                    </>
                  ) : null}
                </div>
              </div>

              {activeReport.report && (
                <>
                  {!activeReport.report.imageClarityOk && (
                    <div className="border border-[#9A5E3B]/40 bg-[#EBE6DA] rounded-sm p-4 flex items-start gap-2.5 text-xs sm:text-sm">
                      <FileWarning className="w-5 h-5 text-[#9A5E3B] shrink-0" />
                      <div>
                        <strong>Clearer Photograph Requested:</strong>{' '}
                        {activeReport.report.clarityNote ||
                          'Please upload a sharp close-up photograph in natural daylight.'}
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs sm:text-sm">
                    <div>
                      <h3 className="text-xs uppercase tracking-wider font-medium text-[#4A5D46] mb-2">
                        Visible Symptoms
                      </h3>
                      <ul className="space-y-1 text-[#1C241E]/85 list-disc pl-4">
                        {activeReport.report.visibleSymptoms.map((s, i) => (
                          <li key={i}>{s}</li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h3 className="text-xs uppercase tracking-wider font-medium text-[#4A5D46] mb-2">
                        Possible Causes
                      </h3>
                      <div className="space-y-1.5 text-[#1C241E]/85">
                        {activeReport.report.possibleDiseases.length > 0 && (
                          <div>
                            <strong>Diseases:</strong> {activeReport.report.possibleDiseases.join(', ')}
                          </div>
                        )}
                        {activeReport.report.possiblePests.length > 0 && (
                          <div>
                            <strong>Pests:</strong> {activeReport.report.possiblePests.join(', ')}
                          </div>
                        )}
                        {activeReport.report.nutrientDeficiencies.length > 0 && (
                          <div>
                            <strong>Nutrients:</strong>{' '}
                            {activeReport.report.nutrientDeficiencies.join(', ')}
                          </div>
                        )}
                        {activeReport.report.alternativeExplanations.length > 0 && (
                          <div>
                            <strong>Alternatives:</strong>{' '}
                            {activeReport.report.alternativeExplanations.join(', ')}
                          </div>
                        )}
                      </div>
                    </div>

                    <div>
                      <h3 className="text-xs uppercase tracking-wider font-medium text-[#4A5D46] mb-2">
                        Recommended Next Steps
                      </h3>
                      <ul className="space-y-1 text-[#1C241E]/85 list-disc pl-4">
                        {activeReport.report.nextSteps.map((step, i) => (
                          <li key={i}>{step}</li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h3 className="text-xs uppercase tracking-wider font-medium text-[#4A5D46] mb-2">
                        Preventive Practices
                      </h3>
                      <ul className="space-y-1 text-[#1C241E]/85 list-disc pl-4">
                        {activeReport.report.preventiveMeasures.map((pm, i) => (
                          <li key={i}>{pm}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[#1A2E22]/15 text-xs text-[#5A655D] leading-relaxed">
                    <strong className="text-[#9A5E3B] font-medium">
                      Expert Verification Advisory:
                    </strong>{' '}
                    AI triage is not a confirmed lab diagnosis.{' '}
                    {activeReport.report.whenToConsultExpert}
                  </div>
                </>
              )}
              </motion.div>
            ) : (
              <motion.div
                key="empty-result"
                initial={{opacity: 0}}
                animate={{opacity: 1}}
                className="h-full flex items-center justify-center py-12 text-sm text-[#5A655D]"
              >
                Upload a leaf photo to view your Crop Health Checkup result.
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      </div>

      {/* Previous Checkups Archive */}
      <section className="pt-6 border-t border-[#1A2E22]/15">
        <h2 className="font-display text-xl font-medium text-[#1A2E22] mb-4">
          Previous Health Checkups ({healthReports.length})
        </h2>
        {healthReports.length === 0 ? (
          <p className="text-sm text-[#5A655D]">No checkups recorded yet.</p>
        ) : (
          <div className="divide-y divide-[#1A2E22]/12 border border-[#1A2E22]/12 bg-[#FAF8F3]">
            {healthReports.map((rep) => (
              <motion.button
                key={rep.id}
                type="button"
                whileHover={{x: 2}}
                whileTap={{scale: 0.99}}
                onClick={() => setActiveReport(rep)}
                className={`w-full text-left p-4 flex items-center gap-4 transition-colors ${
                  activeReport?.id === rep.id ? 'bg-[#EBE6DA]' : 'hover:bg-[#EBE6DA]/50'
                }`}
              >
                <img
                  src={rep.imageDataUrl}
                  alt={rep.cropName}
                  referrerPolicy="no-referrer"
                  className="w-14 h-14 rounded-sm object-cover shrink-0 border border-[#1A2E22]/15"
                />
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-medium text-[#9A5E3B]">
                    {rep.cropName} ·{' '}
                    {rep.status === 'queued_offline' ? 'Queued Offline' : 'Screened'}
                  </div>
                  <div className="text-sm font-medium text-[#1A2E22] truncate mt-0.5">
                    {rep.report?.summary || rep.observations || 'Queued for analysis'}
                  </div>
                </div>
                <div className="font-mono text-xs text-[#5A655D] tabular-nums shrink-0">
                  {new Date(rep.createdAt).toLocaleDateString()}
                </div>
              </motion.button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
