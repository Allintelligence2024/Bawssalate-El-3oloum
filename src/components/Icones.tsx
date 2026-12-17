// أيقونات SVG صغيرة — لا مكتبة خارجية (قاعدة: صفر تباعات ثقيلة)

export function IcoSoleil() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-full w-full" aria-hidden>
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.8" />
      <path
        d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M19.1 4.9l-1.8 1.8M6.7 17.3l-1.8 1.8"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function IcoRoute() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-full w-full" aria-hidden>
      <circle cx="6" cy="18" r="2.4" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="18" cy="7" r="2.4" stroke="currentColor" strokeWidth="1.8" />
      <path
        d="M6 15.6V9a3 3 0 0 1 3-3h6"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeDasharray="3 3"
      />
    </svg>
  );
}

export function IcoDumbbell() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-full w-full" aria-hidden>
      <path d="M7 12h10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path
        d="M5.5 8.5v7M3.5 10v4M18.5 8.5v7M20.5 10v4"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function IcoDiplome() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-full w-full" aria-hidden>
      <path
        d="M12 3 3 7l9 4 9-4-9-4Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M7 9.5V15c0 1.7 2.2 3 5 3s5-1.3 5-3V9.5" stroke="currentColor" strokeWidth="1.8" />
      <path d="M21 11v6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

// بوصلة — مدخل المختبر داخل التطبيق
export function IcoBoussole() {
  return <svg viewBox="0 0 24 24" fill="none" className="h-full w-full" aria-hidden="true">
    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6" />
    <path d="M17.2 6.8 14 14 6.8 17.2 10 10z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="m17.2 6.8-5.3 5.3L10 10Z" fill="currentColor" />
  </svg>;
}

// منهجية البوصلة — أيقونة خاصة تجمع بين البوصلة الدقيقة وسنّ القلم العلمي (بناء الإجابة)
export function IcoMethodologieBoussole() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-full w-full" aria-hidden="true">
      {/* إطار البوصلة العلمي */}
      <circle cx="12" cy="12" r="9.2" stroke="currentColor" strokeWidth="1.75" />
      {/* علامات الاتجاه الأربع الدقيقة */}
      <path
        d="M12 2.8v2M12 19.2v2M2.8 12h2M19.2 12h2"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {/* إبرة البوصلة / سنّ قلم التحليل المنهجي */}
      <path
        d="m16.2 7.8-2.6 6.2-5.8 2.2 2.6-6.2 5.8-2.2Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="m16.2 7.8-4.2 4.2-1.6-2 5.8-2.2Z" fill="currentColor" />
      <circle cx="12" cy="12" r="1.2" fill="currentColor" />
    </svg>
  );
}

export function IcoCible() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-full w-full" aria-hidden>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="5" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="1.6" fill="currentColor" />
    </svg>
  );
}

export function IcoOutils() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-full w-full" aria-hidden>
      <path
        d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// ورقة تمارين — أيقونة البوّابة الثالثة في «تدريبات» (تمارين المنهجية)
export function IcoTamrin() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-full w-full" aria-hidden>
      <path
        d="M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Z"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="m8 9 1.5 1.5L12 8M14 9h3M8 15l1.5 1.5L12 14M14 15h3"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function IcoShajara() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-full w-full" aria-hidden>
      <path d="M12 21v-7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path
        d="M12 14c-3.5 0-6-2.2-6-5 0-.4 0-.8.1-1.2A4 4 0 0 1 12 5a4 4 0 0 1 5.9 2.8c.1.4.1.8.1 1.2 0 2.8-2.5 5-6 5Z"
        stroke="currentColor"
        strokeWidth="1.8"
      />
    </svg>
  );
}

export function IcoCadna() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-full w-full" aria-hidden>
      <rect x="3" y="5" width="18" height="16" rx="3" stroke="currentColor" strokeWidth="1.8" />
      <path d="M8 3v4M16 3v4M3 10h18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function IcoCarnet() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-full w-full" aria-hidden>
      <path
        d="M5 4h11l3 3v13H5V4Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M9 10h6M9 14h4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function IcoVerrou() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-full w-full" aria-hidden>
      <rect x="4.5" y="10" width="15" height="10" rx="2.5" stroke="currentColor" strokeWidth="1.8" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

