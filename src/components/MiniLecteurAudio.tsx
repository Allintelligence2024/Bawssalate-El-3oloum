// src/components/MiniLecteurAudio.tsx
// مشغّل صوتي مصغّر ثابت (44px) فوق شريط التبويبات السفلي (أسلوب Spotify دون اتصال)
// يسمح للتلميذ بالاستماع لكبسولات «المستكشف» أثناء تصفّح الخرائط الذهنية، الرسومات، أو كراس الجيب.

import { Pause, Play, X } from 'lucide-react';
import { useAudioGlobalOptional } from '../context/AudioGlobalContext';
import { formatDureeAudio } from '../utils/audioUrl';
import { BdiLtr } from './BdiLtr';

interface Props {
  /** عند فتح شاشة كاملة تخفي شريط التبويبات السفلي، ينزل المشغّل المصغّر إلى أسفل الشاشة مباشرة */
  enModePleinEcran?: boolean;
  /** عرض مدمج داخل التدفق الطبيعي (مثل شاشة المحادثة) دون تموضع عائم فوق زر الإرسال */
  docked?: boolean;
}

export default function MiniLecteurAudio({ enModePleinEcran = false, docked = false }: Props) {
  const audio = useAudioGlobalOptional();
  if (!audio || !audio.piste) return null;

  const { piste, enLecture, enLectureVoix, position, duree, vitesse, basculerLecture, cyclerVitesse, fermer } = audio;
  const actif = enLecture || enLectureVoix;
  const dureeTotale = Math.max(1, Math.round(duree || piste.dureeEstimee || 1));
  const pct = Math.min(100, Math.round((position / dureeTotale) * 100));

  return (
    <aside
      dir="rtl"
      data-testid="mini-lecteur-audio"
      data-playing={actif ? 'true' : 'false'}
      aria-label={`المشغّل الصوتي المصغّر: ${piste.titreAr}`}
      className={
        docked
          ? 'sans-impression w-full shrink-0 px-4 pt-2'
          : `sans-impression fixed inset-x-0 z-[95] px-2.5 lg:inset-x-auto lg:end-4 lg:w-[23rem] ${
              enModePleinEcran
                ? 'bottom-2.5'
                : 'bottom-[62px] lg:bottom-4'
            }`
      }
    >
      <div className={`relative mx-auto flex h-[44px] items-center gap-2 overflow-hidden rounded-xl border border-emerald-500/35 bg-surface/95 px-2.5 shadow-lg backdrop-blur-md ${docked ? 'max-w-3xl' : 'max-w-5xl'}`}>
        {/* شريط التقدّم الرفيع في أعلى المشغّل المصغّر */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-[2.5px] bg-line/70"
          aria-hidden="true"
        >
          <div
            className="h-full bg-forest transition-all duration-200"
            style={{ width: `${pct}%` }}
          />
        </div>

        {/* زر تشغيل / إيقاف مؤقّت */}
        <button
          type="button"
          data-testid="mini-audio-toggle"
          onClick={basculerLecture}
          aria-label={actif ? 'إيقاف مؤقّت للصوت' : 'تشغيل الصوت'}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--studio-cta-bg)] text-white transition-transform active:scale-95"
        >
          {actif ? (
            <Pause className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
          ) : (
            <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
          )}
        </button>

        {/* عنوان الكبسولة والمدّة */}
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <span
            className="studio-audio-wave shrink-0 text-forest"
            data-playing={actif ? 'true' : 'false'}
            aria-hidden="true"
          >
            <span />
            <span />
            <span />
          </span>
          <p className="truncate text-xs font-extrabold text-[var(--studio-ink)]">
            {piste.titreAr}
          </p>
        </div>

        <span className="tnum hidden shrink-0 text-xs font-bold text-[var(--studio-ink-muted)] sm:inline">
          <BdiLtr>{`${formatDureeAudio(position)} / ${formatDureeAudio(dureeTotale)}`}</BdiLtr>
        </span>

        {/* سرعة التشغيل */}
        <button
          type="button"
          data-testid="mini-audio-speed"
          onClick={cyclerVitesse}
          aria-label={`سرعة الصوت ${vitesse}`}
          className="flex h-11 min-w-[44px] shrink-0 items-center justify-center rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] px-1.5 text-xs font-extrabold text-[var(--studio-emerald)] hover:border-[var(--studio-emerald)]"
        >
          <BdiLtr>{`${vitesse}×`}</BdiLtr>
        </button>

        {/* إغلاق المشغّل المصغّر */}
        <button
          type="button"
          data-testid="mini-audio-close"
          onClick={fermer}
          aria-label="إغلاق المشغّل الصوتي"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-[var(--studio-ink-muted)] transition-colors hover:bg-[var(--studio-surface-muted)] hover:text-[var(--studio-ink)]"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </aside>
  );
}
