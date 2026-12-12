// أيقونات «أستوديو المراجعة الجادّة» (WebP مضغوط، زجاج زمردي مطفأ + نحاس عتيق، ≤ 25 Ko)
// مسجّلة في public/sw.js و vite.config.ts للعمل الفوري دون إنترنت.

export const ICONES_STUDIO = {
  deskStudy: '/assets/studio/icons/icon-desk-study.webp',
  examPaper: '/assets/studio/icons/icon-exam-paper.webp',
  methodCompass: '/assets/studio/icons/icon-method-compass.webp',
  labFlask: '/assets/studio/icons/icon-lab-flask.webp',
  mindmap: '/assets/studio/icons/icon-mindmap.webp',
  timer: '/assets/studio/icons/icon-timer.webp',
  audio: '/assets/studio/icons/icon-audio.webp',
  rescue: '/assets/studio/icons/icon-rescue.webp',
} as const;

export type CleIconeStudio = keyof typeof ICONES_STUDIO;