export function IcoVerifie() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-full w-full" aria-hidden>
      <path
        d="m5 12.5 4.5 4.5L19 7.5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function IcoAide() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-full w-full" aria-hidden>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
      <path
        d="M9.5 9.5a2.5 2.5 0 1 1 3.6 2.3c-.7.4-1.1 1-1.1 1.8"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="12" cy="16.8" r="1" fill="currentColor" />
    </svg>
  );
}

// قمر — أيقونة السمة المظلمة
export function IcoLune() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-full w-full" aria-hidden>
      <path
        d="M12 3a9 9 0 1 0 9 9 9 9 0 0 0-9-9Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M12 9v-2M12 15v2M9 12H7M15 12h2M7.5 7.5l-1.4 1.4M16.5 16.5l-1.4 1.4M7.5 16.5l-1.4-1.4M16.5 7.5l-1.4-1.4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function IcoRetour() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-full w-full" aria-hidden>
      {/* document dir="rtl" : le retour se lit de gauche à droite → le chevron pointe à droite
          (miroir de la convention LTR, bouton placé sur le bord droit de l'en-tête) */}
      <path
        d="M9 5l7 7-7 7"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function IcoDocument() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-full w-full" aria-hidden>
      <path
        d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path d="M14 2v6h6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M16 13H8M16 17H8M16 9H8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function IcoDownload() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-full w-full" aria-hidden>
      <path
        d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path d="M7 10l5 5 5-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M12 15V3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

/** Flamme de la série de jours — remplace l'emoji 🔥 (absent de certains
 *  appareils, il sortait en carré vide sur Android sans police emoji). */
