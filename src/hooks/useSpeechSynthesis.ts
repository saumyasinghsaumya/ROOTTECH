import {useCallback, useEffect, useRef, useState} from 'react';
import type {LanguageCode} from '../types/agri.ts';

function pickVoiceForLanguage(lang: LanguageCode): {bcp47: string; voice: SpeechSynthesisVoice | null} {
  const bcp47 = lang === 'en' ? 'en-IN' : 'hi-IN';
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return {bcp47, voice: null};
  }
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return {bcp47, voice: null};

  if (lang === 'en') {
    const exact = voices.find((v) => v.lang.toLowerCase() === 'en-in');
    const enAny = voices.find((v) => v.lang.toLowerCase().startsWith('en'));
    return {bcp47, voice: exact || enAny || null};
  }

  const hiIn = voices.find((v) => v.lang.toLowerCase() === 'hi-in');
  const hiAny = voices.find((v) => v.lang.toLowerCase().startsWith('hi'));
  const inAny = voices.find((v) => v.lang.toLowerCase().endsWith('-in'));
  return {bcp47, voice: hiIn || hiAny || inAny || null};
}

function splitSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?।\n])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export function useSpeechSynthesis() {
  const supported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined';

  const [speaking, setSpeaking] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const sessionTokenRef = useRef(0);

  // Trigger voice loading in Chrome/Android browsers
  useEffect(() => {
    if (!supported) return;
    const warmVoices = () => window.speechSynthesis.getVoices();
    warmVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', warmVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', warmVoices);
    };
  }, [supported]);

  const stop = useCallback(() => {
    sessionTokenRef.current += 1;
    if (supported) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
    setActiveId(null);
  }, [supported]);

  const speak = useCallback(
    (text: string, lang: LanguageCode, id = 'default') => {
      if (!supported) return false;
      const clean = text.trim();
      if (!clean) return false;

      window.speechSynthesis.cancel();
      const token = sessionTokenRef.current + 1;
      sessionTokenRef.current = token;

      const chunks = splitSentences(clean);
      if (chunks.length === 0) return false;

      const {bcp47, voice} = pickVoiceForLanguage(lang);
      setSpeaking(true);
      setActiveId(id);

      let index = 0;
      const speakNext = () => {
        if (sessionTokenRef.current !== token) return;
        if (index >= chunks.length) {
          setSpeaking(false);
          setActiveId(null);
          return;
        }
        const utterance = new SpeechSynthesisUtterance(chunks[index]);
        utterance.lang = bcp47;
        if (voice) utterance.voice = voice;
        utterance.rate = lang === 'en' ? 0.96 : 0.94;
        utterance.pitch = 1;

        utterance.onend = () => {
          index += 1;
          speakNext();
        };
        utterance.onerror = () => {
          if (sessionTokenRef.current === token) {
            setSpeaking(false);
            setActiveId(null);
          }
        };
        window.speechSynthesis.speak(utterance);
      };

      speakNext();
      return true;
    },
    [supported]
  );

  const toggle = useCallback(
    (text: string, lang: LanguageCode, id = 'default') => {
      if (speaking && activeId === id) {
        stop();
        return false;
      }
      return speak(text, lang, id);
    },
    [speaking, activeId, speak, stop]
  );

  useEffect(() => {
    return () => {
      if (supported) {
        window.speechSynthesis.cancel();
      }
    };
  }, [supported]);

  return {
    supported,
    speaking,
    activeId,
    speak,
    stop,
    toggle,
  };
}
