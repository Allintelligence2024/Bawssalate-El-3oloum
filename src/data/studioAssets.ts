// أيقونات «أستوديو المراجعة الجادّة» (PNG شفاف، زجاج زمردي مطفأ + نحاس عتيق، ≤ 25 Ko)
// مسجّلة في public/sw.js و vite.config.ts للعمل الفوري دون إنترنت.

export const ICONES_STUDIO = {
  deskStudy: '/assets/studio/icons/icon-desk-study.png',
  examPaper: '/assets/studio/icons/icon-exam-paper.png',
  methodCompass: '/assets/studio/icons/icon-method-compass.png',
  labFlask: '/assets/studio/icons/icon-lab-flask.png',
  mindmap: '/assets/studio/icons/icon-mindmap.png',
  timer: '/assets/studio/icons/icon-timer.png',
  audio: '/assets/studio/icons/icon-audio.png',
  rescue: '/assets/studio/icons/icon-rescue.png',
} as const;

export type CleIconeStudio = keyof typeof ICONES_STUDIO;
