// src/components/BulleMoustakchif.tsx
// الفقاعة العائمة الدائمة لـ «المستكشف» (في الزاوية السفلية اليسرى في RTL فوق شريط التبويبات):
//   - تختفي كليًّا أثناء الجلسات والاختبارات والامتحانات (`enSessionActive`)
//   - تحترم «قاعدة الصوت الواحد»: الجسر البشري أو المعجم أو الدعوة الهادئة (لا تتزاحم أبدًا)
//   - النقر على زرّ «المستكشف» يفتح المعجم السقراطي السريع، ومنه جسر مباشر للمحادثة الكاملة.

import { Suspense, lazy } from 'react';
import type { DecisionRelais, InvitationMoustakchif } from '../utils/invitationMoustakchif';
import { IcoFermer } from './Icones';
import RelaisMoustakchif from './RelaisMoustakchif';

const GlossaireMoustakchif = lazy(() => import('./GlossaireMoustakchif'));

interface Props {
  enSessionActive: boolean;
  estAccueil: boolean;
  glossaireOuvert: boolean;
  onBasculerGlossaire: (ouvert: boolean) => void;
  invitation: InvitationMoustakchif | null;
  relais: DecisionRelais;
  onAccepterInvitation: (inv: InvitationMoustakchif) => void;
  onIgnorerInvitation: () => void;
  onRelaisTermine: () => void;
  onOuvrirLecon: (lessonId: string) => void;
}

export default function BulleMoustakchif({
  enSessionActive,
  estAccueil,
  glossaireOuvert,
  onBasculerGlossaire,
  invitation,
  relais,
  onAccepterInvitation,
  onIgnorerInvitation,
  onRelaisTermine,
  onOuvrirLecon,
}: Props) {
  if (enSessionActive) return null;

  // قاعدة الصوت الواحد + حماية شاشة الهاتف:
  // البطاقة التلقائية تظهر مفتوحة فقط على الشاشة الرئيسية للحاسوب (lg+)؛
  // أمّا على الهاتف أو في الأقسام التي تحمل شريط توجيه خاصًّا بها، فتنتظر بهدوء خلف نقطة ذهبية على زرّ المستكشف.
  const aAlerte = Boolean(!glossaireOuvert && (relais || invitation));
  const afficherCarteAuto = !glossaireOuvert && estAccueil;

  return (
    <div
      dir="rtl"
      className="sans-impression fixed bottom-20 left-4 z-40 flex flex-col items-end gap-2.5 lg:bottom-6"
    >
      {/* 1) النافذة المنبثقة عند النقر: الدعوة النشطة (إن وُجدت) + المعجم السقراطي السريع */}
      {glossaireOuvert && (
        <div className="flex flex-col items-end gap-2">
          {relais && <RelaisMoustakchif relais={relais} onTermine={onRelaisTermine} />}
          {!relais && invitation && (
            <div
              role="region"
              aria-label="دعوة هادئة من المستكشف"
              className="carte w-[min(370px,calc(100vw-2rem))] border-forest/35 bg-sage-soft/80 p-3 shadow-lg"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[10.5px] font-extrabold text-forest">{invitation.titreAr}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-ink-soft">{invitation.messageAr}</p>
                </div>
                <button
                  type="button"
                  onClick={onIgnorerInvitation}
                  aria-label="تأجيل الدعوة لاحقًا"
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-mute hover:bg-paper hover:text-ink"
                >
                  <span className="block h-3.5 w-3.5">
                    <IcoFermer />
                  </span>
                </button>
              </div>
              <div className="mt-2 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onAccepterInvitation(invitation)}
                  className="btn btn-primary min-h-[34px] flex-1 py-1 text-xs"
                >
                  {invitation.ctaAr}
                </button>
                <button
                  type="button"
                  onClick={onIgnorerInvitation}
                  className="btn btn-ghost min-h-[34px] px-2.5 py-1 text-[11px]"
                >
                  لاحقًا
                </button>
              </div>
            </div>
          )}

          <Suspense
            fallback={
              <div className="carte w-64 bg-paper p-3 text-center text-xs font-bold text-mute shadow-lg">
                جارٍ فتح المعجم السريع…
              </div>
            }
          >
            <GlossaireMoustakchif
              onFermer={() => onBasculerGlossaire(false)}
              onOuvrirLecon={onOuvrirLecon}
            />
          </Suspense>
        </div>
      )}

      {/* 2) الجسر البشري — المحاولة الرابعة (تظهر تلقائيًّا على الحاسوب في الرئيسية فقط) */}
      {afficherCarteAuto && relais && (
        <div className="hidden lg:block">
          <RelaisMoustakchif relais={relais} onTermine={onRelaisTermine} />
        </div>
      )}

      {/* 3) بطاقة الدعوة السلوكية الهادئة (تظهر تلقائيًّا على الحاسوب في الرئيسية فقط لعدم تغطية شاشة الهاتف) */}
      {afficherCarteAuto && !relais && invitation && (
        <div
          role="region"
          aria-label="دعوة هادئة من المستكشف"
          className="carte fade-in hidden w-[280px] border-forest/35 bg-paper p-3.5 shadow-xl lg:block"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[10.5px] font-extrabold text-forest">المستكشف</p>
              <h3 className="font-naskh text-sm font-black leading-snug text-ink">
                {invitation.titreAr}
              </h3>
            </div>
            <button
              type="button"
              onClick={onIgnorerInvitation}
              aria-label="تأجيل الدعوة لاحقًا"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-mute transition-colors hover:bg-bg hover:text-ink"
            >
              <span className="block h-3.5 w-3.5">
                <IcoFermer />
              </span>
            </button>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-ink-soft">{invitation.messageAr}</p>
          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={() => onAccepterInvitation(invitation)}
              className="btn btn-primary min-h-[36px] flex-1 py-1.5 text-xs"
            >
              {invitation.ctaAr}
            </button>
            <button
              type="button"
              onClick={onIgnorerInvitation}
              className="btn btn-ghost min-h-[36px] px-2.5 py-1.5 text-[11px]"
            >
              لاحقًا
            </button>
          </div>
        </div>
      )}

      {/* 4) الزرّ العائم الدائم للمستكشف */}
      <button
        type="button"
        data-testid="bulle-moustakchif-fab"
        onClick={() => onBasculerGlossaire(!glossaireOuvert)}
        aria-expanded={glossaireOuvert}
        aria-label={glossaireOuvert ? 'إغلاق نافذة المستكشف' : 'افتح المستكشف والمعجم السقراطي السريع'}
        className={`group relative flex h-14 w-14 items-center justify-center rounded-2xl border-2 shadow-lg transition-all hover:scale-105 active:scale-95 ${
          glossaireOuvert
            ? 'border-forest bg-forest text-paper'
            : 'border-forest/40 bg-paper text-forest hover:border-forest'
        }`}
      >
        {aAlerte && (
          <span
            aria-hidden="true"
            className="pulse-soft absolute -right-1 -top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-honey ring-2 ring-paper"
          />
        )}
        <img
          src="/mascotte.webp"
          alt="المستكشف"
          className="h-10 w-10 object-contain transition-transform group-hover:scale-105"
        />
      </button>
    </div>
  );
}
