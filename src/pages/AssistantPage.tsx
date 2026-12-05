import {AlertTriangle, Clock, MessageSquare, Mic, MicOff, Send, Volume2, VolumeX} from 'lucide-react';
import {motion} from 'motion/react';
import React, {useEffect, useMemo, useRef, useState} from 'react';
import {useRootTech} from '../context/RootTechContext.tsx';
import {useSpeechRecognition} from '../hooks/useSpeechRecognition.ts';
import {useSpeechSynthesis} from '../hooks/useSpeechSynthesis.ts';

export const AssistantPage: React.FC = () => {
  const {
    farmer,
    activeFarm,
    activeCrop,
    weather,
    assistantMessages,
    sendAssistantQuestion,
    isOnline,
    preferences,
    t,
  } = useRootTech();

  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const {
    supported: micSupported,
    listening: micListening,
    error: micError,
    setError: setMicError,
    start: startMic,
    stop: stopMic,
  } = useSpeechRecognition();

  const {
    supported: ttsSupported,
    speaking: ttsSpeaking,
    activeId: ttsActiveId,
    toggle: toggleSpeak,
    stop: stopSpeak,
  } = useSpeechSynthesis();

  useEffect(() => {
    stopSpeak();
  }, [preferences.language, stopSpeak]);

  const suggestedQuestions = useMemo(() => {
    const cropLabel = activeCrop?.cropName || 'wheat';
    if (preferences.language === 'hi') {
      return [
        `क्या मुझे आज अपने ${cropLabel} के खेत में सिंचाई करनी चाहिए?`,
        'इस सप्ताह कौन-से फसल देखभाल कार्य पूरे करने चाहिए?',
        'मेरी फसल की निचली पत्तियाँ पीली क्यों पड़ रही हैं?',
        'इस विकास चरण में मुझे सिंचाई का प्रबंधन कैसे करना चाहिए?',
      ];
    }
    if (preferences.language === 'bho') {
      return [
        `का आज हमार ${cropLabel} के खेत में पटवन करे के चाहीं?`,
        'एह हफ्ता फसल देखभाल के कवन काम पूरा करे के चाहीं?',
        'फसल के निचला पत्ता पियर काहे पड़ रहल बा?',
        'अइसन मौसम में सिंचाई आ नमी के ध्यान कइसे राखीं?',
      ];
    }
    if (preferences.language === 'mai') {
      return [
        `की आइ हमर ${cropLabel} के खेत में पटौनी करब उचित अछि?`,
        'ई सप्ताह फसिल देखभालक कोन-कोन काज पूरा करब चाही?',
        'हमर फसिलक निचला पात पीयर किएक भ रहल अछि?',
        'एहि विकास चरण में पटौनी आ नमी के देखभाल कोना करी?',
      ];
    }
    if (preferences.language === 'mag') {
      return [
        `का आज हमर ${cropLabel} के खेत में पटवन करे के चाहीं?`,
        'ई हफ्ता फसल देखभाल के कवन काम पूरा करे ला चाहीं?',
        'फसल के निचला पत्ता पियर काहे हो रहल हे?',
        'एह अवस्था में पटवन आ नमी के प्रबंधन कइसे करी?',
      ];
    }
    if (preferences.language === 'anp') {
      return [
        `की आज हमरो ${cropLabel} के खेत में पटवन करै के चाही?`,
        'ई सप्ताह फसल देखभाल के कोन काम पूरा करै के चाही?',
        'फसल के निचला पत्ता पीयर कैहे होय रहल छै?',
        'ई अवस्था में पटवन आरू नमी के देखभाल केना करी?',
      ];
    }
    return [
      `Should I irrigate my ${cropLabel} field today?`,
      'What maintenance activities should I complete this week?',
      'Why are my crop leaves turning yellow?',
      `What should I do during the ${activeCrop?.growthStage || 'current'} growth stage?`,
    ];
  }, [preferences.language, activeCrop]);

  const handleSend = async (qText?: string) => {
    const q = (qText ?? input).trim();
    if (!q || sending) return;
    if (micListening) stopMic();
    setSending(true);
    setErrorMsg(null);
    if (!qText) setInput('');

    const res = await sendAssistantQuestion(q);
    if (!res.ok && res.error) {
      setErrorMsg(res.error);
    }
    setSending(false);
    setTimeout(() => bottomRef.current?.scrollIntoView({behavior: 'smooth'}), 100);
  };

  const handleMicToggle = () => {
    if (!micSupported) {
      setMicError(t.micUnsupported);
      return;
    }
    if (micListening) {
      stopMic();
      return;
    }
    startMic({
      language: preferences.language,
      initialText: input,
      onTranscript: (combinedText) => {
        setInput(combinedText);
      },
    });
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <header className="pb-5 border-b border-[#1A2E22]/15">
        <p className="text-xs uppercase tracking-[0.14em] text-[#4A5D46] font-medium">
          Contextual Bihar Advisor · Voice &amp; Text AI
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#1A2E22] mt-1.5">
          {t.assistantTitle}
        </h1>
        <p className="text-xs sm:text-sm text-[#5A655D] mt-1.5">
          {activeFarm && activeCrop
            ? `Field context attached: ${activeFarm.district} (${activeFarm.block}) · ${activeCrop.cropName} · ${activeCrop.growthStage} · ${activeFarm.soilType}`
            : 'General Bihar agricultural guidance — register a farm for district and soil-specific advisories.'}
          {weather ? ` · ${weather.current.temperatureC}°C` : ''}
        </p>
      </header>

      {/* Suggested Questions */}
      <section className="space-y-2.5">
        <div className="text-xs uppercase tracking-wider text-[#5A655D]">
          Common Field Questions
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {suggestedQuestions.map((q) => (
            <motion.button
              key={q}
              type="button"
              whileHover={{y: -1.5}}
              whileTap={{scale: 0.97}}
              transition={{type: 'spring', stiffness: 450, damping: 28}}
              onClick={() => handleSend(q)}
              disabled={sending}
              className="text-left px-4 py-2.5 rounded-sm bg-[#FAF8F3] border border-[#1A2E22]/15 text-xs text-[#1C241E] hover:bg-[#EBE6DA] transition-colors disabled:opacity-60"
            >
              {q}
            </motion.button>
          ))}
        </div>
      </section>

      {/* Conversation Transcript */}
      <section className="bg-[#FAF8F3] rounded-sm border border-[#1A2E22]/15 p-5 sm:p-7 min-h-[340px] max-h-[520px] overflow-y-auto space-y-5">
        {assistantMessages.length === 0 ? (
          <div className="py-14 text-center space-y-3 text-sm text-[#5A655D] max-w-md mx-auto">
            <MessageSquare className="w-7 h-7 text-[#4A5D46] mx-auto stroke-[1.5]" />
            <p className="font-display text-lg text-[#1A2E22]">
              Ask your field advisor by voice or text
            </p>
            <p className="text-xs leading-relaxed">
              Supports English, Hindi, Bhojpuri, Maithili, Magahi, and Angika. Tap the microphone button below to speak your question or type it directly.
            </p>
          </div>
        ) : (
          assistantMessages.map((msg) => {
            const isSpeakingThis = ttsSpeaking && ttsActiveId === msg.id;
            return (
              <motion.div
                key={msg.id}
                initial={{opacity: 0, y: 10}}
                animate={{opacity: 1, y: 0}}
                transition={{duration: 0.22, ease: [0.16, 1, 0.3, 1]}}
                className={`flex flex-col ${
                  msg.role === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[90%] sm:max-w-[80%] rounded-sm px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                    msg.role === 'user'
                      ? 'bg-[#1A2E22] text-[#F5F2EA]'
                      : 'bg-[#EBE6DA]/70 text-[#1C241E] border border-[#1A2E22]/12'
                  }`}
                >
                  {msg.content}
                </div>
                <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] text-[#5A655D] px-0.5">
                  <span className="font-medium text-[#1A2E22]">
                    {msg.role === 'user' ? farmer?.name || 'You' : 'RootTech AI Advisor'}
                  </span>
                  {msg.contextLabel && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{msg.contextLabel}</span>
                    </>
                  )}
                  {msg.role === 'assistant' && ttsSupported && (
                    <>
                      <span aria-hidden="true">·</span>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={isSpeakingThis}
                        onClick={() => toggleSpeak(msg.content, preferences.language, msg.id)}
                        className={`inline-flex items-center gap-1 font-medium transition-colors ${
                          isSpeakingThis
                            ? 'text-[#9A5E3B]'
                            : 'text-[#4A5D46] hover:text-[#1A2E22]'
                        }`}
                      >
                        {isSpeakingThis ? (
                          <>
                            <VolumeX className="w-3 h-3" />
                            <span>{t.listeningActive}</span>
                          </>
                        ) : (
                          <>
                            <Volume2 className="w-3 h-3" />
                            <span>{t.listenToggle}</span>
                          </>
                        )}
                      </button>
                    </>
                  )}
                  {msg.status === 'queued_offline' && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 font-medium text-[#9A5E3B]">
                        <Clock className="w-3 h-3" /> Queued Offline (Not Yet Answered)
                      </span>
                    </>
                  )}
                </div>
              </motion.div>
            );
          })
        )}
        <div ref={bottomRef} />
      </section>

      {(errorMsg || micError) && (
        <div className="rounded-sm bg-[#FAF8F3] border border-[#9A5E3B]/40 p-3.5 text-xs text-[#9A5E3B] flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{micError || errorMsg}</span>
        </div>
      )}

      {/* Voice + Text Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="space-y-2.5"
      >
        <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-3">
          <div className="flex flex-1 gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t.askQuestionPlaceholder}
              className={`flex-1 rounded-sm border px-4 py-3 text-sm text-[#1C241E] bg-[#FAF8F3] focus:outline-none transition-colors ${
                micListening
                  ? 'border-[#9A5E3B] ring-1 ring-[#9A5E3B]/35'
                  : 'border-[#1A2E22]/25 focus:border-[#1A2E22]'
              }`}
            />

            {/* Microphone Voice Input Button */}
            <motion.button
              type="button"
              onClick={handleMicToggle}
              whileHover={{y: -1}}
              whileTap={{scale: 0.94}}
              aria-pressed={micListening}
              aria-label={micListening ? t.micListening : t.micStart}
              title={micListening ? t.micListening : t.micStart}
              className={`inline-flex items-center justify-center gap-2 px-4 py-3 rounded-sm border text-xs sm:text-sm font-medium transition-colors whitespace-nowrap min-h-[46px] min-w-[46px] ${
                micListening
                  ? 'bg-[#9A5E3B] text-[#FAF8F3] border-[#9A5E3B]'
                  : 'bg-[#FAF8F3] text-[#1A2E22] border-[#1A2E22]/25 hover:bg-[#EBE6DA]'
              }`}
            >
              {micListening ? (
                <>
                  <MicOff className="w-4 h-4 shrink-0" />
                  <span className="hidden md:inline">{t.micListening}</span>
                </>
              ) : (
                <>
                  <Mic className="w-4 h-4 shrink-0 text-[#4A5D46]" />
                  <span className="hidden md:inline">{t.micStart}</span>
                </>
              )}
            </motion.button>
          </div>

          <motion.button
            type="submit"
            whileHover={{y: -1.5}}
            whileTap={{scale: 0.96}}
            transition={{type: 'spring', stiffness: 450, damping: 28}}
            disabled={sending || !input.trim()}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-sm bg-[#1A2E22] text-[#F5F2EA] text-sm font-medium hover:bg-[#264131] disabled:opacity-55 whitespace-nowrap min-h-[46px]"
          >
            {isOnline ? (
              <>
                <span>{sending ? 'Thinking...' : t.send}</span>
                <Send className="w-3.5 h-3.5" />
              </>
            ) : (
              <>
                <Clock className="w-4 h-4" />
                <span>{t.queueOffline}</span>
              </>
            )}
          </motion.button>
        </div>

        {micListening && (
          <div className="flex items-center gap-2 text-xs text-[#9A5E3B] px-1">
            <span className="inline-flex items-end gap-0.5 h-3" aria-hidden="true">
              <motion.span
                animate={{height: ['4px', '12px', '5px']}}
                transition={{repeat: Infinity, duration: 0.65}}
                className="w-0.5 bg-[#9A5E3B] rounded-full"
              />
              <motion.span
                animate={{height: ['11px', '4px', '12px']}}
                transition={{repeat: Infinity, duration: 0.5}}
                className="w-0.5 bg-[#9A5E3B] rounded-full"
              />
              <motion.span
                animate={{height: ['5px', '12px', '4px']}}
                transition={{repeat: Infinity, duration: 0.6}}
                className="w-0.5 bg-[#9A5E3B] rounded-full"
              />
            </span>
            <span>{t.micListening}</span>
          </div>
        )}
      </form>
    </div>
  );
};
