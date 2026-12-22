// src/components/DictaphoneMoustakchif.tsx
// زرّ الإملاء الصوتي بالعربية (Web Speech API STT) مع تراجع لطيف إذا لم يدعم المتصفح التعرّف الصوتي.

import { useEffect, useRef, useState } from 'react';
import { IcoMicro } from './Icones';

interface Props {
  onTexte: (texte: string) => void;
  disabled?: boolean;
}

interface SpeechRecognitionResultLike {
  0: { transcript: string };
  isFinal: boolean;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechCtor = new () => SpeechRecognitionLike;

function obtenirConstructeurStt(): SpeechCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechCtor;
    webkitSpeechRecognition?: SpeechCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export default function DictaphoneMoustakchif({ onTexte, disabled }: Props) {
  const [enEcoute, setEnEcoute] = useState(false);
  const [erreur, setErreur] = useState(false);
  const recRef = useRef<SpeechRecognitionLike | null>(null);
  const supporte = obtenirConstructeurStt() !== null;

  useEffect(() => {
    return () => {
      try {
        recRef.current?.stop();
      } catch {
        // تجاهل
      }
    };
  }, []);

  if (!supporte) {
    return (
      <button
        type="button"
        disabled
        title="الإملاء الصوتي غير متاح في هذا المتصفح"
        aria-label="الإملاء الصوتي غير متاح في هذا المتصفح"
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-line bg-bg text-mute opacity-50"
      >
        <span className="block h-5 w-5">
          <IcoMicro />
        </span>
      </button>
    );
  }

  function basculer() {
    if (disabled) return;
    if (enEcoute) {
      try {
        recRef.current?.stop();
      } catch {
        // تجاهل
      }
      setEnEcoute(false);
      return;
    }

    const Ctor = obtenirConstructeurStt();
    if (!Ctor) return;
    setErreur(false);
    try {
      const rec = new Ctor();
      rec.lang = 'ar-SA';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.onresult = (ev) => {
        const res = ev.results?.[0]?.[0]?.transcript?.trim();
        if (res) onTexte(res);
      };
      rec.onerror = () => {
        setErreur(true);
        setEnEcoute(false);
      };
      rec.onend = () => {
        setEnEcoute(false);
      };
      recRef.current = rec;
      rec.start();
      setEnEcoute(true);
    } catch {
      setErreur(true);
      setEnEcoute(false);
    }
  }

  return (
    <button
      type="button"
      onClick={basculer}
      disabled={disabled}
      aria-pressed={enEcoute}
      aria-label={enEcoute ? 'إيقاف الإملاء الصوتي' : 'تحدّث بصوتك بدل الكتابة'}
      title={erreur ? 'تعذّر الوصول إلى الميكروفون' : enEcoute ? 'إيقاف الإملاء الصوتي' : 'إملاء صوتي بالعربية'}
      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition-colors ${
        enEcoute
          ? 'border-clay bg-clay-soft text-clay pulse-soft'
          : 'border-line bg-paper text-ink-soft hover:border-forest hover:bg-sage-soft hover:text-forest'
      }`}
    >
      <span className="block h-5 w-5">
        <IcoMicro />
      </span>
    </button>
  );
}