export function IcoFlamme({ className = 'h-full w-full' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path
        d="M12 3c2.6 3.2 5.5 5.6 5.5 9.2a5.5 5.5 0 0 1-11 0c0-1.7.6-3.1 1.7-4.5.5 1 1.2 1.6 2 1.9-.3-2.4.6-4.5 1.8-6.6Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Éclair du compteur d'XP — remplace l'emoji ⚡. */
export function IcoEclair({ className = 'h-full w-full' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
    </svg>
  );
}

/** Chevron d'ouverture (▲/▼ étaient des carrés vides avec la police arabe). */
export function IcoChevron({ ouvert = false }: { ouvert?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={`h-full w-full transition-transform ${ouvert ? 'rotate-180' : ''}`}
      aria-hidden
    >
      <path d="m5 9 7 7 7-7" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// الرئيسية — أيقونة الباب الأول (الشاشة الرئيسية، maquette écran 01).
export function IcoMaison() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-full w-full" aria-hidden>
      <path
        d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-4.5v-5.5h-5V21H5a1 1 0 0 1-1-1z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** درع الراحة المحمية — يوم راحة أسبوعي بلا تأنيب. */
export function IcoBouclier({ className = 'h-full w-full' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path
        d="M12 3 5 6v5.5c0 4.6 3 8.1 7 9.5 4-1.4 7-4.9 7-9.5V6l-7-3Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="m9 12 2 2 4-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** آلة حاسبة — محاكي معدل البكالوريا. */
export function IcoCalculatrice({ className = 'h-full w-full' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <rect x="4" y="3" width="16" height="18" rx="2.5" stroke="currentColor" strokeWidth="1.8" />
      <rect x="7.5" y="6.5" width="9" height="3.5" rx="0.8" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="8.5" cy="13.5" r="1" fill="currentColor" />
      <circle cx="12" cy="13.5" r="1" fill="currentColor" />
      <circle cx="15.5" cy="13.5" r="1" fill="currentColor" />
      <circle cx="8.5" cy="17" r="1" fill="currentColor" />
      <circle cx="12" cy="17" r="1" fill="currentColor" />
      <circle cx="15.5" cy="17" r="1" fill="currentColor" />
    </svg>
  );
}

/** انقطاع الشبكة — وضع دون إنترنت. */
export function IcoWifiOff({ className = 'h-full w-full' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path d="M3 3l18 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M5 10.5a11 11 0 0 1 5.2-2.2M15.4 8.7A11 11 0 0 1 19 10.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M8.5 14a6 6 0 0 1 2.7-1.1M15.5 14a6 6 0 0 0-.8-.6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="12" cy="18" r="1.2" fill="currentColor" />
    </svg>
  );
}

/** مؤقّت — سبرينت ٣ دقائق. */
export function IcoChrono({ className = 'h-full w-full' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <circle cx="12" cy="13.5" r="7.5" stroke="currentColor" strokeWidth="1.8" />
      <path d="M9.5 3h5M12 3v3M12 13.5l3-2.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** تثبيت التطبيق على الهاتف. */
export function IcoMobile({ className = 'h-full w-full' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <rect x="6.5" y="2.5" width="11" height="19" rx="2.5" stroke="currentColor" strokeWidth="1.8" />
      <path d="M12 7.5v6m0 0-2.2-2.2M12 13.5l2.2-2.2" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="12" cy="18.2" r="0.9" fill="currentColor" />
    </svg>
  );
}

/** بحث — عدسة مكبّرة SVG. */
export function IcoRecherche({ className = 'h-full w-full' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.8" />
      <path d="m16 16 4.5 4.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
    </svg>
  );
}

/** خريطة ذهنية — شبكة عقد مترابطة SVG. */
export function IcoCarte({ className = 'h-full w-full' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <circle cx="12" cy="12" r="2.8" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="5.5" cy="6.5" r="2" stroke="currentColor" strokeWidth="1.7" />
      <circle cx="18.5" cy="6.5" r="2" stroke="currentColor" strokeWidth="1.7" />
      <circle cx="6.5" cy="18" r="2" stroke="currentColor" strokeWidth="1.7" />
      <circle cx="17.5" cy="18" r="2" stroke="currentColor" strokeWidth="1.7" />
      <path d="M9.8 10.2 7.1 7.9M14.2 10.2l2.7-2.3M10 14l-2 2.4M14 14l2 2.4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

/** جسر الوحدة — قوس ربط علمي SVG. */
export function IcoPont({ className = 'h-full w-full' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path d="M3 16h18M4 16v3M20 16v3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M4 16a8 8 0 0 1 16 0" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M8.5 11.2V16M12 8.5V16M15.5 11.2V16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

/** ميكروفون — الإملاء الصوتي بالعربية في محادثة المستكشف. */
export function IcoMicro({ className = 'h-full w-full' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <rect x="9" y="3" width="6" height="11" rx="3" stroke="currentColor" strokeWidth="1.8" />
      <path d="M6 11a6 6 0 0 0 12 0M12 17v4M8.5 21h7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

/** إرسال رسالة. */
export function IcoEnvoyer({ className = 'h-full w-full' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path
        d="M21 12 4 4.5l3.5 7.5L4 19.5 21 12Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M7.5 12H14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

/** تثبيت رسالة (دبّوس). */
export function IcoEpingle({ className = 'h-full w-full' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path
        d="M15 4.5 19.5 9l-3 3 .8 4.2-4.8-4.8-4.5 4.5-1.5 3.6 3.6-1.5 4.5-4.5"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M12 7.5 16.5 12" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

/** حذف سجلّ. */
export function IcoPoubelle({ className = 'h-full w-full' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path d="M4 7h16M9.5 4h5M7 7l1 13h8l1-13M10 11v5M14 11v5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** إغلاق. */
export function IcoFermer({ className = 'h-full w-full' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/** فقاعة محادثة. */
export function IcoDiscussion({ className = 'h-full w-full' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path
        d="M5 17.5 3.5 21l4-1.2A8.5 8.5 0 1 0 5 17.5Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M8.5 11.5h7M8.5 14.5h4.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

/** معجم / كتاب مفتوح. */
export function IcoGlossaire({ className = 'h-full w-full' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path
        d="M12 6.5C10 5 7 4.5 4 5.5v12.5c3-1 6-.5 8 1 2-1.5 5-2 8-1V5.5c-3-1-6-.5-8 1Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M12 6.5V19" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  );
}

/** مكبّر صوت للقراءة الصوتية. */
export function IcoHautParleur({ className = 'h-full w-full' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path
        d="M11 5 6 9H3v6h3l5 4V5ZM15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}


