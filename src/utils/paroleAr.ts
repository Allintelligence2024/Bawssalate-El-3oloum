// قارئ صوتي عربي مدمج لـ «المستكشف» عبر Web Speech API (يعمل حتى دون ملفات MP3 أو دون إنترنت).
// مدمج مع قفل الصوت الوحيد (audioUrl.ts) حتى لا يتداخل صوتان في نفس الوقت.

import { activerLecteurAudio, libererLecteurAudio } from './audioUrl';

let arretCourant: (() => void) | null = null;

/** هل يدعم المتصفح القراءة الصوتية؟ */
export function paroleDisponible(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined'
  );
}

/** تهيئة الرموز العلمية لنطق عربي سلس وطبيعي. */
export function preparerTextePourParole(texte: string): string {
  return texte
    .replace(/\bARNm\b/g, 'أر أن أم')
    .replace(/\bARNt\b/g, 'أر أن تي')
    .replace(/\bADN\b/g, 'أديان')
    .replace(/\bATP\b/g, 'أ تي بي')
    .replace(/\bNADPH\b/g, 'ناد بي آش')
    .replace(/\bCMH-I\b/g, 'سي أم آش واحد')
    .replace(/\bCMH-II\b/g, 'سي أم آش اثنان')
    .replace(/\bCMH\b/g, 'سي أم آش')
    .replace(/\bLTc\b/g, 'أل تي سي')
    .replace(/\bLT4\b/g, 'أل تي أربعة')
    .replace(/\bLT8\b/g, 'أل تي ثمانية')
    .replace(/\bLB\b/g, 'أل بي')
    .replace(/\bPPSE\b/g, 'بي بي أس أو')
    .replace(/\bPPSI\b/g, 'بي بي أس إي')
    .replace(/\bNa⁺\b/g, 'شوارد الصوديوم')
    .replace(/\bK⁺\b/g, 'شوارد البوتاسيوم')
    .replace(/\bCa²⁺\b/g, 'شوارد الكالسيوم')
    .replace(/\bCl⁻\b/g, 'شوارد الكلور')
    .replace(/\bH⁺\b/g, 'بروتونات الهيدروجين')
    .replace(/\bO₂\b/g, 'الأكسجين')
    .replace(/\bCO₂\b/g, 'ثنائي أكسيد الكربون')
    .replace(/\bH₂O\b/g, 'الماء')
    .replace(/\bpH\b/g, 'البي آش')
    .replace(/\bKm\b/g, 'كا أم')
    .replace(/\bVmax\b/g, 'السرعة القصوى')
    .replace(/\s+/g, ' ')
    .trim();
}

function choisirVoixArabe(synth: SpeechSynthesis): SpeechSynthesisVoice | null {
  const voix = synth.getVoices();
  if (!voix || voix.length === 0) return null;
  return (
    voix.find((v) => v.lang.toLowerCase().startsWith('ar-dz')) ??
    voix.find((v) => v.lang.toLowerCase().startsWith('ar-ma')) ??
    voix.find((v) => v.lang.toLowerCase().startsWith('ar-tn')) ??
    voix.find((v) => v.lang.toLowerCase().startsWith('ar-sa')) ??
    voix.find((v) => v.lang.toLowerCase().startsWith('ar')) ??
    null
  );
}

export function arreterVoixArabe(): void {
  if (arretCourant) {
    const fn = arretCourant;
    arretCourant = null;
    libererLecteurAudio(fn);
  }
  try {
    if (paroleDisponible()) {
      window.speechSynthesis.cancel();
    }
  } catch {
    /* تجاهل بهدوء */
  }
}

export interface OptionsParole {
  vitesse?: number;
  onDebut?: () => void;
  onFin?: () => void;
  onErreur?: () => void;
}

/**
 * يقرأ نصًّا عربيًّا بصوت «المستكشف» عبر Web Speech API.
 * يعيد `true` إذا انطلقت القراءة، و`false` إذا لم يدعم المتصفح القراءة الصوتية.
 */
export function lireVoixArabe(texte: string, options: OptionsParole = {}): boolean {
  if (!paroleDisponible()) {
    options.onErreur?.();
    return false;
  }
  const nettoye = preparerTextePourParole(texte);
  if (!nettoye) {
    options.onFin?.();
    return false;
  }

  const synth = window.speechSynthesis;
  const stopper = () => {
    try {
      synth.cancel();
    } catch {
      /* تجاهل */
    }
    if (arretCourant === stopper) {
      arretCourant = null;
    }
    options.onFin?.();
  };

  try {
    activerLecteurAudio(stopper);
    arretCourant = stopper;
    synth.cancel();

    const utt = new SpeechSynthesisUtterance(nettoye);
    utt.lang = 'ar-SA';
    utt.rate = options.vitesse ?? 1;
    utt.pitch = 1;
    const voix = choisirVoixArabe(synth);
    if (voix) {
      utt.voice = voix;
      utt.lang = voix.lang;
    }

    utt.onstart = () => options.onDebut?.();
    utt.onend = () => {
      if (arretCourant === stopper) arretCourant = null;
      libererLecteurAudio(stopper);
      options.onFin?.();
    };
    utt.onerror = () => {
      if (arretCourant === stopper) arretCourant = null;
      libererLecteurAudio(stopper);
      options.onErreur?.();
      options.onFin?.();
    };

    synth.speak(utt);
    options.onDebut?.();
    return true;
  } catch {
    if (arretCourant === stopper) arretCourant = null;
    libererLecteurAudio(stopper);
    options.onErreur?.();
    return false;
  }
}
