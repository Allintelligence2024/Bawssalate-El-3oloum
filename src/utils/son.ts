// أصوات الإجابة — نغمتان مختلفتان تمامًا: صحيحة vs خاطئة، مع نقرة لمسية خفيفة للمختبر.
// تُولَّد من Web Audio API (لا ملف MP3، لا وزن إضافي، تعمل دون إنترنت).
// ننتظر استئناف AudioContext إن كان معلّقًا حتى يُسمع الصوت من أوّل نقرة في المتصفح.

let ctx: AudioContext | null = null;

function obtenirContexte(): AudioContext | null {
  try {
    if (!ctx) {
      const AC =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    return ctx;
  } catch {
    return null; // متصفح بلا صوت — نكمل بصمت
  }
}

function executerAudio(fn: (c: AudioContext) => void): void {
  const c = obtenirContexte();
  if (!c) return;
  try {
    if (c.state === 'suspended') {
      void c.resume().then(() => {
        try {
          fn(c);
        } catch {
          /* تجاهل */
        }
      }).catch(() => {
        /* تجاهل */
      });
      return;
    }
    fn(c);
  } catch {
    /* تجاهل */
  }
}

function note(
  c: AudioContext,
  freq: number,
  debut: number,
  duree: number,
  gain: number,
  type: OscillatorType = 'triangle',
): void {
  const o = c.createOscillator();
  const g = c.createGain();
  const t = c.currentTime + debut;
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.014);
  g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
  o.connect(g);
  g.connect(c.destination);
  o.start(t);
  o.stop(t + duree + 0.04);
}

/**
 * نبضة اهتزاز قصيرة (15 ms) — ترافق النجاح فقط، لا الخطأ.
 */
export function vibrerDoux(dureeMs = 15): void {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(dureeMs);
    }
  } catch {
    /* vibreur absent ou refusé */
  }
}

/** نقرة لمسية ناعمة لتبديل شروط التجربة في مختبر الفضول. */
export function sonClic(): void {
  executerAudio((c) => {
    note(c, 520, 0, 0.055, 0.09, 'sine');
  });
}

/** إجابة صحيحة — نغمة صاعدة مشرقة وواضحة. */
export function sonJuste(): void {
  vibrerDoux();
  executerAudio((c) => {
    note(c, 587.33, 0, 0.14, 0.2, 'triangle');
    note(c, 880, 0.09, 0.24, 0.18, 'triangle');
  });
}

/** إجابة خاطئة — نغمة هابطة لطيفة وواضحة دون إزعاج. */
export function sonFaux(): void {
  executerAudio((c) => {
    note(c, 330, 0, 0.15, 0.17, 'sine');
    note(c, 246.94, 0.1, 0.22, 0.15, 'sine');
  });
}

/**
 * تصفيق حميم ولحن انتصار عند إنهاء مرحلة أو تمرين — يعمل دون إنترنت.
 */
export function sonApplaudissement(): void {
  vibrerDoux(25);
  executerAudio((c) => {
    const duree = 1.9;
    const t0 = c.currentTime;

    // لحن فائز صاعد واضح
    note(c, 523.25, 0, 0.16, 0.16, 'triangle');
    note(c, 659.25, 0.11, 0.16, 0.16, 'triangle');
    note(c, 783.99, 0.22, 0.22, 0.18, 'triangle');
    note(c, 1046.5, 0.34, 0.34, 0.17, 'triangle');

    // تصفيق دافئ خفيف
    const taille = Math.floor(c.sampleRate * 0.12);
    const buf = c.createBuffer(1, taille, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < taille; i++) data[i] = Math.random() * 2 - 1;

    const bus = c.createGain();
    bus.gain.value = 0.45;
    const filtre = c.createBiquadFilter();
    filtre.type = 'bandpass';
    filtre.frequency.value = 1850;
    filtre.Q.value = 0.7;
    bus.connect(filtre);
    filtre.connect(c.destination);

    let t = 0.36;
    while (t < duree) {
      const pos = t / duree;
      const cloche = Math.sin(Math.PI * pos);
      const src = c.createBufferSource();
      src.buffer = buf;
      const g = c.createGain();
      const haut = 0.06 + Math.random() * 0.08;
      g.gain.setValueAtTime(0.0001, t0 + t);
      g.gain.linearRampToValueAtTime(haut * cloche, t0 + t + 0.004);
      g.gain.linearRampToValueAtTime(0.0001, t0 + t + 0.05 + Math.random() * 0.04);
      src.connect(g);
      g.connect(bus);
      src.start(t0 + t, Math.random() * 0.08);
      src.stop(t0 + t + 0.12);
      t += 0.025 + Math.random() * 0.045;
    }
  });
}
