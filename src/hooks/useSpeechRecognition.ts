import {useCallback, useEffect, useRef, useState} from 'react';
import type {LanguageCode} from '../types/agri.ts';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike extends Event {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionErrorEventLike extends Event {
  error: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: ((ev: SpeechRecognitionErrorEventLike) => void) | null;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionInstance;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

export function useSpeechRecognition() {
  const ctor = getSpeechRecognitionCtor();
  const supported = ctor !== null;

  const [listening, setListening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  const stop = useCallback(() => {
    try {
      recognitionRef.current?.stop();
    } catch {
      // Ignore already stopped recognition instances
    }
    setListening(false);
  }, []);

  const start = useCallback(
    (options: {
      language: LanguageCode;
      initialText?: string;
      onTranscript: (combinedText: string, isFinal: boolean) => void;
    }) => {
      const Ctor = getSpeechRecognitionCtor();
      if (!Ctor) {
        setError('Voice input is not supported in this browser.');
        return false;
      }

      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // Ignore
        }
      }

      setError(null);
      const base = (options.initialText || '').trim();
      let finalSegment = '';

      const recognition = new Ctor();
      recognition.lang = options.language === 'en' ? 'en-IN' : 'hi-IN';
      recognition.continuous = false;
      recognition.interimResults = true;

      recognition.onstart = () => {
        setListening(true);
      };

      recognition.onresult = (event) => {
        let interim = '';
        let newlyFinal = '';
        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const piece = event.results[i][0]?.transcript || '';
          if (event.results[i].isFinal) {
            newlyFinal += piece;
          } else {
            interim += piece;
          }
        }
        if (newlyFinal) {
          finalSegment = `${finalSegment} ${newlyFinal}`.trim();
        }
        const spoken = `${finalSegment} ${interim}`.trim();
        const combined = base ? `${base} ${spoken}`.trim() : spoken;
        options.onTranscript(combined, Boolean(newlyFinal && !interim));
      };

      recognition.onerror = (ev) => {
        if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') {
          setError('Microphone permission denied. Please allow microphone access in your browser.');
        } else if (ev.error === 'no-speech') {
          setError('No speech detected. Please speak closer to your microphone.');
        } else if (ev.error === 'audio-capture') {
          setError('No working microphone was detected on this device.');
        } else if (ev.error !== 'aborted') {
          setError(`Voice input error (${ev.error}).`);
        }
        setListening(false);
      };

      recognition.onend = () => {
        setListening(false);
      };

      recognitionRef.current = recognition;
      try {
        recognition.start();
        return true;
      } catch (err) {
        setError((err as Error).message || 'Unable to start microphone.');
        setListening(false);
        return false;
      }
    },
    []
  );

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.abort();
      } catch {
        // Ignore
      }
    };
  }, []);

  return {
    supported,
    listening,
    error,
    setError,
    start,
    stop,
  };
}
